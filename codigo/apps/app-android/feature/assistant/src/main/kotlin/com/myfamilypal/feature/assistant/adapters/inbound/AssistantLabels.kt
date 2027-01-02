package com.myfamilypal.feature.assistant.adapters.inbound

import android.icu.text.DisplayContext
import android.icu.text.RelativeDateTimeFormatter
import android.icu.util.ULocale
import androidx.annotation.StringRes
import androidx.compose.runtime.Composable
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.res.stringResource
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.assistant.R
import com.myfamilypal.feature.assistant.domain.CardLink
import com.myfamilypal.feature.assistant.domain.MessagePart
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.time.format.DateTimeParseException
import java.time.temporal.ChronoUnit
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
        // The titles and the buttons of the confirmations, written with the texts of the other areas.
        "adult.demoteSelfTitle" -> R.string.adult_demote_self_title
        "adult.demoteTitle" -> R.string.adult_demote_title
        "adult.editName" -> R.string.adult_edit_name
        "adult.leave" -> R.string.adult_leave
        "adult.leaveTitle" -> R.string.adult_leave_title
        "adult.promoteTitle" -> R.string.adult_promote_title
        "assessment.confirmTitle" -> R.string.assessment_confirm_title
        "common.delete" -> R.string.common_delete
        "dependent.cancelLinkTitle" -> R.string.dependent_cancel_link_title
        "dependent.convertConfirm" -> R.string.dependent_convert_confirm
        "dependent.convertTitle" -> R.string.dependent_convert_title
        "dependent.removeConfirm" -> R.string.dependent_remove_confirm
        "dependent.removeTitle" -> R.string.dependent_remove_title
        "dependent.unlinkTitle" -> R.string.dependent_unlink_title
        "diary.atePlanned" -> R.string.diary_ate_planned
        "diary.copyMealFromOtherDay" -> R.string.diary_copy_meal_from_other_day
        "diary.editEntry" -> R.string.diary_edit_entry
        "exercises.createTitle" -> R.string.exercises_create_title
        "exercises.deleteTitle" -> R.string.exercises_delete_title
        "exercises.editTitle" -> R.string.exercises_edit_title
        "family.addDependent" -> R.string.family_add_dependent
        "family.rename" -> R.string.family_rename
        "foods.addMeasure" -> R.string.foods_add_measure
        "foods.addToFamily" -> R.string.foods_add_to_family
        "foods.allergensAndDiets" -> R.string.foods_allergens_and_diets
        "foods.createFood" -> R.string.foods_create_food
        "foods.editFood" -> R.string.foods_edit_food
        "goals.archive" -> R.string.goals_archive
        "goals.completeGoal" -> R.string.goals_complete_goal
        "goals.create" -> R.string.goals_create
        "goals.deleteTitle" -> R.string.goals_delete_title
        "goals.editTitle" -> R.string.goals_edit_title
        "goals.reactivate" -> R.string.goals_reactivate
        "menu.adjustMeal" -> R.string.menu_adjust_meal
        "menu.approve" -> R.string.menu_approve
        "menu.approveTitle" -> R.string.menu_approve_title
        "menu.clearDay" -> R.string.menu_clear_day
        "menu.clearDayTitle" -> R.string.menu_clear_day_title
        "menu.discard" -> R.string.menu_discard
        "menu.discardTitle" -> R.string.menu_discard_title
        "menu.generate" -> R.string.menu_generate
        "menu.repeatOtherDays" -> R.string.menu_repeat_other_days
        "menu.repeatWeek" -> R.string.menu_repeat_week
        "menu.replace" -> R.string.menu_replace
        "menu.replaceWeekTitle" -> R.string.menu_replace_week_title
        "nutrition.deleteNamed" -> R.string.nutrition_delete_named
        "nutrition.markFavorite" -> R.string.nutrition_mark_favorite
        "nutrition.unmarkFavorite" -> R.string.nutrition_unmark_favorite
        "progress.deleteTitle" -> R.string.progress_delete_title
        "progress.recordAnyMeasure" -> R.string.progress_record_any_measure
        "recipes.editTitle" -> R.string.recipes_edit_title
        "recipes.logToDiary" -> R.string.recipes_log_to_diary
        "restrictions.title" -> R.string.restrictions_title
        "shopping.clear" -> R.string.shopping_clear
        "targets.editTitle" -> R.string.targets_edit_title
        "targets.remove" -> R.string.targets_remove
        "targets.removeTitle" -> R.string.targets_remove_title
        "workouts.activeWorkoutPlan" -> R.string.workouts_active_workout_plan
        "workouts.archive" -> R.string.workouts_archive
        "workouts.archiveTitle" -> R.string.workouts_archive_title
        "workouts.copy" -> R.string.workouts_copy
        "workouts.copyTitle" -> R.string.workouts_copy_title
        "workouts.createWorkoutPlan" -> R.string.workouts_create_workout_plan
        "workouts.deleteTitle" -> R.string.workouts_delete_title
        "workouts.editTitle" -> R.string.workouts_edit_title
        "workouts.logDoneTitle" -> R.string.workouts_log_done_title
        "workouts.newWorkout" -> R.string.workouts_new_workout
        "workouts.removeFromPlan" -> R.string.workouts_remove_from_plan
        "workouts.removeFromPlanTitle" -> R.string.workouts_remove_from_plan_title
        "workouts.useThisPlan" -> R.string.workouts_use_this_plan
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

/** "Hoje, 13:01", "Ontem, 09:01", "5 dez": in the time of the device. */
@Composable
@ReadOnlyComposable
internal fun momentText(moment: Instant): String = momentText(moment, Instant.now(), ZoneId.systemDefault(), appLocale())

/** The same in the middle of a sentence: "hoje, 13:01", and also "amanhã, 12:38". */
@Composable
@ReadOnlyComposable
internal fun momentInline(moment: Instant, now: Instant): String = momentText(moment, now, ZoneId.systemDefault(), appLocale(), isInline = true)

/** [momentInline] of what already happened: one seen ahead is a clock that is behind, never "amanhã". */
@Composable
@ReadOnlyComposable
internal fun pastInline(moment: Instant, now: Instant): String = momentInline(moment, maxOf(moment, now))

/** "05/12/2026" / "12/05/2026": the day of an instant, in the time of the device. */
@Composable
@ReadOnlyComposable
internal fun fullDay(moment: Instant): String {
    val locale = appLocale()
    return DateTimeFormatter.ofPattern(if (locale.language == "pt") "dd/MM/yyyy" else "MM/dd/yyyy", locale).format(moment.atZone(ZoneId.systemDefault()))
}

internal fun momentText(moment: Instant, now: Instant, zone: ZoneId, locale: Locale, isInline: Boolean = false): String {
    val isPortuguese = locale.language == "pt"
    val at = moment.atZone(zone)
    val daysAgo = ChronoUnit.DAYS.between(at.toLocalDate(), now.atZone(zone).toLocalDate())
    // 24 hours from late at night reach two days ahead when the day between them is shorter (daylight saving time).
    if (daysAgo > 1 || (isInline && daysAgo < -1)) return DateTimeFormatter.ofPattern(if (isPortuguese) "d MMM" else "MMM d", locale).format(at).removeSuffix(".")
    val day = RelativeDateTimeFormatter.getInstance(ULocale.forLocale(locale), null, RelativeDateTimeFormatter.Style.LONG, if (isInline) DisplayContext.CAPITALIZATION_FOR_MIDDLE_OF_SENTENCE else DisplayContext.CAPITALIZATION_FOR_BEGINNING_OF_SENTENCE)
        .format(
            when {
                daysAgo == 1L -> RelativeDateTimeFormatter.Direction.LAST
                // Only what is said to come is of another day: a moment of the past seen ahead is a clock that differs.
                isInline && daysAgo < 0 -> RelativeDateTimeFormatter.Direction.NEXT
                else -> RelativeDateTimeFormatter.Direction.THIS
            },
            RelativeDateTimeFormatter.AbsoluteUnit.DAY,
        )
    return "$day, ${DateTimeFormatter.ofPattern(if (isPortuguese) "HH:mm" else "h:mm a", locale).format(at)}"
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
        "assistant.actions" -> MfpRoute.AssistantActions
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
