import ExpoModulesCore

/// Encodes a beat as an upright MP4: the frames painted from the scene the app worked out, and
/// the beat's sound, rendered by the app as a WAV, laid under them.
public class BeatVideoModule: Module {
  public func definition() -> ModuleDefinition {
    Name("BeatVideo")

    AsyncFunction("render") { (scene: VideoScene, audioUri: URL, outputUri: URL) async throws in
      try await VideoWriter(scene: scene).write(audio: audioUri, to: outputUri)
    }
  }
}
