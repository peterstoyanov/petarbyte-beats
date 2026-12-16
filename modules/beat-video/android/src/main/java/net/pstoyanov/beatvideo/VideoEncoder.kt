package net.pstoyanov.beatvideo

import android.graphics.Bitmap
import android.media.Image
import android.media.MediaCodec
import android.media.MediaCodecInfo
import android.media.MediaFormat
import android.media.MediaMuxer
import java.io.File
import java.nio.ByteBuffer
import java.nio.ByteOrder

/**
 * Writes a scene as H.264 frames and a WAV as AAC sound into one MP4. The sound is encoded first
 * and held in memory, a few hundred kilobytes for a short video, so the muxer can start once the
 * frames' format is known and take both.
 */
class VideoEncoder(private val scene: VideoScene) {
  fun write(audio: File, output: File) {
    require(scene.width > 0 && scene.height > 0 && scene.seconds > 0 && scene.framesPerSecond > 0) {
      "The video's scene has no size or no length."
    }
    val sound = encodeSound(readWav(audio))
    output.delete()
    val muxer = MediaMuxer(output.path, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4)
    try {
      encodeFrames(muxer, sound)
      muxer.stop()
    } finally {
      muxer.release()
    }
  }

  // region Frames

  private fun encodeFrames(muxer: MediaMuxer, sound: EncodedSound) {
    val format =
      MediaFormat.createVideoFormat(VIDEO_MIME, scene.width, scene.height).apply {
        setInteger(
          MediaFormat.KEY_COLOR_FORMAT,
          MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420Flexible,
        )
        setInteger(MediaFormat.KEY_BIT_RATE, VIDEO_BIT_RATE)
        setInteger(MediaFormat.KEY_FRAME_RATE, scene.framesPerSecond)
        setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, 1)
      }
    val codec = MediaCodec.createEncoderByType(VIDEO_MIME)
    var videoTrack = -1
    val output =
      Drain(
        onFormat = { videoFormat ->
          val soundTrack = muxer.addTrack(sound.format)
          videoTrack = muxer.addTrack(videoFormat)
          muxer.start()
          for (sample in sound.samples) {
            muxer.writeSampleData(soundTrack, ByteBuffer.wrap(sample.bytes), sample.info)
          }
        },
        onSample = { buffer, info -> muxer.writeSampleData(videoTrack, buffer, info) },
      )
    try {
      codec.configure(format, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE)
      codec.start()
      val painter = ScenePainter(scene)
      val frame = Bitmap.createBitmap(scene.width, scene.height, Bitmap.Config.ARGB_8888)
      val pixels = IntArray(scene.width * scene.height)
      val frameCount = Math.ceil(scene.seconds * scene.framesPerSecond).toInt()
      var next = 0
      while (next < frameCount) {
        val index = codec.dequeueInputBuffer(TIMEOUT_US)
        if (index >= 0) {
          val seconds = next.toDouble() / scene.framesPerSecond
          painter.paint(frame, scene.stepPlaying(seconds))
          frame.getPixels(pixels, 0, scene.width, 0, 0, scene.width, scene.height)
          val image = codec.getInputImage(index) ?: error("The encoder gave no image to fill.")
          fillYuv(image, pixels)
          val bytes = scene.width * scene.height * 3 / 2
          codec.queueInputBuffer(index, 0, bytes, microsOf(seconds), 0)
          next++
        }
        output.drain(codec, isEnding = false)
      }
      endInput(codec, microsOf(frameCount.toDouble() / scene.framesPerSecond))
      output.drain(codec, isEnding = true)
    } finally {
      codec.stop()
      codec.release()
    }
  }

  /**
   * The frame's colors as YUV 4:2:0 (BT.601, video range), written plane by plane as the encoder
   * lays them out. Each color pair takes the color of the top-left pixel of its square.
   */
  private fun fillYuv(image: Image, argb: IntArray) {
    val (luma, blue, red) = image.planes
    val width = scene.width
    for (row in 0 until scene.height) {
      for (column in 0 until width) {
        val pixel = argb[row * width + column]
        val r = (pixel shr 16) and 0xff
        val g = (pixel shr 8) and 0xff
        val b = pixel and 0xff
        val y = ((66 * r + 129 * g + 25 * b + 128) shr 8) + 16
        luma.buffer.put(row * luma.rowStride + column * luma.pixelStride, y.toByte())
      }
    }
    for (row in 0 until scene.height / 2) {
      for (column in 0 until width / 2) {
        val pixel = argb[2 * row * width + 2 * column]
        val r = (pixel shr 16) and 0xff
        val g = (pixel shr 8) and 0xff
        val b = pixel and 0xff
        val u = ((-38 * r - 74 * g + 112 * b + 128) shr 8) + 128
        val v = ((112 * r - 94 * g - 18 * b + 128) shr 8) + 128
        blue.buffer.put(row * blue.rowStride + column * blue.pixelStride, u.toByte())
        red.buffer.put(row * red.rowStride + column * red.pixelStride, v.toByte())
      }
    }
  }

  // endregion

  // region Sound

  private class Pcm(val bytes: ByteArray, val start: Int, val end: Int, val sampleRate: Int, val channels: Int)

  private class Sample(val bytes: ByteArray, val info: MediaCodec.BufferInfo)

  private class EncodedSound(val format: MediaFormat, val samples: List<Sample>)

  /** The 16-bit PCM in a WAV file: the one the app writes, or any like it. */
  private fun readWav(file: File): Pcm {
    val bytes = file.readBytes()
    val header = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN)
    require(bytes.size >= WAV_HEADER && String(bytes, 0, 4) == "RIFF") { "Not a WAV file." }
    var offset = WAV_HEADER_START
    var sampleRate = 0
    var channels = 0
    while (offset + CHUNK_HEADER <= bytes.size) {
      val id = String(bytes, offset, 4)
      val size = header.getInt(offset + 4)
      val body = offset + CHUNK_HEADER
      when (id) {
        "fmt " -> {
          channels = header.getShort(body + 2).toInt()
          sampleRate = header.getInt(body + 4)
          require(header.getShort(body + 14).toInt() == 16) { "Only 16-bit WAV is read." }
        }
        "data" -> return Pcm(bytes, body, minOf(bytes.size, body + size), sampleRate, channels)
      }
      offset = body + size + (size and 1)
    }
    error("The WAV file holds no sound.")
  }

  private fun encodeSound(pcm: Pcm): EncodedSound {
    val format =
      MediaFormat.createAudioFormat(AUDIO_MIME, pcm.sampleRate, pcm.channels).apply {
        setInteger(MediaFormat.KEY_AAC_PROFILE, MediaCodecInfo.CodecProfileLevel.AACObjectLC)
        setInteger(MediaFormat.KEY_BIT_RATE, AUDIO_BIT_RATE)
        setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, AUDIO_INPUT_BYTES)
      }
    val codec = MediaCodec.createEncoderByType(AUDIO_MIME)
    val samples = mutableListOf<Sample>()
    var outputFormat: MediaFormat? = null
    val output =
      Drain(
        onFormat = { outputFormat = it },
        onSample = { buffer, info ->
          val bytes = ByteArray(info.size)
          buffer.get(bytes)
          val copy = MediaCodec.BufferInfo().apply { set(0, info.size, info.presentationTimeUs, info.flags) }
          samples += Sample(bytes, copy)
        },
      )
    try {
      codec.configure(format, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE)
      codec.start()
      val frameBytes = 2 * pcm.channels
      var offset = pcm.start
      while (offset < pcm.end) {
        val index = codec.dequeueInputBuffer(TIMEOUT_US)
        if (index >= 0) {
          val buffer = codec.getInputBuffer(index) ?: error("The encoder gave no buffer to fill.")
          buffer.clear()
          val length = minOf(buffer.remaining(), pcm.end - offset) / frameBytes * frameBytes
          buffer.put(pcm.bytes, offset, length)
          val frames = (offset - pcm.start) / frameBytes
          codec.queueInputBuffer(index, 0, length, frames * 1_000_000L / pcm.sampleRate, 0)
          offset += length
        }
        output.drain(codec, isEnding = false)
      }
      endInput(codec, (pcm.end - pcm.start) / frameBytes * 1_000_000L / pcm.sampleRate)
      output.drain(codec, isEnding = true)
    } finally {
      codec.stop()
      codec.release()
    }
    return EncodedSound(outputFormat ?: error("The sound encoder gave no format."), samples)
  }

  // endregion

  /** Takes what an encoder has made: its format once, then each sample, until it is empty. */
  private class Drain(
    private val onFormat: (MediaFormat) -> Unit,
    private val onSample: (ByteBuffer, MediaCodec.BufferInfo) -> Unit,
  ) {
    private val info = MediaCodec.BufferInfo()

    /** Takes what is ready, or with isEnding everything, up to the end of the stream. */
    fun drain(codec: MediaCodec, isEnding: Boolean) {
      while (true) {
        val index = codec.dequeueOutputBuffer(info, TIMEOUT_US)
        when {
          index == MediaCodec.INFO_TRY_AGAIN_LATER -> if (!isEnding) return
          index == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED -> onFormat(codec.outputFormat)
          index >= 0 -> {
            val buffer = codec.getOutputBuffer(index) ?: error("The encoder gave no output.")
            val isConfig = info.flags and MediaCodec.BUFFER_FLAG_CODEC_CONFIG != 0
            if (!isConfig && info.size > 0) {
              buffer.position(info.offset)
              buffer.limit(info.offset + info.size)
              onSample(buffer, info)
            }
            codec.releaseOutputBuffer(index, false)
            if (info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0) return
          }
        }
      }
    }
  }

  private fun endInput(codec: MediaCodec, atMicros: Long) {
    while (true) {
      val index = codec.dequeueInputBuffer(TIMEOUT_US)
      if (index >= 0) {
        codec.queueInputBuffer(index, 0, 0, atMicros, MediaCodec.BUFFER_FLAG_END_OF_STREAM)
        return
      }
    }
  }

  private companion object {
    const val VIDEO_MIME = MediaFormat.MIMETYPE_VIDEO_AVC
    const val AUDIO_MIME = MediaFormat.MIMETYPE_AUDIO_AAC
    /** About 8 Mbit/s: crisp at 1080 by 1920 for a picture this plain. */
    const val VIDEO_BIT_RATE = 8_000_000
    const val AUDIO_BIT_RATE = 192_000
    const val AUDIO_INPUT_BYTES = 16_384
    const val TIMEOUT_US = 10_000L
    const val WAV_HEADER = 44
    /** The chunks of a WAV start after "RIFF", its size and "WAVE". */
    const val WAV_HEADER_START = 12
    const val CHUNK_HEADER = 8

    fun microsOf(seconds: Double): Long = (seconds * 1_000_000).toLong()
  }
}
