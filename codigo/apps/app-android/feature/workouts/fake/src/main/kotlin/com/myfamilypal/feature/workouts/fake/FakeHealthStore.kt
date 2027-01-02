package com.myfamilypal.feature.workouts.fake

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.workouts.adapters.outbound.ExerciseCatalogSource
import com.myfamilypal.feature.workouts.domain.ActiveSessionInfo
import com.myfamilypal.feature.workouts.domain.ActiveSessionProbe
import com.myfamilypal.feature.workouts.domain.CopyResult
import com.myfamilypal.feature.workouts.domain.CopyScope
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.Exercise
import com.myfamilypal.feature.workouts.domain.ExerciseCatalog
import com.myfamilypal.feature.workouts.domain.ExerciseDraft
import com.myfamilypal.feature.workouts.domain.ExerciseOrigin
import com.myfamilypal.feature.workouts.domain.ExerciseRepository
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.FreeWorkout
import com.myfamilypal.feature.workouts.domain.HealthAccess
import com.myfamilypal.feature.workouts.domain.ExerciseVideo
import com.myfamilypal.feature.workouts.domain.HealthMember
import com.myfamilypal.feature.workouts.domain.HealthMembers
import com.myfamilypal.feature.workouts.domain.HealthViewer
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.LoggedSet
import com.myfamilypal.feature.workouts.domain.Muscles
import com.myfamilypal.feature.workouts.domain.PlanModel
import com.myfamilypal.feature.workouts.domain.PlanPlacement
import com.myfamilypal.feature.workouts.domain.PlanShelf
import com.myfamilypal.feature.workouts.domain.PlanSlot
import com.myfamilypal.feature.workouts.domain.PlanSummary
import com.myfamilypal.feature.workouts.domain.Plans
import com.myfamilypal.feature.workouts.domain.QuickLog
import com.myfamilypal.feature.workouts.domain.SetTarget
import com.myfamilypal.feature.workouts.domain.TrainingDefaults
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutExercise
import com.myfamilypal.feature.workouts.domain.WorkoutPlan
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
import com.myfamilypal.feature.workouts.domain.Workouts
import java.time.Clock
import java.time.DayOfWeek
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneOffset

/**
 * In-memory health data of the family, seeded like the approved prototypes of module 03 (Guilherme's "Empurrar, puxar
 * e pernas" plan, Theo's "Corpo todo", the Pullover history), with the prototypes' clock (8 December 2026). Used by the `mock`
 * variant (ADR-0051) and by the tests; one instance backs the three ports below.
 */
class FakeHealthStore(val catalog: ExerciseCatalog = ExerciseCatalogSource.load(), val clock: Clock = prototypeClock()) {
    var viewerId = GUILHERME
    val members = mutableListOf(
        HealthMember(GUILHERME, "Guilherme", tone = 1, dependent = false),
        HealthMember(MARINA, "Marina", tone = 2, dependent = false),
        HealthMember(THEO, "Theo", tone = 3, dependent = true, guardedByViewer = true),
    )
    val family = mutableListOf<Exercise>()

    /** The family's video of each exercise (RF-SAU-EXERCICIO-007), by exercise id. */
    val videos = mutableMapOf<String, ExerciseVideo>()

    /** Makes the next change of a video fail, as the service refusing or not answering. */
    var videoFailure: MfpError? = null
    val workouts = linkedMapOf<String, Workout>()
    /** The active plan of each member. */
    val plans = linkedMapOf<String, WorkoutPlan>()
    /** The family's saved plans, with the day each one was saved. */
    val savedPlans = mutableListOf<Pair<WorkoutPlan, LocalDate>>()
    /** By member; who has none gets the app's own (RF-SAU-TREINO-019 C03). */
    val trainingDefaults = mutableMapOf<String, TrainingDefaults>()
    val history = mutableMapOf<Pair<String, String>, MutableList<ExerciseSession>>()
    val lastUsed = mutableMapOf<String, MutableMap<String, Instant>>()
    val activeSessions = mutableMapOf<String, ActiveSessionInfo>()
    private var seq = 0
    fun newId(prefix: String) = "$prefix-${++seq}"

    fun exercise(id: String): Exercise? = family.firstOrNull { it.id == id } ?: catalog.exercises.firstOrNull { it.id == id }

    /** Exercises a scenario takes out of the library, when it needs a search with few answers. */
    val hidden = mutableSetOf<String>()

    fun allExercises(): List<Exercise> = (catalog.exercises + family).filterNot { it.id in hidden }

    /** A workout exercise from the library, with targets as (reps, load) pairs. */
    fun item(exerciseId: String, vararg sets: Pair<Int, Double?>, rest: Int = Workouts.DEFAULT_REST_SECONDS, group: Int? = null): WorkoutExercise {
        val e = requireNotNull(exercise(exerciseId)) { exerciseId }
        val targets = sets.map { (v, load) -> if (e.timer != null) SetTarget(durationSeconds = v, loadKg = load) else SetTarget(reps = v, loadKg = load) }
        return WorkoutExercise(newId("we"), e.id, e.name, e.logType, e.equipment, e.primaryMuscles, e.secondaryMuscles, targets, rest, group, timerMode = e.timerMode, perSide = e.perSide)
    }

    private fun sets(n: Int, reps: Int, load: Double?) = Array(n) { reps to load }

    fun seed(): FakeHealthStore = apply {
        family += Exercise(INVERTED_ROW, ExerciseOrigin.Family, "Remada invertida na mesa", listOf(Muscles.BACK), emptyList(), Equipment.BODYWEIGHT, LogType.Reps, createdBy = MARINA)
        family += Exercise(BOX_STEP_UP, ExerciseOrigin.Family, "Subida no caixote com mochila", listOf(Muscles.QUADRICEPS, Muscles.GLUTES), emptyList(), Equipment.OTHER, LogType.WeightReps, createdBy = GUILHERME)

        // Round r09 of the prototypes: today is Tuesday 8 December; Empurrar 1 (day 1) was yesterday, so the next one
        // is day 2, Puxar 1 (RN-SAU-TREINO-010), and each day was last done one day further back.
        val today = LocalDate.now(clock)
        fun ago(days: Long) = today.minusDays(days)
        val push1 = Workout("w-push1", GUILHERME, "Empurrar 1", listOf(
            item("barbell-bench-press", *sets(4, 10, 60.0)), item("incline-dumbbell-press", *sets(3, 12, 22.0)), item("cable-crossover", *sets(3, 12, 15.0)),
            item("overhead-press", *sets(3, 10, 35.0)), item("lateral-raise", *sets(3, 15, 8.0)), item("triceps-rope-pushdown", *sets(3, 12, 25.0)),
            item("overhead-dumbbell-triceps-extension", *sets(3, 12, 16.0)), item("push-up", *sets(2, 15, null)),
        ), manualMinutes = 65, lastSessionOn = ago(1))
        // Puxar 1 as ExecucaoTreino draws it: seven exercises, three sets each, the curl and the rope in a superset.
        val pull1 = Workout(PULL1, GUILHERME, "Puxar 1", listOf(
            item("pull-up", 6 to null, 5 to null, 5 to null, rest = 120), item("barbell-bent-over-row", *sets(3, 10, 50.0)), item("one-arm-dumbbell-row", *sets(3, 12, 24.0)),
            item(PULLOVER, *sets(3, 12, 14.0), rest = 60), item("lat-pulldown", *sets(3, 10, 50.0)),
            item("barbell-curl", 12 to 25.0, 10 to 25.0, 10 to 25.0, rest = 60, group = 1), item("triceps-rope-pushdown", *sets(3, 12, 18.0), group = 1),
        ), manualMinutes = 58, lastSessionOn = ago(6))
        val legs1 = Workout(LEGS1, GUILHERME, "Pernas 1", listOf(
            item("back-squat", 10 to 60.0, 8 to 70.0, 8 to 75.0, 6 to 80.0),
            item(LEG_PRESS, *sets(3, 12, 150.0)),
            item("leg-extension", *sets(3, 12, 45.0)),
            item(LEG_CURL, *sets(3, 12, 35.0)),
            item("barbell-hip-thrust", *sets(3, 10, 60.0), group = 1),
            item("crunch", *sets(3, 15, null), group = 1),
            item("standing-calf-raise", *sets(4, 15, 50.0)),
        ), manualMinutes = 62, lastSessionOn = ago(5))
        val push2 = Workout("w-push2", GUILHERME, "Empurrar 2", listOf(
            item("incline-dumbbell-press", *sets(4, 10, 24.0)), item("dumbbell-fly", *sets(3, 12, 12.0)), item("push-up", *sets(3, 15, null)),
            item("seated-dumbbell-shoulder-press", *sets(3, 10, 18.0)), item("lateral-raise", *sets(3, 15, 8.0)), item("bench-dip", *sets(3, 12, null)), item("triceps-rope-pushdown", *sets(3, 12, 25.0)),
        ), manualMinutes = 61, lastSessionOn = ago(4))
        val pull2 = Workout("w-pull2", GUILHERME, "Puxar 2", listOf(
            item("deadlift", *sets(3, 6, 90.0)), item("lat-pulldown", *sets(3, 10, 60.0)), item("seated-cable-row", *sets(3, 10, 55.0)), item("one-arm-dumbbell-row", *sets(3, 10, 26.0)),
            item("face-pull", *sets(3, 15, 15.0)), item("dumbbell-curl", *sets(3, 12, 12.0)), item("hammer-curl", *sets(3, 12, 12.0)),
        ), manualMinutes = 60, lastSessionOn = ago(3))
        val legs2 = Workout("w-legs2", GUILHERME, "Pernas 2", listOf(
            item("goblet-squat", *sets(3, 12, 28.0)), item("romanian-deadlift", *sets(3, 10, 22.0)), item("walking-lunge", *sets(3, 12, 14.0)),
            item("leg-extension", *sets(3, 15, 40.0)), item(LEG_CURL, *sets(3, 12, 35.0)), item("standing-calf-raise", *sets(4, 15, 50.0)),
        ), manualMinutes = 55, lastSessionOn = ago(2))
        listOf(push1, pull1, legs1, push2, pull2, legs2).forEach { workouts[it.id] = it }
        plans[GUILHERME] = WorkoutPlan("p-guilherme", GUILHERME, "Empurrar, puxar e pernas", PlanModel.Cycle,
            cycle = listOf(push1.id, pull1.id, legs1.id, null, push2.id, pull2.id, legs2.id, null), lastDonePosition = 0)

        // TreinosPlano · dependente: Theo's plan "Corpo todo", built by Guilherme (RF-SAU-TREINO-008): two workouts and
        // a rest; day 2 was done three days ago, so day 1 is next.
        val theoA = Workout(THEO_A, THEO, "Corpo todo A", listOf(
            item("goblet-squat", *sets(3, 12, 8.0)), item("push-up", *sets(3, 10, null)), item("one-arm-dumbbell-row", *sets(3, 12, 6.0)), item("plank", *sets(3, 30, null)),
        ), lastSessionOn = ago(5))
        val theoB = Workout("w-theo-b", THEO, "Corpo todo B", listOf(
            item("walking-lunge", *sets(3, 10, 4.0)), item("incline-dumbbell-press", *sets(3, 10, 6.0)), item("lat-pulldown", *sets(3, 12, 20.0)), item("crunch", *sets(3, 15, null)),
        ), lastSessionOn = ago(3))
        listOf(theoA, theoB).forEach { workouts[it.id] = it }
        plans[THEO] = WorkoutPlan("p-theo", THEO, "Corpo todo", PlanModel.Cycle, cycle = listOf(theoA.id, theoB.id, null), lastDonePosition = 1, builtBy = "Guilherme")

        // TreinosPlano · planoSemanal: Marina's "Semana ABC", by weekday at 18:00 (RF-SAU-TREINO-006).
        val marinaA = Workout("w-marina-a", MARINA, "A — Peito e tríceps", listOf(
            item("barbell-bench-press", *sets(4, 10, 25.0)), item("incline-dumbbell-press", *sets(3, 12, 8.0)), item("overhead-press", *sets(3, 10, 12.5)),
            item("triceps-rope-pushdown", *sets(3, 12, 12.5)), item("bench-dip", *sets(3, 10, null)),
        ), lastSessionOn = ago(1), manualMinutes = 50)
        val marinaB = Workout(MARINA_B, MARINA, "B — Pernas e glúteos", listOf(
            item("back-squat", *sets(4, 10, 40.0)), item("romanian-deadlift", *sets(3, 12, 12.0)), item("barbell-hip-thrust", *sets(3, 12, 40.0)),
            item("leg-extension", *sets(3, 12, 30.0)), item("standing-calf-raise", *sets(3, 15, 30.0)),
        ), lastSessionOn = ago(6))
        val marinaC = Workout("w-marina-c", MARINA, "C — Costas e ombros", listOf(
            item("lat-pulldown", *sets(3, 12, 35.0)), item("seated-cable-row", *sets(3, 12, 30.0)), item("overhead-press", *sets(3, 10, 15.0)),
            item("lateral-raise", *sets(3, 15, 4.0)), item("face-pull", *sets(3, 15, 10.0)),
        ), lastSessionOn = ago(4))
        listOf(marinaA, marinaB, marinaC).forEach { workouts[it.id] = it }
        val six = LocalTime.of(18, 0)
        plans[MARINA] = WorkoutPlan("p-marina", MARINA, "Semana ABC", PlanModel.Weekly,
            weekly = mapOf(DayOfWeek.MONDAY to marinaA.id, DayOfWeek.WEDNESDAY to marinaB.id, DayOfWeek.FRIDAY to marinaC.id),
            times = mapOf(DayOfWeek.MONDAY to six, DayOfWeek.WEDNESDAY to six, DayOfWeek.FRIDAY to six))

        // Pullover com halter (a pair, DEC-038): the history of BibliotecaExercicios, six sessions up to 2 December (r11).
        // The 1RM climbs 16 → 17 → 17,5 → 19,5 kg; 14 kg came first on 25/11; 2/12 has the most reps with 14 kg and the volume record.
        history[GUILHERME to PULLOVER] = mutableListOf(
            ExerciseSession("s-1", LocalDate.of(2026, 11, 4), "Puxar 1", List(3) { LoggedSet(10, 12.0) }),
            ExerciseSession("s-2", LocalDate.of(2026, 11, 11), "Puxar 1", listOf(LoggedSet(12, 12.0), LoggedSet(12, 12.0), LoggedSet(11, 12.0))),
            ExerciseSession("s-3", LocalDate.of(2026, 11, 18), "Puxar 1", listOf(LoggedSet(10, 13.0), LoggedSet(10, 13.0), LoggedSet(9, 13.0))),
            ExerciseSession("s-4", LocalDate.of(2026, 11, 25), "Puxar 1", listOf(LoggedSet(10, 14.0), LoggedSet(10, 14.0), LoggedSet(10, 13.0))),
            ExerciseSession("s-5", LocalDate.of(2026, 11, 28), "Treino livre", listOf(LoggedSet(11, 14.0), LoggedSet(10, 14.0), LoggedSet(9, 14.0))),
            ExerciseSession("s-6", LocalDate.of(2026, 12, 2), "Puxar 1", listOf(LoggedSet(12, 14.0), LoggedSet(12, 14.0), LoggedSet(12, 14.0), LoggedSet(10, 14.0)), note = "banco no furo 3; segurar 1 s embaixo"),
        )
        // "Usados recentemente": the rows of Puxar 1 and Puxar 2 in the order of the library prototypes.
        fun at(date: LocalDate, hour: Int, minute: Int = 0) = date.atTime(hour, minute).toInstant(ZoneOffset.UTC)
        lastUsed[GUILHERME] = mutableMapOf(
            "one-arm-dumbbell-row" to at(ago(3), 9, 20), "barbell-bent-over-row" to at(ago(3), 9, 10), "seated-cable-row" to at(ago(3), 9, 0),
            "lat-pulldown" to at(ago(3), 8, 50), PULLOVER to at(ago(6), 8, 20), INVERTED_ROW to at(ago(20), 8),
        )
    }

    /** The saved plans and free workouts of TreinosPlano · planos (RF-SAU-TREINO-018), as the web app seeds them. */
    fun seedSavedPlans() = apply {
        fun add(id: String, memberId: String, name: String, minutes: Int, count: Int, last: LocalDate? = null) =
            id.also { workouts[id] = Workout(id, memberId, name, SAVED_EXERCISES.take(count).map { item(it, *sets(3, 10, null)) }, manualMinutes = minutes, lastSessionOn = last) }
        val strength = listOf(
            add("w-f-1", GUILHERME, "Supino e ombros", 55, 7), add("w-f-2", GUILHERME, "Terra e costas", 55, 6), add("w-f-3", GUILHERME, "Agachamento", 55, 6), null,
            add("w-f-4", GUILHERME, "Desenvolvimento", 55, 7), add("w-f-5", GUILHERME, "Braços e core", 55, 8),
        )
        savedPlans += WorkoutPlan(STRENGTH_PLAN, GUILHERME, "Força em 5 dias", PlanModel.Cycle, cycle = strength) to LocalDate.of(2026, 11, 2)
        savedPlans += WorkoutPlan(
            WHOLE_BODY_PLAN, MARINA, "Corpo todo 3 vezes", PlanModel.Weekly,
            weekly = mapOf(
                DayOfWeek.MONDAY to add("w-ct-a", MARINA, "Corpo todo A", 50, 6), DayOfWeek.WEDNESDAY to add("w-ct-b", MARINA, "Corpo todo B", 50, 6),
                DayOfWeek.FRIDAY to add("w-ct-c", MARINA, "Corpo todo C", 55, 7),
            ),
        ) to LocalDate.of(2026, 9, 20)
        add("w-mobilidade", GUILHERME, "Mobilidade de quadril", 20, 5, last = LocalDate.of(2026, 11, 29))
        add("w-bracos", GUILHERME, "Braços", 45, 6)
    }

    /** The active plan of the member goes to the saved ones. */
    fun archive(memberId: String) { plans.remove(memberId)?.let { savedPlans += it to LocalDate.now(clock) } }

    private fun summary(p: WorkoutPlan, savedOn: LocalDate): PlanSummary {
        val slots = if (p.model == PlanModel.Weekly) DayOfWeek.entries.map { it to p.weekly[it] } else p.cycle.map { null to it }
        val n = slots.count { it.second != null }
        return PlanSummary(p.id, p.memberId, p.name, p.model, slots.size, n, slots.size - n, savedOn, slots.map { (d, id) -> workouts[id].let { PlanSlot(d, it?.name, it?.exercises?.size ?: 0) } })
    }

    /** Guilherme in the middle of Puxar 1 (TreinosPlano · emAndamento and sessaoAberta). */
    fun openSession() = apply {
        activeSessions[GUILHERME] = ActiveSessionInfo("s-open", GUILHERME, "Puxar 1", 3, 7, LocalTime.of(7, 42), PULL1)
    }

    // ------------------------------------------------------------------------------------------- ports

    val exercises: ExerciseRepository = object : ExerciseRepository {
        override suspend fun catalog() = MfpResult.Success(catalog.copy(exercises = allExercises()))
        override suspend fun vocabulary() = catalog.vocabulary
        override suspend fun get(exerciseId: String): MfpResult<Exercise> = exercise(exerciseId)?.let { MfpResult.Success(it) } ?: MfpResult.Failure(MfpError.NotFound())
        override suspend fun lastUsed(memberId: String) = MfpResult.Success(lastUsed[memberId].orEmpty().toMap())
        override suspend fun history(memberId: String, exerciseId: String) = MfpResult.Success(history[memberId to exerciseId].orEmpty().sortedByDescending { it.date })
        override suspend fun createCustom(draft: ExerciseDraft): MfpResult<Exercise> {
            val e = Exercise(newId("fam"), ExerciseOrigin.Family, draft.name, draft.primaryMuscles, draft.secondaryMuscles, draft.equipment, draft.logType, createdBy = viewerId, duplicatedFrom = draft.duplicatedFrom, timerMode = draft.timerMode)
            family += e
            return MfpResult.Success(e)
        }
        override suspend fun updateCustom(exerciseId: String, draft: ExerciseDraft): MfpResult<Exercise> {
            val i = family.indexOfFirst { it.id == exerciseId }
            if (i < 0) return MfpResult.Failure(MfpError.NotFound())
            family[i] = family[i].copy(name = draft.name, primaryMuscles = draft.primaryMuscles, secondaryMuscles = draft.secondaryMuscles, equipment = draft.equipment, logType = draft.logType, timerMode = draft.timerMode)
            workouts.replaceAll { _, w -> w.copy(exercises = w.exercises.map { if (it.exerciseId == exerciseId) it.copy(name = draft.name, equipment = draft.equipment, logType = draft.logType, timerMode = draft.timerMode, primaryMuscles = draft.primaryMuscles) else it }) }
            return MfpResult.Success(family[i])
        }
        override suspend fun deleteCustom(exerciseId: String): MfpResult<Unit> {
            if (family.none { it.id == exerciseId }) return MfpResult.Failure(MfpError.NotFound())
            family.removeAll { it.id == exerciseId }
            workouts.replaceAll { _, w -> w.copy(exercises = w.exercises.filterNot { it.exerciseId == exerciseId }) }
            return MfpResult.Success(Unit)
        }
        override suspend fun workoutsUsing(exerciseId: String) = MfpResult.Success(workoutsUsingNow(exerciseId))
        override suspend fun video(exerciseId: String) = MfpResult.Success(videos[exerciseId])
        override suspend fun setVideo(exerciseId: String, url: String?): MfpResult<ExerciseVideo?> {
            videoFailure?.let { videoFailure = null; return MfpResult.Failure(it) }
            if (url == null) videos.remove(exerciseId) else videos[exerciseId] = ExerciseVideo(url, viewerId, java.time.LocalDate.now(clock))
            return MfpResult.Success(videos[exerciseId])
        }
    }

    private fun workoutsUsingNow(exerciseId: String) = workouts.values.count { w -> w.exercises.any { it.exerciseId == exerciseId } }

    /**
     * Reads of the workouts that still show them as the previous read saw them, as the read side does for a moment after
     * a command (DIV-228, journeys against dev). Each read while it is above 0 spends one.
     */
    var laggingReads = 0
    private val published = mutableMapOf<String, List<Workout>>()

    /** Workouts logged without the guided session, by session id (RF-SAU-TREINO-007 C04). */
    val quickLogs = linkedMapOf<String, QuickLog>()

    val workoutRepository: WorkoutRepository = object : WorkoutRepository {
        override suspend fun list(memberId: String): MfpResult<List<Workout>> {
            val previous = published[memberId]
            if (laggingReads > 0 && previous != null) {
                laggingReads--
                return MfpResult.Success(previous)
            }
            return MfpResult.Success(workouts.values.filter { it.memberId == memberId }.also { published[memberId] = it })
        }
        override suspend fun get(workoutId: String): MfpResult<Workout> = workouts[workoutId]?.let { MfpResult.Success(it) } ?: MfpResult.Failure(MfpError.NotFound())
        override suspend fun save(workout: Workout): MfpResult<Workout> {
            workouts[workout.id] = workout
            return MfpResult.Success(workout)
        }
        override suspend fun create(workout: Workout, placement: PlanPlacement?): MfpResult<Workout> {
            val plan = plans[workout.memberId]
            when (placement) {
                null -> Unit
                PlanPlacement.CycleEnd -> when {
                    plan == null -> Unit
                    plan.model != PlanModel.Cycle -> return MfpResult.Failure(MfpError.Validation(code = "plan-placement-invalid"))
                    plan.cycle.size >= Plans.CYCLE_MAX -> return MfpResult.Failure(MfpError.Validation(code = "plan-cycle-full"))
                    else -> plans[workout.memberId] = plan.copy(cycle = plan.cycle + workout.id)
                }
                is PlanPlacement.Weekday -> when {
                    plan == null -> Unit
                    plan.model != PlanModel.Weekly -> return MfpResult.Failure(MfpError.Validation(code = "plan-placement-invalid"))
                    else -> plans[workout.memberId] = plan.copy(weekly = plan.weekly + (placement.day to workout.id))
                }
            }
            return save(workout)
        }
        override suspend fun removeFromPlan(plan: WorkoutPlan, position: Int): MfpResult<Unit> {
            plans[plan.memberId] = Plans.removeDay(plans.getValue(plan.memberId), position) ?: return MfpResult.Failure(MfpError.Validation(code = "plan-needs-a-workout"))
            return MfpResult.Success(Unit)
        }
        override suspend fun shelf(memberId: String): MfpResult<PlanShelf> {
            val viewer = HealthViewer(viewerId, members)
            val active = plans[memberId]
            val inPlan = active?.let { it.cycle + it.weekly.values }.orEmpty().toSet()
            return MfpResult.Success(
                PlanShelf(
                    active = active?.let { summary(it, LocalDate.now(clock)) },
                    saved = savedPlans.filter { (p, _) -> HealthAccess.canManage(viewer, p.memberId) }.sortedByDescending { it.second }.map { (p, on) -> summary(p, on) },
                    free = workouts.values.filter { it.memberId == memberId && it.id !in inPlan }.map(FreeWorkout::of),
                ),
            )
        }
        override suspend fun archivePlan(planId: String): MfpResult<Unit> {
            archive(plans.values.firstOrNull { it.id == planId }?.memberId ?: return MfpResult.Failure(MfpError.NotFound()))
            return MfpResult.Success(Unit)
        }
        override suspend fun choosePlan(memberId: String, planId: String): MfpResult<Unit> {
            val chosen = savedPlans.firstOrNull { it.first.id == planId } ?: return MfpResult.Failure(MfpError.NotFound())
            if (chosen.first.memberId != memberId) return if (copy(CopyScope.Plan, planId, memberId) is MfpResult.Success) MfpResult.Success(Unit) else MfpResult.Failure(MfpError.NotFound())
            savedPlans -= chosen
            archive(memberId)
            plans[memberId] = chosen.first
            return MfpResult.Success(Unit)
        }
        override suspend fun deletePlan(planId: String): MfpResult<Unit> =
            if (savedPlans.removeAll { it.first.id == planId }) MfpResult.Success(Unit) else MfpResult.Failure(MfpError.NotFound())
        override suspend fun delete(workoutId: String): MfpResult<Unit> {
            workouts.remove(workoutId) ?: return MfpResult.Failure(MfpError.NotFound())
            plans.replaceAll { _, p -> p.copy(cycle = p.cycle.map { if (it == workoutId) null else it }, weekly = p.weekly.mapValues { (_, w) -> if (w == workoutId) null else w }) }
            return MfpResult.Success(Unit)
        }
        override suspend fun activePlan(memberId: String) = MfpResult.Success(plans[memberId])
        override suspend fun trainingDefaults(memberId: String): MfpResult<TrainingDefaults> = MfpResult.Success(this@FakeHealthStore.trainingDefaults[memberId] ?: TrainingDefaults.App)
        override suspend fun savePlan(plan: WorkoutPlan): MfpResult<WorkoutPlan> {
            plans[plan.memberId] = plan
            return MfpResult.Success(plan)
        }
        override suspend fun copy(scope: CopyScope, sourceId: String, targetMemberId: String): MfpResult<CopyResult> {
            val target = members.firstOrNull { it.id == targetMemberId } ?: return MfpResult.Failure(MfpError.NotFound())
            fun copyWorkout(id: String): String {
                val w = workouts.getValue(id)
                val copy = Workouts.copyFor(w, newId("w"), targetMemberId, target.dependent)
                workouts[copy.id] = copy
                return copy.id
            }
            return when (scope) {
                CopyScope.Workout -> if (workouts.containsKey(sourceId)) copyWorkout(sourceId).let { MfpResult.Success(CopyResult(it, listOf(it), null)) } else MfpResult.Failure(MfpError.NotFound())
                CopyScope.Plan -> {
                    val plan = (plans.values + savedPlans.map { it.first }).firstOrNull { it.id == sourceId } ?: return MfpResult.Failure(MfpError.NotFound())
                    val ids = (plan.cycle.filterNotNull() + plan.weekly.values.filterNotNull()).distinct().associateWith(::copyWorkout)
                    val author = members.firstOrNull { it.id == plan.memberId }?.name
                    // "Montado por": the member the plan comes from. The target's active plan goes to the saved ones.
                    val copy = Plans.copyFor(plan, newId("p"), targetMemberId, ids, builtBy = author)
                    archive(targetMemberId)
                    plans[targetMemberId] = copy
                    MfpResult.Success(CopyResult(copy.id, ids.values.toList(), copy.id))
                }
            }
        }

        override suspend fun logDone(log: QuickLog): MfpResult<Unit> {
            val w = workouts[log.workoutId] ?: return MfpResult.Failure(MfpError.NotFound())
            if (quickLogs.put(log.sessionId, log) != null) return MfpResult.Success(Unit)
            val date = log.performedAt.atZone(clock.zone).toLocalDate()
            workouts[w.id] = w.copy(lastSessionOn = listOfNotNull(w.lastSessionOn, date).max())
            val plan = plans[log.memberId]
            Plans.positionDone(plan, w.id)?.let { plans[log.memberId] = plan!!.copy(lastDonePosition = it) }
            return MfpResult.Success(Unit)
        }
    }

    val healthMembers: HealthMembers = HealthMembers { _ -> MfpResult.Success(HealthViewer(viewerId, members.sortedBy { if (it.id == viewerId) 0 else 1 })) }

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
        const val THEO_A = "w-theo-a"
        const val MARINA_B = "w-marina-b"
        const val LEGS1 = "w-legs1"
        const val LEG_PRESS = "leg-press-45"
        const val LEG_CURL = "lying-leg-curl"
        const val PULLOVER = "dumbbell-pullover"
        const val INVERTED_ROW = "fam-inverted-row"
        const val BOX_STEP_UP = "fam-box-step-up"
        const val STRENGTH_PLAN = "p-forca"
        const val WHOLE_BODY_PLAN = "p-corpo-todo"
        private val SAVED_EXERCISES = listOf("barbell-bench-press", "overhead-press", "lateral-raise", "face-pull", "push-up", "bench-dip", "dumbbell-curl", "crunch")

        /** The prototypes' day: 8 December 2026, 9 a.m. in São Paulo. */
        fun prototypeClock(): Clock = Clock.fixed(Instant.parse("2026-12-08T12:00:00Z"), ZoneOffset.ofHours(-3))

        fun prototype(clock: Clock = prototypeClock()) = FakeHealthStore(clock = clock).seed()
    }
}
