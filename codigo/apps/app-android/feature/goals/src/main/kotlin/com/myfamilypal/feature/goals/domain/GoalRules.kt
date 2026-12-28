package com.myfamilypal.feature.goals.domain

import kotlin.math.abs
import java.math.BigDecimal
import java.math.RoundingMode
import java.time.LocalDate
import java.time.temporal.ChronoUnit

/** Rules of goals and progress (RN-SAU-OBJETIVO-003..007, RN-SAU-PROGRESSO-001..008). */
object GoalRules {
    const val TITLE_MAX = 80
    const val NOTE_MAX = 200
    const val MAX_VALUE = 100_000.0

    /** Newest first: the latest date wins, then the last created (RN-SAU-PROGRESSO-003). */
    val newestFirst: Comparator<ProgressEntry> = compareByDescending<ProgressEntry> { it.date }.thenByDescending { it.createdAt }

    /**
     * The goal just created, as the list shows it before the read model has it (RN-APP-DADOS-008): active, from the
     * initial value of today. The service gives it the same shape once the creation reaches the read model.
     */
    fun fromCreation(command: CreateGoalCommand, goalId: String, today: LocalDate, now: java.time.Instant): Goal = Goal(
        id = goalId,
        memberId = command.memberId,
        type = command.type,
        metric = command.metric,
        title = command.title,
        initialValue = command.initialValue,
        initialDate = today,
        initialEntryId = "",
        target = command.target,
        deadline = command.deadline,
        status = GoalStatus.Active,
        createdAt = now,
    )

    /** Reduce or increase, deduced from the target against the initial value (RN-SAU-OBJETIVO-003). */
    fun direction(initial: Double, target: Double): Direction = if (target < initial) Direction.Decrease else Direction.Increase

    /** % done = (initial − current) ÷ (initial − target), clamped to 0..100 and rounded (RN-SAU-OBJETIVO-004). */
    fun percent(initial: Double, target: Double, current: Double): Int {
        if (initial == target) return 0
        val ratio = (initial - current) / (initial - target)
        val clamped = ratio.coerceIn(0.0, 1.0) * 100
        // Through 6 decimals first, so binary noise (57.4999999…) does not flip the rounding of a half.
        return BigDecimal.valueOf(clamped).setScale(6, RoundingMode.HALF_UP).setScale(0, RoundingMode.HALF_UP).toInt()
    }

    /** "Faltam" = |current − target|, or 0 once the target is reached or passed. */
    fun remaining(initial: Double, target: Double, current: Double): Double =
        if (reached(initial, target, current)) 0.0 else round2(abs(current - target))

    /** Reached when the current value meets or passes the target in the goal's direction. */
    fun reached(initial: Double, target: Double, current: Double): Boolean = when (direction(initial, target)) {
        Direction.Decrease -> current <= target
        Direction.Increase -> current >= target
    }

    /** Current value: the newest entry of the measure (RN-SAU-OBJETIVO-003); the initial value when there is none. */
    fun current(goal: Goal, history: List<ProgressEntry>): Double = history.minWithOrNull(newestFirst)?.value ?: goal.initialValue

    fun progress(goal: Goal, snapshot: HealthSnapshot): GoalProgress {
        val history = snapshot.history(goal.memberId, goal.metric)
        // Only the entries that count for this goal: the initial value of another one may not (DIV-2336).
        val own = history.filter { it.goalIds == null || goal.id in it.goalIds }
        val current = if (goal.status == GoalStatus.Active) current(goal, own) else goal.closedValue ?: current(goal, own)
        return GoalProgress(
            goal = goal,
            current = current,
            percent = percent(goal.initialValue, goal.target, current),
            remaining = remaining(goal.initialValue, goal.target, current),
            reached = reached(goal.initialValue, goal.target, current),
            entries = history,
        )
    }

    /** Days until the deadline (RF-SAU-OBJETIVO-003 C03); negative once it has passed. */
    fun daysLeft(deadline: LocalDate, today: LocalDate): Long = ChronoUnit.DAYS.between(today, deadline)

    enum class DeleteConfirmation { Simple, Reinforced }

    /** Simple when only the initial entry exists; reinforced (with the count and "Arquivar") otherwise (RN-SAU-OBJETIVO-007). */
    fun deleteConfirmation(entryCount: Int): DeleteConfirmation =
        if (entryCount <= 1) DeleteConfirmation.Simple else DeleteConfirmation.Reinforced

    fun isValidTitle(raw: String): Boolean = raw.trim().length in 1..TITLE_MAX

    /** Positive, up to two decimals, below the contract's ceiling (RN-SAU-PROGRESSO-001). */
    fun isValidValue(value: Double?): Boolean = value != null && value > 0 && value <= MAX_VALUE && round2(value) == value

    fun round2(value: Double): Double = BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP).toDouble()
}

/** Who sees and changes whose goals, entries and assessments (RN-SAU-OBJETIVO-008, RN-SAU-PROGRESSO-002/-006). */
object HealthAccess {
    /**
     * Adults see every adult and, as guardians, every dependent (DIV-015: every active adult is a guardian, not only an
     * admin); a dependent with an account sees only themself.
     */
    fun canView(viewer: HealthMember, target: HealthMember): Boolean = when {
        viewer.id == target.id -> true
        viewer.kind == MemberKind.Dependent -> false
        else -> true
    }

    /** The viewer looks after this dependent (DIV-015: every adult of the family does). */
    fun isGuardian(viewer: HealthMember, target: HealthMember): Boolean =
        viewer.kind == MemberKind.Adult && target.kind == MemberKind.Dependent && viewer.id != target.id

    /** Create and edit goals, and record progress: the same people who can see (the dependent only for themself). */
    fun canManageGoals(viewer: HealthMember, target: HealthMember): Boolean = canView(viewer, target)

    fun canRecord(viewer: HealthMember, target: HealthMember): Boolean = canView(viewer, target)

    /** Edit or delete entries and delete goals: never the dependent; the guardian does it (PQ-026). */
    fun canEditEntries(viewer: HealthMember, target: HealthMember): Boolean = viewer.kind == MemberKind.Adult && canView(viewer, target)

    fun canDeleteGoal(viewer: HealthMember, target: HealthMember): Boolean = canEditEntries(viewer, target)

    /** Members whose goals the viewer can open, in the family's order. */
    fun visibleMembers(snapshot: HealthSnapshot): List<HealthMember> = snapshot.members.filter { canView(snapshot.viewer, it) }
}
