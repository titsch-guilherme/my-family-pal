package com.myfamilypal.feature.home.domain

import java.time.LocalDate
import java.time.LocalDateTime
import kotlin.math.abs
import kotlin.math.roundToInt

// The widgets of the Home panel (RN-INI-PAINEL-003 to -010, -012 to -014), the same rules as the web-app's
// (`modules/home/src/domain/panel.ts`), over the two summaries, the week's menu and the members. Texts, colours and
// routes belong to the screen. Where a rule takes `health: HomeHealthSummary?`, null means Health is hidden here.

/** Members on the panel (RN-INI-PAINEL-010): the active ones, whoever is using the app first, then the Family order. */
fun panelMembers(members: List<PanelMember>, me: String): List<PanelMember> {
    val (mine, others) = members.filter { it.status == MemberStatus.Active }.partition { it.memberId == me }
    return mine + others
}

internal fun HomeNutritionSummary.of(memberId: String) = members.firstOrNull { it.memberId == memberId }
internal fun HomeHealthSummary.of(memberId: String) = members.firstOrNull { it.memberId == memberId }
internal fun MemberNutrition.on(date: LocalDate) = days.firstOrNull { it.date == date }
internal fun MemberHealth.on(date: LocalDate) = days.firstOrNull { it.date == date }

/** Meals that make a day without a menu complete, and the ones its ring counts to (RN-INI-PAINEL-008 and -003). */
private const val MEALS_WITHOUT_MENU = 3
private const val RING_MEALS_WITHOUT_MENU = 4

/** What the day of a member asks (RN-INI-PAINEL-008). */
data class DayProgress(
    val done: Int,
    val total: Int,
    /** Meals of the menu still to log, in the order of the day. */
    val missingMeals: List<MealSlot>,
    /** Without a menu: how many more meals the day needs. */
    val missingAnyMeals: Int,
    val missingWorkout: Boolean,
    val complete: Boolean,
)

/** [health] null: Health is hidden, only the diary counts. A module that failed never gets here (INI-P-24). */
fun dayProgress(date: LocalDate, nutrition: MemberNutrition?, health: MemberHealth?): DayProgress {
    val meals = nutrition?.on(date)
    val training = health?.on(date)
    val planned = meals?.plannedMeals.orEmpty()
    val logged = meals?.loggedMeals.orEmpty()
    val missing = (planned - logged.toSet()).sorted()
    val mealsTotal = if (planned.isEmpty()) MEALS_WITHOUT_MENU else planned.size
    val mealsDone = if (planned.isEmpty()) minOf(logged.size, MEALS_WITHOUT_MENU) else planned.size - missing.size
    val workoutAsked = training != null && training.workoutRequired
    val missingWorkout = workoutAsked && !training.workoutComplete
    return DayProgress(
        done = mealsDone + if (workoutAsked && !missingWorkout) 1 else 0,
        total = mealsTotal + if (workoutAsked) 1 else 0,
        missingMeals = missing,
        missingAnyMeals = if (planned.isEmpty()) mealsTotal - mealsDone else 0,
        missingWorkout = missingWorkout,
        complete = meals?.mealsComplete == true && !missingWorkout,
    )
}

data class DiaryRing(
    val member: PanelMember,
    val consumedKcal: Double,
    val targetKcal: Double?,
    val loggedMeals: Int,
    /** Meals the ring counts to without a target: the ones of the day's menu, or 4. */
    val mealsOfDay: Int,
    /** 0 to 1: calories over the target or, without a target, meals over the ones of the day. */
    val progress: Float,
    /** The day is complete: the ring gets the tick (RF-INI-PAINEL-007 C01). */
    val dayComplete: Boolean,
)

/** Family diary (RN-INI-PAINEL-003). With Health unknown no ring gets the tick. */
fun diaryRings(members: List<PanelMember>, nutrition: HomeNutritionSummary, health: HealthRead): List<DiaryRing> {
    val training = (health as? HealthRead.Known)?.summary
    return members.map { member ->
        val mine = nutrition.of(member.memberId)
        val day = mine?.on(nutrition.date)
        val consumed = mine?.today?.consumedKcal ?: 0.0
        val target = mine?.today?.targetKcal?.takeIf { it > 0 }
        val logged = day?.loggedMeals?.size ?: 0
        val mealsOfDay = day?.plannedMeals?.size?.takeIf { it > 0 } ?: RING_MEALS_WITHOUT_MENU
        // From the whole numbers the screen shows: "1.800 de 1.800" is the target reached, not 99.9% of it (DIV-378).
        val share = if (target != null) consumed.roundToInt() / maxOf(1, target.roundToInt()).toDouble() else logged.toDouble() / mealsOfDay
        DiaryRing(
            member = member,
            consumedKcal = consumed,
            targetKcal = target,
            loggedMeals = logged,
            mealsOfDay = mealsOfDay,
            progress = minOf(1.0, share).toFloat(),
            dayComplete = health != HealthRead.Unknown && dayProgress(nutrition.date, mine, training?.of(member.memberId)).complete,
        )
    }
}

/** Nobody logged a meal yet: the diary has nothing to show (RN-INI-PAINEL-011, empty state). */
fun diaryIsEmpty(nutrition: HomeNutritionSummary): Boolean =
    !nutrition.setup.loggedAnyMeal && nutrition.members.all { m -> m.days.all { it.loggedMeals.isEmpty() } }

/** Every adult completed the day (RN-INI-PAINEL-010). */
fun diaryDone(rings: List<DiaryRing>): Boolean {
    val adults = rings.filter { it.member.kind == MemberKind.Adult }
    return adults.isNotEmpty() && adults.all { it.dayComplete }
}

enum class MealState { Past, Next, Later }

/** [next] may be tomorrow's, after the last meal of today. */
data class TodayMenu(val draft: Boolean, val meals: List<Meal>, val next: NextMeal?) {
    data class Meal(val slot: MealSlot, val recipeName: String, val state: MealState)
}

/** Today's menu (RN-INI-PAINEL-004). `null`: the current week has no menu. */
fun todayMenu(menus: List<WeekMenu?>, now: LocalDateTime): TodayMenu? {
    val today = now.toLocalDate()
    val week = menus.firstOrNull { it?.weekStart == weekStartOf(today) } ?: return null
    val next = nextMeal(menus, now)
    val (slot, date) = currentWindow(now)
    // Until 4:00 the window is still the previous evening's: nothing of today has passed.
    val from = if (date == today) slot else MealSlot.Breakfast
    val meals = week.meals.filter { it.date == today }.distinctBy { it.slot }.sortedBy { it.slot }.map { meal ->
        val state = when {
            next != null && next.meal.date == today && next.meal.slot == meal.slot -> MealState.Next
            meal.slot < from -> MealState.Past
            else -> MealState.Later
        }
        TodayMenu.Meal(meal.slot, meal.recipeName, state)
    }
    return TodayMenu(week.draft, meals, next)
}

/** [total] are the workouts of the day: rest does not count. [inProgress] is one's own session, for "Voltar ao treino". */
data class TodayWorkouts(val rows: List<Row>, val done: Int, val total: Int, val inProgress: OpenSession?) {
    data class Row(val member: PanelMember, val state: WorkoutState, val workoutName: String?, val time: String?)
    /** [here]: open on this device. One started on the web or by the assistant has no way back here: opening it would start another. */
    data class OpenSession(val workoutId: String?, val sessionId: String?, val here: Boolean)
}

/** Today's workout (RN-INI-PAINEL-005). `null`: nobody has a plan. */
fun todayWorkouts(members: List<PanelMember>, health: HomeHealthSummary, me: String): TodayWorkouts? {
    val rows = members.mapNotNull { member ->
        health.of(member.memberId)?.today?.takeIf { it.state != WorkoutState.NoPlan }?.let { TodayWorkouts.Row(member, it.state, it.workoutName, it.time) }
    }
    if (rows.isEmpty()) return null
    return TodayWorkouts(
        rows = rows,
        done = rows.count { it.state == WorkoutState.Done },
        total = rows.count { it.state != WorkoutState.Rest },
        inProgress = health.of(me)?.today?.takeIf { it.state == WorkoutState.InProgress }?.let { TodayWorkouts.OpenSession(it.workoutId, it.sessionId, it.onThisDevice) },
    )
}

/** The seven dates of the current week, Monday first. */
fun weekDates(today: LocalDate): List<LocalDate> = weekStartOf(today).let { monday -> List(7) { monday.plusDays(it.toLong()) } }

data class TrainingWeek(val total: Int, val days: List<Day>) {
    data class Day(val date: LocalDate, val members: List<PanelMember>)
}

/** Week of workouts (RN-INI-PAINEL-006): sessions of the week and who trained on each day. */
fun trainingWeek(members: List<PanelMember>, health: HomeHealthSummary, today: LocalDate): TrainingWeek {
    fun sessions(member: PanelMember, date: LocalDate) = health.of(member.memberId)?.on(date)?.sessions ?: 0
    val dates = weekDates(today)
    return TrainingWeek(
        total = dates.sumOf { date -> members.sumOf { sessions(it, date) } },
        days = dates.map { date -> TrainingWeek.Day(date, members.filter { sessions(it, date) > 0 }) },
    )
}

/** [others]: active goals of the other members ("+N da família"). */
data class GoalWidget(val member: PanelMember, val mine: Boolean, val title: String, val percentComplete: Int, val others: Int)

/** Goals (RN-INI-PAINEL-007): mine with the most progress or, without one, the first of another member. `null`: none. */
fun goalWidget(members: List<PanelMember>, health: HomeHealthSummary, me: String): GoalWidget? {
    fun goalOf(member: PanelMember) = health.of(member.memberId)?.topGoal
    val shown = members.firstOrNull { it.memberId == me && goalOf(it) != null } ?: members.firstOrNull { goalOf(it) != null } ?: return null
    val goal = goalOf(shown) ?: return null
    val others = members.filter { it.memberId != shown.memberId }.sumOf { health.of(it.memberId)?.activeGoals ?: 0 }
    return GoalWidget(shown, shown.memberId == me, goal.title, goal.percentComplete, others)
}

/** [openEnded]: every day of the period is complete, so the run may start before what was read. */
data class CompleteRun(val days: Int, val openEnded: Boolean)

/** Complete days in a row that end on [last], as far back as the period goes. */
private fun completeRun(me: String, nutrition: HomeNutritionSummary, health: HomeHealthSummary?, last: LocalDate): CompleteRun {
    val food = nutrition.of(me)
    val training = health?.of(me)
    val dates = food?.days.orEmpty().map { it.date }.filter { it <= last }.sortedDescending()
    val run = dates.takeWhile { dayProgress(it, food, training).complete }.size
    return CompleteRun(run, openEnded = dates.isNotEmpty() && run == dates.size)
}

/** An earlier period: what it adds to a streak that reached its first day. */
fun earlierRun(me: String, nutrition: HomeNutritionSummary, health: HomeHealthSummary?): CompleteRun = completeRun(me, nutrition, health, nutrition.date)

data class Streak(val days: Int, val todayComplete: Boolean, val openEnded: Boolean)

/** Streak of whoever is using the app (RN-INI-PAINEL-009): complete days in a row up to yesterday, plus today when complete. */
fun streakOf(me: String, nutrition: HomeNutritionSummary, health: HomeHealthSummary?): Streak {
    val before = completeRun(me, nutrition, health, nutrition.date.minusDays(1))
    val todayComplete = dayProgress(nutrition.date, nutrition.of(me), health?.of(me)).complete
    return Streak(before.days + if (todayComplete) 1 else 0, todayComplete, before.openEnded)
}

/** The largest of the record kept and the streak now (INI-P-21). */
fun bestStreak(kept: Int?, days: Int): Int = maxOf(kept ?: 0, days)

/** Days of the current week every adult completed (RN-INI-PAINEL-009, "Semana da família"). */
fun familyWeek(members: List<PanelMember>, nutrition: HomeNutritionSummary, health: HomeHealthSummary?): Int {
    val adults = members.filter { it.kind == MemberKind.Adult }
    if (adults.isEmpty()) return 0
    return weekDates(nutrition.date).count { date ->
        date <= nutrition.date && adults.all { dayProgress(date, nutrition.of(it.memberId), health?.of(it.memberId)).complete }
    }
}

/** [tomorrowLunch] and [tomorrowDinner]: main meals of the next day, from next week's menu on a Sunday. */
data class MenuWeek(val weekStart: LocalDate, val draft: Boolean, val logged: Int, val total: Int, val days: List<Day>, val tomorrowLunch: String?, val tomorrowDinner: String?) {
    data class Day(val date: LocalDate, val today: Boolean, val meals: List<Meal>)
    data class Meal(val slot: MealSlot, val logged: Boolean)
}

/** Week's menu (RN-INI-PAINEL-014), with what whoever is using the app already logged. `null`: the week has no menu. */
fun menuWeek(menus: List<WeekMenu?>, nutrition: HomeNutritionSummary, me: String, today: LocalDate): MenuWeek? {
    val week = menus.firstOrNull { it?.weekStart == weekStartOf(today) } ?: return null
    val food = nutrition.of(me)
    val days = weekDates(today).map { date ->
        val logged = food?.on(date)?.loggedMeals.orEmpty()
        val planned = week.meals.filter { it.date == date }.map { it.slot }.distinct().sorted()
        MenuWeek.Day(date, date == today, planned.map { MenuWeek.Meal(it, it in logged) })
    }
    val meals = days.flatMap { it.meals }
    fun tomorrow(slot: MealSlot) = menus.filterNotNull().flatMap { it.meals }.firstOrNull { it.date == today.plusDays(1) && it.slot == slot }?.recipeName
    return MenuWeek(week.weekStart, week.draft, meals.count { it.logged }, meals.size, days, tomorrow(MealSlot.Lunch), tomorrow(MealSlot.Dinner))
}

enum class PanelSlot { Diary, MenuToday, WorkoutToday, Celebration, FullDay, Streak, MenuWeek, WorkoutWeek, Goals }

/** Reading order of the widgets, the same at every size (RN-INI-PAINEL-002), without the ones of a module hidden here. */
fun panelOrder(diary: Boolean, menu: Boolean, workouts: Boolean, goals: Boolean): List<PanelSlot> = PanelSlot.entries.filter {
    when (it) {
        PanelSlot.Diary, PanelSlot.Celebration, PanelSlot.FullDay, PanelSlot.Streak -> diary
        PanelSlot.MenuToday -> menu
        // The week's menu counts the meals logged in the diary.
        PanelSlot.MenuWeek -> menu && diary
        PanelSlot.WorkoutToday, PanelSlot.WorkoutWeek -> workouts
        PanelSlot.Goals -> goals
    }
}

/** Today of whoever is using the app: `null` while (or if) one of the two modules has no answer, never a partial number (INI-P-24). */
fun todayOf(me: String, nutrition: HomeNutritionSummary?, health: HealthRead): DayProgress? {
    if (nutrition == null || health == HealthRead.Unknown) return null
    return dayProgress(nutrition.date, nutrition.of(me), (health as? HealthRead.Known)?.summary?.of(me))
}

/** Once a day (RN-INI-PAINEL-008): the day is complete and it was not celebrated yet on this device. */
fun celebratesNow(day: DayProgress?, today: LocalDate, lastCelebrated: LocalDate?): Boolean = day?.complete == true && lastCelebrated != today

/** [differenceKcal]: how much is left, or how much it went over. */
data class EnergyToday(val consumedKcal: Double, val targetKcal: Double, val over: Boolean, val differenceKcal: Double)

/** Day summary of whoever is using the app (RN-INI-PAINEL-013); `null` without a calorie target. */
fun energyToday(me: String, nutrition: HomeNutritionSummary): EnergyToday? {
    val today = nutrition.of(me)?.today ?: return null
    val target = today.targetKcal?.takeIf { it > 0 } ?: return null
    return EnergyToday(today.consumedKcal, target, today.consumedKcal > target, abs(target - today.consumedKcal))
}
