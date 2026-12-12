package com.myfamilypal.feature.workouts.adapters.outbound

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.workouts.domain.ActiveSessionInfo
import com.myfamilypal.feature.workouts.domain.ActiveSessionProbe
import com.myfamilypal.feature.workouts.domain.CopyScope
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.Exercise
import com.myfamilypal.feature.workouts.domain.ExerciseCatalog
import com.myfamilypal.feature.workouts.domain.ExerciseDraft
import com.myfamilypal.feature.workouts.domain.ExerciseOrigin
import com.myfamilypal.feature.workouts.domain.ExerciseRepository
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.HealthMember
import com.myfamilypal.feature.workouts.domain.HealthMembers
import com.myfamilypal.feature.workouts.domain.HealthViewer
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.LoggedSet
import com.myfamilypal.feature.workouts.domain.Muscles
import com.myfamilypal.feature.workouts.domain.PlanModel
import com.myfamilypal.feature.workouts.domain.Plans
import com.myfamilypal.feature.workouts.domain.SetTarget
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutExercise
import com.myfamilypal.feature.workouts.domain.WorkoutPlan
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
import com.myfamilypal.feature.workouts.domain.Workouts
import java.time.Clock
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneOffset

/**
 * In-memory health data of the family, seeded like the approved prototypes of module 03 (Guilherme's "Empurrar, puxar
 * e pernas" plan, Theo's "Corpo todo", the Pullover history), with the prototypes' clock (8 December 2026). Used with
 * the `dev.fakeAdapters` flag and by the tests; one instance backs the three ports below.
 */
class FakeHealthStore(val catalog: ExerciseCatalog = ExerciseCatalogSource.load(), val clock: Clock = prototypeClock()) {
    var viewerId = GUILHERME
    val members = mutableListOf(
        HealthMember(GUILHERME, "Guilherme", tone = 1, dependent = false),
        HealthMember(MARINA, "Marina", tone = 2, dependent = false),
        HealthMember(THEO, "Theo", tone = 3, dependent = true, guardedByViewer = true),
    )
    val family = mutableListOf<Exercise>()
    val workouts = linkedMapOf<String, Workout>()
    val plans = linkedMapOf<String, WorkoutPlan>()
    val history = mutableMapOf<Pair<String, String>, MutableList<ExerciseSession>>()
    val lastUsed = mutableMapOf<String, MutableMap<String, Instant>>()
    val activeSessions = mutableMapOf<String, ActiveSessionInfo>()
    private var seq = 0
    fun newId(prefix: String) = "$prefix-${++seq}"

    fun exercise(id: String): Exercise? = family.firstOrNull { it.id == id } ?: catalog.exercises.firstOrNull { it.id == id }

    fun allExercises(): List<Exercise> = catalog.exercises + family

    /** A workout exercise from the library, with targets as (reps, load) pairs. */
    fun item(exerciseId: String, vararg sets: Pair<Int, Double?>, rest: Int = Workouts.DEFAULT_REST_SECONDS, group: Int? = null): WorkoutExercise {
        val e = requireNotNull(exercise(exerciseId)) { exerciseId }
        val targets = sets.map { (v, load) -> if (e.logType == LogType.Duration) SetTarget(durationSeconds = v, loadKg = load) else SetTarget(reps = v, loadKg = load) }
        return WorkoutExercise(newId("we"), e.id, e.name, e.logType, e.equipment, e.primaryMuscles, e.secondaryMuscles, targets, rest, group)
    }

    private fun sets(n: Int, reps: Int, load: Double?) = Array(n) { reps to load }

    fun seed(): FakeHealthStore = apply {
        family += Exercise(INVERTED_ROW, ExerciseOrigin.Family, "Remada invertida na mesa", listOf(Muscles.BACK), emptyList(), Equipment.BODYWEIGHT, LogType.Reps, createdBy = MARINA)
        family += Exercise(BOX_STEP_UP, ExerciseOrigin.Family, "Subida no caixote com mochila", listOf(Muscles.QUADRICEPS, Muscles.GLUTES), emptyList(), Equipment.OTHER, LogType.WeightReps, createdBy = GUILHERME)

        val today = LocalDate.now(clock)
        fun ago(days: Long) = today.minusDays(days)
        val push1 = Workout("w-push1", GUILHERME, "Empurrar 1", listOf(
            item("barbell-bench-press", *sets(4, 10, 60.0)), item("incline-dumbbell-press", *sets(3, 12, 22.0)), item("cable-crossover", *sets(3, 12, 15.0)),
            item("overhead-press", *sets(3, 10, 35.0)), item("lateral-raise", *sets(3, 15, 8.0)), item("triceps-rope-pushdown", *sets(3, 12, 25.0)),
            item("overhead-dumbbell-triceps-extension", *sets(3, 12, 16.0)), item("push-up", *sets(2, 15, null)),
        ), manualMinutes = 65, lastSessionOn = ago(5))
        val pull1 = Workout(PULL1, GUILHERME, "Puxar 1", listOf(
            item("pull-up", *sets(3, 8, null)), item("barbell-bent-over-row", *sets(4, 10, 50.0)), item("one-arm-dumbbell-row", *sets(3, 12, 24.0)),
            item("lat-pulldown", *sets(3, 12, 55.0)), item("seated-cable-row", *sets(3, 12, 50.0)), item("barbell-curl", *sets(3, 10, 25.0)), item("hammer-curl", *sets(3, 12, 12.0)),
        ), manualMinutes = 58, lastSessionOn = ago(1))
        val legs1 = Workout(LEGS1, GUILHERME, "Pernas 1", listOf(
            item("back-squat", 10 to 60.0, 8 to 70.0, 8 to 75.0, 6 to 80.0),
            item(LEG_PRESS, *sets(3, 12, 150.0)),
            item("leg-extension", *sets(3, 12, 45.0)),
            item(LEG_CURL, *sets(3, 12, 35.0)),
            item("barbell-hip-thrust", *sets(3, 10, 60.0), group = 1),
            item("crunch", *sets(3, 15, null), group = 1),
            item("standing-calf-raise", *sets(4, 15, 50.0)),
        ), manualMinutes = 62, lastSessionOn = ago(11))
        val push2 = Workout("w-push2", GUILHERME, "Empurrar 2", listOf(
            item("incline-dumbbell-press", *sets(4, 10, 24.0)), item("dumbbell-fly", *sets(3, 12, 12.0)), item("push-up", *sets(3, 15, null)),
            item("seated-dumbbell-shoulder-press", *sets(3, 10, 18.0)), item("lateral-raise", *sets(3, 15, 8.0)), item("bench-dip", *sets(3, 12, null)), item("triceps-rope-pushdown", *sets(3, 12, 25.0)),
        ), manualMinutes = 61, lastSessionOn = ago(10))
        val pull2 = Workout("w-pull2", GUILHERME, "Puxar 2", listOf(
            item("deadlift", *sets(3, 6, 90.0)), item("lat-pulldown", *sets(3, 10, 60.0)), item("seated-cable-row", *sets(3, 10, 55.0)), item("one-arm-dumbbell-row", *sets(3, 10, 26.0)),
            item("face-pull", *sets(3, 15, 15.0)), item("dumbbell-curl", *sets(3, 12, 12.0)), item("hammer-curl", *sets(3, 12, 12.0)),
        ), manualMinutes = 60, lastSessionOn = ago(9))
        val legs2 = Workout("w-legs2", GUILHERME, "Pernas 2", listOf(
            item("goblet-squat", *sets(3, 12, 28.0)), item("romanian-deadlift", *sets(3, 10, 22.0)), item("walking-lunge", *sets(3, 12, 14.0)),
            item("leg-extension", *sets(3, 15, 40.0)), item(LEG_CURL, *sets(3, 12, 35.0)), item("standing-calf-raise", *sets(4, 15, 50.0)),
        ), manualMinutes = 55, lastSessionOn = ago(8))
        listOf(push1, pull1, legs1, push2, pull2, legs2).forEach { workouts[it.id] = it }
        plans[GUILHERME] = WorkoutPlan("p-guilherme", GUILHERME, "Empurrar, puxar e pernas", PlanModel.Cycle,
            cycle = listOf(push1.id, pull1.id, legs1.id, null, push2.id, pull2.id, legs2.id, null), lastDonePosition = 1)

        val theoA = Workout("w-theo-a", THEO, "Corpo todo A", listOf(
            item("goblet-squat", *sets(3, 12, 8.0)), item("push-up", *sets(3, 10, null)), item("one-arm-dumbbell-row", *sets(3, 12, 6.0)), item("plank", *sets(3, 30, null)),
        ), lastSessionOn = ago(3))
        val theoB = Workout("w-theo-b", THEO, "Corpo todo B", listOf(
            item("walking-lunge", *sets(3, 10, 4.0)), item("band-pull-apart", *sets(3, 15, null)), item("bench-dip", *sets(3, 10, null)), item("crunch", *sets(3, 15, null)),
        ), lastSessionOn = ago(2))
        listOf(theoA, theoB).forEach { workouts[it.id] = it }
        plans[THEO] = WorkoutPlan("p-theo", THEO, "Corpo todo", PlanModel.Cycle, cycle = listOf(theoA.id, theoB.id, null), lastDonePosition = 1, builtBy = "Guilherme")

        val marina = Workout("w-marina-a", MARINA, "Treino A", listOf(item("goblet-squat", *sets(3, 12, 16.0)), item("lat-pulldown", *sets(3, 12, 35.0))))
        workouts[marina.id] = marina
        plans[MARINA] = WorkoutPlan("p-marina", MARINA, "Força em 3 dias", PlanModel.Cycle, cycle = listOf(marina.id, null))

        // Pullover com halter: the history of BibliotecaExercicios (14 kg per dumbbell, record of 2 December).
        history[GUILHERME to PULLOVER] = mutableListOf(
            ExerciseSession("s-1", LocalDate.of(2026, 11, 4), "Puxar 1", List(3) { LoggedSet(12, 12.0) }),
            ExerciseSession("s-2", LocalDate.of(2026, 11, 11), "Puxar 2", listOf(LoggedSet(12, 12.0), LoggedSet(12, 12.0), LoggedSet(12, 13.0))),
            ExerciseSession("s-3", LocalDate.of(2026, 11, 18), "Puxar 1", listOf(LoggedSet(12, 13.0), LoggedSet(10, 13.0), LoggedSet(10, 13.0))),
            ExerciseSession("s-4", LocalDate.of(2026, 11, 25), "Puxar 2", listOf(LoggedSet(12, 13.0), LoggedSet(12, 13.0), LoggedSet(11, 13.0))),
            ExerciseSession("s-5", LocalDate.of(2026, 11, 28), "Puxar 2", listOf(LoggedSet(12, 13.0), LoggedSet(12, 13.0), LoggedSet(10, 13.0))),
            ExerciseSession("s-6", LocalDate.of(2026, 12, 2), "Puxar 1", listOf(LoggedSet(12, 14.0), LoggedSet(12, 14.0), LoggedSet(12, 14.0), LoggedSet(10, 14.0)), note = "banco no furo 3"),
            ExerciseSession("s-7", LocalDate.of(2026, 12, 7), "Puxar 1", listOf(LoggedSet(14, 14.0), LoggedSet(12, 14.0), LoggedSet(12, 14.0))),
        )
        fun at(date: LocalDate, hour: Int) = date.atTime(hour, 0).toInstant(ZoneOffset.UTC)
        lastUsed[GUILHERME] = mutableMapOf(
            "one-arm-dumbbell-row" to at(ago(1), 9), PULLOVER to at(ago(1), 8), "seated-cable-row" to at(ago(9), 8), "barbell-bent-over-row" to at(ago(11), 8),
        )
    }

    /** Guilherme in the middle of Puxar 1 (TreinosPlano · emAndamento and sessaoAberta). */
    fun openSession() = apply {
        activeSessions[GUILHERME] = ActiveSessionInfo("s-open", GUILHERME, "Puxar 1", 3, 7, LocalTime.of(7, 42))
    }

    // ------------------------------------------------------------------------------------------- ports

    val exercises: ExerciseRepository = object : ExerciseRepository {
        override suspend fun catalog() = MfpResult.Success(ExerciseCatalog(catalog.vocabulary, allExercises()))
        override suspend fun get(exerciseId: String): MfpResult<Exercise> = exercise(exerciseId)?.let { MfpResult.Success(it) } ?: MfpResult.Failure(MfpError.NotFound())
        override suspend fun lastUsed(memberId: String) = MfpResult.Success(lastUsed[memberId].orEmpty().toMap())
        override suspend fun history(memberId: String, exerciseId: String) = MfpResult.Success(history[memberId to exerciseId].orEmpty().sortedByDescending { it.date })
        override suspend fun createCustom(draft: ExerciseDraft): MfpResult<Exercise> {
            val e = Exercise(newId("fam"), ExerciseOrigin.Family, draft.name, draft.primaryMuscles, draft.secondaryMuscles, draft.equipment, draft.logType, createdBy = viewerId, duplicatedFrom = draft.duplicatedFrom)
            family += e
            return MfpResult.Success(e)
        }
        override suspend fun updateCustom(exerciseId: String, draft: ExerciseDraft): MfpResult<Exercise> {
            val i = family.indexOfFirst { it.id == exerciseId }
            if (i < 0) return MfpResult.Failure(MfpError.NotFound())
            family[i] = family[i].copy(name = draft.name, primaryMuscles = draft.primaryMuscles, secondaryMuscles = draft.secondaryMuscles, equipment = draft.equipment, logType = draft.logType)
            workouts.replaceAll { _, w -> w.copy(exercises = w.exercises.map { if (it.exerciseId == exerciseId) it.copy(name = draft.name, equipment = draft.equipment, logType = draft.logType, primaryMuscles = draft.primaryMuscles) else it }) }
            return MfpResult.Success(family[i])
        }
        override suspend fun deleteCustom(exerciseId: String): MfpResult<Int> {
            if (family.none { it.id == exerciseId }) return MfpResult.Failure(MfpError.NotFound())
            val using = workoutsUsingNow(exerciseId)
            family.removeAll { it.id == exerciseId }
            workouts.replaceAll { _, w -> w.copy(exercises = w.exercises.filterNot { it.exerciseId == exerciseId }) }
            return MfpResult.Success(using)
        }
        override suspend fun workoutsUsing(exerciseId: String) = MfpResult.Success(workoutsUsingNow(exerciseId))
    }

    private fun workoutsUsingNow(exerciseId: String) = workouts.values.count { w -> w.exercises.any { it.exerciseId == exerciseId } }

    val workoutRepository: WorkoutRepository = object : WorkoutRepository {
        override suspend fun list(memberId: String) = MfpResult.Success(workouts.values.filter { it.memberId == memberId })
        override suspend fun get(workoutId: String): MfpResult<Workout> = workouts[workoutId]?.let { MfpResult.Success(it) } ?: MfpResult.Failure(MfpError.NotFound())
        override suspend fun save(workout: Workout): MfpResult<Workout> {
            workouts[workout.id] = workout
            return MfpResult.Success(workout)
        }
        override suspend fun delete(workoutId: String): MfpResult<Unit> {
            workouts.remove(workoutId) ?: return MfpResult.Failure(MfpError.NotFound())
            plans.replaceAll { _, p -> p.copy(cycle = p.cycle.map { if (it == workoutId) null else it }, weekly = p.weekly.mapValues { (_, w) -> if (w == workoutId) null else w }) }
            return MfpResult.Success(Unit)
        }
        override suspend fun activePlan(memberId: String) = MfpResult.Success(plans[memberId])
        override suspend fun savePlan(plan: WorkoutPlan): MfpResult<WorkoutPlan> {
            plans[plan.memberId] = plan
            return MfpResult.Success(plan)
        }
        override suspend fun copy(scope: CopyScope, sourceId: String, targetMemberId: String): MfpResult<String> {
            val target = members.firstOrNull { it.id == targetMemberId } ?: return MfpResult.Failure(MfpError.NotFound())
            fun copyWorkout(id: String): String {
                val w = workouts.getValue(id)
                val copy = Workouts.copyFor(w, newId("w"), targetMemberId, target.dependent)
                workouts[copy.id] = copy
                return copy.id
            }
            return when (scope) {
                CopyScope.Workout -> if (workouts.containsKey(sourceId)) MfpResult.Success(copyWorkout(sourceId)) else MfpResult.Failure(MfpError.NotFound())
                CopyScope.Plan -> {
                    val plan = plans.values.firstOrNull { it.id == sourceId } ?: return MfpResult.Failure(MfpError.NotFound())
                    val ids = (plan.cycle.filterNotNull() + plan.weekly.values.filterNotNull()).distinct().associateWith(::copyWorkout)
                    val author = members.firstOrNull { it.id == viewerId }?.name
                    // The target's active plan is kept as an inactive one (only the copy is active here).
                    val copy = Plans.copyFor(plan, newId("p"), targetMemberId, ids, builtBy = author)
                    plans[targetMemberId] = copy
                    MfpResult.Success(copy.id)
                }
            }
        }
    }

    val healthMembers: HealthMembers = HealthMembers { MfpResult.Success(HealthViewer(viewerId, members.sortedBy { if (it.id == viewerId) 0 else 1 })) }

    val sessionProbe: ActiveSessionProbe = object : ActiveSessionProbe {
        override suspend fun active(memberId: String) = activeSessions[memberId]
        override suspend fun discard(sessionId: String): MfpResult<Unit> {
            activeSessions.entries.removeAll { it.value.sessionId == sessionId }
            return MfpResult.Success(Unit)
        }
    }

    companion object {
        const val GUILHERME = "m-guilherme"
        const val MARINA = "m-marina1"
        const val THEO = "m-theo"
        const val PULL1 = "w-pull1"
        const val LEGS1 = "w-legs1"
        const val LEG_PRESS = "leg-press-45"
        const val LEG_CURL = "lying-leg-curl"
        const val PULLOVER = "dumbbell-pullover"
        const val INVERTED_ROW = "fam-inverted-row"
        const val BOX_STEP_UP = "fam-box-step-up"

        /** The prototypes' day: 8 December 2026, 9 a.m. in São Paulo. */
        fun prototypeClock(): Clock = Clock.fixed(Instant.parse("2026-12-08T12:00:00Z"), ZoneOffset.ofHours(-3))

        fun prototype(clock: Clock = prototypeClock()) = FakeHealthStore(clock = clock).seed()
    }
}
