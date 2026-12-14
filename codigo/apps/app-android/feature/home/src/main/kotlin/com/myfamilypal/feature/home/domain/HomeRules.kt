package com.myfamilypal.feature.home.domain

import java.time.DayOfWeek
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.LocalTime
import java.time.temporal.TemporalAdjusters

// Rules of the Home (07-inicio), the same as the web-app's (`modules/home/src/domain`): greeting, next meal, next
// workout, notices and first steps. Times are the device's (RN-INI-RESUMO-001).

enum class GreetingPeriod { Morning, Afternoon, Evening }

private val MORNING = LocalTime.of(5, 0)
private val AFTERNOON = LocalTime.of(12, 0)
private val EVENING = LocalTime.of(18, 0)

/** RN-INI-RESUMO-001: Bom dia 5h00–11h59, Boa tarde 12h00–17h59, Boa noite 18h00–4h59. */
fun greetingPeriod(now: LocalDateTime): GreetingPeriod {
    val t = now.toLocalTime()
    return when {
        !t.isBefore(MORNING) && t.isBefore(AFTERNOON) -> GreetingPeriod.Morning
        !t.isBefore(AFTERNOON) && t.isBefore(EVENING) -> GreetingPeriod.Afternoon
        else -> GreetingPeriod.Evening
    }
}

/** When the greeting changes next (the screen re-reads the clock then, RF-INI-RESUMO-001 C06). */
fun nextGreetingChange(now: LocalDateTime): LocalDateTime {
    val t = now.toLocalTime()
    return when {
        t.isBefore(MORNING) -> now.toLocalDate().atTime(MORNING)
        t.isBefore(AFTERNOON) -> now.toLocalDate().atTime(AFTERNOON)
        t.isBefore(EVENING) -> now.toLocalDate().atTime(EVENING)
        else -> now.toLocalDate().plusDays(1).atTime(MORNING)
    }
}

/** "Guilherme Titschkoski" → "Guilherme". */
fun firstName(displayName: String): String = displayName.trim().split(Regex("\\s+")).firstOrNull().orEmpty()

/** Monday of the week (menus start on Monday). */
fun weekStartOf(date: LocalDate): LocalDate = date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY))

enum class MealSlot(val wire: String) {
    Breakfast("breakfast"), Lunch("lunch"), AfternoonSnack("afternoon_snack"), Dinner("dinner"), LateSnack("late_snack");

    companion object {
        fun of(wire: String): MealSlot? = entries.firstOrNull { it.wire == wire }
    }
}

data class MenuMeal(val date: LocalDate, val slot: MealSlot, val recipeId: String, val recipeName: String)

data class WeekMenu(val menuId: String, val weekStart: LocalDate, val draft: Boolean, val meals: List<MenuMeal>)

data class NextMeal(val meal: MenuMeal, val draft: Boolean, val tomorrow: Boolean)

/**
 * RN-INI-RESUMO-003: current meal window and the menu day it belongs to. Up to 4h it is still yesterday's late-night
 * snack (INI-P-11); breakfast up to 11h, lunch up to 14h, afternoon snack up to 17h, dinner up to 22h.
 */
fun currentWindow(now: LocalDateTime): Pair<MealSlot, LocalDate> {
    val m = now.hour * 60 + now.minute
    val today = now.toLocalDate()
    return when {
        m <= 4 * 60 -> MealSlot.LateSnack to today.minusDays(1)
        m <= 11 * 60 -> MealSlot.Breakfast to today
        m <= 14 * 60 -> MealSlot.Lunch to today
        m <= 17 * 60 -> MealSlot.AfternoonSnack to today
        m <= 22 * 60 -> MealSlot.Dinner to today
        else -> MealSlot.LateSnack to today
    }
}

/** The menu weeks that cover the current window, the next day and this week. */
fun menuWeeks(now: LocalDateTime): List<LocalDate> {
    val windowDate = currentWindow(now).second
    return listOf(weekStartOf(windowDate), weekStartOf(windowDate.plusDays(1)), weekStartOf(now.toLocalDate())).distinct()
}

/** Next meal from the menus covering now and the next day; `null`: no card (RF-INI-RESUMO-003 C08). */
fun nextMeal(menus: List<WeekMenu?>, now: LocalDateTime): NextMeal? {
    val meals = menus.filterNotNull().flatMap { m -> m.meals.map { it to m.draft } }
    if (meals.isEmpty()) return null
    val (slot, date) = currentWindow(now)
    for (day in 0..1) {
        val d = date.plusDays(day.toLong())
        val slots = if (day == 0) MealSlot.entries.drop(slot.ordinal) else MealSlot.entries
        for (s in slots) {
            val hit = meals.firstOrNull { it.first.date == d && it.first.slot == s }
            if (hit != null) return NextMeal(hit.first, hit.second, d.isAfter(now.toLocalDate()))
        }
    }
    return null
}

data class PlanDay(val weekday: DayOfWeek, val workoutId: String?, val time: String?)

data class WorkoutPlanView(val days: List<PlanDay>, val next: PlanNext?) {
    data class PlanNext(val weekday: DayOfWeek?, val workoutId: String, val workoutName: String)
}

sealed interface WorkoutDay {
    data object Today : WorkoutDay
    data object Tomorrow : WorkoutDay
    data class OnDate(val date: LocalDate) : WorkoutDay
}

data class NextWorkout(val workoutId: String, val name: String, val day: WorkoutDay?, val time: String?)

/** RN-INI-RESUMO-004: the next workout of whoever is using the app; `null`: no plan, no card. */
fun nextWorkout(plan: WorkoutPlanView?, now: LocalDateTime): NextWorkout? {
    val next = plan?.next ?: return null
    val weekday = next.weekday
    val time = weekday?.let { w -> plan.days.firstOrNull { it.weekday == w }?.time }
    val day = weekday?.let { w ->
        when (val offset = (w.value - now.dayOfWeek.value + 7) % 7) {
            0 -> WorkoutDay.Today
            1 -> WorkoutDay.Tomorrow
            else -> WorkoutDay.OnDate(now.toLocalDate().plusDays(offset.toLong()))
        }
    }
    return NextWorkout(next.workoutId, next.workoutName, day, time)
}

data class FailedInvite(val inviteId: String, val invitedName: String, val targetMemberId: String)

sealed interface Notice {
    val key: String

    data class FailedInviteNotice(val invite: FailedInvite) : Notice {
        override val key = "failed-invite:${invite.inviteId}"
    }

    data class DraftMenu(val menuId: String, val weekStart: LocalDate) : Notice {
        override val key = "draft-menu:$menuId"
    }

    data class NoMenu(val weekStart: LocalDate) : Notice {
        override val key = "no-menu:$weekStart"
    }
}

/**
 * RN-INI-RESUMO-002 and -010: failed invites (admins), this week's menu in draft, this week without a menu. A dismissed
 * notice does not come back while the item is the same. `menuLaunched = false` (Menu hidden here, DEC-330): no menu
 * notices.
 */
fun noticeStack(failedInvites: List<FailedInvite>, menu: WeekMenu?, menuLaunched: Boolean, weekStart: LocalDate, dismissed: (String) -> Boolean): List<Notice> =
    buildList {
        failedInvites.forEach { add(Notice.FailedInviteNotice(it)) }
        if (menuLaunched && menu?.draft == true) add(Notice.DraftMenu(menu.menuId, weekStart))
        if (menuLaunched && menu == null) add(Notice.NoMenu(weekStart))
    }.filterNot { dismissed(it.key) }

enum class FirstStep { AddMembers, FirstRecipe, FirstWorkout, TalkToAssistant }

data class StepFacts(
    val isAdmin: Boolean,
    val otherMembers: Int?,
    val recipes: Int?,
    val ownWorkouts: Int?,
    /** `null` while QRY-ListConversations is not served: the step stays not done (INI-P-10). */
    val ownConversations: Int?,
    val assistantLaunched: Boolean,
    val recipesLaunched: Boolean = true,
    val workoutsLaunched: Boolean = true,
)

/** RN-INI-PASSOS-001..003: steps to show (with done), `null` when the area does not show (dismissed, all done, unknown). */
fun firstSteps(facts: StepFacts, dismissed: Boolean): List<Pair<FirstStep, Boolean>>? {
    if (dismissed) return null
    if (facts.recipesLaunched && facts.recipes == null) return null
    if (facts.workoutsLaunched && facts.ownWorkouts == null) return null
    if (facts.isAdmin && facts.otherMembers == null) return null
    val steps = buildList {
        if (facts.isAdmin) add(FirstStep.AddMembers to ((facts.otherMembers ?: 0) > 0))
        if (facts.recipesLaunched) add(FirstStep.FirstRecipe to ((facts.recipes ?: 0) > 0))
        if (facts.workoutsLaunched) add(FirstStep.FirstWorkout to ((facts.ownWorkouts ?: 0) > 0))
        if (facts.assistantLaunched) add(FirstStep.TalkToAssistant to ((facts.ownConversations ?: 0) > 0))
    }
    return if (steps.all { it.second }) null else steps
}

/** Who is using the app (QRY-GetMyContext). */
data class HomeContext(val displayName: String, val familyId: String?, val memberId: String?, val isAdmin: Boolean)

/** The device clock (local time); fixed at the prototype's day in the mock variant and the captures. */
fun interface HomeClock {
    fun now(): LocalDateTime
}
