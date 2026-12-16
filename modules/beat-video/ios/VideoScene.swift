import ExpoModulesCore

/// A line of text, drawn the same every frame. See VideoScene in src/domain/export/videoScene.ts.
struct VideoText: Record {
  @Field var text: String = ""
  @Field var x: Double = 0
  @Field var y: Double = 0
  @Field var size: Double = 0
  @Field var color: String = "#ffffff"
  @Field var isBold: Bool = false
  @Field var isCentered: Bool = false
}

struct VideoColors: Record {
  @Field var rest: String = "#000000"
  @Field var restPlaying: String = "#000000"
  @Field var hit: String = "#ffffff"
  @Field var loudHit: String = "#ffffff"
  @Field var hitPlaying: String = "#ffffff"
}

/// What the frames of the video draw, as the app worked it out.
struct VideoScene: Record {
  @Field var width: Int = 0
  @Field var height: Int = 0
  @Field var framesPerSecond: Int = 30
  @Field var seconds: Double = 0
  @Field var leadInSeconds: Double = 0
  @Field var stepSeconds: Double = 0
  @Field var loopSteps: Int = 1
  @Field var playingSeconds: Double = 0
  @Field var background: String = "#000000"
  @Field var texts: [VideoText] = []
  @Field var cellX: [Double] = []
  @Field var cellY: [Double] = []
  @Field var cellStep: [Int] = []
  @Field var cellValue: [Int] = []
  @Field var cellSize: Double = 0
  @Field var colors: VideoColors = VideoColors()

  /// The step of the loop playing at a time, or nil before the first and once the steps end.
  func stepPlaying(at seconds: Double) -> Int? {
    let sincePlaying = seconds - leadInSeconds
    guard sincePlaying >= 0, sincePlaying < playingSeconds, stepSeconds > 0, loopSteps > 0 else {
      return nil
    }
    return Int(sincePlaying / stepSeconds) % loopSteps
  }
}
