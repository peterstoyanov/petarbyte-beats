package net.pstoyanov.beatvideo

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface

/** Paints the frames: the background and the text once, then each frame's squares over them. */
class ScenePainter(private val scene: VideoScene) {
  private val still: Bitmap = paintStill()
  private val cellPaint = Paint(Paint.ANTI_ALIAS_FLAG)
  private val rest = colorOf(scene.colors.rest)
  private val restPlaying = colorOf(scene.colors.restPlaying)
  private val hit = colorOf(scene.colors.hit)
  private val loudHit = colorOf(scene.colors.loudHit)
  private val hitPlaying = colorOf(scene.colors.hitPlaying)
  private val rect = RectF()

  /** Paints the frame in which the step given plays, or none does, onto the bitmap. */
  fun paint(frame: Bitmap, stepPlaying: Int?) {
    val canvas = Canvas(frame)
    canvas.drawBitmap(still, 0f, 0f, null)
    val size = scene.cellSize.toFloat()
    for (index in scene.cellX.indices) {
      val value = scene.cellValue[index]
      val isPlaying = scene.cellStep[index] == stepPlaying
      val pop = if (isPlaying && value > 0) size * POP_SHARE else 0f
      val left = scene.cellX[index].toFloat() - pop
      val top = scene.cellY[index].toFloat() - pop
      rect.set(left, top, left + size + 2 * pop, top + size + 2 * pop)
      cellPaint.color =
        when {
          value == 0 && !isPlaying -> rest
          value == 0 -> restPlaying
          isPlaying -> hitPlaying
          value == 2 -> loudHit
          else -> hit
        }
      val corner = rect.width() * CORNER_SHARE
      canvas.drawRoundRect(rect, corner, corner, cellPaint)
    }
  }

  private fun paintStill(): Bitmap {
    val bitmap = Bitmap.createBitmap(scene.width, scene.height, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)
    canvas.drawColor(colorOf(scene.background))
    for (line in scene.texts) {
      val paint =
        Paint(Paint.ANTI_ALIAS_FLAG).apply {
          color = colorOf(line.color)
          textSize = line.size.toFloat()
          typeface = if (line.isBold) Typeface.DEFAULT_BOLD else Typeface.DEFAULT
          textAlign = if (line.isCentered) Paint.Align.CENTER else Paint.Align.LEFT
        }
      canvas.drawText(line.text, line.x.toFloat(), line.y.toFloat(), paint)
    }
    return bitmap
  }

  private companion object {
    /** A hit pops out of its square while its step plays. */
    const val POP_SHARE = 0.12f
    const val CORNER_SHARE = 0.18f

    /** A color written #rrggbb, or black if it is not one. */
    fun colorOf(hex: String): Int =
      try {
        Color.parseColor(hex)
      } catch (_: IllegalArgumentException) {
        Color.BLACK
      }
  }
}
