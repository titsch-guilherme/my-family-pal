package com.myfamilypal.feature.workouts.adapters

import android.content.res.Resources
import androidx.annotation.StringRes
import com.myfamilypal.feature.workouts.R
import com.myfamilypal.feature.workouts.domain.TimerMode
import com.myfamilypal.feature.workouts.domain.session.TimerPhase
import com.myfamilypal.feature.workouts.domain.session.TimerReading

// The time of a set as it is shown (RN-SAU-EXECUCAO-017), for the screens and the notification.

/** "0:18", "12:46", "1:05:00": the digits of a clock. */
internal fun clockDigits(seconds: Int): String {
    val h = seconds / 3600
    val m = (seconds % 3600) / 60
    val s = seconds % 60
    return if (h > 0) "%d:%02d:%02d".format(h, m, s) else "%d:%02d".format(m, s)
}

/** "45 s" below 1 min, "1:30", and "1:05:00" from 1 h. */
internal fun setTime(resources: Resources, seconds: Int): String =
    if (seconds < 60) resources.getString(R.string.session_seconds, seconds.toString()) else clockDigits(seconds)

/**
 * The time as its field shows it. The view models have no resources, and the unit of the seconds is the same in every
 * language of the catalog (`session.seconds`).
 */
internal fun fieldTime(seconds: Int): String = if (seconds < 60) "$seconds s" else clockDigits(seconds)

/** Text of the main action while the clock of a set runs. */
@StringRes
internal fun clockAction(reading: TimerReading): Int = when {
    reading.phase != TimerPhase.Run -> R.string.session_start_now
    reading.onFirstSide -> R.string.session_switch_sides_now
    reading.timer.mode == TimerMode.Countdown -> R.string.session_stop_and_log
    else -> R.string.session_finish_set
}
