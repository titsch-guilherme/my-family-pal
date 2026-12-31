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
import android.media.AudioManager
import android.os.VibrationAttributes
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.view.accessibility.AccessibilityManager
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
import com.myfamilypal.core.designsystem.sound.MfpRestSound
import com.myfamilypal.core.navigation.RestSound
import com.myfamilypal.core.navigation.RestSoundInUse
import com.myfamilypal.feature.workouts.R
import com.myfamilypal.feature.workouts.application.session.SessionUseCases
import com.myfamilypal.feature.workouts.domain.session.RestAlerts
import com.myfamilypal.feature.workouts.domain.session.RestState
import com.myfamilypal.feature.workouts.domain.session.SetTimer
import com.myfamilypal.feature.workouts.domain.session.SetTimers
import com.myfamilypal.feature.workouts.domain.session.TimerCue
import com.myfamilypal.feature.workouts.domain.session.TimerPhase
import com.myfamilypal.feature.workouts.domain.session.TimerReading
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import com.myfamilypal.feature.workouts.domain.TimerMode
import com.myfamilypal.feature.workouts.adapters.clockAction
import com.myfamilypal.feature.workouts.adapters.clockDigits
import com.myfamilypal.feature.workouts.adapters.setTime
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
    /** The clock of a set done by time, instead of a rest (RF-SAU-EXECUCAO-016). */
    val timer: SetTimer? = null,
    /** The clock of a set still running behind the rest of another exercise: it comes back when the rest is over. */
    val behind: OngoingSession? = null,
) {
    /** What the clock of the set, shown or behind the rest, belongs to. */
    val clock: OngoingSession? get() = if (timer != null) this else behind

    /** What to show at [now]: with the rest over, the clock that was behind it. */
    fun at(now: Instant): OngoingSession = behind?.takeIf { !paused && restEndsAt?.isAfter(now) != true } ?: this
}

/**
 * The session outside the screen on Android (RN-SAU-EXECUCAO-004/-005/-013, ADR-0039): a WorkManager worker promoted to
 * a `health` foreground service shows the persistent notification ("Treino em andamento" channel, silent) with the
 * system countdown and "Pular descanso" / "+15 s"; 3 s before the end it posts the "Descanso do treino" notification
 * and plays the rest end sound of the account (`rest-countdown.wav`, Classic, or `rest-countdown-grave.wav`, Low:
 * three pulses and the long final tone, 4 s, RF-SAU-EXECUCAO-014). With the app in front the sound plays in the app. Always at the media volume, over the
 * music (ducked, not stopped), unless the person turned it off. Without ACTIVITY_RECOGNITION there is no foreground service: the worker only posts the notifications.
 */
class AndroidRestAlerts(private val context: Context) : RestAlerts {
    private val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    override fun permissionAsked() = prefs.getBoolean(KEY_ASKED, false)
    override fun markPermissionAsked() = prefs.edit().putBoolean(KEY_ASKED, true).apply()

    override fun restStarted(session: WorkoutSession, rest: RestState) {
        follow(of(session, rest))
    }

    /** The worker shows [o] until the session ends; what was said about the rest or the set before goes away. */
    private fun follow(o: OngoingSession) {
        NotificationManagerCompat.from(context).cancel(REST_ID)
        ongoing.value = o
        WorkManager.getInstance(context).enqueueUniqueWork(WORK, ExistingWorkPolicy.KEEP, OneTimeWorkRequestBuilder<SessionForegroundWorker>().build())
    }

    override fun timerChanged(session: WorkoutSession) {
        val o = of(session, rest = null)
        if (session.timer != null) follow(o) else ongoing.value = o
    }

    override fun restCleared() {
        ongoing.value = ongoing.value?.let { it.behind ?: it.copy(restEndsAt = null) }
    }

    override fun paused(session: WorkoutSession) {
        val rest = session.rest
        // Paused, the clock shows, with its "Retomar"; back to work, the rest of another exercise shows in front of it.
        if (session.timer != null && (session.paused || rest == null)) timerChanged(session)
        else if (rest == null) ongoing.value = ongoing.value?.copy(paused = session.paused)
        else if (session.paused) ongoing.value = of(session, rest) else restStarted(session, rest)
    }

    override fun soundOn() = soundOn(context)
    override fun setSound(on: Boolean) {
        prefs.edit().putBoolean(KEY_SOUND, on).apply()
        if (!on) MfpRestSound.stop()
    }

    override fun appVisible(visible: Boolean) {
        inApp.value = visible
        // Back in the app, the panel "Descanso acabou" says what the notification said.
        if (visible) NotificationManagerCompat.from(context).cancel(REST_ID)
    }

    override fun countdown() {
        if (inApp.value && soundOn()) play(context)
    }

    override fun silence() {
        MfpRestSound.stop()
        // Out of the app the notice comes with the sound, 3 s early: it would say that the rest is over.
        NotificationManagerCompat.from(context).cancel(REST_ID)
    }

    override fun restFinished() {
        // Out of the app the notification of the rest vibrates (its channel).
        if (inApp.value) vibrate(context)
    }

    override fun sessionEnded() {
        ongoing.value = null
        MfpRestSound.stop()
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
        const val ACTION_TIMER_NEXT = "com.myfamilypal.workouts.TIMER_NEXT"
        const val ACTION_TIMER_PAUSE = "com.myfamilypal.workouts.TIMER_PAUSE"
        const val ACTION_PLUS = "com.myfamilypal.workouts.PLUS_15"
        const val EXTRA_MEMBER = "member"

        /** The session the notification follows (process-wide: the worker and the receiver read it). */
        val ongoing = MutableStateFlow<OngoingSession?>(null)
        val inApp = MutableStateFlow(false)

        fun of(s: WorkoutSession, rest: RestState?): OngoingSession {
            val timer = s.timer.takeIf { rest == null }
            val index = rest?.exerciseIndex ?: timer?.exercise ?: s.current
            val e = s.exercises.getOrNull(index)
            val set = (rest?.setIndex ?: timer?.set ?: e?.pendingSet ?: 0) + 1
            return OngoingSession(s.memberId, s.workoutName, e?.item?.name.orEmpty(), set, e?.sets?.size ?: 0, rest?.endsAt?.takeIf { rest.paused == null }, rest?.totalSeconds ?: 0, paused = s.paused || rest?.paused != null || timer?.paused != null, timer = timer, behind = if (rest != null && s.timer != null) of(s, null) else null)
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

        /**
         * The rest end sound (design system, `MfpRestSound`) at the media volume, over the music. Without `which`, the
         * sound of the account (RF-SAU-EXECUCAO-014).
         */
        fun play(context: Context, which: RestSound = RestSoundInUse.current) = MfpRestSound.play(context, low = which == RestSound.Low)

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

        /** A screen reader that moves a focus over the screen, as TalkBack. */
        fun readerOn(context: Context): Boolean = context.getSystemService(AccessibilityManager::class.java)?.isTouchExplorationEnabled == true

        /**
         * What [ongoingNotification] shows for a screen reader, less the seconds: posting it again with the same content
         * takes the focus of TalkBack out of its buttons (DIV-2630).
         */
        fun contentForReader(o: OngoingSession, now: Instant): Any {
            val reading = o.timer?.let { SetTimers.read(it, now) }
            return listOf(o, o.restEndsAt?.isAfter(now), reading?.phase, reading?.targetReached, reading?.let(::clockAction))
        }

        /**
         * "Pullover com halter · Série 3 de 3" / "Descanso: 00:42 · Puxar 1", the countdown and the two actions. For a
         * [reader] the text and the bar do not count: the chronometer of the system, in the same notification, does.
         */
        fun ongoingNotification(context: Context, o: OngoingSession, now: Instant, reader: Boolean = false) = NotificationCompat.Builder(context, CHANNEL_ONGOING)
            .setSmallIcon(R.drawable.ic_stat_workout)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setSilent(true)
            .setCategory(NotificationCompat.CATEGORY_WORKOUT)
            .setContentIntent(launch(context))
            .setContentTitle(context.getString(R.string.health_join_dot, o.exerciseName, context.getString(R.string.session_set_of_total, o.setNumber.toString(), o.setTotal.toString())))
            .apply {
                val end = o.restEndsAt
                if (o.timer != null) timer(context, o, SetTimers.read(o.timer, now), reader)
                else if (end != null && end.isAfter(now)) {
                    val left = ((end.toEpochMilli() - now.toEpochMilli() + 999) / 1000).toInt()
                    val rest = if (reader) context.getString(R.string.session_rest) else context.getString(R.string.session_rest_remaining, "%02d:%02d".format(left / 60, left % 60))
                    setContentText(context.getString(R.string.health_join_dot, rest, o.workoutName))
                    setUsesChronometer(true)
                    setChronometerCountDown(true)
                    setWhen(end.toEpochMilli())
                    setShowWhen(true)
                    if (o.restTotalSeconds > 0 && !reader) setProgress(o.restTotalSeconds, left.coerceAtMost(o.restTotalSeconds), false)
                    addAction(0, context.getString(R.string.session_skip_rest), action(context, ACTION_SKIP, o.memberId, 1))
                    addAction(0, context.getString(R.string.session_plus_seconds, "15"), action(context, ACTION_PLUS, o.memberId, 2))
                } else if (o.paused) {
                    setContentText(context.getString(R.string.health_join_dot, context.getString(R.string.session_paused), o.workoutName))
                } else {
                    setContentText(o.workoutName)
                }
            }
            .build()

        /** "12:46 de 20:00 · Cardio e core", the system chronometer, the part of the target and the two actions of the clock. */
        private fun NotificationCompat.Builder.timer(context: Context, o: OngoingSession, reading: TimerReading, reader: Boolean) {
            val timer = reading.timer
            val counting = reading.phase == TimerPhase.Run
            val target = timer.targetSeconds
            val text = when {
                timer.paused != null -> context.getString(R.string.session_set_paused)
                reading.phase == TimerPhase.Prepare -> context.getString(R.string.session_get_ready)
                reading.phase == TimerPhase.Switch -> context.getString(R.string.session_switch_sides)
                reader && target == null -> null
                reader && reading.targetReached -> context.getString(R.string.session_set_target_reached, setTime(context.resources, target!!))
                reader -> context.getString(R.string.session_set_target, setTime(context.resources, target!!))
                target == null -> clockDigits(reading.seconds)
                else -> context.getString(R.string.session_time_of_target, clockDigits(reading.seconds), setTime(context.resources, target))
            }
            setContentText(if (text == null) o.workoutName else context.getString(R.string.health_join_dot, text, o.workoutName))
            if (counting && target != null && !reader) setProgress(PROGRESS_STEPS, (reading.fraction * PROGRESS_STEPS).toInt(), false)
            if (counting && timer.paused == null) {
                val down = timer.mode == TimerMode.Countdown
                setUsesChronometer(true)
                setChronometerCountDown(down)
                setWhen(timer.startedAt.toEpochMilli() + if (down) (target ?: 0) * 1000L else 0L)
                setShowWhen(true)
            }
            addAction(0, context.getString(clockAction(reading)), action(context, ACTION_TIMER_NEXT, o.memberId, 3))
            if (counting) addAction(0, context.getString(if (timer.paused != null) R.string.session_resume else R.string.session_pause), action(context, ACTION_TIMER_PAUSE, o.memberId, 4))
        }

        /**
         * What the clock of a set signals out of the app (RN-SAU-EXECUCAO-013, -017): the sound of the last 3 s, the
         * vibration at zero, and "Alvo de 20:00 alcançado" with both.
         */
        fun timerSignal(context: Context, o: OngoingSession, cue: TimerCue.Kind) {
            if (inApp.value) return
            when (cue) {
                TimerCue.Kind.Ending -> if (soundOn(context)) play(context)
                TimerCue.Kind.Zero -> vibrate(context)
                TimerCue.Kind.Target -> {
                    if (soundOn(context)) play(context)
                    vibrate(context)
                    val target = o.timer?.targetSeconds ?: return
                    alert(context, context.getString(R.string.health_join_dot, o.exerciseName, context.getString(R.string.session_set_target_reached, setTime(context.resources, target))))
                }
            }
        }

        /** "Tempo! Série 1 de Prancha registrada." */
        fun timerEnded(context: Context, o: OngoingSession) {
            if (!inApp.value) alert(context, context.getString(R.string.session_set_time_up_notification, o.setNumber.toString(), o.exerciseName))
        }

        @SuppressLint("MissingPermission")
        private fun alert(context: Context, text: String) {
            if (canNotify(context)) NotificationManagerCompat.from(context).notify(REST_ID, alertNotification(context, text))
        }

        private const val PROGRESS_STEPS = 1000

        /** "Descanso acabou: série 3 de Pullover com halter", with the vibration of its channel. */
        fun restDoneNotification(context: Context, o: OngoingSession) =
            alertNotification(context, context.getString(R.string.session_rest_done_notification, o.setNumber.toString(), o.exerciseName))

        fun alertNotification(context: Context, text: String) = NotificationCompat.Builder(context, CHANNEL_REST)
            .setSmallIcon(R.drawable.ic_stat_workout)
            .setContentTitle(context.applicationInfo.loadLabel(context.packageManager))
            .setContentText(text)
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
 * the persistent notification every second, or only when it changes for who uses a screen reader, and posts the end of the rest 3 s before zero. It ends with the session.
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
                setForeground(ForegroundInfo(AndroidRestAlerts.ONGOING_ID, AndroidRestAlerts.ongoingNotification(ctx, first, Instant.now(), AndroidRestAlerts.readerOn(ctx)), if (Build.VERSION.SDK_INT >= 30) ServiceInfo.FOREGROUND_SERVICE_TYPE_HEALTH else 0))
            }
        }
        var alertedFor: Instant? = null
        var signalled: String? = null
        var readerSaw: Any? = null
        val sessions = lazy { EntryPointAccessors.fromApplication(ctx, SessionEntryPoint::class.java).sessions() }
        try {
            while (true) {
                val o = AndroidRestAlerts.ongoing.value ?: break
                val now = Instant.now()
                if (AndroidRestAlerts.canNotify(ctx)) {
                    val reader = AndroidRestAlerts.readerOn(ctx)
                    val content = if (reader) AndroidRestAlerts.contentForReader(o, now) else null
                    // Swiped away (Android 14) or cleared with the permission, it comes back, as it does without a reader.
                    if (content == null || content != readerSaw || nm.activeNotifications.none { it.id == AndroidRestAlerts.ONGOING_ID }) nm.notify(AndroidRestAlerts.ONGOING_ID, AndroidRestAlerts.ongoingNotification(ctx, o, now, reader))
                    readerSaw = content
                }
                val end = o.restEndsAt
                if (end != null && end.toEpochMilli() - now.toEpochMilli() <= 3000 && alertedFor != end) {
                    alertedFor = end
                    AndroidRestAlerts.restEnded(ctx, o)
                }
                val clock = o.clock
                val cue = clock?.timer?.let { SetTimers.cue(it, now) }
                if (clock != null && cue != null && cue.id != signalled) AndroidRestAlerts.timerSignal(ctx, clock, cue.kind)
                signalled = cue?.id
                // With the execution on screen the set is logged there.
                if (clock?.timer != null && !AndroidRestAlerts.inApp.value && SetTimers.read(clock.timer, now).finished != null) {
                    val logged = sessions.value.open(o.memberId)?.let { sessions.value.tick(it) }
                    if (logged != null && logged.timer == null) AndroidRestAlerts.timerEnded(ctx, clock)
                }
                // The rest is over, and its notice given: the clock behind it shows again.
                AndroidRestAlerts.ongoing.compareAndSet(o, o.at(now))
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

/** "Pular descanso", "+15 s" and the actions of the clock of a set in the persistent notification, without opening the app. */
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
                    AndroidRestAlerts.ACTION_TIMER_NEXT -> sessions.nextOfTimer(s)
                    AndroidRestAlerts.ACTION_TIMER_PAUSE -> sessions.toggleTimer(s)
                }
            } finally {
                pending.finish()
            }
        }
    }
}
