package com.myfamilypal.feature.workouts.adapters.outbound.session

import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.LoggedSet
import com.myfamilypal.feature.workouts.domain.SetTarget
import com.myfamilypal.feature.workouts.domain.TimerMode
import com.myfamilypal.feature.workouts.domain.WorkoutExercise
import com.myfamilypal.feature.workouts.domain.session.RestPause
import com.myfamilypal.feature.workouts.domain.session.RestState
import com.myfamilypal.feature.workouts.domain.session.SessionDrafts
import com.myfamilypal.feature.workouts.domain.session.SessionMember
import com.myfamilypal.feature.workouts.domain.session.SessionExercise
import com.myfamilypal.feature.workouts.domain.session.SessionOrigin
import com.myfamilypal.feature.workouts.domain.session.SessionSet
import com.myfamilypal.feature.workouts.domain.session.SetTimer
import com.myfamilypal.feature.workouts.domain.session.TimerPause
import com.myfamilypal.feature.workouts.domain.session.TimerPhase
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import com.myfamilypal.feature.workouts.domain.session.toGoOnWith
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import java.time.Instant
import java.time.LocalDate

/**
 * The sessions in progress on this device (RN-SAU-EXECUCAO-010, ADR-0038): kept in the app's private cache (erased at
 * logout) after every change, so the session reopens at the same point, with the rest that was left. Nothing is kept in
 * memory: a copy here would survive the logout, and [onDevice] would show it to the next account on the device (ADR-0038).
 */
class LocalSessionDrafts(private val cache: LocalCache) : SessionDrafts {
    private val mutex = Mutex()

    private suspend fun all(): MutableMap<String, WorkoutSession> {
        val list = cache.get(KEY)?.let { runCatching { json.decodeFromString<List<DraftDto>>(it) }.getOrNull() }.orEmpty()
        return list.map { it.toDomain() }.associateBy { it.id }.toMutableMap()
    }

    private suspend fun persist(map: Map<String, WorkoutSession>) = cache.put(KEY, json.encodeToString(map.values.map(::DraftDto)))

    override suspend fun get(memberId: String) = mutex.withLock { all().values.firstOrNull { it.memberId == memberId } }

    override suspend fun byId(sessionId: String) = mutex.withLock { all()[sessionId] }

    override suspend fun onDevice() = mutex.withLock { all().values.toGoOnWith() }

    override suspend fun put(session: WorkoutSession) = mutex.withLock {
        val map = all()
        map[session.id] = session
        persist(map)
    }

    override suspend fun remove(sessionId: String) = mutex.withLock {
        val map = all()
        if (map.remove(sessionId) != null) persist(map)
    }

    private companion object {
        const val KEY = "health.session-drafts"
        val json = Json { ignoreUnknownKeys = true }
    }
}

@Serializable
private data class DraftDto(
    val id: String, val memberId: String, val loggedBy: String, val workoutId: String?, val workoutName: String,
    val startedAt: Long, val lastActivityAt: Long, val exercises: List<ExerciseDto>, val current: Int,
    val rest: RestDto?, val restDone: RestDto?, val note: String?,
    val member: MemberDto? = null,
    val pausedMs: Long = 0, val pausedAt: Long? = null, val regrouped: Boolean = false,
    val timer: TimerDto? = null,
    val workoutVersion: Int? = null,
    val supersetsBefore: List<List<String>>? = null,
) {
    constructor(s: WorkoutSession) : this(
        s.id, s.memberId, s.loggedBy, s.workoutId, s.workoutName, s.startedAt.toEpochMilli(), s.lastActivityAt.toEpochMilli(),
        s.exercises.map(::ExerciseDto), s.current, s.rest?.let(::RestDto), s.restDone?.let(::RestDto), s.note,
        s.member?.let { MemberDto(it.name, it.tone, it.dependent) },
        s.pausedMillis, s.pausedAt?.toEpochMilli(), s.regrouped, s.timer?.let(::TimerDto), s.workoutVersion, s.supersetsBefore,
    )

    fun toDomain() = WorkoutSession(
        id, memberId, loggedBy, workoutId, workoutName, Instant.ofEpochMilli(startedAt), Instant.ofEpochMilli(lastActivityAt),
        exercises.map { it.toDomain() }, current, rest?.toDomain(), restDone?.toDomain(), timer?.toDomain(), note,
        member?.let { SessionMember(it.name, it.tone, it.dependent) },
        pausedMs, pausedAt?.let(Instant::ofEpochMilli), regrouped, workoutVersion, supersetsBefore,
    )
}

@Serializable
private data class MemberDto(val name: String, val tone: Int, val dependent: Boolean)

@Serializable
private data class RestDto(
    val total: Int, val endsAt: Long, val exercise: Int, val set: Int?,
    val from: Int? = null, val adjusted: Int = 0, val pausedLeft: Long? = null, val pausedWithWorkout: Boolean = false,
) {
    constructor(r: RestState) : this(r.totalSeconds, r.endsAt.toEpochMilli(), r.exerciseIndex, r.setIndex, r.from, r.adjustedBy, r.paused?.leftMillis, r.paused?.withWorkout == true)
    fun toDomain() = RestState(total, Instant.ofEpochMilli(endsAt), exercise, set, from ?: exercise, adjusted, pausedLeft?.let { RestPause(it, pausedWithWorkout) })
}

@Serializable
private data class TimerDto(
    val exercise: Int, val set: Int, val mode: String, val target: Int?, val perSide: Boolean, val phase: String,
    val startedAt: Long, val firstSide: Int?, val pausedMs: Long?, val pausedWithWorkout: Boolean = false,
) {
    constructor(t: SetTimer) : this(t.exercise, t.set, t.mode.key, t.targetSeconds, t.perSide, t.phase.name, t.startedAt.toEpochMilli(), t.firstSide, t.paused?.elapsedMillis, t.paused?.withWorkout == true)
    fun toDomain() = SetTimer(
        exercise, set, TimerMode.ofKey(mode) ?: TimerMode.Countdown, target, perSide, TimerPhase.valueOf(phase),
        Instant.ofEpochMilli(startedAt), firstSide, pausedMs?.let { TimerPause(it, pausedWithWorkout) },
    )
}

@Serializable
private data class SetDto(val reps: Int? = null, val load: Double? = null, val duration: Int? = null, val done: Boolean = false, val record: Boolean = false, val at: Long? = null)

@Serializable
private data class ItemDto(
    val id: String, val exerciseId: String, val name: String, val logType: String, val equipment: String,
    val primary: List<String>, val secondary: List<String>, val targets: List<SetDto>, val rest: Int, val group: Int?, val note: String?,
    val timerMode: String? = null, val perSide: Boolean = false,
)

@Serializable
private data class LastDto(val sessionId: String, val date: String, val workoutName: String, val sets: List<SetDto>, val note: String?)

@Serializable
private data class ExerciseDto(
    val item: ItemDto, val sets: List<SetDto>, val origin: String, val swappedFrom: String?, val skipped: Boolean,
    val note: String?, val lastNote: String?, val last: LastDto?,
    val setsChanged: Boolean = false, val restChanged: Boolean = false, val placeId: String? = null, val swappedFromId: String? = null,
    val workoutSets: Int? = null,
) {
    constructor(e: SessionExercise) : this(
        ItemDto(
            e.item.id, e.item.exerciseId, e.item.name, e.item.logType.key, e.item.equipment, e.item.primaryMuscles, e.item.secondaryMuscles,
            e.item.sets.map { SetDto(it.reps, it.loadKg, it.durationSeconds) }, e.item.restSeconds, e.item.supersetGroup, e.item.note, e.item.timerMode?.key, e.item.perSide,
        ),
        e.sets.map { SetDto(it.reps, it.loadKg, it.durationSeconds, it.done, it.record, it.completedAt?.toEpochMilli()) },
        e.origin.name, e.swappedFrom, e.skipped, e.note, e.lastNote,
        e.last?.let { l -> LastDto(l.sessionId, l.date.toString(), l.workoutName, l.sets.map { SetDto(it.reps, it.loadKg, it.durationSeconds) }, l.note) },
        e.setsChanged, e.restChanged, e.placeId, e.swappedFromId, e.workoutSets,
    )

    fun toDomain() = SessionExercise(
        item = WorkoutExercise(
            item.id, item.exerciseId, item.name, LogType.of(item.logType), item.equipment, item.primary, item.secondary,
            item.targets.map { SetTarget(it.reps, it.duration, it.load) }, item.rest, item.group, item.note, TimerMode.ofKey(item.timerMode), item.perSide,
        ),
        sets = sets.map { SessionSet(it.reps, it.load, it.duration, it.done, it.record, it.at?.let(Instant::ofEpochMilli)) },
        origin = SessionOrigin.valueOf(origin), swappedFrom = swappedFrom, skipped = skipped, note = note, lastNote = lastNote,
        last = last?.let { l -> ExerciseSession(l.sessionId, LocalDate.parse(l.date), l.workoutName, l.sets.map { LoggedSet(it.reps, it.load, it.duration) }, l.note) },
        setsChanged = setsChanged, restChanged = restChanged, placeId = placeId, swappedFromId = swappedFromId, workoutSets = workoutSets,
    )
}
