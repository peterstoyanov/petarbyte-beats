package net.pstoyanov.beatvideo

import android.net.Uri
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File

/**
 * Encodes a beat as an upright MP4: the frames painted from the scene the app worked out, and the
 * beat's sound, rendered by the app as a WAV, laid under them.
 */
class BeatVideoModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("BeatVideo")

    AsyncFunction("render") { scene: VideoScene, audioUri: String, outputUri: String ->
      VideoEncoder(scene).write(audio = fileOf(audioUri), output = fileOf(outputUri))
    }
  }

  private fun fileOf(uri: String): File =
    File(Uri.parse(uri).path ?: throw IllegalArgumentException("Not a file: $uri"))
}
