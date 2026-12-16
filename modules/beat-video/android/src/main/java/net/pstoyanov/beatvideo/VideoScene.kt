package net.pstoyanov.beatvideo

import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

/** A line of text, drawn the same every frame. See VideoScene in src/domain/export/videoScene.ts. */
class VideoText : Record {
  @Field val text: String = ""
  @Field val x: Double = 0.0
  @Field val y: Double = 0.0
  @Field val size: Double = 0.0
  @Field val color: String = "#ffffff"
  @Field val isBold: Boolean = false
  @Field val isCentered: Boolean = false
}

class VideoColors : Record {
  @Field val rest: String = "#000000"
  @Field val restPlaying: String = "#000000"
  @Field val hit: String = "#ffffff"
  @Field val loudHit: String = "#ffffff"
  @Field val hitPlaying: String = "#ffffff"
}

/** What the frames of the video draw, as the app worked it out. */
class VideoScene : Record {
  @Field val width: Int = 0
  @Field val height: Int = 0
  @Field val framesPerSecond: Int = 30
  @Field val seconds: Double = 0.0
  @Field val leadInSeconds: Double = 0.0
  @Field val stepSeconds: Double = 0.0
  @Field val loopSteps: Int = 1
  @Field val playingSeconds: Double = 0.0
  @Field val background: String = "#000000"
  @Field val texts: List<VideoText> = emptyList()
  @Field val cellX: List<Double> = emptyList()
  @Field val cellY: List<Double> = emptyList()
  @Field val cellStep: List<Int> = emptyList()
  @Field val cellValue: List<Int> = emptyList()
  @Field val cellSize: Double = 0.0
  @Field val colors: VideoColors = VideoColors()

  /** The step of the loop playing at a time, or null before the first and once the steps end. */
  fun stepPlaying(atSeconds: Double): Int? {
    val sincePlaying = atSeconds - leadInSeconds
    if (sincePlaying < 0 || sincePlaying >= playingSeconds || stepSeconds <= 0 || loopSteps <= 0) {
      return null
    }
    return (sincePlaying / stepSeconds).toInt() % loopSteps
  }
}
