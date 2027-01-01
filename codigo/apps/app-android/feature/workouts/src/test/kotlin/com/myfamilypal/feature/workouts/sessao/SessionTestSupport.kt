package com.myfamilypal.feature.workouts.sessao

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.workouts.domain.ExerciseCatalog
import com.myfamilypal.feature.workouts.domain.ExerciseDraft
import com.myfamilypal.feature.workouts.domain.ExerciseRepository
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.HealthMembers
import com.myfamilypal.feature.workouts.domain.HealthViewer
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.fake.FakeHealthStore
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.fake.FakeSessionArchive
import com.myfamilypal.feature.workouts.fake.SessionSeed
import com.myfamilypal.feature.workouts.application.session.SessionUseCases
import com.myfamilypal.feature.workouts.application.session.StartResult
import com.myfamilypal.feature.workouts.domain.session.CompletedSession
import com.myfamilypal.feature.workouts.domain.session.RestAlerts
import com.myfamilypal.feature.workouts.domain.session.RestState
import com.myfamilypal.feature.workouts.domain.session.SaveReceipt
import com.myfamilypal.feature.workouts.domain.session.SessionArchive
import com.myfamilypal.feature.workouts.domain.session.SessionDrafts
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import com.myfamilypal.feature.workouts.domain.session.toGoOnWith
import java.time.Clock
import java.time.Instant
import java.time.ZoneId
import kotlin.test.assertIs
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.test.setMain

/** What the device would do around the rest, recorded. */
class RecordingRestAlerts(var asked: Boolean = true) : RestAlerts {
    val started = mutableListOf<RestState>()
    var cleared = 0
    var countdowns = 0
    var ended = 0
    var visible = true
    override fun permissionAsked() = asked
    override fun markPermissionAsked() { asked = true }
    override fun restStarted(session: WorkoutSession, rest: RestState) { started += rest }
    override fun restCleared() { cleared++ }
    override fun countdown() { countdowns++ }
    var silenced = 0
    override fun silence() { silenced++ }
    /** The clocks the notification was told of; null: none counting. */
    val clocks = mutableListOf<com.myfamilypal.feature.workouts.domain.session.SetTimer?>()
    override fun timerChanged(session: WorkoutSession) { clocks += session.timer }
    var finished = 0
    override fun restFinished() { finished++ }
    val pauses = mutableListOf<Boolean>()
    var soundPreference = true
    override fun paused(session: WorkoutSession) { pauses += session.paused }
    override fun soundOn() = soundPreference
    override fun setSound(on: Boolean) { soundPreference = on }
    override fun appVisible(visible: Boolean) { this.visible = visible }
    override fun sessionEnded() { ended++ }
}

/** A clock the test moves. */
class TestClock(var now: Instant, private val zone: ZoneId) : Clock() {
    override fun getZone() = zone
    override fun withZone(zone: ZoneId) = TestClock(now, zone)
    override fun instant() = now
    fun advance(seconds: Long) { now = now.plusSeconds(seconds) }
}

/**
 * The family of the prototypes with the execution data (SessionSeed: "Puxar 1" of ExecucaoTreino) and the session use
 * cases over the in-memory adapters.
 */
class SessionWorld(
    val store: FakeHealthStore = SessionSeed.apply(FakeHealthStore.prototype()),
    val drafts: InMemorySessionDrafts = InMemorySessionDrafts(),
) {
    private var seq = 0
    /** The network, as the test wants it: the history waits for [History.gate], the family or the save fail. */
    val history = History(store.exercises)
    val members = Members(store.healthMembers)
    val clock = TestClock(store.clock.instant(), store.clock.zone)
    val archive = FakeSessionArchive(store)
    val service = Service(archive)
    val alerts = RecordingRestAlerts()
    val sessions = SessionUseCases(store.workoutRepository, history, members, drafts, service, alerts, clock) { "session-${++seq}" }

    suspend fun start(workoutId: String? = PULL1, memberId: String = GUILHERME): WorkoutSession =
        withHistories(assertIs<StartResult.Started>(sessions.start(memberId, workoutId).ok()).session)

    /** The session as the screen leaves it once the histories arrive. */
    suspend fun withHistories(s0: WorkoutSession): WorkoutSession =
        sessions.withoutHistory(s0).fold(s0) { s, id -> sessions.readHistory(s, id); sessions.withHistory(s, id) }

    /** The open session after the change, as the device keeps it. */
    suspend fun reload(s: WorkoutSession) = drafts.byId(s.id)!!

    /** Someone edits the workout now. */
    fun editWorkout(id: String = PULL1) { store.workouts[id] = store.workouts.getValue(id).copy(updatedAt = clock.instant()) }

    /** Logs every pending set of the exercise with the values shown, skipping the rests. */
    suspend fun logAll(s0: WorkoutSession, exercise: Int): WorkoutSession {
        var s = sessions.goTo(s0, exercise)
        while (true) {
            val set = s.exercises[exercise].pendingSet ?: break
            s = sessions.skipRest(sessions.log(s, exercise, set))
        }
        return s
    }

    /** A free workout, done, with "Corrida na areia", a family exercise without a muscle group, and then the exercises given. */
    suspend fun withoutMuscles(vararg others: String): WorkoutSession {
        val stretch = store.exercises.createCustom(ExerciseDraft("Corrida na areia", primaryMuscles = emptyList(), logType = LogType.Reps)).ok()
        var s = start(workoutId = null)
        clock.advance(12 * 60)
        for (e in listOf(stretch) + others.map { store.exercise(it)!! }) {
            sessions.addAfter(s, s.exercises.lastIndex.coerceAtLeast(0), e)
            s = sessions.session(s.id)!!
        }
        for (e in s.exercises.indices) s = logAll(s, e)
        return s
    }
}

/** The exercise history over a network the test can hold. */
class History(private val real: ExerciseRepository) : ExerciseRepository by real {
    var gate: CompletableDeferred<Unit>? = null
    var catalogFails = false
    override suspend fun catalog(): MfpResult<ExerciseCatalog> = if (catalogFails) MfpResult.Failure(MfpError.Network()) else real.catalog()
    override suspend fun history(memberId: String, exerciseId: String): MfpResult<List<ExerciseSession>> {
        gate?.await()
        return real.history(memberId, exerciseId)
    }
}

/** The family, which cannot be read without network after the app restarts (it is only in memory). */
class Members(private val real: HealthMembers) : HealthMembers {
    var offline = false
    override suspend fun viewer(refresh: Boolean): MfpResult<HealthViewer> = if (offline) MfpResult.Failure(MfpError.Network()) else real.viewer(refresh)
}

/** FinishWorkoutSession as the test wants it: refused with [refusal], or answered after [gate]. */
class Service(private val real: SessionArchive) : SessionArchive by real {
    var refusal: MfpError? = null
    var gate: CompletableDeferred<Unit>? = null
    val saved = mutableListOf<CompletedSession>()
    override suspend fun save(session: CompletedSession): MfpResult<SaveReceipt> {
        saved += session
        gate?.await()
        return refusal?.let { MfpResult.Failure(it) } ?: real.save(session)
    }
}

fun <T> MfpResult<T>.ok(): T = assertIs<MfpResult.Success<T>>(this).value

/** The execution ViewModel over the world, with an eager Main dispatcher. */
@OptIn(kotlinx.coroutines.ExperimentalCoroutinesApi::class)
class SessionVmHarness(val w: SessionWorld) {
    init { kotlinx.coroutines.Dispatchers.setMain(kotlinx.coroutines.test.UnconfinedTestDispatcher()) }
    val vm = com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSessionViewModel(w.sessions).apply { tickerEnabled = false }
    fun open(s: WorkoutSession) = vm.open(s)
    fun session(): WorkoutSession = vm.ui!!.session
}

@OptIn(kotlinx.coroutines.ExperimentalCoroutinesApi::class)
fun summaryVm(w: SessionWorld): com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSummaryViewModel {
    kotlinx.coroutines.Dispatchers.setMain(kotlinx.coroutines.test.UnconfinedTestDispatcher())
    return com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSummaryViewModel(w.sessions).apply { tickerEnabled = false }
}

/** In memory, for the tests only (ADR-0067: no in-memory double in the main sources of dev and prod). */
class InMemorySessionDrafts : SessionDrafts {
    val sessions = linkedMapOf<String, WorkoutSession>()
    override suspend fun get(memberId: String) = sessions.values.firstOrNull { it.memberId == memberId }
    override suspend fun byId(sessionId: String) = sessions[sessionId]
    override suspend fun onDevice() = sessions.values.toGoOnWith()
    override suspend fun put(session: WorkoutSession) { sessions[session.id] = session }
    override suspend fun remove(sessionId: String) { sessions.remove(sessionId) }
}
