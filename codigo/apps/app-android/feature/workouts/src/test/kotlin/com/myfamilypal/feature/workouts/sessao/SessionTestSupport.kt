package com.myfamilypal.feature.workouts.sessao

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.workouts.fake.FakeHealthStore
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.fake.FakeSessionArchive
import com.myfamilypal.feature.workouts.fake.SessionSeed
import com.myfamilypal.feature.workouts.application.session.SessionUseCases
import com.myfamilypal.feature.workouts.application.session.StartResult
import com.myfamilypal.feature.workouts.domain.session.RestAlerts
import com.myfamilypal.feature.workouts.domain.session.RestState
import com.myfamilypal.feature.workouts.domain.session.SessionDrafts
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import java.time.Clock
import java.time.Instant
import java.time.ZoneId
import kotlin.test.assertIs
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
class SessionWorld(val store: FakeHealthStore = SessionSeed.apply(FakeHealthStore.prototype())) {
    private var seq = 0
    val clock = TestClock(store.clock.instant(), store.clock.zone)
    val drafts = InMemorySessionDrafts()
    val archive = FakeSessionArchive(store)
    val alerts = RecordingRestAlerts()
    val sessions = SessionUseCases(store.workoutRepository, store.exercises, store.healthMembers, drafts, archive, alerts, clock) { "session-${++seq}" }

    suspend fun start(workoutId: String? = PULL1, memberId: String = GUILHERME): WorkoutSession =
        assertIs<StartResult.Started>(sessions.start(memberId, workoutId).ok()).session

    /** The open session after the change, as the device keeps it. */
    suspend fun reload(s: WorkoutSession) = drafts.byId(s.id)!!

    /** Logs every pending set of the exercise with the values shown, skipping the rests. */
    suspend fun logAll(s0: WorkoutSession, exercise: Int): WorkoutSession {
        var s = sessions.goTo(s0, exercise)
        while (true) {
            val set = s.exercises[exercise].pendingSet ?: break
            s = sessions.skipRest(sessions.log(s, exercise, set))
        }
        return s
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
    return com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSummaryViewModel(w.sessions)
}

/** In memory, for the tests only (ADR-0067: no in-memory double in the main sources of dev and prod). */
class InMemorySessionDrafts : SessionDrafts {
    val sessions = linkedMapOf<String, WorkoutSession>()
    override suspend fun get(memberId: String) = sessions.values.firstOrNull { it.memberId == memberId }
    override suspend fun byId(sessionId: String) = sessions[sessionId]
    override suspend fun put(session: WorkoutSession) { sessions[session.id] = session }
    override suspend fun remove(sessionId: String) { sessions.remove(sessionId) }
}
