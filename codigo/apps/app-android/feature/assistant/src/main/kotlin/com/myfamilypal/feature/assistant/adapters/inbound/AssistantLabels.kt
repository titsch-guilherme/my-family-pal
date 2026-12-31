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
        "assistant.proposal.logFailed" -> NoticeText(stringResource(R.string.assistant_proposal_log_failed))
        "assistant.proposal.saveFailedPlan" -> NoticeText(stringResource(R.string.assistant_proposal_save_failed_plan))
        "assistant.menu.notApplied" -> NoticeText(stringResource(R.string.assistant_menu_not_applied, notice.params["detail"].orEmpty()))
        "assistant.photo.unreadable" -> NoticeText(stringResource(R.string.assistant_photo_unreadable))
        "assistant.photo.health" -> NoticeText(stringResource(R.string.assistant_photo_health))
        "assistant.attachment.invalid" -> NoticeText(stringResource(R.string.assistant_attachment_invalid))
        "assistant.workout.stale" -> NoticeText(stringResource(R.string.assistant_workout_stale))
        "assistant.workout.pain" -> NoticeText(stringResource(R.string.assistant_workout_pain))
        "assistant.workout.limit" -> NoticeText(stringResource(R.string.assistant_workout_limit, notice.params["max"].orEmpty()))
        "assistant.safety.emergency" -> NoticeText(stringResource(R.string.assistant_safety_emergency))
        else -> NoticeText(stringResource(R.string.assistant_unavailable_title), stringResource(R.string.assistant_unavailable_body))
    }
}

/** Text of a card by its key in the catalog, or `null` when this version does not have it. It takes one value at most. */
@Composable
@ReadOnlyComposable
internal fun cardText(key: String, params: Map<String, String> = emptyMap()): String? {
    val text = when (key) {
        "assistant.confirm.confirm" -> R.string.assistant_confirm_confirm
        "assistant.confirm.removeMember" -> R.string.assistant_confirm_remove_member
        "assistant.confirm.irreversible" -> R.string.assistant_confirm_irreversible
        "assistant.confirm.title.removeMember" -> R.string.assistant_confirm_title_remove_member
        "assistant.confirm.title.cancelInvite" -> R.string.assistant_confirm_title_cancel_invite
        "assistant.confirm.title.batch" -> R.string.assistant_confirm_title_batch
        "assistant.confirm.title.replaceMenu" -> R.string.assistant_confirm_title_replace_menu
        "assistant.workout.confirm.finish" -> R.string.assistant_workout_confirm_finish
        "assistant.workout.confirm.discard" -> R.string.assistant_workout_confirm_discard
        "assistant.workout.confirm.done" -> R.string.assistant_workout_confirm_done
        "assistant.workout.confirm.left" -> R.string.assistant_workout_confirm_left
        "assistant.workout.setLogged" -> R.string.assistant_workout_set_logged
        "assistant.workout.finish" -> R.string.assistant_workout_finish
        "assistant.workout.discard" -> R.string.assistant_workout_discard
        "assistant.confirm.label.who" -> R.string.assistant_confirm_label_who
        "assistant.confirm.label.effect" -> R.string.assistant_confirm_label_effect
        "assistant.confirm.label.data" -> R.string.assistant_confirm_label_data
        CHANGE -> R.string.assistant_confirm_label_change
        "assistant.proposal.notice" -> R.string.assistant_proposal_notice
        "assistant.proposal.restrictionNotice" -> R.string.assistant_proposal_restriction_notice
        "assistant.view.empty.day" -> R.string.assistant_view_empty_day
        "assistant.view.stat.energy" -> R.string.assistant_view_stat_energy
        "assistant.view.stat.protein" -> R.string.assistant_view_stat_protein
        "assistant.view.stat.carbs" -> R.string.assistant_view_stat_carbs
        "assistant.view.stat.fat" -> R.string.assistant_view_stat_fat
        "assistant.view.stat.duration" -> R.string.assistant_view_stat_duration
        "assistant.view.stat.volume" -> R.string.assistant_view_stat_volume
        "assistant.view.stat.sets" -> R.string.assistant_view_stat_sets
        "assistant.view.stat.records" -> R.string.assistant_view_stat_records
        "assistant.view.stat.latest" -> R.string.assistant_view_stat_latest
        "assistant.view.stat.change" -> R.string.assistant_view_stat_change
        "assistant.view.stat.exercises" -> R.string.assistant_view_stat_exercises
        "assistant.view.stat.estimated" -> R.string.assistant_view_stat_estimated
        else -> return null
    }
    return stringResource(text, params.values.firstOrNull().orEmpty())
}

/** The label of one change of a batch. */
internal const val CHANGE = "assistant.confirm.label.change"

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

/**
 * Screen of a destination of the catalog, or `null` when the app has none for it: the card then has no "Abrir". The service
 * may say whose data it is even when they are the person's own: [isOwn] is what tells.
 */
internal fun routeOf(link: CardLink, isOwn: Boolean = false): MfpRoute? {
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
        "health.workoutSummary" -> id?.let { MfpRoute.SavedWorkoutSummary(it) }
        "health.exercise" -> if (id != null) MfpRoute.ExerciseDetail(id) else MfpRoute.ExerciseLibrary()
        "health.goal" -> if (id != null) MfpRoute.GoalDetail(id) else MfpRoute.Goals
        "health.plan" -> if (id != null) MfpRoute.WorkoutPlans(id) else MfpRoute.Workouts
        // Whose they are is chosen on the screen itself: of another person, there is no way straight to them yet.
        "health.progress" -> MfpRoute.Measurements.takeIf { isOwn || id == null }
        else -> null
    }
}
