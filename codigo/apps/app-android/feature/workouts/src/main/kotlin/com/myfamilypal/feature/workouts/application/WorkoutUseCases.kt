package com.myfamilypal.feature.workouts.application

import com.myfamilypal.core.common.IdGenerator
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.workouts.domain.ActiveSessionInfo
import com.myfamilypal.feature.workouts.domain.ActiveSessionProbe
import com.myfamilypal.feature.workouts.domain.CopyResult
import com.myfamilypal.feature.workouts.domain.CopyScope
import com.myfamilypal.feature.workouts.domain.Exercise
import com.myfamilypal.feature.workouts.domain.ExerciseRepository
import com.myfamilypal.feature.workouts.domain.ExerciseSearch
import com.myfamilypal.feature.workouts.domain.FreeWorkout
import com.myfamilypal.feature.workouts.domain.HealthAccess
import com.myfamilypal.feature.workouts.domain.HealthMember
import com.myfamilypal.feature.workouts.domain.HealthMembers
import com.myfamilypal.feature.workouts.domain.HealthViewer
import com.myfamilypal.feature.workouts.domain.PlanModel
import com.myfamilypal.feature.workouts.domain.PlanPlacement
import com.myfamilypal.feature.workouts.domain.PlanShelf
import com.myfamilypal.feature.workouts.domain.Plans
import com.myfamilypal.feature.workouts.domain.QuickLog
import com.myfamilypal.feature.workouts.domain.QuickLogs
import com.myfamilypal.feature.workouts.domain.SetTarget
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutExercise
import com.myfamilypal.feature.workouts.domain.WorkoutPlan
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
import com.myfamilypal.feature.workouts.domain.Workouts
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.delay
import java.time.Clock
import java.time.DayOfWeek
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.LocalTime
import java.time.temporal.ChronoUnit

/**
 * One position of the plan as the overview shows it: a day of the cycle (RF-SAU-TREINO-010) or, in a weekly plan, a
 * weekday with its time (RF-SAU-TREINO-006); `workout` null is a rest.
 */
data class PlanDay(val position: Int, val workout: Workout?, val next: Boolean, val weekday: DayOfWeek? = null, val time: LocalTime? = null)

/** A family member's plan that can be copied ("Copiar de alguém da família", RF-SAU-TREINO-016). */
data class CopySource(val plan: WorkoutPlan, val member: HealthMember)

/** Everything the Treinos screen shows for one member (RF-SAU-TREINO-001, -006, -008, -010). */
data class WorkoutsOverview(
    val viewer: HealthViewer,
    val member: HealthMember,
    val members: List<HealthMember>,
    val workouts: List<Workout>,
    val plan: WorkoutPlan?,
    val days: List<PlanDay>,
    val nextPosition: Int?,
    val activeSession: ActiveSessionInfo?,
    val today: LocalDate,
    /** Weekly plan: the date of the next workout ("amanhã 18:00"). */
    val nextDate: LocalDate? = null,
) {
    val nextDay: PlanDay? get() = nextPosition?.let { days.getOrNull(it) }
    val empty: Boolean get() = workouts.isEmpty() && plan == null
    /** "Treinos livres": the workouts outside the active plan (all of them without a plan), the last done first. */
    val freeWorkouts: List<FreeWorkout> get() = days.mapNotNull { it.workout?.id }.toSet().let { inPlan -> FreeWorkout.recentFirst(workouts.filter { it.id !in inPlan }.map(FreeWorkout::of)) }
    /** The overview with the exercises of a workout in another order, before the service answers. */
    fun reordered(workoutId: String, exercises: List<WorkoutExercise>): WorkoutsOverview {
        fun Workout.changed() = if (id == workoutId) copy(exercises = exercises) else this
        return copy(workouts = workouts.map { it.changed() }, days = days.map { d -> d.copy(workout = d.workout?.changed()) })
    }

    /** The overview with the days of the structure in another order, before the service answers. */
    fun withDayMoved(from: Int, to: Int): WorkoutsOverview {
        val moved = plan?.let { Plans.moveDay(it, from, to) } ?: return this
        val byId = workouts.associateBy { it.id }
        val next = Plans.nextPosition(moved)
        return copy(plan = moved, days = moved.cycle.mapIndexed { i, w -> PlanDay(i, w?.let(byId::get), i == next) }, nextPosition = next)
    }

    val copyTargets: List<HealthMember> get() = HealthAccess.copyTargets(viewer, member.id)
}

/** Use cases of workouts and plans (RF-SAU-TREINO-001 to -016, except the session ones). */
class WorkoutUseCases(
    private val workouts: WorkoutRepository,
    private val exercises: ExerciseRepository,
    private val members: HealthMembers,
    private val sessions: ActiveSessionProbe,
    private val clock: Clock,
    private val ids: IdGenerator,
) {
    fun today(): LocalDate = LocalDate.now(clock)

    suspend fun overview(memberId: String?): MfpResult<WorkoutsOverview> {
        // The root screen reads the family again: a member added (or an account changed) since the last read shows
        // (E2E journey of module 00 against dev, 2026-12-14: Treinos kept the family it had read before the dependent).
        val viewer = members.viewer(refresh = true).orFail { return it }
        val id = memberId ?: viewer.memberId
        if (!HealthAccess.canManage(viewer, id)) return MfpResult.Failure(MfpError.Forbidden(ExerciseUseCases.FORBIDDEN))
        val member = viewer.member(id) ?: return MfpResult.Failure(MfpError.NotFound())
        val (listed, active) = coroutineScope {
            val list = async { workouts.list(id) }
            val plan = async { workouts.activePlan(id) }
            list.await() to plan.await()
        }
        val list = listed.orFail { return it }
        val plan = active.orFail { return it }
        val byId = list.associateBy { it.id }
        if (plan?.model == PlanModel.Weekly) {
            // Monday to Sunday; the next one is the first weekday with a workout from today on (RN-SAU-TREINO-005).
            val date = Plans.nextWeeklyDate(plan.weekly, today())
            val next = date?.dayOfWeek?.ordinal
            val days = DayOfWeek.entries.map { d -> PlanDay(d.ordinal, plan.weekly[d]?.let(byId::get), d.ordinal == next, d, plan.times[d]) }
            return MfpResult.Success(WorkoutsOverview(viewer, member, HealthAccess.visibleMembers(viewer), list, plan, days, next, sessions.active(id), today(), date))
        }
        val next = plan?.let(Plans::nextPosition)
        val days = plan?.cycle?.mapIndexed { i, w -> PlanDay(i, w?.let(byId::get), i == next) }.orEmpty()
        return MfpResult.Success(
            WorkoutsOverview(viewer, member, HealthAccess.visibleMembers(viewer), list, plan, days, next, sessions.active(id), today()),
        )
    }

    suspend fun workout(workoutId: String): MfpResult<Workout> = workouts.get(workoutId)

    /** "Editar treino": the new name and the exercises in their order (RF-SAU-TREINO-004). */
    suspend fun update(workoutId: String, name: String, exercises: List<WorkoutExercise>): MfpResult<Workout> {
        val workout = workouts.get(workoutId).orFail { return it }
        return save(workout.copy(name = name.trim(), exercises = exercises))
    }

    /** Plans of the other adults of the family, to copy one as the member's (RF-SAU-TREINO-016, "Copiar de alguém da família"). */
    suspend fun copySources(memberId: String?): MfpResult<List<CopySource>> {
        val viewer = members.viewer().orFail { return it }
        val target = memberId ?: viewer.memberId
        return MfpResult.Success(
            HealthAccess.visibleMembers(viewer).filter { it.id != target && !it.dependent }.mapNotNull { m ->
                workouts.activePlan(m.id).orFail { return it }?.let { CopySource(it, m) }
            },
        )
    }

    /** Saves after checking the rules and who may change it (RN-SAU-TREINO-002/-004). */
    suspend fun save(workout: Workout): MfpResult<Workout> {
        checkSave(workout)?.let { return it }
        return workouts.save(workout)
    }

    private suspend fun checkSave(workout: Workout): MfpResult.Failure? {
        val viewer = members.viewer().orFail { return it }
        if (!HealthAccess.canManage(viewer, workout.memberId)) return MfpResult.Failure(MfpError.Forbidden(ExerciseUseCases.FORBIDDEN))
        return if (Workouts.validate(workout).isEmpty()) null else MfpResult.Failure(MfpError.Validation(code = INVALID))
    }

    suspend fun delete(workoutId: String): MfpResult<Unit> {
        val viewer = members.viewer().orFail { return it }
        val workout = workouts.get(workoutId).orFail { return it.orGone(Unit) }
        if (!HealthAccess.canManage(viewer, workout.memberId)) return MfpResult.Failure(MfpError.Forbidden(ExerciseUseCases.FORBIDDEN))
        workouts.delete(workoutId).orFail { return it.orGone(Unit) }
        return MfpResult.Success(Unit)
    }

    suspend fun edit(workoutId: String, change: (List<WorkoutExercise>) -> List<WorkoutExercise>?): MfpResult<Workout> {
        val workout = workouts.get(workoutId).orFail { return it }
        val exercises = change(workout.exercises) ?: return MfpResult.Failure(MfpError.Validation(code = INVALID))
        return save(workout.copy(exercises = exercises))
    }

    suspend fun move(workoutId: String, exerciseId: String, up: Boolean) = edit(workoutId) { Workouts.move(it, exerciseId, up) }

    /** Dragging: the exercise, or its whole superset, goes to the place of another block (RF-SAU-TREINO-012 C01). */
    suspend fun moveBlock(workoutId: String, exerciseId: String, targetId: String) = edit(workoutId) { list ->
        val from = list.indexOfFirst { it.id == exerciseId }
        val to = list.indexOfFirst { it.id == targetId }
        if (from < 0 || to < 0) null else Workouts.moveBlock(list, from, to)
    }

    suspend fun superset(workoutId: String, exerciseId: String, withAbove: Boolean) = edit(workoutId) { Workouts.makeSuperset(it, exerciseId, withAbove) }

    suspend fun undoSuperset(workoutId: String, exerciseId: String) = edit(workoutId) { Workouts.undoSupersetOf(it, exerciseId) }

    suspend fun remove(workoutId: String, exerciseId: String) = edit(workoutId) { Workouts.remove(it, exerciseId) }

    /** Undo of a removal: the exercise goes back to where it was. */
    suspend fun restore(workoutId: String, exercise: WorkoutExercise, index: Int) = edit(workoutId) { list ->
        list.toMutableList().apply { add(index.coerceIn(0, size), exercise) }
    }

    suspend fun updateSets(workoutId: String, exerciseId: String, sets: List<SetTarget>, restSeconds: Int) = edit(workoutId) { list ->
        list.map { if (it.id == exerciseId) it.copy(sets = sets, restSeconds = restSeconds) else it }
    }

    /** Swap suggestions for an exercise of the workout (RN-SAU-TREINO-014), at most [limit]. */
    suspend fun swapSuggestions(workoutId: String, exerciseId: String, limit: Int = 3): MfpResult<List<Exercise>> {
        val workout = workouts.get(workoutId).orFail { return it }
        val current = workout.exercises.firstOrNull { it.id == exerciseId } ?: return MfpResult.Failure(MfpError.NotFound())
        val catalog = exercises.catalog().orFail { return it }
        val source = catalog.exercises.firstOrNull { it.id == current.exerciseId } ?: exercises.get(current.exerciseId).orFail { return it }
        val exclude = workout.exercises.map { it.exerciseId }.toSet()
        return MfpResult.Success(ExerciseSearch.swapSuggestions(catalog.exercises, source, exclude).take(limit))
    }

    /** A swap or an addition made from the library, for the plan that opens again right after (see [ChangedFromLibrary]). */
    fun changedFromLibrary(workout: Workout) = ChangedFromLibrary.record(workouts, workout)

    /** The workout last changed from the library for [memberId], once. */
    fun takeChangedFromLibrary(memberId: String): Workout? = ChangedFromLibrary.take(workouts, memberId)

    suspend fun swap(workoutId: String, exerciseId: String, replacementId: String): MfpResult<Workout> {
        val replacement = exercises.get(replacementId).orFail { return it }
        return edit(workoutId) { list -> list.map { if (it.id == exerciseId) Workouts.swap(it, replacement) else it } }
    }

    /**
     * Adds the chosen library exercises at the end of the workout, with the defaults (RF-SAU-TREINO-003/-015). [seen] is
     * the workout the member is adding to: when it already ends with them, an attempt whose answer was lost did it and
     * nothing is added twice (DIV-2099).
     */
    suspend fun addExercises(workoutId: String, exerciseIds: List<String>, seen: Workout? = null): MfpResult<Workout> {
        val chosen = exerciseIds.map { exercises.get(it).orFail { failure -> return failure } }
        // The owner's defaults, whoever builds the workout; without them nothing enters with another value (RF-SAU-TREINO-019 C04).
        val current = workouts.get(workoutId).orFail { return it }
        if (seen != null && current.exercises.map { it.exerciseId } == seen.exercises.map { it.exerciseId } + exerciseIds) return MfpResult.Success(current)
        val owner = current.memberId
        val defaults = workouts.trainingDefaults(owner).orFail { return it }
        return edit(workoutId) { list -> list + chosen.map { Workouts.newExercise(ids.newId(), it, defaults) } }
    }

    suspend fun copy(scope: CopyScope, sourceId: String, targetMemberId: String): MfpResult<CopyResult> {
        val viewer = members.viewer().orFail { return it }
        if (!HealthAccess.canManage(viewer, targetMemberId)) return MfpResult.Failure(MfpError.Forbidden(ExerciseUseCases.FORBIDDEN))
        return workouts.copy(scope, sourceId, targetMemberId)
    }

    suspend fun addRest(memberId: String, seen: WorkoutPlan? = null): MfpResult<WorkoutPlan> = appendToCycle(memberId, null, seen)

    /** [seen]: the plan before an attempt that failed. When the saved one already has the day, that attempt did it and only its answer was lost (DIV-2099). */
    private suspend fun appendToCycle(memberId: String, workoutId: String?, seen: WorkoutPlan?): MfpResult<WorkoutPlan> {
        val plan = workouts.activePlan(memberId).orFail { return it } ?: return MfpResult.Failure(MfpError.NotFound())
        if (seen != null && plan.id == seen.id && plan.cycle == seen.cycle + workoutId) return MfpResult.Success(plan)
        if (plan.cycle.size >= Plans.CYCLE_MAX) return MfpResult.Failure(MfpError.Validation(code = INVALID))
        return workouts.savePlan(plan.copy(cycle = plan.cycle + workoutId))
    }

    suspend fun movePlanDay(memberId: String, from: Int, to: Int): MfpResult<WorkoutPlan> {
        val plan = workouts.activePlan(memberId).orFail { return it } ?: return MfpResult.Failure(MfpError.NotFound())
        return workouts.savePlan(Plans.moveDay(plan, from, to))
    }

    /**
     * "Por dia da semana" (RF-SAU-TREINO-006 C01, -010 C08): each weekday gets a workout or a rest, and an optional time.
     * The workouts stay as they are; a week without any workout is refused. With [newPlan], the name of a plan being created.
     */
    suspend fun planByWeekday(memberId: String, weekly: Map<DayOfWeek, String?>, times: Map<DayOfWeek, LocalTime>, newPlan: String? = null): MfpResult<WorkoutPlan> {
        val plan = if (newPlan != null) WorkoutPlan(ids.newId(), memberId, newPlan.trim(), PlanModel.Weekly)
        else workouts.activePlan(memberId).orFail { return it } ?: return MfpResult.Failure(MfpError.NotFound())
        val next = plan.copy(model = PlanModel.Weekly, weekly = weekly, times = times.filterKeys { weekly[it] != null }, cycle = emptyList(), lastDonePosition = null)
        if (!Plans.validate(next)) return MfpResult.Failure(MfpError.Validation(code = INVALID))
        return workouts.savePlan(next)
    }

    /** "Por estrutura": the week becomes a cycle of seven positions, Monday first. */
    suspend fun planByStructure(memberId: String): MfpResult<WorkoutPlan> {
        val plan = workouts.activePlan(memberId).orFail { return it } ?: return MfpResult.Failure(MfpError.NotFound())
        // Another touch, or again after a lost answer: it is done. There is no week left to turn into days (DIV-2173).
        if (plan.model == PlanModel.Cycle) return MfpResult.Success(plan)
        return workouts.savePlan(plan.copy(model = PlanModel.Cycle, cycle = DayOfWeek.entries.map { plan.weekly[it] }, weekly = emptyMap(), times = emptyMap()))
    }

    /** Now on this device's clock, to the minute: what "Registrar treino feito" starts with. */
    fun now(): LocalDateTime = LocalDateTime.now(clock).truncatedTo(ChronoUnit.MINUTES)

    fun newSessionId(): String = ids.newId()

    /**
     * "Registrar como feito" (RF-SAU-TREINO-007 C04, C05): the session without sets, up to now and at most 30 days back.
     * Dates and times are the ones of this device.
     */
    suspend fun logDone(workout: Workout, sessionId: String, at: LocalDateTime, minutes: Int?): MfpResult<Unit> {
        val viewer = members.viewer().orFail { return it }
        // Theo logs his own workouts, too (C03).
        if (viewer.memberId != workout.memberId && !HealthAccess.canManage(viewer, workout.memberId)) return MfpResult.Failure(MfpError.Forbidden(ExerciseUseCases.FORBIDDEN))
        if (!QuickLogs.validDate(at.toLocalDate(), today()) || at > now() || (minutes != null && minutes !in 1..QuickLogs.MAX_MINUTES)) return MfpResult.Failure(MfpError.Validation(code = INVALID))
        return workouts.logDone(QuickLog(sessionId, workout.memberId, workout.id, at.atZone(clock.zone).toInstant(), minutes))
    }

    /** Before starting: an open session must be continued or discarded first (RN-SAU-EXECUCAO-001). */
    suspend fun openSession(memberId: String): ActiveSessionInfo? = sessions.active(memberId)

    suspend fun discardSession(sessionId: String): MfpResult<Unit> = sessions.discard(sessionId)

    /**
     * New workout from the chosen library exercises (RF-SAU-TREINO-003), in its [placement] of the active plan. With
     * [planName] it is the first workout of a new plan: a cycle of one day, or the week with that day (RF-SAU-TREINO-010).
     */
    suspend fun create(memberId: String, name: String, exerciseIds: List<String>, placement: PlanPlacement? = null, planName: String? = null): MfpResult<Workout> {
        val wish = listOf(memberId, name.trim(), exerciseIds, placement, planName)
        val chosen = exerciseIds.map { exercises.get(it).orFail { failure -> return failure } }
        val defaults = workouts.trainingDefaults(memberId).orFail { return it }
        val workout = Workout(ids.newId(), memberId, name.trim(), chosen.map { Workouts.newExercise(ids.newId(), it, defaults) })
        checkSave(workout)?.let { return it }
        val left = withoutPlan(wish).orFail { return it }
        val saved = left ?: workouts.create(workout, placement.takeIf { planName == null }).orFail { return it }
        if (planName != null) {
            val plan = if (placement is PlanPlacement.Weekday) WorkoutPlan(ids.newId(), memberId, planName, PlanModel.Weekly, weekly = mapOf(placement.day to saved.id))
            else WorkoutPlan(ids.newId(), memberId, planName, PlanModel.Cycle, cycle = listOf(saved.id))
            val planned = workouts.savePlan(plan)
            if (planned is MfpResult.Failure && !(planned.error.answerLost && inPlan(memberId, saved.id))) {
                // The service may have made the plan although its answer was lost: without its only workout, that plan would
                // stay with nothing but rests (DIV-2171). So the workout stays, and the next attempt uses it. A refused
                // plan was not made: the workout goes away with it, or also waits when it cannot be deleted (DIV-2170).
                // One left by an earlier attempt always stays: this refusal (429, for instance) says nothing about that plan.
                leftWithoutPlan = if (planned.error.answerLost || left != null || workouts.delete(saved.id) is MfpResult.Failure) wish to saved else null
                return planned
            }
            leftWithoutPlan = null
        }
        awaitListed(memberId, saved.id, plan = placement != null || planName != null)
        return MfpResult.Success(saved)
    }

    /** The first workout of a new plan that stayed without it, with what was asked for (DIV-2170). */
    @Volatile private var leftWithoutPlan: Pair<List<Any?>, Workout>? = null

    /** The workout a failed attempt at the same [wish] left behind; null when there is none, or it was deleted or changed since. */
    private suspend fun withoutPlan(wish: List<Any?>): MfpResult<Workout?> {
        val left = leftWithoutPlan?.takeIf { it.first == wish }?.second ?: return MfpResult.Success(null)
        val now = when (val r = workouts.get(left.id)) {
            is MfpResult.Success -> r.value
            is MfpResult.Failure -> if (r.error is MfpError.NotFound) null else return r
        }
        return MfpResult.Success(now?.takeIf { it.name == left.name && it.exercises.map { e -> e.exerciseId } == left.exercises.map { e -> e.exerciseId } })
    }

    // -------------------------------------------------------------------------------------------- plans (RF-SAU-TREINO-017/-018)

    /** "Criar plano de treino" by structure, for who already has workouts: all of them, up to the longest cycle. */
    suspend fun planWithAll(memberId: String, name: String): MfpResult<WorkoutPlan> {
        val all = workouts.list(memberId).orFail { return it }.take(Plans.CYCLE_MAX).map { it.id }
        return saveNewPlan(WorkoutPlan(ids.newId(), memberId, name.trim(), PlanModel.Cycle, cycle = all))
    }

    private suspend fun saveNewPlan(plan: WorkoutPlan): MfpResult<WorkoutPlan> =
        if (Plans.validate(plan)) workouts.savePlan(plan) else MfpResult.Failure(MfpError.Validation(code = INVALID))

    /** "Usar um treino que já existe": one more day at the end of the cycle. */
    suspend fun addToCycle(memberId: String, workoutId: String, seen: WorkoutPlan? = null): MfpResult<WorkoutPlan> = appendToCycle(memberId, workoutId, seen)

    /**
     * The day goes by its position, so it is only sent for the plan the member was looking at ([seen]). When the saved one
     * is already without the day, an attempt whose answer was lost did it: sent again, it would take out the next day (DIV-2174).
     */
    suspend fun removeFromPlan(memberId: String, position: Int, seen: WorkoutPlan? = null): MfpResult<Unit> {
        val plan = workouts.activePlan(memberId).orFail { return it } ?: return MfpResult.Failure(MfpError.NotFound())
        if (seen != null && !Plans.sameDays(plan, seen)) {
            val done = Plans.removeDay(seen, position)?.let { Plans.sameDays(plan, it) } == true
            return if (done) MfpResult.Success(Unit) else MfpResult.Failure(MfpError.Conflict())
        }
        if (Plans.removeDay(plan, position) == null) return MfpResult.Failure(MfpError.Validation(code = PLAN_NEEDS_A_WORKOUT))
        return workouts.removeFromPlan(plan, position)
    }

    suspend fun shelf(memberId: String): MfpResult<PlanShelf> = workouts.shelf(memberId)

    suspend fun archivePlan(planId: String): MfpResult<Unit> = workouts.archivePlan(planId)

    suspend fun choosePlan(memberId: String, planId: String): MfpResult<Unit> = workouts.choosePlan(memberId, planId)

    /** A plan already gone counts as deleted: only the answer of an attempt was lost (DIV-2173). */
    suspend fun deletePlan(planId: String): MfpResult<Unit> = workouts.deletePlan(planId).let { if (it is MfpResult.Failure) it.orGone(Unit) else it }

    suspend fun viewer(): MfpResult<HealthViewer> = members.viewer()

    /** For Treinos, which opens again right after the plans screen (see [PlanReturn]). */
    fun returnToPlan(value: PlanReturn) = PlanReturns.record(workouts, value)

    fun takeReturnToPlan(memberId: String): PlanReturn? = PlanReturns.take(workouts, memberId)

    /**
     * The read side of the service lags the command (E2E backlog against dev, 2026-12-18: "Adicionar 2" in Novo treino
     * went back to an empty Treinos). Reads again over a few seconds until the new workout (and the plan) is listed, so
     * the screen the member goes back to shows it; gives up quietly, the next read shows it.
     */
    private suspend fun awaitListed(memberId: String, workoutId: String, plan: Boolean) {
        for (wait in listOf(0L) + LISTED_WAITS) {
            if (wait > 0) delay(wait)
            val listed = (workouts.list(memberId) as? MfpResult.Success)?.value?.any { it.id == workoutId } == true
            val planned = !plan || inPlan(memberId, workoutId)
            if (listed && planned) return
        }
    }

    private suspend fun inPlan(memberId: String, workoutId: String): Boolean =
        (workouts.activePlan(memberId) as? MfpResult.Success)?.value?.let { p -> workoutId in p.cycle || workoutId in p.weekly.values } == true

    /** Nobody knows if the service did what was asked: there was no answer, or not one that says so. */
    private val MfpError.answerLost: Boolean get() = this is MfpError.Network || this is MfpError.Unknown || (this is MfpError.Server && status >= 500)

    companion object {
        const val INVALID = "WORKOUT_INVALID"

        /** Refusals of the service that the screens answer (`codigo/contratos/health`). */
        const val PLAN_NEEDS_A_WORKOUT = "plan-needs-a-workout"
        val PLACE_REFUSED = setOf("plan-placement-invalid", "plan-cycle-full")
        private val LISTED_WAITS = listOf(300L, 700L, 1_000L, 2_000L, 3_000L, 3_000L)
    }
}
