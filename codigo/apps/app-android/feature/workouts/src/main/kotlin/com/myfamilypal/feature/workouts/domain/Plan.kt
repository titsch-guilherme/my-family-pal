package com.myfamilypal.feature.workouts.domain

import java.time.DayOfWeek
import java.time.LocalDate
import java.time.LocalTime

enum class PlanModel { Weekly, Cycle }

/**
 * A member's active plan (RN-SAU-TREINO-005/-010). In the structure model [cycle] holds 1 to 28 positions, each a
 * workout id or null for a rest; [lastDonePosition] is the position of the last saved session (null: none yet).
 */
data class WorkoutPlan(
    val id: String,
    val memberId: String,
    val name: String,
    val model: PlanModel,
    val cycle: List<String?> = emptyList(),
    val weekly: Map<DayOfWeek, String?> = emptyMap(),
    /** Time of each weekday of a weekly plan ("Seg 18:00"), shown only: no reminder in this phase (RF-SAU-TREINO-006 C04). */
    val times: Map<DayOfWeek, LocalTime> = emptyMap(),
    val lastDonePosition: Int? = null,
    /** Who built it, when not the member (the guardian of a dependent, or the adult it was copied from). */
    val builtBy: String? = null,
    val copiedFrom: String? = null,
)

/** Rules of the plan. Pure. */
object Plans {
    const val CYCLE_MAX = 28
    const val NAME_MAX = 60

    /**
     * Next workout of a structure plan (RN-SAU-TREINO-010): the first workout position after the last one done,
     * wrapping around; without sessions, the first workout of the cycle. Time passed never skips positions.
     */
    fun nextPosition(cycle: List<String?>, lastDonePosition: Int?): Int? {
        if (cycle.none { it != null }) return null
        val start = if (lastDonePosition == null) 0 else lastDonePosition + 1
        for (k in cycle.indices) {
            val i = (start + k) % cycle.size
            if (cycle[i] != null) return i
        }
        return null
    }

    /** Next day of a weekly plan: the next weekday with a workout, from today on. */
    fun nextWeeklyDate(weekly: Map<DayOfWeek, String?>, today: LocalDate): LocalDate? =
        (0..6).map { today.plusDays(it.toLong()) }.firstOrNull { weekly[it.dayOfWeek] != null }

    /**
     * The position a quick log of [workoutId] counts as done in a plan by structure (RN-SAU-TREINO-010): the first one
     * with the workout from the next of the plan on, the same the service picks. Null when it is not in the cycle.
     */
    fun positionDone(plan: WorkoutPlan?, workoutId: String): Int? {
        if (plan?.model != PlanModel.Cycle) return null
        val start = nextPosition(plan) ?: return null
        return plan.cycle.indices.map { (start + it) % plan.cycle.size }.firstOrNull { plan.cycle[it] == workoutId }
    }

    fun nextPosition(plan: WorkoutPlan): Int? = nextPosition(plan.cycle, plan.lastDonePosition)

    fun validate(plan: WorkoutPlan): Boolean = plan.name.trim().length in 1..NAME_MAX && when (plan.model) {
        PlanModel.Cycle -> plan.cycle.size in 1..CYCLE_MAX && plan.cycle.any { it != null }
        PlanModel.Weekly -> plan.weekly.values.any { it != null }
    }

    /** Positions after a reorder; the last-done position follows the moved workout. */
    fun moveDay(plan: WorkoutPlan, from: Int, to: Int): WorkoutPlan {
        if (from !in plan.cycle.indices || to !in plan.cycle.indices) return plan
        val list = plan.cycle.toMutableList()
        val item = list.removeAt(from)
        list.add(to, item)
        val last = plan.lastDonePosition?.let { p ->
            when {
                p == from -> to
                from < p && to >= p -> p - 1
                from > p && to <= p -> p + 1
                else -> p
            }
        }
        return plan.copy(cycle = list, lastDonePosition = last)
    }

    /**
     * The plan without the workout of a day (RN-SAU-TREINO-018): in a cycle the position goes away and the last done one
     * follows its workout (the one before, when it was the removed one); in a week the day becomes a rest. Null when it is
     * the last workout: the plan keeps at least one.
     */
    fun removeDay(plan: WorkoutPlan, position: Int): WorkoutPlan? {
        val next = if (plan.model == PlanModel.Weekly) {
            val day = DayOfWeek.entries[position]
            plan.copy(weekly = plan.weekly + (day to null), times = plan.times - day)
        } else {
            val cycle = plan.cycle.filterIndexed { i, _ -> i != position }
            val last = plan.lastDonePosition?.let { p -> if (p > position) p - 1 else if (p < position) p else if (position == 0) cycle.lastIndex else position - 1 }
            plan.copy(cycle = cycle, lastDonePosition = last)
        }
        return next.takeIf(::validate)
    }

    /** The same plan with the same workouts on the same days, whatever was trained since. */
    fun sameDays(a: WorkoutPlan, b: WorkoutPlan): Boolean =
        a.id == b.id && a.model == b.model && a.cycle == b.cycle && a.weekly.filterValues { it != null } == b.weekly.filterValues { it != null }

    /** The structure seen by weekday (RF-SAU-TREINO-010 C08): its first seven positions from Monday on; the member adjusts them. */
    fun weekOf(plan: WorkoutPlan): Map<DayOfWeek, String?> =
        DayOfWeek.entries.associateWith { if (plan.model == PlanModel.Weekly) plan.weekly[it] else plan.cycle.getOrNull(it.ordinal) }

    /** Copy for another member: independent, without sessions (RN-SAU-TREINO-016). */
    fun copyFor(plan: WorkoutPlan, newId: String, targetMemberId: String, workoutIds: Map<String, String>, builtBy: String?): WorkoutPlan = plan.copy(
        id = newId,
        memberId = targetMemberId,
        cycle = plan.cycle.map { it?.let(workoutIds::getValue) },
        weekly = plan.weekly.mapValues { (_, w) -> w?.let(workoutIds::getValue) },
        lastDonePosition = null,
        builtBy = builtBy,
        copiedFrom = plan.id,
    )
}

/** A member as the health screens see them (selector chips, permissions, copy targets). */
data class HealthMember(
    val id: String,
    val name: String,
    val tone: Int,
    val dependent: Boolean,
    /** The viewer is this dependent's guardian: every active adult of the family is (DIV-015), the adapters set it. */
    val guardedByViewer: Boolean = false,
)

/** Who is looking: their member id and the family (themself first). */
data class HealthViewer(val memberId: String, val members: List<HealthMember>) {
    val self: HealthMember get() = members.first { it.id == memberId }
    fun member(id: String) = members.firstOrNull { it.id == id }
}

/** RN-SAU-TREINO-002 and -016: who sees, changes and receives copies of whose workouts. Pure. */
object HealthAccess {
    /** Adults see each other's workouts; a guardian sees the dependent's; a dependent only their own. */
    fun canManage(viewer: HealthViewer, targetId: String): Boolean {
        if (targetId == viewer.memberId) return true
        val target = viewer.member(targetId) ?: return false
        if (viewer.self.dependent) return false
        return if (target.dependent) target.guardedByViewer else true
    }

    /** Members whose workouts the viewer can open, themself first. */
    fun visibleMembers(viewer: HealthViewer): List<HealthMember> = viewer.members.filter { canManage(viewer, it.id) }

    /** Copy targets of a plan of [sourceMemberId]: whoever the viewer manages, except the source; a dependent only themself. */
    fun copyTargets(viewer: HealthViewer, sourceMemberId: String): List<HealthMember> =
        if (viewer.self.dependent) listOfNotNull(viewer.self.takeIf { it.id != sourceMemberId })
        else visibleMembers(viewer).filter { it.id != sourceMemberId }
}
