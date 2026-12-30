package com.myfamilypal.feature.workouts.domain

import java.time.Instant
import java.time.LocalDate
import kotlin.math.roundToInt

/** Target of one set (RN-SAU-TREINO-003/-011): reps or duration, and an optional load in kg (per dumbbell for a pair). */
data class SetTarget(val reps: Int? = null, val durationSeconds: Int? = null, val loadKg: Double? = null)

/** An exercise of a workout, in execution order, with the library data the screens and the session need. */
data class WorkoutExercise(
    val id: String,
    val exerciseId: String,
    val name: String,
    val logType: LogType,
    val equipment: String,
    val primaryMuscles: List<String>,
    val secondaryMuscles: List<String> = emptyList(),
    val sets: List<SetTarget>,
    val restSeconds: Int = Workouts.DEFAULT_REST_SECONDS,
    val supersetGroup: Int? = null,
    val note: String? = null,
    /** Only in the exercises done by time; read it with [timer]. */
    val timerMode: TimerMode? = null,
    /** One side at a time: a countdown counts both (RN-SAU-EXECUCAO-017). */
    val perSide: Boolean = false,
) {
    val timer: TimerMode? get() = TimerMode.of(logType, timerMode)
    val perDumbbell: Boolean get() = equipment == Equipment.DUMBBELL_PAIR
}

/** A member's workout (RN-SAU-TREINO-001). [manualMinutes] is the duration the member typed, which wins. */
data class Workout(
    val id: String,
    val memberId: String,
    val name: String,
    val exercises: List<WorkoutExercise>,
    val manualMinutes: Int? = null,
    val copiedFrom: String? = null,
    val lastSessionOn: LocalDate? = null,
    /** The last edit, by anyone; null when the service did not say. */
    val updatedAt: Instant? = null,
    /** Grows with every edit; null when the service did not say (DIV-2349). */
    val version: Int? = null,
)

/** How the targets of an exercise read (RN-SAU-TREINO-011). */
sealed interface TargetSummary {
    val sets: Int
    /** Load: one value, a range (different per set) or none. */
    val minLoadKg: Double?
    val maxLoadKg: Double?

    /** All sets equal: "3 × 12 · 14 kg". */
    data class Uniform(override val sets: Int, val reps: Int?, val durationSeconds: Int?, override val minLoadKg: Double?, override val maxLoadKg: Double?) : TargetSummary

    /** Different reps or durations: "4 × 10, 8, 8, 6". */
    data class PerSet(override val sets: Int, val values: List<Int?>, val byDuration: Boolean, override val minLoadKg: Double?, override val maxLoadKg: Double?) : TargetSummary
}

/** Rules of the workout and its exercises (RN-SAU-TREINO-001, -003, -004, -011 to -016). Pure. */
object Workouts {
    const val DEFAULT_REST_SECONDS = 90
    const val MAX_REST_SECONDS = 600
    const val NAME_MAX = 60
    const val MAX_EXERCISES = 50
    const val MAX_SETS = 20
    const val MAX_REPS = 200
    const val MAX_DURATION_SECONDS = 21_600
    const val MAX_LOAD_KG = 999.0
    const val SECONDS_PER_REP = 3
    const val CHANGE_SECONDS = 60
    const val SUPERSET_MIN = 2
    const val SUPERSET_MAX = 4

    fun summary(exercise: WorkoutExercise): TargetSummary {
        val loads = exercise.sets.mapNotNull { it.loadKg?.takeIf { l -> l > 0 } }
        val min = loads.minOrNull()
        val max = loads.maxOrNull()
        val byDuration = exercise.sets.any { it.durationSeconds != null } && exercise.sets.none { it.reps != null }
        val values = exercise.sets.map { if (byDuration) it.durationSeconds else it.reps }
        return if (values.distinct().size <= 1) {
            TargetSummary.Uniform(exercise.sets.size, if (byDuration) null else values.firstOrNull(), if (byDuration) values.firstOrNull() else null, min, max)
        } else {
            TargetSummary.PerSet(exercise.sets.size, values, byDuration, min, max)
        }
    }

    /**
     * Estimated seconds (RN-SAU-TREINO-015): per set, 3 s per rep (or the set duration) plus the rest; 60 s of change
     * per exercise. In a superset the summed rest counts once per round, after the last exercise of the group.
     */
    fun estimatedSeconds(exercises: List<WorkoutExercise>): Int {
        var total = 0
        blocks(exercises).forEach { block ->
            block.forEach { e -> total += e.sets.sumOf { s -> s.durationSeconds ?: ((s.reps ?: 0) * SECONDS_PER_REP) } + CHANGE_SECONDS }
            if (block.size == 1) {
                total += block[0].sets.size * block[0].restSeconds
            } else {
                val rounds = block.maxOf { it.sets.size }
                total += rounds * block.sumOf { it.restSeconds }
            }
        }
        return total
    }

    /** Minutes shown: the ones typed by the member, or the calculation rounded to minutes. */
    fun estimatedMinutes(workout: Workout): Int = workout.manualMinutes ?: (estimatedSeconds(workout.exercises) / 60.0).roundToInt()

    /** The most common rest of a workout, for the day header ("descanso padrão 1:30"); in a tie, the one that comes first. */
    fun usualRest(exercises: List<WorkoutExercise>): Int =
        exercises.groupingBy { it.restSeconds }.eachCount().maxByOrNull { it.value }?.key ?: DEFAULT_REST_SECONDS

    /** Consecutive exercises of the same superset group form one block; the others are blocks of one. */
    fun blocks(exercises: List<WorkoutExercise>): List<List<WorkoutExercise>> {
        val out = mutableListOf<MutableList<WorkoutExercise>>()
        exercises.forEach { e ->
            val last = out.lastOrNull()
            if (e.supersetGroup != null && last != null && last.last().supersetGroup == e.supersetGroup) last += e else out += mutableListOf(e)
        }
        return out
    }

    /** Superset rest: the sum of the rests of its exercises (RN-SAU-TREINO-013). */
    fun supersetRest(block: List<WorkoutExercise>): Int = block.sumOf { it.restSeconds }

    /**
     * Moves an exercise (or its whole superset block) one block up or down (RN-SAU-TREINO-012/-013). Returns the same
     * list at the edges.
     */
    fun move(exercises: List<WorkoutExercise>, exerciseId: String, up: Boolean): List<WorkoutExercise> {
        val blocks = blocks(exercises).toMutableList()
        val i = blocks.indexOfFirst { b -> b.any { it.id == exerciseId } }
        val j = if (up) i - 1 else i + 1
        if (i < 0 || j !in blocks.indices) return exercises
        val tmp = blocks[i]; blocks[i] = blocks[j]; blocks[j] = tmp
        return blocks.flatten()
    }

    /** Takes the block at [from] to the place [to], counted in blocks: a superset moves whole (RF-SAU-TREINO-012 C01, C03). */
    fun moveBlock(exercises: List<WorkoutExercise>, from: Int, to: Int): List<WorkoutExercise> {
        val blocks = blocks(exercises).toMutableList()
        if (from !in blocks.indices || to !in blocks.indices) return exercises
        blocks.add(to, blocks.removeAt(from))
        return blocks.flatten()
    }

    fun canMove(exercises: List<WorkoutExercise>, exerciseId: String, up: Boolean): Boolean = move(exercises, exerciseId, up) != exercises

    /**
     * Joins the exercise with its neighbour (above or below) into a superset of 2 to 4 consecutive exercises. If the
     * neighbour is already in a group, the exercise joins it. Null when the group would pass 4 or there is no neighbour.
     */
    fun makeSuperset(exercises: List<WorkoutExercise>, exerciseId: String, withAbove: Boolean): List<WorkoutExercise>? {
        val i = exercises.indexOfFirst { it.id == exerciseId }
        val j = if (withAbove) i - 1 else i + 1
        if (i < 0 || j !in exercises.indices) return null
        val group = exercises[j].supersetGroup ?: exercises[i].supersetGroup ?: ((exercises.mapNotNull { it.supersetGroup }.maxOrNull() ?: 0) + 1)
        val joined = exercises.mapIndexed { k, e -> if (k == i || k == j || (e.supersetGroup != null && (e.supersetGroup == exercises[i].supersetGroup || e.supersetGroup == exercises[j].supersetGroup))) e.copy(supersetGroup = group) else e }
        return if (joined.count { it.supersetGroup == group } > SUPERSET_MAX) null else joined
    }

    /**
     * Undoes the superset that [exerciseId] is in. Null when the exercise is no longer in the workout. The number of a
     * group is not kept between reads (the service numbers them in order of appearance), so it does not say which
     * superset was tapped (DIV-2297).
     */
    fun undoSupersetOf(exercises: List<WorkoutExercise>, exerciseId: String): List<WorkoutExercise>? {
        val exercise = exercises.firstOrNull { it.id == exerciseId } ?: return null
        return exercise.supersetGroup?.let { undoSuperset(exercises, it) } ?: exercises
    }

    /** Undoing a superset keeps the order (RN-SAU-TREINO-013). */
    fun undoSuperset(exercises: List<WorkoutExercise>, group: Int): List<WorkoutExercise> =
        exercises.map { if (it.supersetGroup == group) it.copy(supersetGroup = null) else it }

    /** Removing leaves a lone exercise of a superset outside any group. */
    fun remove(exercises: List<WorkoutExercise>, exerciseId: String): List<WorkoutExercise> {
        val removed = exercises.firstOrNull { it.id == exerciseId } ?: return exercises
        val rest = exercises.filterNot { it.id == exerciseId }
        val group = removed.supersetGroup ?: return rest
        return if (rest.count { it.supersetGroup == group } < SUPERSET_MIN) undoSuperset(rest, group) else rest
    }

    /**
     * Swap (RN-SAU-TREINO-014): the new exercise keeps the number of sets and the rep or duration targets; the target
     * load stays only with the same equipment.
     */
    fun swap(old: WorkoutExercise, replacement: Exercise): WorkoutExercise {
        val sameEquipment = old.equipment == replacement.equipment
        return old.copy(
            exerciseId = replacement.id,
            name = replacement.name,
            logType = replacement.logType,
            timerMode = replacement.timerMode,
            perSide = replacement.perSide,
            equipment = replacement.equipment,
            primaryMuscles = replacement.primaryMuscles,
            secondaryMuscles = replacement.secondaryMuscles,
            sets = if ((old.timer != null) != (replacement.timer != null)) usualSets(replacement, old.sets.size) else old.sets.map { if (sameEquipment) it else it.copy(loadKg = null) },
        )
    }

    /** Time of a set that has no target yet: 20 min with a stopwatch, 60 s counting down (RF-SAU-TREINO-015). */
    fun usualSeconds(mode: TimerMode?): Int = if (mode == TimerMode.Stopwatch) 1200 else 60

    /** Sets of an exercise with no target in its measure (DIV-1584): 12 repetitions, or its usual time, in one set with a stopwatch. */
    private fun usualSets(exercise: Exercise, count: Int): List<SetTarget> {
        val target = exercise.timer?.let { SetTarget(durationSeconds = usualSeconds(it)) } ?: SetTarget(reps = 12)
        return List(if (exercise.timer == TimerMode.Stopwatch) 1 else count) { target }
    }

    /** An exercise that enters a workout, with the defaults of the member who owns it and no load (RF-SAU-TREINO-019). */
    fun newExercise(id: String, exercise: Exercise, defaults: TrainingDefaults): WorkoutExercise =
        newExercise(id, exercise, defaults.setsOf(exercise), defaults.restSeconds)

    /**
     * A new exercise of the session, which does not follow the member's defaults: three sets of 12 (or 60 s), or one of
     * 20 min with a stopwatch, no load, the default rest (RF-SAU-TREINO-015).
     */
    fun newSessionExercise(id: String, exercise: Exercise): WorkoutExercise = newExercise(id, exercise, usualSets(exercise, 3), DEFAULT_REST_SECONDS)

    private fun newExercise(id: String, exercise: Exercise, sets: List<SetTarget>, restSeconds: Int) = WorkoutExercise(
        id = id,
        exerciseId = exercise.id,
        name = exercise.name,
        logType = exercise.logType,
        timerMode = exercise.timerMode,
        perSide = exercise.perSide,
        equipment = exercise.equipment,
        primaryMuscles = exercise.primaryMuscles,
        secondaryMuscles = exercise.secondaryMuscles,
        sets = sets,
        restSeconds = restSeconds,
    )

    /** Applies the load of [index] to the following sets ("Aplicar às séries seguintes"). */
    fun applyLoadToNext(sets: List<SetTarget>, index: Int): List<SetTarget> =
        sets.mapIndexed { i, s -> if (i > index) s.copy(loadKg = sets[index].loadKg) else s }

    enum class Problem { Name, NoExercises, TooManyExercises, Sets, Reps, Duration, Load, Rest }

    /** RN-SAU-TREINO-001/-003/-004/-015. */
    fun validate(workout: Workout): Set<Problem> = buildSet {
        if (workout.name.trim().length !in 1..NAME_MAX) add(Problem.Name)
        if (workout.exercises.isEmpty()) add(Problem.NoExercises)
        if (workout.exercises.size > MAX_EXERCISES) add(Problem.TooManyExercises)
        workout.exercises.forEach { e ->
            if (e.sets.size !in 1..MAX_SETS) add(Problem.Sets)
            if (e.restSeconds !in 0..MAX_REST_SECONDS) add(Problem.Rest)
            e.sets.forEach { s ->
                if (s.reps == null && s.durationSeconds == null) add(Problem.Reps)
                s.reps?.let { if (it !in 1..MAX_REPS) add(Problem.Reps) }
                s.durationSeconds?.let { if (it !in 1..MAX_DURATION_SECONDS) add(Problem.Duration) }
                s.loadKg?.let { if (it < 0 || it > MAX_LOAD_KG || kotlin.math.abs(it * 100 - kotlin.math.round(it * 100)) > 1e-6) add(Problem.Load) }
            }
        }
    }

    /** Copy for another member (RN-SAU-TREINO-016): independent, no sessions; loads blank for a dependent. */
    fun copyFor(workout: Workout, newId: String, targetMemberId: String, targetIsDependent: Boolean): Workout = workout.copy(
        id = newId,
        memberId = targetMemberId,
        copiedFrom = workout.id,
        lastSessionOn = null,
        exercises = workout.exercises.map { e -> if (targetIsDependent) e.copy(sets = e.sets.map { it.copy(loadKg = null) }) else e },
    )
}
