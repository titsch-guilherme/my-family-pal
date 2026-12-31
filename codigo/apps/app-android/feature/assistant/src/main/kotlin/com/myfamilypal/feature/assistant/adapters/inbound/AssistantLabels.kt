package com.myfamilypal.feature.assistant.adapters.inbound

import androidx.annotation.StringRes
import androidx.compose.runtime.Composable
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.res.stringResource
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.assistant.R
import com.myfamilypal.feature.assistant.domain.CardLink
import com.myfamilypal.feature.assistant.domain.MessagePart
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.time.format.DateTimeParseException
import java.util.Locale

// What the ids that come from the service mean on this screen. An id this version does not know is never shown raw.

@StringRes
internal fun suggestionText(id: String): Int? = when (id) {
    "invite" -> R.string.assistant_suggestion_invite
    "todayWorkout" -> R.string.assistant_suggestion_today_workout
    "weeklyMenu" -> R.string.assistant_suggestion_weekly_menu
    "logMeal" -> R.string.assistant_suggestion_log_meal
    "createWorkout" -> R.string.assistant_suggestion_create_workout
    "logWeight" -> R.string.assistant_suggestion_log_weight
    else -> null
}

@StringRes
internal fun statusText(key: String): Int = when (key) {
    "assistant.status.reading" -> R.string.assistant_status_reading
    "assistant.status.saving" -> R.string.assistant_status_saving
    else -> R.string.assistant_status_thinking
}

internal data class NoticeText(val title: String, val body: String? = null)

@Composable
@ReadOnlyComposable
internal fun noticeText(notice: MessagePart.Notice): NoticeText {
    val date = notice.params["date"]?.let(::dateOf)
    return when (notice.messageKey) {
        "assistant.error.failed" -> NoticeText(stringResource(R.string.assistant_error_failed))
        "assistant.error.partial" -> NoticeText(stringResource(R.string.assistant_error_partial, notice.params["item"].orEmpty()))
        "assistant.error.permission" -> NoticeText(stringResource(R.string.assistant_error_permission))
        "assistant.error.rate" -> NoticeText(stringResource(R.string.assistant_error_rate))
        "assistant.attempts.title" -> NoticeText(stringResource(R.string.assistant_attempts_title), stringResource(R.string.assistant_attempts_body))
        "assistant.attempts.proposal" -> NoticeText(stringResource(R.string.assistant_attempts_proposal))
        "assistant.limit.title" -> NoticeText(stringResource(R.string.assistant_limit_title), date?.let { stringResource(R.string.assistant_limit_body, longDay(it)) })
        "assistant.paused.title" -> NoticeText(stringResource(R.string.assistant_paused_title), pausedBody(date))
        "assistant.safety.emergency" -> NoticeText(stringResource(R.string.assistant_safety_emergency))
        else -> NoticeText(stringResource(R.string.assistant_unavailable_title), stringResource(R.string.assistant_unavailable_body))
    }
}

@Composable
@ReadOnlyComposable
internal fun pausedBody(until: LocalDate?): String =
    if (until == null) stringResource(R.string.assistant_paused_body) else stringResource(R.string.assistant_paused_body_until, shortDay(until))

/** "1º de janeiro" / "January 1". */
@Composable
@ReadOnlyComposable
internal fun longDay(date: LocalDate): String {
    val locale = appLocale()
    if (locale.language != "pt") return DateTimeFormatter.ofPattern("MMMM d", locale).format(date)
    val day = if (date.dayOfMonth == 1) "1º" else "${date.dayOfMonth}"
    return "$day de ${DateTimeFormatter.ofPattern("MMMM", locale).format(date)}"
}

/** "20/12" / "12/20". */
@Composable
@ReadOnlyComposable
internal fun shortDay(date: LocalDate): String {
    val locale = appLocale()
    return DateTimeFormatter.ofPattern(if (locale.language == "pt") "dd/MM" else "MM/dd", locale).format(date)
}

@Composable
@ReadOnlyComposable
internal fun appLocale(): Locale = LocalConfiguration.current.locales[0]

private fun dateOf(text: String): LocalDate? = try {
    LocalDate.parse(text.take(10))
} catch (_: DateTimeParseException) {
    null
}

/** Screen of a destination of the catalog, or `null` when the app has none for it: the card then has no "Abrir". */
internal fun routeOf(link: CardLink): MfpRoute? {
    val id = link.entityId
    return when (link.destination) {
        "family", "family.members", "family.settings" -> MfpRoute.Family
        // The preferences of another person are on their profile.
        "family.preferences" -> if (id != null) MfpRoute.FamilyMember(id) else MfpRoute.FamilyPreferences
        "family.navigation" -> MfpRoute.NavigationSettings
        // The week the card is about, by any of its days.
        "nutrition.menu" -> id?.let(::dateOf)?.let { MfpRoute.MenuWeek(it.toString()) } ?: MfpRoute.Menu
        "nutrition.shopping" -> MfpRoute.ShoppingList
        "nutrition.diary" -> MfpRoute.Diary(memberId = id)
        "nutrition.targets" -> id?.let { MfpRoute.MacroTargets(it) }
        "nutrition.food" -> if (id != null) MfpRoute.FoodDetail(id) else MfpRoute.Foods
        "nutrition.recipe" -> if (id != null) MfpRoute.RecipeDetail(id) else MfpRoute.Recipes()
        "health.workout" -> if (id != null) MfpRoute.WorkoutEdit(id) else MfpRoute.Workouts
        "health.workoutSummary" -> id?.let { MfpRoute.WorkoutSummary(it) }
        "health.exercise" -> if (id != null) MfpRoute.ExerciseDetail(id) else MfpRoute.ExerciseLibrary()
        "health.goal" -> if (id != null) MfpRoute.GoalDetail(id) else MfpRoute.Goals
        "health.plan" -> if (id != null) MfpRoute.WorkoutPlans(id) else MfpRoute.Workouts
        // Whose they are is chosen on the screen itself: of another person, there is no way straight to them yet.
        "health.progress" -> MfpRoute.Measurements.takeIf { id == null }
        else -> null
    }
}
