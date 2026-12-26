package com.myfamilypal.core.designsystem.sound

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.MediaPlayer
import android.net.Uri
import com.myfamilypal.core.designsystem.R

/**
 * The two rest end sounds of the design system (05-design/design-system/sons, RN-SAU-EXECUCAO-013): three warning
 * pulses, one per second, and a long "rest complete" tone, 4 s in all. Classic (`rest-countdown.wav`) is the default;
 * Low (`rest-countdown-grave.wav`) is the lower one (RF-SAU-EXECUCAO-014). The workout session plays it 3 s before the
 * end of a rest; Preferências plays it once when the person picks it.
 */
object MfpRestSound {
    fun raw(low: Boolean): Int = if (low) R.raw.rest_countdown_grave else R.raw.rest_countdown

    /**
     * At the media volume, so it plays with the device in silent mode too, with transient ducking focus: the music keeps
     * playing.
     */
    fun play(context: Context, low: Boolean) {
        val am = context.getSystemService(AudioManager::class.java) ?: return
        val attrs = AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()
        val focus = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).setAudioAttributes(attrs).build()
        am.requestAudioFocus(focus)
        runCatching {
            MediaPlayer().apply {
                setAudioAttributes(attrs)
                setDataSource(context, Uri.parse("android.resource://${context.packageName}/${raw(low)}"))
                setOnCompletionListener { it.release(); am.abandonAudioFocusRequest(focus) }
                prepare()
                start()
            }
        }.onFailure { am.abandonAudioFocusRequest(focus) }
    }
}
