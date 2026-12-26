package com.myfamilypal.feature.workouts.domain.session

import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.LoggedSet
import com.myfamilypal.feature.workouts.domain.RecordKind
import com.myfamilypal.feature.workouts.domain.SetTarget
import com.myfamilypal.feature.workouts.domain.Strength
import com.myfamilypal.feature.workouts.domain.TimerMode
import com.myfamilypal.feature.workouts.domain.WorkoutExercise
import com.myfamilypal.feature.workouts.domain.Workouts
import java.time.Duration
import java.time.Instant
import java.time.LocalDate

/** One set of the session: the values shown (suggested, then typed) and whether it was logged (RN-SAU-EXECUCAO-002/-003). */
data class SessionSet(
    val reps: Int? = null,
    val loadKg: Double? = null,
    val durationSeconds: Int? = null,
    val done: Boolean = false,
    /** The set beat one of the member's records when it was logged (RN-SAU-EXERCICIO-007). */
    val record: Boolean = false,
    /** When it was logged: FinishWorkoutSession counts only the sets that carry it (cr01 SAU-001). */
    val completedAt: Instant? = null,
) {
    fun logged() = LoggedSet(reps = reps, loadKg = loadKg, durationSeconds = durationSeconds)
}

/** How an exercise got into the session (RN-SAU-EXECUCAO-006: changes only apply to the session). */
enum class SessionOrigin { Planned, Swapped, Added }

/**
 * An exercise of the session: a snapshot of the workout exercise (RN-SAU-EXECUCAO-001) with the sets of today, the note
 * of today, the note and the sets of the last session of the exercise, and what was changed on the spot.
 */
data class SessionExercise(
    val item: WorkoutExercise,
    val sets: List<SessionSet>,
    val origin: SessionOrigin = SessionOrigin.Planned,
    /** Name of the exercise of the workout, for a swapped one ("Trocada hoje: no treino é …"). */
    val swappedFrom: String? = null,
    val skipped: Boolean = false,
    val note: String? = null,
    val lastNote: String? = null,
    val last: ExerciseSession? = null,
    /** Sets added or removed during the session (RF-SAU-EXECUCAO-003): a change the workout can take. */
    val setsChanged: Boolean = false,
    /** Rest changed for the next sets of the session (RF-SAU-EXECUCAO-004): a change the workout can take. */
    val restChanged: Boolean = false,
) {
    val doneSets: Int get() = sets.count { it.done }
    val pendingSet: Int? get() = sets.indexOfFirst { !it.done }.takeIf { it >= 0 && !skipped }
    val finished: Boolean get() = skipped || sets.all { it.done }
    /** Some sets logged and some still to do: "com registro, não concluído" (RF-SAU-EXECUCAO-005 C06). */
    val partial: Boolean get() = !finished && doneSets > 0
    /** The set "Remover série" takes: the last one still to do, never the only one of the exercise. */
    val removableSet: Int? get() = sets.indexOfLast { !it.done }.takeIf { it >= 0 && sets.size > 1 }
    /** Measured by its seconds, not by repetitions. */
    val timed: Boolean get() = item.timer != null
    /**
     * What was done tells a time from repetitions: a set logged before the exercise was counted by time keeps its
     * repetitions (RN-SAU-TREINO-006). Only an empty set follows the exercise.
     */
    fun isTime(set: SessionSet): Boolean = set.reps == null && (set.durationSeconds != null || timed)
    val weighted: Boolean get() = item.logType == LogType.WeightReps
    val repsOnly: Boolean get() = item.logType == LogType.Reps
    val pairFactor: Int get() = if (item.equipment == Equipment.DUMBBELL_PAIR) 2 else 1

    /**
     * Load a set shows before it is logged (RN-SAU-EXECUCAO-003): its own (the target, or the last session's) or, without
     * one, the load of the set logged before it in this session.
     */
    fun shownLoad(set: Int): Double? =
        if (item.logType != LogType.WeightReps) null
        else sets.getOrNull(set)?.loadKg ?: sets.take(set).lastOrNull { it.done && it.loadKg != null }?.loadKg
}

/** The rest after a set (RN-SAU-EXECUCAO-005): it ends at [endsAt]; [next] is the set to do after it. */
data class RestState(
    val totalSeconds: Int,
    val endsAt: Instant,
    val exerciseIndex: Int,
    val setIndex: Int?,
    /** The exercise whose set started the rest: the one "Usar {tempo} sempre" changes. */
    val from: Int = exerciseIndex,
    /** Seconds added or taken with ±15 s: what "Usar {tempo} sempre" offers to keep. */
    val adjustedBy: Int = 0,
    val paused: RestPause? = null,
) {
    fun remainingSeconds(now: Instant): Int {
        val ms = paused?.leftMillis ?: Duration.between(now, endsAt).toMillis()
        return if (ms <= 0) 0 else ((ms + 999) / 1000).toInt()
    }
}

/**
 * The member of the session, kept with it on the device: without network after a restart the family is not known, and the
 * session of a dependent still has to say whose it is (RN-SAU-EXECUCAO-010, RN-SAU-EXECUCAO-011).
 */
data class SessionMember(val name: String, val tone: Int, val dependent: Boolean)

/**
 * A workout session in progress (RN-SAU-EXECUCAO-001): of the member [memberId], logged by [loggedBy] (the guardian for
 * a dependent, RN-SAU-EXECUCAO-011), from the workout [workoutId] (null for a free workout).
 */
data class WorkoutSession(
    val id: String,
    val memberId: String,
    val loggedBy: String,
    val workoutId: String?,
    val workoutName: String,
    val startedAt: Instant,
    val lastActivityAt: Instant,
    val exercises: List<SessionExercise>,
    val current: Int = 0,
    val rest: RestState? = null,
    val restDone: RestState? = null,
    /** The clock of a set done by time, while it counts (RN-SAU-EXECUCAO-017): one at a time. */
    val timer: SetTimer? = null,
    val note: String? = null,
    /** Who the session is of, as the family had them when it started; null in a draft of an older build. */
    val member: SessionMember? = null,
    /** Paused time already over, out of the duration (RN-SAU-EXECUCAO-014). */
    val pausedMillis: Long = 0,
    /** Start of the pause now running; null while the workout runs. */
    val pausedAt: Instant? = null,
    /** Supersets made or undone in this session: they no longer follow the workout's. */
    val regrouped: Boolean = false,
) {
    val paused: Boolean get() = pausedAt != null
    /** Nothing left to log: the summary is the next page (RF-SAU-EXECUCAO-007 C01). */
    val allDone: Boolean get() = exercises.isNotEmpty() && exercises.all { it.finished }
    val free: Boolean get() = workoutId == null
    val doneSets: Int get() = exercises.sumOf { it.doneSets }
    val totalSets: Int get() = exercises.filterNot { it.skipped }.sumOf { it.sets.size } + exercises.filter { it.skipped }.sumOf { it.doneSets }
    val currentExercise: SessionExercise? get() = exercises.getOrNull(current)
}

/** What the summary shows (RN-SAU-EXECUCAO-007/-008). */
data class SessionSummary(
    val durationMinutes: Int,
    val volumeKg: Double,
    val doneSets: Int,
    val totalSets: Int,
    val records: Int,
    val primaryMuscles: Set<String>,
    val secondaryMuscles: Set<String>,
    /** Exercises with sets still to do (the "Concluir com 18 de 24 séries?" body). */
    val unfinished: List<String>,
) {
    val canSave: Boolean get() = doneSets > 0
    val complete: Boolean get() = doneSets >= totalSets
}

/** The two options before saving, both unchecked (RN-SAU-EXECUCAO-006), and "Salvar como treino novo" for a free one. */
data class SaveOptions(
    val updateWorkout: Boolean = false,
    val useTodayLoads: Boolean = false,
    val saveAsNewWorkout: String? = null,
)

/** A finished session as it is kept (RN-SAU-TREINO-006, RN-SAU-EXECUCAO-011). */
data class CompletedSession(
    val id: String,
    val memberId: String,
    val loggedBy: String,
    val workoutId: String?,
    val workoutName: String,
    val date: LocalDate,
    val durationMinutes: Int,
    val exercises: List<SessionExercise>,
    val note: String?,
    /** When the session was started and saved (FinishWorkoutSession `startedAt`/`finishedAt`). */
    val startedAt: Instant? = null,
    val finishedAt: Instant? = null,
    /** The options of the summary, applied by the service in the same FinishWorkoutSession (cr01 SAU-005). */
    val options: SaveOptions = SaveOptions(),
    /** Total time paused, out of the duration (FinishWorkoutSession `pausedSeconds`). */
    val pausedSeconds: Long = 0,
)

/** RN-SAU-EXECUCAO-001 to -010: the rules of the guided session. Pure. */
object SessionRules {
    const val REST_STEP_SECONDS = 15
    const val REST_MAX_SECONDS = 600
    const val IDLE_HOURS = 6L
    const val NOTE_MAX = 500
    const val ADDED_SETS = 3

    /**
     * Snapshot of the workout with suggested values (RN-SAU-EXECUCAO-002): the target of each set, and the load of the
     * last session (same set, else its last set) when the target has none.
     */
    fun start(
        id: String,
        memberId: String,
        loggedBy: String,
        workoutId: String?,
        workoutName: String,
        exercises: List<WorkoutExercise>,
        history: Map<String, List<ExerciseSession>>,
        now: Instant,
        member: SessionMember? = null,
    ): WorkoutSession = WorkoutSession(
        id = id, memberId = memberId, loggedBy = loggedBy, workoutId = workoutId, workoutName = workoutName,
        startedAt = now, lastActivityAt = now,
        exercises = exercises.map { snapshot(it, history[it.exerciseId].orEmpty()) },
        member = member,
    )

    fun snapshot(item: WorkoutExercise, history: List<ExerciseSession>, origin: SessionOrigin = SessionOrigin.Planned, swappedFrom: String? = null): SessionExercise {
        val ordered = history.sortedByDescending { it.date }
        val last = ordered.firstOrNull()
        return SessionExercise(
            item = item,
            sets = item.sets.mapIndexed { i, t -> suggested(t, last?.sets?.let { it.getOrNull(i) ?: it.lastOrNull() }, item) },
            origin = origin,
            swappedFrom = swappedFrom,
            // "Nota da última vez" is the last session's (RN-SAU-EXECUCAO-009): an older note is not brought back.
            lastNote = last?.note?.takeIf { it.isNotBlank() },
            last = last,
        )
    }

    /** One measure only: what was logged while the exercise was measured the other way does not come along. */
    private fun suggested(target: SetTarget, last: LoggedSet?, item: WorkoutExercise) =
        if (item.timer != null) SessionSet(durationSeconds = target.durationSeconds ?: last?.durationSeconds)
        else SessionSet(reps = target.reps ?: last?.reps, loadKg = if (item.logType == LogType.WeightReps) target.loadKg ?: last?.loadKg else null)

    /** Values typed in the row before logging (RN-SAU-EXECUCAO-002 "Ajustar antes de registrar"). */
    fun edit(s: WorkoutSession, exercise: Int, set: Int, reps: Int?, loadKg: Double?, now: Instant): WorkoutSession =
        updateSet(s, exercise, set, now) { values(s.exercises[exercise], it, reps, loadKg) }

    /** What was typed: the one number of an exercise by time is its seconds. */
    private fun values(e: SessionExercise, set: SessionSet, count: Int?, loadKg: Double?): SessionSet =
        if (e.isTime(set)) set.copy(durationSeconds = count ?: set.durationSeconds) else set.copy(reps = count, loadKg = loadKg)

    /**
     * Logs a set with the values shown (button, keyboard send or the row check, RN-SAU-EXECUCAO-002) and starts the rest
     * (RN-SAU-EXECUCAO-005): the exercise's, or, in a superset, only after the last exercise of the group, with the sum
     * of the group's rests. The session then moves to the next set to do. Logging resumes a paused workout
     * (RN-SAU-EXECUCAO-014). [at]: when the set ended, for a countdown that got to zero with the app closed; the rest
     * counts from there.
     */
    fun log(
        s: WorkoutSession, exercise: Int, set: Int, now: Instant,
        previous: List<ExerciseSession>? = s.exercises[exercise].last?.let(::listOf).orEmpty(),
        at: Instant = now,
    ): WorkoutSession {
        val logged = updateSet(SessionPause.resume(s, now), exercise, set, now) { it.copy(done = true, completedAt = it.completedAt ?: at) }.withoutTimer(exercise, set)
        val withRecords = markRecords(logged, exercise, previous, now)
        val block = blockOf(withRecords, exercise)
        val inSuperset = block.size > 1
        // The last of the round: nobody after it in the group still has a set to do.
        val lastOfBlock = block.drop(block.indexOf(exercise) + 1).none { withRecords.exercises[it].pendingSet != null }
        val next = nextSet(withRecords, exercise, block)
        val rest = when {
            next == null -> null
            inSuperset && !lastOfBlock -> null
            inSuperset -> block.sumOf { withRecords.exercises[it].item.restSeconds }
            else -> withRecords.exercises[exercise].item.restSeconds
        }
        return withRecords.copy(
            // A countdown that ends while another exercise is on screen leaves the person where they are.
            current = if (s.current == exercise) next?.first ?: withRecords.current else withRecords.current,
            rest = rest?.takeIf { it > 0 }?.let { RestState(it, at.plusSeconds(it.toLong()), next!!.first, next.second, from = exercise) },
            restDone = null,
        )
    }

    /** Corrects a logged set (RN-SAU-EXECUCAO-002 C07): volume and records are recalculated. */
    fun correct(s: WorkoutSession, exercise: Int, set: Int, reps: Int?, loadKg: Double?, now: Instant, previous: List<ExerciseSession>? = s.exercises[exercise].last?.let(::listOf).orEmpty()): WorkoutSession =
        markRecords(updateSet(s, exercise, set, now) { values(s.exercises[exercise], it, reps, loadKg) }, exercise, previous, now)

    /**
     * What the history adds to an exercise of the session once it is known (it is read after the session opens, never
     * before: RN-SAU-EXECUCAO-010): the last values where a set still to do has none (RN-SAU-EXECUCAO-003), the last note
     * and the records of the sets done. Not an activity of the person: `lastActivityAt` stays.
     */
    fun withHistory(s: WorkoutSession, exerciseId: String, previous: List<ExerciseSession>): WorkoutSession =
        s.exercises.indices.filter { s.exercises[it].item.exerciseId == exerciseId }.fold(s) { acc, i ->
            val filled = if (acc.exercises[i].last != null) acc else updateExercise(acc, i, acc.lastActivityAt) { e ->
                val known = snapshot(e.item, previous)
                e.copy(
                    sets = e.sets.mapIndexed { n, set ->
                        val k = known.sets.getOrNull(n)
                        if (set.done || k == null) set else set.copy(reps = set.reps ?: k.reps, loadKg = set.loadKg ?: k.loadKg, durationSeconds = set.durationSeconds ?: k.durationSeconds)
                    },
                    lastNote = known.lastNote,
                    last = known.last,
                )
            }
            markRecords(filled, i, previous, acc.lastActivityAt)
        }

    /**
     * The session with the supersets its workout has now (DEC-524): made or undone in the workout while the session is
     * open, they show in the session. Only the grouping follows, and only while the workout still has the exercises the
     * session was copied from (RN-SAU-EXECUCAO-002). The same object when nothing changes.
     */
    fun withWorkoutSupersets(s: WorkoutSession, workout: List<WorkoutExercise>): WorkoutSession {
        if (s.regrouped) return s
        val now = workout.associateBy { it.id }
        val copied = s.exercises.filter { it.origin != SessionOrigin.Added }
        if (copied.map { it.item.id }.toSet() != now.keys || copied.size != workout.size) return s
        val groups = s.exercises.map { e -> if (e.origin == SessionOrigin.Added) null else now.getValue(e.item.id).supersetGroup }
        val next = runs(groups)
        if (next == s.exercises.map { it.item.supersetGroup }) return s
        return s.copy(exercises = s.exercises.mapIndexed { i, e -> e.copy(item = e.item.copy(supersetGroup = next[i])) })
    }

    /** Logs the set whose clock ran, with the time it held; [at] is when it ended (RN-SAU-EXECUCAO-017). */
    fun logTimer(s: WorkoutSession, seconds: Int, now: Instant, previous: List<ExerciseSession>?, at: Instant = now): WorkoutSession {
        val timer = s.timer ?: return s
        return log(edit(s, timer.exercise, timer.set, seconds, null, now), timer.exercise, timer.set, now, previous, at)
    }

    /** The clock goes with what it was counting: a set logged or removed, or an exercise swapped or skipped. */
    private fun WorkoutSession.withoutTimer(exercise: Int, set: Int? = null): WorkoutSession =
        if (timer?.exercise == exercise && (set == null || timer.set == set)) copy(timer = null) else this

    /** "Adicionar série": a new set with the values of the last one (RN-SAU-EXECUCAO-003). */
    fun addSet(s: WorkoutSession, exercise: Int, now: Instant): WorkoutSession = updateExercise(s, exercise, now) { e ->
        val base = e.sets.lastOrNull() ?: SessionSet(reps = 12)
        e.copy(sets = e.sets + base.copy(done = false, record = false, completedAt = null), setsChanged = true)
    }

    /** Removes a set not done yet (RN-SAU-EXECUCAO-003); a logged one stays. */
    fun removeSet(s: WorkoutSession, exercise: Int, set: Int, now: Instant): WorkoutSession = updateExercise(s.withoutTimer(exercise, set), exercise, now) { e ->
        if (e.sets.getOrNull(set)?.done != false) e else e.copy(sets = e.sets.filterIndexed { i, _ -> i != set }, setsChanged = true)
    }.restToPending(exercise)

    /** "Desfazer" of a removed set: it comes back to its exercise ([itemId]), without touching what was logged since. */
    fun restoreSet(s: WorkoutSession, itemId: String, set: SessionSet, setsChanged: Boolean, now: Instant): WorkoutSession {
        val exercise = s.exercises.indexOfFirst { it.item.id == itemId }
        return if (exercise < 0) s else updateExercise(s, exercise, now) { it.copy(sets = it.sets + set, setsChanged = setsChanged) }.restToPending(exercise)
    }

    /** The rest announces the set to do next: with a set removed or brought back, it may be another, or none. */
    private fun WorkoutSession.restToPending(exercise: Int): WorkoutSession {
        fun RestState.pointed() = if (exerciseIndex == exercise) copy(setIndex = exercises[exercise].pendingSet) else this
        return copy(rest = rest?.pointed(), restDone = restDone?.pointed())
    }

    /** "Usar" of the load suggestion: the load of the sets still to do (RF-SAU-EXECUCAO-012 C05). */
    fun applyLoad(s: WorkoutSession, exercise: Int, loadKg: Double, now: Instant): WorkoutSession =
        updateExercise(s, exercise, now) { e -> e.copy(sets = e.sets.map { if (it.done) it else it.copy(loadKg = loadKg) }) }

    fun skipRest(s: WorkoutSession, now: Instant): WorkoutSession = s.copy(rest = null, restDone = null, lastActivityAt = now)

    /** The rest reached zero: the "Descanso acabou" panel until the next set is logged. */
    fun tick(s: WorkoutSession, now: Instant): WorkoutSession {
        val r = s.rest ?: return s
        return if (r.remainingSeconds(now) > 0) s else s.copy(rest = null, restDone = r)
    }

    /** Goes to another exercise; what was in progress stays (RN-SAU-EXECUCAO-005 C01). */
    fun goTo(s: WorkoutSession, exercise: Int, now: Instant): WorkoutSession =
        if (exercise !in s.exercises.indices) s else s.copy(current = exercise, lastActivityAt = now)

    /**
     * "Trocar só hoje": the workout does not change (RN-SAU-EXECUCAO-006), and the sets already logged stay. From
     * repetitions to time, or back, nothing logged fits the new exercise and the service would refuse the whole session:
     * its sets start again, to do (DIV-1584).
     */
    fun swap(s: WorkoutSession, exercise: Int, replacement: WorkoutExercise, history: List<ExerciseSession>, now: Instant): WorkoutSession {
        val old = s.exercises[exercise]
        val fresh = snapshot(replacement, history, if (old.origin == SessionOrigin.Added) SessionOrigin.Added else SessionOrigin.Swapped, if (old.origin == SessionOrigin.Added) null else old.swappedFrom ?: old.item.name)
        val sameMeasure = old.timed == fresh.timed
        val swapped = fresh.copy(
            // With a stopwatch the exercise is one set (RF-SAU-TREINO-015).
            sets = old.sets.take(if (!sameMeasure && fresh.item.timer == TimerMode.Stopwatch) 1 else old.sets.size).mapIndexed { i, set ->
                val start = fresh.sets.getOrNull(i) ?: fresh.sets.lastOrNull() ?: SessionSet(reps = set.reps)
                when {
                    !sameMeasure -> restarted(fresh, start, i)
                    // The record was of the exercise before: the new one's comes from its own history.
                    set.done -> set.copy(record = false)
                    else -> start
                }
            },
            setsChanged = old.setsChanged, restChanged = old.restChanged,
        )
        val list = s.exercises.toMutableList().also { it[exercise] = swapped }
        return markRecords(s.withoutTimer(exercise).copy(exercises = list, lastActivityAt = now), exercise, history, now).restToPending(exercise)
    }

    /** A set of an exercise with no target in its measure: the last session's value, or the usual one (never empty). */
    private fun restarted(e: SessionExercise, start: SessionSet, i: Int): SessionSet {
        val last = e.last?.sets?.let { it.getOrNull(i) ?: it.lastOrNull() }
        return if (e.timed) SessionSet(durationSeconds = last?.durationSeconds ?: Workouts.usualSeconds(e.item.timer)) else SessionSet(reps = last?.reps ?: 12, loadKg = start.loadKg)
    }

    /** "Adicionar exercício depois deste": after the current one, with 3 sets (RN-SAU-EXECUCAO-005 C03). */
    fun addAfter(s: WorkoutSession, exercise: Int, item: WorkoutExercise, history: List<ExerciseSession>, now: Instant): WorkoutSession {
        val added = snapshot(item.copy(supersetGroup = null), history, SessionOrigin.Added)
        val at = if (s.exercises.isEmpty()) 0 else exercise + 1
        val placed = s.exercises.toMutableList().also { it.add(at, added) }
        val groups = runs(placed.map { it.item.supersetGroup })
        val list = placed.mapIndexed { i, e -> if (e.item.supersetGroup == groups[i]) e else e.copy(item = e.item.copy(supersetGroup = groups[i])) }
        // The rest goes on over the same set, one place further when the new exercise entered before it.
        fun moved(r: RestState?) = r?.copy(exerciseIndex = if (r.exerciseIndex >= at) r.exerciseIndex + 1 else r.exerciseIndex, from = if (r.from >= at) r.from + 1 else r.from)
        val timer = s.timer?.let { if (it.exercise >= at) it.copy(exercise = it.exercise + 1) else it }
        return s.copy(exercises = list, current = at, rest = moved(s.rest), restDone = moved(s.restDone), timer = timer, lastActivityAt = now)
    }

    /**
     * Each superset is one run of exercises in a row: a run cut in two by an exercise added in its middle becomes two, and
     * an exercise left alone has none. The service refuses the same group in two places (RN-SAU-TREINO-013).
     */
    private fun runs(groups: List<Int?>): List<Int?> {
        val seen = mutableSetOf<Int>()
        var last = groups.maxOfOrNull { it ?: 0 } ?: 0
        var run: Int? = null
        return groups.mapIndexed { i, g ->
            if (g == null || (groups.getOrNull(i - 1) != g && groups.getOrNull(i + 1) != g)) return@mapIndexed null
            if (groups.getOrNull(i - 1) != g) run = if (seen.add(g)) g else ++last
            run
        }
    }

    private fun joinedWithNext(s: WorkoutSession, exercise: Int): Set<Int> = (blockOf(s, exercise) + blockOf(s, exercise + 1)).toSet()

    /** There is a next exercise, and the superset of both has at most 4 (RN-SAU-TREINO-013): the service refuses a larger one. */
    fun canLinkSuperset(s: WorkoutSession, exercise: Int): Boolean =
        exercise + 1 in s.exercises.indices && joinedWithNext(s, exercise).size <= Workouts.SUPERSET_MAX

    /** Links an exercise with the next one in a superset, for this session (RF-SAU-EXECUCAO-005 C07); groups already made join. */
    fun linkSuperset(s: WorkoutSession, exercise: Int, now: Instant): WorkoutSession {
        if (!canLinkSuperset(s, exercise)) return s
        val joined = joinedWithNext(s, exercise)
        val group = (s.exercises.maxOfOrNull { it.item.supersetGroup ?: 0 } ?: 0) + 1
        return regroup(s, now) { i, g -> if (i in joined) group else g }
    }

    /** Undoes the superset that holds the exercise, for this session. */
    fun unlinkSuperset(s: WorkoutSession, exercise: Int, now: Instant): WorkoutSession {
        val block = blockOf(s, exercise)
        return if (block.size < 2) s else regroup(s, now) { i, g -> if (i in block) null else g }
    }

    private fun regroup(s: WorkoutSession, now: Instant, group: (Int, Int?) -> Int?): WorkoutSession = s.copy(
        exercises = s.exercises.mapIndexed { i, e -> e.copy(item = e.item.copy(supersetGroup = group(i, e.item.supersetGroup))) },
        regrouped = true, lastActivityAt = now,
    )

    /** "Pular exercício": the segment shows as skipped and the session goes to the next one (RN-SAU-EXECUCAO-005 C04). */
    fun skip(s: WorkoutSession, exercise: Int, now: Instant): WorkoutSession {
        val list = s.exercises.toMutableList().also { it[exercise] = it[exercise].copy(skipped = true) }
        val next = list.indices.firstOrNull { it > exercise && !list[it].finished } ?: list.indices.firstOrNull { !list[it].finished } ?: exercise
        return s.withoutTimer(exercise).copy(exercises = list, current = next, rest = null, restDone = null, lastActivityAt = now)
    }

    fun exerciseNote(s: WorkoutSession, exercise: Int, note: String, now: Instant): WorkoutSession =
        updateExercise(s, exercise, now) { it.copy(note = note.take(NOTE_MAX).ifBlank { null }) }

    /** Written in the summary, when the workout is over: the duration does not grow with it. */
    fun sessionNote(s: WorkoutSession, note: String): WorkoutSession = s.copy(note = note.take(NOTE_MAX).ifBlank { null })

    /** The person got to the summary: the workout ends here, unless it was forgotten open (RN-SAU-EXECUCAO-001, -010). */
    fun reachSummary(s: WorkoutSession, now: Instant): WorkoutSession = if (idle(s, now)) s else s.copy(rest = null, restDone = null, lastActivityAt = now)

    /** No activity for 6 hours: the member chooses to finish or discard (RN-SAU-EXECUCAO-010). */
    fun idle(s: WorkoutSession, now: Instant): Boolean = Duration.between(s.lastActivityAt, now).toHours() >= IDLE_HOURS

    /** Volume = Σ load × reps of the done sets; a pair counts the load twice; bodyweight adds nothing (RN-SAU-EXECUCAO-007). */
    fun volume(e: SessionExercise): Double = e.sets.filter { it.done }.sumOf { (it.loadKg ?: 0.0) * (it.reps ?: 0) } * e.pairFactor

    fun summary(s: WorkoutSession, now: Instant): SessionSummary {
        val worked = s.exercises.filter { it.doneSets > 0 }
        val primary = worked.flatMap { it.item.primaryMuscles }.toSet()
        val secondary = worked.flatMap { it.item.secondaryMuscles }.toSet() - primary
        return SessionSummary(
            durationMinutes = durationMinutes(s),
            volumeKg = Math.round(s.exercises.sumOf(::volume) * 10) / 10.0,
            doneSets = s.doneSets,
            totalSets = s.totalSets,
            records = s.exercises.sumOf { e -> e.sets.count { it.done && it.record } },
            primaryMuscles = primary,
            secondaryMuscles = secondary,
            unfinished = s.exercises.filter { !it.skipped && it.sets.any { set -> !set.done } }.map { it.item.name },
        )
    }

    /**
     * The finished session; null when nothing was logged (RN-SAU-EXECUCAO-008). Every exercise and set goes, in place:
     * the ones done carry the instant they were logged, and the others tell the workout it did not lose them (DIV-165). It ends at the last activity, not when it is
     * saved, so a session forgotten open does not count the hours it sat (cr01 SAU-006).
     */
    fun complete(s: WorkoutSession, date: LocalDate, now: Instant, options: SaveOptions = SaveOptions()): CompletedSession? {
        if (s.doneSets == 0) return null
        val finishedAt = minOf(s.lastActivityAt, now)
        return CompletedSession(
            id = s.id, memberId = s.memberId, loggedBy = s.loggedBy, workoutId = s.workoutId, workoutName = s.workoutName,
            date = date, durationMinutes = durationMinutes(s),
            exercises = s.exercises,
            note = s.note,
            startedAt = s.startedAt,
            finishedAt = finishedAt,
            options = options,
            pausedSeconds = Math.round(SessionPause.pausedMillis(s, finishedAt) / 1000.0),
        )
    }

    /**
     * The workout after saving with the options (RN-SAU-EXECUCAO-006): swaps, added exercises and sets with
     * "Atualizar o treino"; the loads logged today as targets with "Usar as cargas de hoje como alvo".
     */
    fun updatedExercises(s: WorkoutSession, original: List<WorkoutExercise>, options: SaveOptions): List<WorkoutExercise> =
        updatedExercises(s.exercises, original, options)

    /** The same, from the exercises of a finished session (the service applies it; the in-memory service too). */
    fun updatedExercises(exercises: List<SessionExercise>, original: List<WorkoutExercise>, options: SaveOptions): List<WorkoutExercise> {
        val base = if (options.updateWorkout) {
            exercises.mapNotNull { e ->
                when {
                    // Skipping is only for today (DEC-566): one added today does not enter, one swapped gives the place back.
                    e.skipped && e.origin == SessionOrigin.Added -> null
                    e.skipped && e.origin == SessionOrigin.Swapped -> original.firstOrNull { it.id == e.item.id }?.copy(supersetGroup = e.item.supersetGroup)
                    else -> e.item.copy(sets = e.sets.mapIndexed { i, set -> e.item.sets.getOrNull(i) ?: SetTarget(reps = set.reps, durationSeconds = set.durationSeconds, loadKg = set.loadKg) })
                }
            }
        } else original
        if (!options.useTodayLoads) return base
        return base.map { item ->
            val today = exercises.firstOrNull { it.item.id == item.id && it.item.exerciseId == item.exerciseId } ?: return@map item
            item.copy(sets = item.sets.mapIndexed { i, t -> today.sets.getOrNull(i)?.takeIf { it.done && it.loadKg != null }?.let { t.copy(loadKg = it.loadKg) } ?: t })
        }
    }

    /** The block (superset group) of an exercise, as indices of the session. */
    fun blockOf(s: WorkoutSession, exercise: Int): List<Int> {
        val group = s.exercises[exercise].item.supersetGroup ?: return listOf(exercise)
        var from = exercise
        while (from > 0 && s.exercises[from - 1].item.supersetGroup == group) from--
        var to = exercise
        while (to < s.exercises.lastIndex && s.exercises[to + 1].item.supersetGroup == group) to++
        return (from..to).toList()
    }

    /** The next set to do: the next exercise of the round in a superset, else the same exercise, else the next one. */
    fun nextSet(s: WorkoutSession, exercise: Int, block: List<Int> = blockOf(s, exercise)): Pair<Int, Int>? {
        val list = s.exercises
        if (block.size > 1) {
            val pos = block.indexOf(exercise)
            (block.drop(pos + 1) + block.take(pos + 1)).forEach { i -> list[i].pendingSet?.let { return i to it } }
        } else {
            list[exercise].pendingSet?.let { return exercise to it }
        }
        val after = (exercise + 1..list.lastIndex) + (0 until exercise)
        after.forEach { i -> list[i].pendingSet?.let { return i to it } }
        return null
    }

    private fun markRecords(s: WorkoutSession, exercise: Int, previous: List<ExerciseSession>?, now: Instant): WorkoutSession = updateExercise(s, exercise, now) { e ->
        // History not read yet: the records stay as they are until [withHistory].
        if (previous == null) return@updateExercise e
        if (previous.isEmpty() || e.item.logType == LogType.Duration) return@updateExercise e.copy(sets = e.sets.map { it.copy(record = false) })
        val ordered = previous.sortedBy { it.date }
        val bestLoad = ordered.flatMap { it.sets }.mapNotNull { it.loadKg }.maxOrNull() ?: 0.0
        val bestReps = ordered.flatMap { it.sets }.mapNotNull { it.reps }.maxOrNull() ?: 0
        val bestOneRm = ordered.flatMap { it.sets }.mapNotNull { Strength.epley(it.loadKg, it.reps) }.maxOrNull()?.let(Strength::roundHalf) ?: 0.0
        var seenLoad = bestLoad
        var seenReps = bestReps
        var seenOneRm = bestOneRm
        e.copy(sets = e.sets.map { set ->
            if (!set.done) return@map set.copy(record = false)
            val kinds = mutableSetOf<RecordKind>()
            val load = set.loadKg ?: 0.0
            val reps = set.reps ?: 0
            if (e.item.logType == LogType.WeightReps && load > seenLoad) kinds += RecordKind.Heaviest
            if (reps > seenReps) kinds += RecordKind.MostReps
            Strength.epley(set.loadKg, set.reps)?.let(Strength::roundHalf)?.let { if (it > seenOneRm) kinds += RecordKind.OneRepMax }
            seenLoad = maxOf(seenLoad, load)
            seenReps = maxOf(seenReps, reps)
            Strength.epley(set.loadKg, set.reps)?.let { seenOneRm = maxOf(seenOneRm, Strength.roundHalf(it)) }
            set.copy(record = kinds.isNotEmpty())
        })
    }

    private fun updateSet(s: WorkoutSession, exercise: Int, set: Int, now: Instant, change: (SessionSet) -> SessionSet) = updateExercise(s, exercise, now) { e ->
        e.copy(sets = e.sets.mapIndexed { i, v -> if (i == set) change(v) else v })
    }

    private fun updateExercise(s: WorkoutSession, exercise: Int, now: Instant, change: (SessionExercise) -> SessionExercise): WorkoutSession {
        val list = s.exercises.toMutableList()
        list[exercise] = change(list[exercise])
        return s.copy(exercises = list, lastActivityAt = now)
    }

    /** From the start to the last activity (a forgotten session does not count the hours it sat open), without the pauses. */
    fun durationMinutes(s: WorkoutSession): Int = Math.round(SessionPause.elapsedMillis(s, s.lastActivityAt) / 60_000.0).toInt()

    /** Default rest of an added exercise (the workouts' default). */
    val defaultRest: Int get() = Workouts.DEFAULT_REST_SECONDS
}
