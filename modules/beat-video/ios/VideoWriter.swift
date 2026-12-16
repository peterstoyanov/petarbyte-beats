import AVFoundation
import CoreGraphics
import CoreText

enum VideoWriterError: Error, CustomStringConvertible {
  case invalidScene
  case cannotWrite(String)
  case noVideoTrack

  var description: String {
    switch self {
    case .invalidScene: return "The video's scene has no size or no length."
    case .cannotWrite(let reason): return "The video could not be written: \(reason)"
    case .noVideoTrack: return "The frames written could not be read back."
    }
  }
}

/// Writes the frames of a scene as H.264, then lays the sound under them in an MP4.
struct VideoWriter {
  let scene: VideoScene

  /// About 8 Mbit/s: crisp at 1080 by 1920 for a picture this plain.
  private static let bitRate = 8_000_000

  func write(audio: URL, to output: URL) async throws {
    guard scene.width > 0, scene.height > 0, scene.seconds > 0, scene.framesPerSecond > 0 else {
      throw VideoWriterError.invalidScene
    }
    let frames = FileManager.default.temporaryDirectory
      .appendingPathComponent("beat-video-frames-\(UUID().uuidString).mp4")
    defer { try? FileManager.default.removeItem(at: frames) }
    try await writeFrames(to: frames)
    try await mux(frames: frames, audio: audio, to: output)
  }

  private func writeFrames(to url: URL) async throws {
    let writer = try AVAssetWriter(outputURL: url, fileType: .mp4)
    let input = AVAssetWriterInput(
      mediaType: .video,
      outputSettings: [
        AVVideoCodecKey: AVVideoCodecType.h264,
        AVVideoWidthKey: scene.width,
        AVVideoHeightKey: scene.height,
        AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: Self.bitRate],
      ])
    input.expectsMediaDataInRealTime = false
    let adaptor = AVAssetWriterInputPixelBufferAdaptor(
      assetWriterInput: input,
      sourcePixelBufferAttributes: [
        kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
        kCVPixelBufferWidthKey as String: scene.width,
        kCVPixelBufferHeightKey as String: scene.height,
      ])
    writer.add(input)
    guard writer.startWriting() else {
      throw VideoWriterError.cannotWrite(writer.error?.localizedDescription ?? "unknown")
    }
    writer.startSession(atSourceTime: .zero)

    let painter = ScenePainter(scene: scene)
    let frameCount = Int((scene.seconds * Double(scene.framesPerSecond)).rounded(.up))
    for frame in 0..<frameCount {
      while !input.isReadyForMoreMediaData {
        try await Task.sleep(nanoseconds: 2_000_000)
      }
      guard let pool = adaptor.pixelBufferPool else {
        throw VideoWriterError.cannotWrite(writer.error?.localizedDescription ?? "no buffers")
      }
      var buffer: CVPixelBuffer?
      CVPixelBufferPoolCreatePixelBuffer(nil, pool, &buffer)
      guard let buffer else { throw VideoWriterError.cannotWrite("no buffer") }
      let seconds = Double(frame) / Double(scene.framesPerSecond)
      painter.paint(into: buffer, stepPlaying: scene.stepPlaying(at: seconds))
      let time = CMTime(value: CMTimeValue(frame), timescale: CMTimeScale(scene.framesPerSecond))
      guard adaptor.append(buffer, withPresentationTime: time) else {
        throw VideoWriterError.cannotWrite(writer.error?.localizedDescription ?? "unknown")
      }
    }
    input.markAsFinished()
    await writer.finishWriting()
    if writer.status != .completed {
      throw VideoWriterError.cannotWrite(writer.error?.localizedDescription ?? "unknown")
    }
  }

  /// The frames and the sound together in one MP4, as long as the frames.
  private func mux(frames: URL, audio: URL, to output: URL) async throws {
    let video = AVURLAsset(url: frames)
    let sound = AVURLAsset(url: audio)
    guard let videoTrack = try await video.loadTracks(withMediaType: .video).first else {
      throw VideoWriterError.noVideoTrack
    }
    let length = try await video.load(.duration)
    let range = CMTimeRange(start: .zero, duration: length)
    let composition = AVMutableComposition()
    try composition
      .addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid)?
      .insertTimeRange(range, of: videoTrack, at: .zero)
    if let soundTrack = try await sound.loadTracks(withMediaType: .audio).first {
      let soundLength = try await sound.load(.duration)
      try composition
        .addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid)?
        .insertTimeRange(
          CMTimeRange(start: .zero, duration: CMTimeMinimum(length, soundLength)),
          of: soundTrack, at: .zero)
    }

    try? FileManager.default.removeItem(at: output)
    guard
      let export = AVAssetExportSession(
        asset: composition, presetName: AVAssetExportPresetHighestQuality)
    else {
      throw VideoWriterError.cannotWrite("no export session")
    }
    export.outputURL = output
    export.outputFileType = .mp4
    export.shouldOptimizeForNetworkUse = true
    await withCheckedContinuation { (done: CheckedContinuation<Void, Never>) in
      export.exportAsynchronously { done.resume() }
    }
    if export.status != .completed {
      throw VideoWriterError.cannotWrite(export.error?.localizedDescription ?? "unknown")
    }
  }
}

/// Paints the frames: the background and the text once, then each frame's squares over them.
final class ScenePainter {
  private let scene: VideoScene
  private let still: CGImage?
  private let colors: (rest: CGColor, restPlaying: CGColor, hit: CGColor, loud: CGColor, playing: CGColor)

  init(scene: VideoScene) {
    self.scene = scene
    self.still = Self.paintStill(scene)
    let palette = scene.colors
    colors = (
      cgColor(palette.rest), cgColor(palette.restPlaying), cgColor(palette.hit),
      cgColor(palette.loudHit), cgColor(palette.hitPlaying)
    )
  }

  /// A hit pops out of its square while its step plays.
  private static let popShare = 0.12
  private static let cornerShare = 0.18

  func paint(into buffer: CVPixelBuffer, stepPlaying: Int?) {
    CVPixelBufferLockBaseAddress(buffer, [])
    defer { CVPixelBufferUnlockBaseAddress(buffer, []) }
    guard
      let context = bitmapContext(
        scene, data: CVPixelBufferGetBaseAddress(buffer),
        bytesPerRow: CVPixelBufferGetBytesPerRow(buffer))
    else { return }
    let height = Double(scene.height)
    if let still {
      context.draw(still, in: CGRect(x: 0, y: 0, width: scene.width, height: scene.height))
    }
    let size = scene.cellSize
    for index in scene.cellX.indices {
      let value = scene.cellValue[index]
      let isPlaying = scene.cellStep[index] == stepPlaying
      let pop = isPlaying && value > 0 ? size * Self.popShare : 0
      // Core Graphics counts up from the bottom; the scene counts down from the top.
      let rect = CGRect(
        x: scene.cellX[index] - pop, y: height - scene.cellY[index] - size - pop,
        width: size + 2 * pop, height: size + 2 * pop)
      let color: CGColor
      switch (value, isPlaying) {
      case (0, false): color = colors.rest
      case (0, true): color = colors.restPlaying
      case (_, true): color = colors.playing
      case (2, false): color = colors.loud
      default: color = colors.hit
      }
      context.setFillColor(color)
      let corner = rect.width * Self.cornerShare
      context.addPath(CGPath(roundedRect: rect, cornerWidth: corner, cornerHeight: corner, transform: nil))
      context.fillPath()
    }
  }

  private static func paintStill(_ scene: VideoScene) -> CGImage? {
    guard let context = bitmapContext(scene, data: nil, bytesPerRow: 0) else { return nil }
    let height = Double(scene.height)
    context.setFillColor(cgColor(scene.background))
    context.fill(CGRect(x: 0, y: 0, width: scene.width, height: scene.height))
    for line in scene.texts {
      let font = CTFontCreateUIFontForLanguage(
        line.isBold ? .emphasizedSystem : .system, line.size, nil)
      let attributes: [NSAttributedString.Key: Any] = [
        NSAttributedString.Key(kCTFontAttributeName as String): font as Any,
        NSAttributedString.Key(kCTForegroundColorAttributeName as String): cgColor(line.color),
      ]
      let text = CTLineCreateWithAttributedString(
        NSAttributedString(string: line.text, attributes: attributes))
      let width = CTLineGetTypographicBounds(text, nil, nil, nil)
      let left = line.isCentered ? line.x - width / 2 : line.x
      // The scene counts down from the top to the baseline; Core Graphics counts up.
      context.textPosition = CGPoint(x: left, y: height - line.y)
      CTLineDraw(text, context)
    }
    return context.makeImage()
  }
}

/// A context drawing 32-bit BGRA, as the video's pixel buffers hold, into data or its own memory.
func bitmapContext(_ scene: VideoScene, data: UnsafeMutableRawPointer?, bytesPerRow: Int)
  -> CGContext?
{
  CGContext(
    data: data, width: scene.width, height: scene.height, bitsPerComponent: 8,
    bytesPerRow: bytesPerRow, space: CGColorSpace(name: CGColorSpace.sRGB)!,
    bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue
      | CGBitmapInfo.byteOrder32Little.rawValue)
}

/// A color written #rrggbb, or black if it is not one.
func cgColor(_ hex: String) -> CGColor {
  let digits = hex.hasPrefix("#") ? String(hex.dropFirst()) : hex
  guard digits.count == 6, let value = UInt32(digits, radix: 16) else {
    return CGColor(srgbRed: 0, green: 0, blue: 0, alpha: 1)
  }
  return CGColor(
    srgbRed: CGFloat((value >> 16) & 0xff) / 255, green: CGFloat((value >> 8) & 0xff) / 255,
    blue: CGFloat(value & 0xff) / 255, alpha: 1)
}
