package com.myfamilypal.feature.workouts.adapters.outbound.session

import android.Manifest
import android.annotation.SuppressLint
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.MediaPlayer
import android.net.Uri
import android.os.VibrationAttributes
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.work.CoroutineWorker
import androidx.work.ExistingWorkPolicy
import androidx.work.ForegroundInfo
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import com.myfamilypal.feature.workouts.R
import com.myfamilypal.feature.workouts.application.session.SessionUseCases
import com.myfamilypal.feature.workouts.domain.session.RestAlerts
import com.myfamilypal.feature.workouts.domain.session.RestState
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import dagger.hilt.EntryPoint
import dagger.hilt.InstallIn
import dagger.hilt.android.EntryPointAccessors
import dagger.hilt.components.SingletonComponent
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.launch
import java.time.Instant

/** What the persistent notification shows (ADR-0039): the workout, the exercise, the set and the rest count. */
data class OngoingSession(
    val memberId: String,
    val workoutName: String,
    val exerciseName: String,
    val setNumber: Int,
    val setTotal: Int,
    val restEndsAt: Instant?,
    val restTotalSeconds: Int,
    /** Paused by the person: no count and no end of the rest (RN-SAU-EXECUCAO-014). */
    val paused: Boolean = false,
)

/**
 * The session outside the screen on Android (RN-SAU-EXECUCAO-004/-005/-013, ADR-0039): a WorkManager worker promoted to
 * a `health` foreground service shows the persistent notification ("Treino em andamento" channel, silent) with the
 * system countdown and "Pular descanso" / "+15 s"; 3 s before the end it posts the "Descanso do treino" notification
 * and plays `rest-countdown.wav`. With the app in front the sound plays in the app. Always at the media volume, over the
 * music (ducked, not stopped), unless the person turned it off. Without ACTIVITY_RECOGNITION there is no foreground service: the worker only posts the notifications.
 */
class AndroidRestAlerts(private val context: Context) : RestAlerts {
    private val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    override fun permissionAsked() = prefs.getBoolean(KEY_ASKED, false)
    override fun markPermissionAsked() = prefs.edit().putBoolean(KEY_ASKED, true).apply()

    override fun restStarted(session: WorkoutSession, rest: RestState) {
        NotificationManagerCompat.from(context).cancel(REST_ID)
        ongoing.value = of(session, rest)
        WorkManager.getInstance(context).enqueueUniqueWork(WORK, ExistingWorkPolicy.KEEP, OneTimeWorkRequestBuilder<SessionForegroundWorker>().build())
    }

    override fun restCleared() {
        ongoing.value = ongoing.value?.copy(restEndsAt = null)
    }

    override fun paused(session: WorkoutSession) {
        val rest = session.rest
        if (rest == null) ongoing.value = ongoing.value?.copy(paused = session.paused)
        else if (session.paused) ongoing.value = of(session, rest) else restStarted(session, rest)
    }

    override fun soundOn() = soundOn(context)
    override fun setSound(on: Boolean) = prefs.edit().putBoolean(KEY_SOUND, on).apply()

    override fun appVisible(visible: Boolean) {
        inApp.value = visible
        // Back in the app, the panel "Descanso acabou" says what the notification said.
        if (visible) NotificationManagerCompat.from(context).cancel(REST_ID)
    }

    override fun countdown() {
        if (inApp.value && soundOn()) play(context)
    }

    override fun restFinished() {
        // Out of the app the notification of the rest vibrates (its channel).
        if (inApp.value) vibrate(context)
    }

    override fun sessionEnded() {
        ongoing.value = null
        WorkManager.getInstance(context).cancelUniqueWork(WORK)
        with(NotificationManagerCompat.from(context)) {
            cancel(ONGOING_ID)
            cancel(REST_ID)
        }
    }

    companion object {
        const val PREFS = "health.session"
        const val KEY_ASKED = "notification_permission_asked"
        const val KEY_SOUND = "rest_sound"
        const val WORK = "workout-session"
        const val CHANNEL_ONGOING = "workout_ongoing"
        /** Vibrates and shows the end of the rest. Silent: the sound plays by itself, so the person can turn it off. */
        const val CHANNEL_REST = "workout_rest_2"
        /** The channel of older builds, with a sound that followed the ringer. */
        private const val OLD_CHANNEL_REST = "workout_rest"
        const val ONGOING_ID = 3101
        const val REST_ID = 3102
        const val ACTION_SKIP = "com.myfamilypal.workouts.SKIP_REST"
        const val ACTION_PLUS = "com.myfamilypal.workouts.PLUS_15"
        const val EXTRA_MEMBER = "member"

        /** The session the notification follows (process-wide: the worker and the receiver read it). */
        val ongoing = MutableStateFlow<OngoingSession?>(null)
        val inApp = MutableStateFlow(false)

        fun of(s: WorkoutSession, rest: RestState?): OngoingSession {
            val index = rest?.exerciseIndex ?: s.current
            val e = s.exercises.getOrNull(index)
            val set = (rest?.setIndex ?: e?.pendingSet ?: 0) + 1
            return OngoingSession(s.memberId, s.workoutName, e?.item?.name.orEmpty(), set, e?.sets?.size ?: 0, rest?.endsAt?.takeIf { rest.paused == null }, rest?.totalSeconds ?: 0, paused = s.paused || rest?.paused != null)
        }

        fun soundOn(context: Context): Boolean = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getBoolean(KEY_SOUND, true)

        fun channels(context: Context) {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
            val nm = context.getSystemService(NotificationManager::class.java)
            nm.deleteNotificationChannel(OLD_CHANNEL_REST)
            nm.createNotificationChannel(NotificationChannel(CHANNEL_ONGOING, context.getString(R.string.session_channel_ongoing), NotificationManager.IMPORTANCE_LOW).apply { setSound(null, null) })
            nm.createNotificationChannel(
                NotificationChannel(CHANNEL_REST, context.getString(R.string.session_channel_rest), NotificationManager.IMPORTANCE_HIGH).apply {
                    setSound(null, null)
                    enableVibration(true)
                },
            )
        }

        private fun sound(context: Context): Uri = Uri.parse("android.resource://${context.packageName}/${R.raw.rest_countdown}")

        /**
         * rest-countdown.wav at the media volume, so it plays with the device in silent mode too (RN-SAU-EXECUCAO-013),
         * with transient ducking focus: the music keeps playing.
         */
        fun play(context: Context) {
            val am = context.getSystemService(AudioManager::class.java) ?: return
            val attrs = AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()
            val focus = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).setAudioAttributes(attrs).build()
            am.requestAudioFocus(focus)
            runCatching {
                MediaPlayer().apply {
                    setAudioAttributes(attrs)
                    setDataSource(context, sound(context))
                    setOnCompletionListener { it.release(); am.abandonAudioFocusRequest(focus) }
                    prepare()
                    start()
                }
            }.onFailure { am.abandonAudioFocusRequest(focus) }
        }

        /**
         * The end of the rest out of the app: the notification, which vibrates by its channel, and the sound. In silent
         * mode Android mutes the vibration of notifications, so the app vibrates by itself (RN-SAU-EXECUCAO-013).
         */
        @SuppressLint("MissingPermission")
        fun restEnded(context: Context, o: OngoingSession) {
            if (inApp.value || !canNotify(context)) return
            NotificationManagerCompat.from(context).notify(REST_ID, restDoneNotification(context, o))
            if (soundOn(context)) play(context)
            if (context.getSystemService(AudioManager::class.java)?.ringerMode == AudioManager.RINGER_MODE_SILENT) vibrate(context)
        }

        /** Vibrates as an alarm does: the person asked for it at the end of the rest, in silent mode too. */
        fun vibrate(context: Context) {
            val vibrator = if (Build.VERSION.SDK_INT >= 31) {
                context.getSystemService(VibratorManager::class.java)?.defaultVibrator
            } else {
                @Suppress("DEPRECATION") (context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator)
            }
            if (vibrator?.hasVibrator() != true) return
            val effect = VibrationEffect.createWaveform(longArrayOf(0, 250, 150, 250), -1)
            if (Build.VERSION.SDK_INT >= 33) {
                vibrator.vibrate(effect, VibrationAttributes.createForUsage(VibrationAttributes.USAGE_ALARM))
            } else {
                @Suppress("DEPRECATION") vibrator.vibrate(effect, AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build())
            }
        }

        private fun action(context: Context, action: String, memberId: String, code: Int): PendingIntent =
            PendingIntent.getBroadcast(
                context, code,
                Intent(context, RestActionReceiver::class.java).setAction(action).putExtra(EXTRA_MEMBER, memberId),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
            )

        private fun launch(context: Context): PendingIntent? = context.packageManager.getLaunchIntentForPackage(context.packageName)?.let {
            PendingIntent.getActivity(context, 0, it, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        }

        /** "Pullover com halter · Série 3 de 3" / "Descanso: 00:42 · Puxar 1", the countdown and the two actions. */
        fun ongoingNotification(context: Context, o: OngoingSession, now: Instant) = NotificationCompat.Builder(context, CHANNEL_ONGOING)
            .setSmallIcon(R.drawable.ic_stat_workout)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setSilent(true)
            .setCategory(NotificationCompat.CATEGORY_WORKOUT)
            .setContentIntent(launch(context))
            .setContentTitle(context.getString(R.string.health_join_dot, o.exerciseName, context.getString(R.string.session_set_of_total, o.setNumber.toString(), o.setTotal.toString())))
            .apply {
                val end = o.restEndsAt
                if (end != null && end.isAfter(now)) {
                    val left = ((end.toEpochMilli() - now.toEpochMilli() + 999) / 1000).toInt()
                    setContentText(context.getString(R.string.health_join_dot, context.getString(R.string.session_rest_remaining, "%02d:%02d".format(left / 60, left % 60)), o.workoutName))
                    setUsesChronometer(true)
                    setChronometerCountDown(true)
                    setWhen(end.toEpochMilli())
                    setShowWhen(true)
                    if (o.restTotalSeconds > 0) setProgress(o.restTotalSeconds, left.coerceAtMost(o.restTotalSeconds), false)
                    addAction(0, context.getString(R.string.session_skip_rest), action(context, ACTION_SKIP, o.memberId, 1))
                    addAction(0, context.getString(R.string.session_plus_seconds, "15"), action(context, ACTION_PLUS, o.memberId, 2))
                } else if (o.paused) {
                    setContentText(context.getString(R.string.health_join_dot, context.getString(R.string.session_paused), o.workoutName))
                } else {
                    setContentText(o.workoutName)
                }
            }
            .build()

        /** "Descanso acabou: série 3 de Pullover com halter", with the vibration of its channel. */
        fun restDoneNotification(context: Context, o: OngoingSession) = NotificationCompat.Builder(context, CHANNEL_REST)
            .setSmallIcon(R.drawable.ic_stat_workout)
            .setContentTitle(context.applicationInfo.loadLabel(context.packageManager))
            .setContentText(context.getString(R.string.session_rest_done_notification, o.setNumber.toString(), o.exerciseName))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setContentIntent(launch(context))
            .setAutoCancel(true)
            .build()

        fun canNotify(context: Context): Boolean = NotificationManagerCompat.from(context).areNotificationsEnabled() &&
            (Build.VERSION.SDK_INT < 33 || ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED)

        fun canRunInForeground(context: Context): Boolean =
            ContextCompat.checkSelfPermission(context, Manifest.permission.ACTIVITY_RECOGNITION) == PackageManager.PERMISSION_GRANTED
    }
}

/**
 * The session's long-running worker (ADR-0039): promoted to a `health` foreground service when allowed, it refreshes
 * the persistent notification every second and posts the end of the rest 3 s before zero. It ends with the session.
 */
class SessionForegroundWorker(context: Context, params: WorkerParameters) : CoroutineWorker(context, params) {
    @SuppressLint("MissingPermission")
    override suspend fun doWork(): Result {
        val ctx = applicationContext
        AndroidRestAlerts.channels(ctx)
        val nm = NotificationManagerCompat.from(ctx)
        // The process died and the worker came back without a session: what it had posted goes away too.
        val first = AndroidRestAlerts.ongoing.value ?: return Result.success().also { nm.cancel(AndroidRestAlerts.ONGOING_ID) }
        if (AndroidRestAlerts.canRunInForeground(ctx)) {
            runCatching {
                setForeground(ForegroundInfo(AndroidRestAlerts.ONGOING_ID, AndroidRestAlerts.ongoingNotification(ctx, first, Instant.now()), if (Build.VERSION.SDK_INT >= 30) ServiceInfo.FOREGROUND_SERVICE_TYPE_HEALTH else 0))
            }
        }
        var alertedFor: Instant? = null
        try {
            while (true) {
                val o = AndroidRestAlerts.ongoing.value ?: break
                val now = Instant.now()
                if (AndroidRestAlerts.canNotify(ctx)) nm.notify(AndroidRestAlerts.ONGOING_ID, AndroidRestAlerts.ongoingNotification(ctx, o, now))
                val end = o.restEndsAt
                if (end != null && end.toEpochMilli() - now.toEpochMilli() <= 3000 && alertedFor != end) {
                    alertedFor = end
                    AndroidRestAlerts.restEnded(ctx, o)
                }
                delay(1000)
            }
        } finally {
            // Also when the worker is cancelled between reading the session and posting: nothing stays behind.
            if (AndroidRestAlerts.ongoing.value == null) {
                nm.cancel(AndroidRestAlerts.ONGOING_ID)
                nm.cancel(AndroidRestAlerts.REST_ID)
            }
        }
        return Result.success()
    }
}

@EntryPoint
@InstallIn(SingletonComponent::class)
interface SessionEntryPoint {
    fun sessions(): SessionUseCases
}

/** "Pular descanso" and "+15 s" of the persistent notification, without opening the app. */
class RestActionReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val memberId = intent.getStringExtra(AndroidRestAlerts.EXTRA_MEMBER) ?: return
        val sessions = EntryPointAccessors.fromApplication(context.applicationContext, SessionEntryPoint::class.java).sessions()
        val pending = goAsync()
        CoroutineScope(SupervisorJob() + Dispatchers.Default).launch {
            try {
                val s = sessions.open(memberId) ?: return@launch
                when (intent.action) {
                    AndroidRestAlerts.ACTION_SKIP -> sessions.skipRest(s)
                    AndroidRestAlerts.ACTION_PLUS -> sessions.adjustRest(s, 15)
                }
            } finally {
                pending.finish()
            }
        }
    }
}
