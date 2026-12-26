package com.myfamilypal.feature.workouts.domain.session

import com.myfamilypal.feature.workouts.domain.TimerMode
import java.time.Duration
import java.time.Instant

/** [Prepare] and [Switch] give time to take position; [Run] is the time of the set. */
enum class TimerPhase { Prepare, Run, Switch }

/** The clock of a set standing still: paused by itself or with the whole workout (RN-SAU-EXECUCAO-014). */
data class TimerPause(val elapsedMillis: Long, val withWorkout: Boolean)

/** The clock of the set in progress, kept on the device with the session (the contract does not carry it). */
data class SetTimer(
    val exercise: Int,
    val set: Int,
    val mode: TimerMode,
    /** Target of the set, of each side when it is one side at a time. A stopwatch may have none. */
    val targetSeconds: Int?,
    val perSide: Boolean = false,
    val phase: TimerPhase,
    /** When the phase started, moved forward by the pauses. */
    val startedAt: Instant,
    /** Seconds held on the first side, once it is over. */
    val firstSide: Int? = null,
    val paused: TimerPause? = null,
)

/** The time to log of a countdown that got to zero, and when it did. */
data class TimerEnd(val seconds: Int, val at: Instant)

/** What the clock says at one moment. */
data class TimerReading(
    val timer: SetTimer,
    /** Seconds on display: the ones left in a countdown (and while taking position), the ones done in a stopwatch. */
    val seconds: Int,
    /** Whole seconds of the set done so far, on this side. */
    val doneSeconds: Int,
    /** Part of the target: what is left of a countdown, what is done of a stopwatch (0 to 1). */
    val fraction: Float,
    /** The stopwatch reached its target; it goes on. */
    val targetReached: Boolean,
    /** A countdown that got to zero (both sides, when it is one at a time). */
    val finished: TimerEnd?,
) {
    val phase: TimerPhase get() = timer.phase

    /** The first of two sides is counting: the main action changes sides instead of logging. */
    val onFirstSide: Boolean get() = phase == TimerPhase.Run && timer.perSide && timer.firstSide == null

    /** Time "Parar e registrar" and "Concluir série" log: what was done, at least 1 s; of two sides, the shorter. */
    val secondsToLog: Int get() = maxOf(1, doneSeconds).let { minOf(timer.firstSide ?: it, it) }
}

/** Something the person should hear, once for each [id] (RN-SAU-EXECUCAO-013, -017). */
data class TimerCue(val kind: Kind, val id: String) {
    /** [Ending]: the last 3 s of a countdown; [Zero]: it got there, on each side; [Target]: the stopwatch's target. */
    enum class Kind { Ending, Zero, Target }
}

/**
 * The clock of a set done by time (RF-SAU-EXECUCAO-016, RN-SAU-EXECUCAO-017): a countdown (get ready, the target down to
 * zero and, one side at a time, the change of side and the other side) or a stopwatch. Everything comes from the time each
 * step started, never from the screen, so an app closed or in the background finds the clock where it should be
 * (RN-SAU-EXECUCAO-010). Same rules as `session-timer.ts` of the web. Pure.
 */
object SetTimers {
    /** Seconds of "Prepare-se" and of "Troque de lado". */
    const val PREPARE_SECONDS = 5
    /** A set goes from 1 s to 6 h; the stopwatch stops there. */
    const val MAX_SET_SECONDS = 21_600
    const val ENDING_SECONDS = 3

    /** Only what has just happened sounds: an app opened long after the time was up stays silent. */
    private const val FRESH_MS = 2000L
    private const val PREPARE_MS = PREPARE_SECONDS * 1000L

    private fun elapsed(timer: SetTimer, now: Instant): Long =
        timer.paused?.elapsedMillis ?: Duration.between(timer.startedAt, now).toMillis().coerceAtLeast(0)

    /** The next phase, started when the one before it ended (not now: the app may have been closed). */
    private fun SetTimer.enter(phase: TimerPhase, at: Instant) = copy(phase = phase, startedAt = at, paused = null)

    /** Each side counts; the set takes the shorter one. */
    private fun logged(timer: SetTimer, seconds: Int) = minOf(timer.firstSide ?: seconds, seconds)

    /** Length of the phase in progress; null for a stopwatch, which has no end. */
    private fun length(timer: SetTimer): Long? = when {
        timer.phase != TimerPhase.Run -> PREPARE_MS
        timer.mode == TimerMode.Countdown -> (timer.targetSeconds ?: 1) * 1000L
        else -> null
    }

    /** Walks the phases that ended by themselves up to [now]. */
    private fun advance(timer: SetTimer, now: Instant): Pair<SetTimer, TimerEnd?> {
        var at = timer
        while (true) {
            val length = length(at) ?: return at to null
            if (elapsed(at, now) < length) return at to null
            val end = at.startedAt.plusMillis(length)
            at = when {
                at.phase != TimerPhase.Run -> at.enter(TimerPhase.Run, end)
                at.perSide && at.firstSide == null -> at.copy(firstSide = at.targetSeconds).enter(TimerPhase.Switch, end)
                else -> return at to TimerEnd(logged(at, at.targetSeconds ?: 1), end)
            }
        }
    }

    private fun ceilSeconds(millis: Long): Int = ((millis + 999) / 1000).toInt()

    fun read(state: SetTimer, now: Instant): TimerReading {
        val (timer, finished) = advance(state, now)
        val elapsed = elapsed(timer, now).coerceAtMost(MAX_SET_SECONDS * 1000L)
        val done = (elapsed / 1000).toInt()
        val target = timer.targetSeconds
        if (timer.phase != TimerPhase.Run) return TimerReading(timer, ceilSeconds(PREPARE_MS - elapsed), 0, 0f, targetReached = false, finished = finished)
        if (timer.mode == TimerMode.Countdown) {
            val total = (target ?: 1) * 1000L
            val left = (total - elapsed).coerceAtLeast(0)
            val seconds = ceilSeconds(left)
            return TimerReading(timer, seconds, (target ?: 1) - seconds, left.toFloat() / total, targetReached = false, finished = finished)
        }
        val fraction = if (target == null) 0f else (elapsed / (target * 1000f)).coerceAtMost(1f)
        return TimerReading(timer, done, done, fraction, targetReached = target != null && done >= target, finished = null)
    }

    /** The clock is counting on another exercise: only one runs at a time. */
    fun other(s: WorkoutSession, exercise: Int): SessionExercise? = s.timer?.takeIf { it.exercise != exercise }?.let { s.exercises.getOrNull(it.exercise) }

    /**
     * Starts the clock of the set to do of the exercise. It ends the rest and resumes a paused workout. With another clock
     * running, or without a target to count down from, nothing starts.
     */
    fun start(s: WorkoutSession, exercise: Int, targetSeconds: Int?, now: Instant): WorkoutSession {
        val e = s.exercises.getOrNull(exercise) ?: return s
        val mode = e.item.timer ?: return s
        val set = e.pendingSet ?: return s
        if (s.timer != null || (mode == TimerMode.Countdown && targetSeconds == null)) return s
        val countdown = mode == TimerMode.Countdown
        return SessionPause.resume(s, now).copy(
            rest = null, restDone = null, lastActivityAt = now,
            timer = SetTimer(
                exercise, set, mode, targetSeconds, perSide = countdown && e.item.perSide,
                phase = if (countdown) TimerPhase.Prepare else TimerPhase.Run, startedAt = now,
            ),
        )
    }

    /** "Começar agora": skips "Prepare-se" and "Troque de lado". */
    fun skipPrepare(s: WorkoutSession, now: Instant): WorkoutSession {
        val at = advance(s.timer ?: return s, now).first
        return if (at.phase == TimerPhase.Run) s else SessionPause.resume(s, now).copy(timer = at.enter(TimerPhase.Run, now), lastActivityAt = now)
    }

    /** "Trocar agora" before the first side gets to zero: the time held so far is the one of that side. */
    fun endFirstSide(s: WorkoutSession, now: Instant): WorkoutSession {
        val reading = read(s.timer ?: return s, now)
        if (!reading.onFirstSide) return s
        val held = reading.timer.copy(firstSide = maxOf(1, reading.doneSeconds))
        return SessionPause.resume(s, now).copy(timer = held.enter(TimerPhase.Switch, now), lastActivityAt = now)
    }

    /** "Cancelar": nothing is logged and the set goes back to its target. */
    fun cancel(s: WorkoutSession, now: Instant): WorkoutSession = s.copy(timer = null, lastActivityAt = now)

    /** "Pausar" and "Retomar" of the clock of the set. With the workout paused, resuming it resumes the workout. */
    fun toggle(s: WorkoutSession, now: Instant): WorkoutSession {
        val timer = s.timer ?: return s
        if (timer.paused == null) return s.copy(timer = hold(timer, withWorkout = false, now), lastActivityAt = now)
        return SessionPause.resume(s, now).copy(timer = release(timer, now), lastActivityAt = now)
    }

    fun hold(timer: SetTimer, withWorkout: Boolean, now: Instant): SetTimer {
        if (timer.paused != null) return timer
        val (at, finished) = advance(timer, now)
        return if (finished != null) timer else at.copy(paused = TimerPause(elapsed(at, now), withWorkout))
    }

    fun release(timer: SetTimer, now: Instant): SetTimer =
        timer.paused?.let { timer.enter(timer.phase, now.minusMillis(it.elapsedMillis)) } ?: timer

    /**
     * What the person should hear now: the last 3 s of a countdown and its zero, on each side, and the target of the
     * stopwatch. Null when there is nothing to signal.
     */
    fun cue(state: SetTimer, now: Instant): TimerCue? {
        if (state.paused != null) return null
        val reading = read(state, now)
        val timer = reading.timer
        val target = timer.targetSeconds
        fun fresh(at: Instant) = Duration.between(at, now).toMillis() < FRESH_MS
        val side = if (timer.firstSide == null) 1 else 2
        return when {
            reading.finished != null -> TimerCue(TimerCue.Kind.Zero, "zero-$side").takeIf { fresh(reading.finished.at) }
            timer.phase == TimerPhase.Switch -> TimerCue(TimerCue.Kind.Zero, "zero-1").takeIf { timer.firstSide == target && fresh(timer.startedAt) }
            timer.phase == TimerPhase.Prepare -> null
            timer.mode == TimerMode.Countdown -> TimerCue(TimerCue.Kind.Ending, "ending-$side").takeIf { reading.seconds <= ENDING_SECONDS }
            else -> target?.let { t -> TimerCue(TimerCue.Kind.Target, "target").takeIf { reading.targetReached && fresh(timer.startedAt.plusSeconds(t.toLong())) } }
        }
    }

    /** Seconds of a typed time: "45", "45 s", "1:30" or "1:05:00"; null when it is not one from 1 s to 6 h. */
    fun parse(text: String): Int? {
        val parts = TYPED.matchEntire(text.trim().removeSuffix("s").trim())?.groupValues ?: return null
        val (hours, minutes, seconds) = parts.drop(1).map { it.toIntOrNull() ?: 0 }
        // With a colon each part stays below 60 ("1:75" is a slip); without hours the minutes may go past it ("90:00").
        if (parts[2].isNotEmpty() && (seconds > 59 || parts[3].length != 2)) return null
        if (parts[1].isNotEmpty() && minutes > 59) return null
        return (hours * 3600 + minutes * 60 + seconds).takeIf { it in 1..MAX_SET_SECONDS }
    }

    private val TYPED = Regex("""(?:(?:(\d):)?(\d{1,3}):)?(\d{1,5})""")
}
