package com.myfamilypal.feature.home.adapters.inbound

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.components.MfpAvatar
import com.myfamilypal.core.designsystem.components.MfpAvatarSize
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpEnergyMacro
import com.myfamilypal.core.designsystem.components.MfpEnergySummaryCompact
import com.myfamilypal.core.designsystem.components.MfpMacro
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.MfpWidget
import com.myfamilypal.core.designsystem.components.MfpWidgetAction
import com.myfamilypal.core.designsystem.components.MfpWidgetCelebrate
import com.myfamilypal.core.designsystem.components.MfpWidgetFlame
import com.myfamilypal.core.designsystem.components.MfpWidgetFormat
import com.myfamilypal.core.designsystem.components.MfpWidgetHead
import com.myfamilypal.core.designsystem.components.MfpWidgetLabel
import com.myfamilypal.core.designsystem.components.MfpWidgetList
import com.myfamilypal.core.designsystem.components.MfpWidgetListItem
import com.myfamilypal.core.designsystem.components.MfpWidgetMeal
import com.myfamilypal.core.designsystem.components.MfpWidgetMealState
import com.myfamilypal.core.designsystem.components.MfpWidgetMeals
import com.myfamilypal.core.designsystem.components.MfpWidgetMember
import com.myfamilypal.core.designsystem.components.MfpWidgetMembers
import com.myfamilypal.core.designsystem.components.MfpWidgetMeta
import com.myfamilypal.core.designsystem.components.MfpWidgetPlan
import com.myfamilypal.core.designsystem.components.MfpWidgetPlanDay
import com.myfamilypal.core.designsystem.components.MfpWidgetStreak
import com.myfamilypal.core.designsystem.components.MfpWidgetValue
import com.myfamilypal.core.designsystem.components.MfpWidgetWeek
import com.myfamilypal.core.designsystem.components.MfpWidgetWeekDay
import com.myfamilypal.core.designsystem.components.avatarToneFor
import com.myfamilypal.core.designsystem.components.mfpEnergyCompactStrong
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import com.myfamilypal.core.designsystem.components.mfpWidgetMemberColor
import com.myfamilypal.core.designsystem.components.mfpWidgetSlot
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.home.R
import com.myfamilypal.feature.home.domain.DayProgress
import com.myfamilypal.feature.home.domain.DiaryRing
import com.myfamilypal.feature.home.domain.GoalWidget
import com.myfamilypal.feature.home.domain.HomeNutritionSummary
import com.myfamilypal.feature.home.domain.MacroToday
import com.myfamilypal.feature.home.domain.MealSlot
import com.myfamilypal.feature.home.domain.MealState
import com.myfamilypal.feature.home.domain.MenuWeek
import com.myfamilypal.feature.home.domain.PanelMember
import com.myfamilypal.feature.home.domain.Streak
import com.myfamilypal.feature.home.domain.TodayMenu
import com.myfamilypal.feature.home.domain.TodayWorkouts
import com.myfamilypal.feature.home.domain.TrainingWeek
import com.myfamilypal.feature.home.domain.WorkoutState
import com.myfamilypal.feature.home.domain.diaryDone
import com.myfamilypal.feature.home.domain.energyToday
import java.text.NumberFormat
import java.time.LocalDate
import java.time.format.TextStyle
import java.util.Locale
import kotlin.math.roundToInt

// Widgets of the Home panel (approved prototype InicioPainel). Each one receives what its rule worked out
// (domain/PanelRules.kt) and opens the screen of the module that owns the data (RN-INI-RESUMO-009).

/** Tags of the widgets (tests and captures). */
object PanelTags {
    const val ENERGY = "panel-energy"
    const val DIARY = "panel-diary"
    const val MENU_TODAY = "panel-menu-today"
    const val WORKOUT_TODAY = "panel-workout-today"
    const val CELEBRATION = "panel-celebration"
    const val FULL_DAY = "panel-full-day"
    const val STREAK = "panel-streak"
    const val MENU_WEEK = "panel-menu-week"
    const val WORKOUT_WEEK = "panel-workout-week"
    const val GOALS = "panel-goals"
}

private val FoodIcon by lazy { mfpStrokeIcon("WidgetFood", MfpNavGlyphs.FOOD) }
private val HealthIcon by lazy { mfpStrokeIcon("WidgetHealth", MfpNavGlyphs.HEALTH) }
private val TodayIcon by lazy { mfpStrokeIcon("WidgetToday", "M6 4h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 2v4M16 2v4M4 10h16") }
private val WeekIcon by lazy { mfpStrokeIcon("WidgetWeek", "M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 2v4M16 2v4M3 10h18M8 14h2M14 14h2M8 17h2") }
private val FullDayIcon by lazy { mfpStrokeIcon("WidgetFullDay", "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM8 12l3 3 5-6") }
private val BarsIcon by lazy { mfpStrokeIcon("WidgetBars", "M4 20V10M10 20V4M16 20v-7M22 20H2") }
private val GoalIcon by lazy { mfpStrokeIcon("WidgetGoal", "M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 12h.01") }

@Composable
private fun appLocale(): Locale = LocalConfiguration.current.locales[0]

/** "1.240" / "1,240": calories and counts, without decimals. */
internal fun whole(n: Number, locale: Locale): String = NumberFormat.getIntegerInstance(locale).apply { roundingMode = java.math.RoundingMode.HALF_UP }.format(n)

@Composable
private fun whole(n: Number): String = whole(n, appLocale())

private fun sentence(vararg parts: String?): String = parts.filterNot { it.isNullOrEmpty() }.joinToString(", ")

private fun dayInitial(date: LocalDate, locale: Locale) = date.dayOfWeek.getDisplayName(TextStyle.NARROW, locale)

/** The avatar of a member keeps its tone on every screen, and the ring and dots take the colour of that tone. */
private fun colorOf(member: PanelMember) = mfpWidgetMemberColor(avatarToneFor(member.memberId) - 1)

/** "7 a 13 de dezembro" / "December 7 to 13". */
@Composable
private fun panelWeekRange(weekStart: LocalDate): String {
    val locale = appLocale()
    val end = weekStart.plusDays(6)
    fun month(d: LocalDate) = d.month.getDisplayName(TextStyle.FULL, locale)
    return if (weekStart.month == end.month) {
        stringResource(R.string.home_menu_week_range, month(weekStart), "${weekStart.dayOfMonth}", "${end.dayOfMonth}")
    } else {
        stringResource(R.string.home_menu_week_range_two_months, month(weekStart), "${weekStart.dayOfMonth}", month(end), "${end.dayOfMonth}")
    }
}

private fun mealName(slot: MealSlot) = when (slot) {
    MealSlot.Breakfast -> R.string.nutrition_breakfast
    MealSlot.Lunch -> R.string.nutrition_lunch
    MealSlot.AfternoonSnack -> R.string.nutrition_afternoon_snack
    MealSlot.Dinner -> R.string.nutrition_dinner
    MealSlot.LateSnack -> R.string.nutrition_late_snack
}

/** Names that fit the row of today's meals. */
private fun mealShort(slot: MealSlot) = when (slot) {
    MealSlot.Breakfast -> R.string.home_menu_breakfast_short
    MealSlot.AfternoonSnack -> R.string.home_menu_snack_short
    else -> mealName(slot)
}

private fun mealItem(slot: MealSlot) = when (slot) {
    MealSlot.Breakfast -> R.string.home_full_day_item_breakfast
    MealSlot.Lunch -> R.string.home_full_day_item_lunch
    MealSlot.AfternoonSnack -> R.string.home_full_day_item_afternoon_snack
    MealSlot.Dinner -> R.string.home_full_day_item_dinner
    MealSlot.LateSnack -> R.string.home_full_day_item_late_snack
}

/** "Falta o jantar e o treino": what the day of whoever is using the app still asks (RN-INI-PAINEL-008). */
@Composable
private fun missingText(day: DayProgress, training: Boolean): String {
    if (day.complete) return stringResource(R.string.home_full_day_done)
    val meals = if (day.missingMeals.isNotEmpty()) day.missingMeals.size else day.missingAnyMeals
    val workout = if (day.missingWorkout) stringResource(if (training) R.string.home_full_day_item_finish_workout else R.string.home_full_day_item_workout) else null
    if (meals > 1) {
        val text = when {
            workout != null -> R.string.home_full_day_missing_meals_and_workout
            day.done == 0 && day.missingMeals.isEmpty() -> R.string.home_full_day_log_meals
            else -> R.string.home_full_day_missing_meals
        }
        return stringResource(text, whole(meals))
    }
    val meal = when {
        meals == 0 -> null
        day.missingMeals.isNotEmpty() -> stringResource(mealItem(day.missingMeals.first()))
        else -> stringResource(R.string.home_member_meals_one)
    }
    if (meal != null && workout != null) return stringResource(R.string.home_full_day_missing_two, meal, workout)
    return stringResource(R.string.home_full_day_missing_one, meal ?: workout ?: stringResource(R.string.home_full_day_item_workout))
}

@Composable
private fun dayCount(days: Int): String = if (days == 1) stringResource(R.string.home_streak_day) else stringResource(R.string.home_streak_days, whole(days))

/** Second line of the streak: today done, what comes next or, at zero, the record (never a reproach). */
@Composable
private fun streakText(streak: Streak, best: Int): String = when {
    streak.todayComplete -> stringResource(R.string.home_streak_today)
    streak.days > 0 || best == 1 -> stringResource(R.string.home_streak_next, whole(streak.days + 1))
    best > 0 -> stringResource(R.string.home_streak_record, whole(best))
    else -> stringResource(R.string.home_streak_first)
}

/** The catalog sentence with its number in the display font ("Restam 860 kcal"). */
@Composable
private fun strongIn(text: Int, value: String): AnnotatedString {
    val whole = stringResource(text, value)
    val at = whole.indexOf(value)
    // The plus of "Acima +150 kcal" belongs to the number.
    val from = if (at > 0 && whole[at - 1] == '+') at - 1 else at
    val strong = mfpEnergyCompactStrong()
    return buildAnnotatedString {
        append(whole)
        if (at >= 0) addStyle(strong, from, at + value.length)
    }
}

/** RF-INI-PAINEL-011: only the numbers of whoever is using the app; without a calorie target it does not show. */
@Composable
fun EnergyWidget(me: String, nutrition: HomeNutritionSummary, navigate: (MfpRoute) -> Unit) {
    val energy = energyToday(me, nutrition) ?: return
    val today = nutrition.members.first { it.memberId == me }.today
    val left = whole(energy.differenceKcal)
    val label = stringResource(if (energy.over) R.string.home_energy_over_label else R.string.home_energy_remaining_label, left)
    val eaten = whole(energy.consumedKcal)
    val target = whole(energy.targetKcal)
    Box(
        Modifier
            .testTag(PanelTags.ENERGY)
            .mfpWidgetSlot()
            .clip(RoundedCornerShape(28.dp))
            .clickable(role = Role.Button) { navigate(MfpRoute.Diary()) }
            .semantics { contentDescription = label },
    ) {
        MfpEnergySummaryCompact(
            label = stringResource(R.string.diary_day_summary),
            progress = (energy.consumedKcal / energy.targetKcal).toFloat(),
            main = strongIn(if (energy.over) R.string.home_energy_over else R.string.home_energy_remaining, left),
            modifier = Modifier.clearAndSetSemantics {},
            sub = stringResource(R.string.home_energy_of, eaten, target),
            over = energy.over,
            macros = listOf(
                macro(MfpMacro.Kind.Carboidrato, stringResource(R.string.nutrition_carbs), today.carbs),
                macro(MfpMacro.Kind.Proteina, stringResource(R.string.nutrition_protein), today.protein),
                macro(MfpMacro.Kind.Gordura, stringResource(R.string.nutrition_fat), today.fat),
            ),
            corner = 28.dp,
        )
    }
}

@Composable
private fun macro(kind: MfpMacro.Kind, name: String, m: MacroToday): MfpEnergyMacro {
    val target = m.targetG ?: 0.0
    return MfpEnergyMacro(
        kind = kind,
        label = name,
        text = "",
        percent = if (target > 0) (m.consumedG / target * 100).roundToInt() else 0,
        description = stringResource(R.string.diary_macro_of, name, whole(m.consumedG), whole(target)),
        short = name.take(1),
    )
}

/** RF-INI-PAINEL-002: one ring per member; each opens that member's diary. */
@Composable
fun DiaryWidget(rings: List<DiaryRing>, empty: Boolean, navigate: (MfpRoute) -> Unit) {
    val title = stringResource(R.string.home_widget_diary)
    if (empty) {
        val first = stringResource(R.string.home_diary_empty)
        val action = stringResource(R.string.home_diary_empty_action)
        MfpWidget(
            MfpWidgetFormat.Rect,
            Modifier.testTag(PanelTags.DIARY),
            label = sentence(title, first, action),
            onClick = { navigate(MfpRoute.Diary()) },
            module = MfpModule.Alimentacao,
            empty = true,
            foot = { MfpWidgetAction(action) },
        ) {
            MfpWidgetHead(title, icon = FoodIcon)
            MfpWidgetLabel(first)
            MfpWidgetMeta(stringResource(R.string.home_diary_empty_body))
        }
        return
    }
    val members = rings.map { r ->
        val name = r.member.displayName
        val target = r.targetKcal
        val reading = if (target != null) {
            stringResource(R.string.home_member_calories_label, name, whole(r.consumedKcal), whole(target))
        } else {
            stringResource(R.string.home_member_meals_label, name, whole(r.loggedMeals), whole(r.mealsOfDay))
        }
        MfpWidgetMember(
            id = r.member.memberId,
            name = name,
            tone = avatarToneFor(r.member.memberId),
            color = colorOf(r.member),
            progress = r.progress,
            meta = when {
                target == null -> if (r.loggedMeals == 1) stringResource(R.string.home_member_meals_one) else stringResource(R.string.home_member_meals, whole(r.loggedMeals))
                r.progress >= 1f -> stringResource(R.string.home_member_target_reached)
                else -> "${(r.progress * 100).roundToInt()}%"
            },
            label = if (r.dayComplete) stringResource(R.string.home_member_day_complete, reading) else reading,
            done = r.dayComplete,
        )
    }
    MfpWidget(MfpWidgetFormat.Rect, Modifier.testTag(PanelTags.DIARY), module = MfpModule.Alimentacao, done = diaryDone(rings)) {
        MfpWidgetHead(title, icon = FoodIcon)
        MfpWidgetMembers(members, onClick = { navigate(MfpRoute.Diary(memberId = it.id)) })
    }
}

@Composable
private fun DraftBadge() = MfpBadge(stringResource(R.string.menu_status_draft), tone = MfpTone.Warning)

/** The current week has no menu; [onGenerate] opens the menu or, offline, says why it cannot (RF-INI-RESUMO-007 C04). */
@Composable
private fun NoMenu(title: String, icon: androidx.compose.ui.graphics.vector.ImageVector, tag: String, onGenerate: () -> Unit) {
    val none = stringResource(R.string.home_menu_empty)
    val action = stringResource(R.string.home_notice_no_menu_action)
    MfpWidget(MfpWidgetFormat.Rect, Modifier.testTag(tag), label = sentence(title, none, action), onClick = onGenerate, module = MfpModule.Alimentacao, empty = true, foot = { MfpWidgetAction(action) }) {
        MfpWidgetHead(title, icon = icon)
        MfpWidgetLabel(none)
    }
}

/** RF-INI-PAINEL-003. */
@Composable
fun TodayMenuWidget(menu: TodayMenu?, navigate: (MfpRoute) -> Unit, onGenerate: () -> Unit) {
    val title = stringResource(R.string.home_widget_menu_today)
    if (menu == null) return NoMenu(title, TodayIcon, PanelTags.MENU_TODAY, onGenerate)
    val next = menu.next?.let { n ->
        val meal = stringResource(mealName(n.meal.slot))
        stringResource(R.string.home_menu_next, if (n.tomorrow) "$meal · ${stringResource(R.string.nutrition_tomorrow)}" else meal, n.meal.recipeName)
    }
    val draft = if (menu.draft) stringResource(R.string.menu_status_draft) else null
    MfpWidget(MfpWidgetFormat.Rect, Modifier.testTag(PanelTags.MENU_TODAY), label = sentence(title, draft, next), onClick = { navigate(MfpRoute.MenuToday) }, module = MfpModule.Alimentacao) {
        MfpWidgetHead(title, icon = TodayIcon, end = if (menu.draft) { { DraftBadge() } } else null)
        if (next != null) MfpWidgetLabel(next)
        if (menu.meals.isNotEmpty()) {
            MfpWidgetMeals(
                menu.meals.map { m ->
                    MfpWidgetMeal(
                        meal = stringResource(mealShort(m.slot)),
                        dish = m.recipeName,
                        state = when (m.state) {
                            MealState.Past -> MfpWidgetMealState.Past
                            MealState.Next -> MfpWidgetMealState.Next
                            MealState.Later -> MfpWidgetMealState.Later
                        },
                    )
                },
            )
        }
    }
}

/** RF-INI-PAINEL-004. */
@Composable
fun TodayWorkoutWidget(workouts: TodayWorkouts?, navigate: (MfpRoute) -> Unit) {
    val title = stringResource(R.string.home_widget_workout_today)
    if (workouts == null) {
        val none = stringResource(R.string.home_workout_no_plan)
        val action = stringResource(R.string.home_workout_create_plan)
        MfpWidget(
            MfpWidgetFormat.Rect,
            Modifier.testTag(PanelTags.WORKOUT_TODAY),
            label = sentence(title, none, action),
            onClick = { navigate(MfpRoute.Workouts) },
            module = MfpModule.Saude,
            empty = true,
            foot = { MfpWidgetAction(action) },
        ) {
            MfpWidgetHead(title, icon = HealthIcon)
            MfpWidgetLabel(none)
        }
        return
    }
    val rest = stringResource(R.string.home_workout_state_rest)
    val open = workouts.inProgress
    val summary = when {
        open != null -> stringResource(R.string.home_workout_ongoing)
        workouts.total == 0 -> rest.replaceFirstChar { it.titlecase(appLocale()) }
        workouts.total == 1 -> stringResource(R.string.home_workouts_done_one, whole(workouts.done))
        else -> stringResource(R.string.home_workouts_done, whole(workouts.done), whole(workouts.total))
    }
    val items = workouts.rows.map { r ->
        val state = when (r.state) {
            WorkoutState.Done -> stringResource(R.string.home_workout_state_done)
            WorkoutState.Rest, WorkoutState.NoPlan -> rest
            WorkoutState.InProgress -> stringResource(R.string.home_workout_state_ongoing)
            WorkoutState.Scheduled -> r.time ?: stringResource(R.string.home_workout_state_today)
        }
        MfpWidgetListItem(r.member.memberId, r.member.displayName, avatarToneFor(r.member.memberId), state, done = r.state == WorkoutState.Done)
    }
    val resume = stringResource(R.string.home_workout_resume)
    val here = open?.takeIf { it.here }
    MfpWidget(
        MfpWidgetFormat.Rect,
        Modifier.testTag(PanelTags.WORKOUT_TODAY),
        label = sentence(title, summary, *items.map { "${it.name} ${it.state}" }.toTypedArray(), resume.takeIf { here != null }),
        onClick = { navigate(if (here != null) MfpRoute.WorkoutSession(workoutId = here.workoutId) else MfpRoute.Workouts) },
        module = MfpModule.Saude,
        done = workouts.total > 0 && workouts.done == workouts.total,
        foot = if (here != null) { { MfpWidgetAction(resume, primary = true) } } else null,
    ) {
        MfpWidgetHead(title, icon = HealthIcon)
        MfpWidgetLabel(summary)
        MfpWidgetList(items)
    }
}

/** RF-INI-PAINEL-007: what the day of whoever is using the app still asks. */
@Composable
fun FullDayWidget(day: DayProgress, training: Boolean, navigate: (MfpRoute) -> Unit) {
    val title = stringResource(R.string.home_widget_full_day)
    val count = stringResource(R.string.home_full_day_count, whole(day.done), whole(day.total))
    val missing = missingText(day, training)
    MfpWidget(
        MfpWidgetFormat.Circle,
        Modifier.testTag(PanelTags.FULL_DAY),
        label = sentence(title, count, missing),
        onClick = { navigate(MfpRoute.Diary()) },
        done = day.complete,
        progress = if (day.total > 0) day.done.toFloat() / day.total else 0f,
    ) {
        MfpWidgetHead(title, icon = FullDayIcon)
        MfpWidgetValue(count)
        MfpWidgetMeta(missing)
    }
}

/** RF-INI-PAINEL-008: seven days fill the ring. */
@Composable
fun StreakWidget(streak: Streak, best: Int, familyDays: Int, navigate: (MfpRoute) -> Unit) {
    val title = stringResource(R.string.home_widget_streak)
    val days = dayCount(streak.days)
    val text = streakText(streak, best)
    // A family that never completed a day has no week to tell yet.
    val family = if (best > 0) stringResource(R.string.home_streak_family, whole(familyDays)) else null
    MfpWidget(
        MfpWidgetFormat.Circle,
        Modifier.testTag(PanelTags.STREAK),
        label = sentence(title, days, text, family),
        onClick = { navigate(MfpRoute.Diary()) },
        done = streak.todayComplete,
        progress = streak.days / 7f,
        streak = if (streak.todayComplete) MfpWidgetStreak.On else MfpWidgetStreak.Off,
    ) {
        MfpWidgetHead(title, icon = MfpWidgetFlame)
        MfpWidgetValue(days)
        MfpWidgetMeta(text)
        if (family != null) MfpWidgetMeta(family, strong = true)
    }
}

/** RF-INI-PAINEL-007 C04. [workout]: the day asked for a workout. The first day without one has no sentence. */
@Composable
fun CelebrationWidget(days: Int, workout: Boolean) {
    val body = when {
        days > 1 -> stringResource(if (workout) R.string.home_celebrate_body else R.string.home_celebrate_body_meals, whole(days))
        workout -> stringResource(R.string.home_celebrate_body_one)
        else -> null
    }
    MfpWidgetCelebrate(stringResource(R.string.home_celebrate_title), Modifier.testTag(PanelTags.CELEBRATION), body)
}

/** RF-INI-PAINEL-012. */
@Composable
fun MenuWeekWidget(week: MenuWeek?, navigate: (MfpRoute) -> Unit, onGenerate: () -> Unit) {
    val title = stringResource(R.string.home_widget_menu_week)
    if (week == null) return NoMenu(title, WeekIcon, PanelTags.MENU_WEEK, onGenerate)
    val locale = appLocale()
    val range = panelWeekRange(week.weekStart)
    val count = stringResource(R.string.home_menu_week_logged, whole(week.logged), whole(week.total))
    val dishes = listOfNotNull(
        week.tomorrowLunch?.let { "${stringResource(R.string.nutrition_lunch)} $it" },
        week.tomorrowDinner?.let { "${stringResource(R.string.nutrition_dinner)} $it" },
    ).joinToString(" · ")
    val tomorrow = if (dishes.isEmpty()) null else stringResource(R.string.home_menu_week_tomorrow, dishes)
    val draft = if (week.draft) stringResource(R.string.menu_status_draft) else null
    MfpWidget(MfpWidgetFormat.Rect, Modifier.testTag(PanelTags.MENU_WEEK), label = sentence(title, draft, range, count, tomorrow), onClick = { navigate(MfpRoute.Menu) }, module = MfpModule.Alimentacao) {
        MfpWidgetHead(title, icon = WeekIcon, end = if (week.draft) { { DraftBadge() } } else null)
        MfpWidgetLabel(
            buildAnnotatedString {
                append("$range · ")
                withStyle(SpanStyle(fontWeight = FontWeight.Bold)) { append(count) }
            },
        )
        MfpWidgetPlan(week.days.map { d -> MfpWidgetPlanDay(dayInitial(d.date, locale), d.meals.map { it.logged }, d.today) })
        if (tomorrow != null) MfpWidgetMeta(tomorrow)
    }
}

/** RF-INI-PAINEL-005: a dot per member who trained on the day. */
@Composable
fun TrainingWeekWidget(week: TrainingWeek, today: LocalDate, navigate: (MfpRoute) -> Unit) {
    val title = stringResource(R.string.home_widget_workout_week)
    val locale = appLocale()
    val value = when (week.total) {
        0 -> "0"
        1 -> stringResource(R.string.home_workout_week_count_one)
        else -> stringResource(R.string.home_workout_week_count, whole(week.total))
    }
    val meta = stringResource(if (week.total == 0) R.string.home_workout_week_empty else R.string.home_workout_week_this)
    MfpWidget(
        MfpWidgetFormat.Square,
        Modifier.testTag(PanelTags.WORKOUT_WEEK),
        label = sentence(title, if (week.total == 0) meta else "$value $meta"),
        onClick = { navigate(MfpRoute.Workouts) },
        module = MfpModule.Saude,
        empty = week.total == 0,
        art = false,
        foot = { MfpWidgetWeek(week.days.map { d -> MfpWidgetWeekDay(dayInitial(d.date, locale), d.members.map(::colorOf), d.date == today) }) },
    ) {
        MfpWidgetHead(title, icon = BarsIcon)
        MfpWidgetValue(value)
        MfpWidgetMeta(meta)
    }
}

/** RF-INI-PAINEL-006: the goal of whoever is using the app or, without one, another member's, with their avatar. */
@Composable
fun GoalsWidget(goal: GoalWidget?, navigate: (MfpRoute) -> Unit) {
    val title = stringResource(R.string.home_widget_goals)
    if (goal == null) {
        val none = stringResource(R.string.home_goals_empty)
        val action = stringResource(R.string.home_goals_create)
        MfpWidget(
            MfpWidgetFormat.Circle,
            Modifier.testTag(PanelTags.GOALS),
            label = sentence(title, none, action),
            onClick = { navigate(MfpRoute.GoalCreate) },
            module = MfpModule.Saude,
            empty = true,
            foot = { MfpWidgetAction(action) },
        ) {
            MfpWidgetHead(title, icon = GoalIcon)
            MfpWidgetMeta(none)
        }
        return
    }
    val percent = "${goal.percentComplete}%"
    val more = if (goal.others > 0) stringResource(R.string.home_goals_more, whole(goal.others)) else null
    val owner = goal.member
    MfpWidget(
        MfpWidgetFormat.Circle,
        Modifier.testTag(PanelTags.GOALS),
        label = sentence(title, owner.displayName.takeIf { !goal.mine }, goal.title, percent, more),
        onClick = { navigate(MfpRoute.Goals) },
        module = MfpModule.Saude,
        done = goal.percentComplete >= 100,
        progress = goal.percentComplete / 100f,
    ) {
        MfpWidgetHead(title, icon = GoalIcon, face = if (goal.mine) null else { { MfpAvatar(owner.displayName, tone = avatarToneFor(owner.memberId), size = MfpAvatarSize.Small) } })
        MfpWidgetValue(percent)
        MfpWidgetMeta(goal.title)
        if (more != null) MfpWidgetMeta(more, strong = true)
    }
}

/** The error of one widget in its own place (RF-INI-RESUMO-007 C01). [title] only where the text does not name it. */
@Composable
fun WidgetError(format: MfpWidgetFormat, text: String, onRetry: () -> Unit, modifier: Modifier = Modifier, title: String? = null) {
    MfpWidget(
        format,
        modifier.semantics { liveRegion = LiveRegionMode.Polite },
        foot = { MfpButton(stringResource(R.string.common_retry), onRetry, style = MfpButtonStyle.Text, size = MfpButtonSize.Small) },
    ) {
        if (title != null) MfpWidgetHead(title)
        if (format == MfpWidgetFormat.Rect) MfpWidgetLabel(text) else MfpWidgetMeta(text)
    }
}
