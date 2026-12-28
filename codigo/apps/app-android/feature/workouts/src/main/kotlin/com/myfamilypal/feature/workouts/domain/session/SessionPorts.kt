package com.myfamilypal.feature.workouts.domain.session

import com.myfamilypal.core.common.MfpResult
import java.time.Instant

/**
 * The session in progress, kept on the device where it started (RN-SAU-EXECUCAO-010, ADR-0038): saved at every set
 * and read back at the same point, rest included. One per member (RN-SAU-EXECUCAO-001).
 */
interface SessionDrafts {
    suspend fun get(memberId: String): WorkoutSession?

    suspend fun byId(sessionId: String): WorkoutSession?

    /**
     * The session to go on with when who is looking cannot be read (no network after a restart): the person's own, or
     * else the last one they touched for a member whose name was kept with it. Signing out erases them all.
     */
    suspend fun onDevice(): WorkoutSession?

    suspend fun put(session: WorkoutSession)

    suspend fun remove(sessionId: String)
}

/** Where a finished session goes; [synced] is false when it stays on the device until the network is back. */
data class SaveReceipt(
    val synced: Boolean,
    /** Whether the workout took what was asked with the session; null when the service did not say. */
    val workoutUpdated: Boolean? = null,
)

/**
 * Finished sessions (outbound port, the health service). Offline, the session is kept as "Não sincronizada" and sent
 * when the network is back, once (the session id is the idempotency key, RN-SAU-EXECUCAO-010).
 */
interface SessionArchive {
    suspend fun save(session: CompletedSession): MfpResult<SaveReceipt>

    /**
     * Sends what was kept on the device; returns the sessions that went. [superseded] receives each one with the instant
     * it ended: true when the person went on with it after that, and then this copy is dropped instead of sent.
     */
    suspend fun flush(superseded: suspend (sessionId: String, finishedAt: Instant) -> Boolean = { _, _ -> false }): Set<String>

    /** Takes a discarded session out of what is waiting: the app may have closed while it was being saved. */
    suspend fun drop(sessionId: String)
}

/** The session to show of those on the device: the person's own first, then the last one touched of a known member. */
fun Collection<WorkoutSession>.toGoOnWith(): WorkoutSession? =
    firstOrNull { it.memberId == it.loggedBy } ?: filter { it.member != null }.maxByOrNull { it.lastActivityAt }

/** Everything the device does around the rest, out of the screen (RN-SAU-EXECUCAO-004/-005/-013, ADR-0039). */
interface RestAlerts {
    /** The notification permission was already asked (it is asked before the first rest, never earlier). */
    fun permissionAsked(): Boolean

    fun markPermissionAsked()

    /**
     * The rest started or changed: the persistent notification (Android) with the exercise, the set and the count, with
     * "Pular descanso" and "+15 s"; the local alert and the 3 pulses at the end are scheduled.
     */
    fun restStarted(session: WorkoutSession, rest: RestState)

    /** The rest was skipped, finished or the session ended: cancels the notification and the sound. */
    fun restCleared()

    /**
     * The clock of a set started, changed or ended (RF-SAU-EXECUCAO-016): the persistent notification shows its time, with
     * the main action and "Pausar", and a countdown that gets to zero out of the app logs its set and says so.
     */
    fun timerChanged(session: WorkoutSession)

    /** The workout was paused or resumed: paused, the notification says "Em pausa" and nothing ends (RN-SAU-EXECUCAO-014). */
    fun paused(session: WorkoutSession)

    /** "Som do fim do descanso" of the execution menu, kept on the device; the vibration goes on (RN-SAU-EXECUCAO-013). */
    fun soundOn(): Boolean

    fun setSound(on: Boolean)

    /**
     * 3 s before the end (of the rest, or of a countdown) with the app open: `rest-countdown.wav` (three pulses 1 s apart) at the media volume, also with the
     * device in silent mode, unless the person turned it off; the music keeps playing, at most ducked (RN-SAU-EXECUCAO-013). In the background the notification of the rest plays it.
     */
    fun countdown()

    /**
     * What the sound of the last 3 s announced will not end then: the rest was skipped, adjusted or paused, or the clock of
     * the set was stopped (RN-SAU-EXECUCAO-013). The sound stops, and the notice of the end goes away.
     */
    fun silence()

    /** The rest reached zero with the app open: the device vibrates (RN-SAU-EXECUCAO-005). */
    fun restFinished()

    /** The execution screen is in front (the countdown plays in the app) or not (the notification plays it). */
    fun appVisible(visible: Boolean)

    /** The session was saved or discarded: its notifications (the persistent one and the end of the rest) and its worker end. */
    fun sessionEnded()
}
