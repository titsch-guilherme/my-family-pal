package com.myfamilypal.feature.home.adapters.inbound

import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.key
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.components.MfpFirstLoad
import com.myfamilypal.core.designsystem.components.MfpSkeleton
import com.myfamilypal.core.designsystem.components.MfpSkeletonShape
import com.myfamilypal.core.designsystem.components.MfpWidget
import com.myfamilypal.core.designsystem.components.MfpWidgetFormat
import com.myfamilypal.core.designsystem.components.MfpWidgetGrid
import com.myfamilypal.core.designsystem.components.mfpWidgetSlot
import com.myfamilypal.core.designsystem.components.rememberDelayedFlag
import com.myfamilypal.core.designsystem.components.rememberReducedMotion
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.home.R
import com.myfamilypal.feature.home.domain.DayProgress
import com.myfamilypal.feature.home.domain.HealthRead
import com.myfamilypal.feature.home.domain.HomeHealthSummary
import com.myfamilypal.feature.home.domain.HomeNutritionSummary
import com.myfamilypal.feature.home.domain.PanelMember
import com.myfamilypal.feature.home.domain.PanelSlot
import com.myfamilypal.feature.home.domain.Streak
import com.myfamilypal.feature.home.domain.WeekMenu
import com.myfamilypal.feature.home.domain.WorkoutState
import com.myfamilypal.feature.home.domain.bestStreak
import com.myfamilypal.feature.home.domain.diaryIsEmpty
import com.myfamilypal.feature.home.domain.diaryRings
import com.myfamilypal.feature.home.domain.familyWeek
import com.myfamilypal.feature.home.domain.goalWidget
import com.myfamilypal.feature.home.domain.menuWeek
import com.myfamilypal.feature.home.domain.of
import com.myfamilypal.feature.home.domain.on
import com.myfamilypal.feature.home.domain.streakOf
import com.myfamilypal.feature.home.domain.todayMenu
import com.myfamilypal.feature.home.domain.todayOf
import com.myfamilypal.feature.home.domain.todayWorkouts
import com.myfamilypal.feature.home.domain.trainingWeek
import java.time.LocalDateTime

/** What the panel shows: the reads it is made of, each one loading, failed or ready on its own (RN-INI-PAINEL-011). */
data class PanelUiState(
    val me: String,
    val now: LocalDateTime,
    /** From `panelOrder`: a module hidden here has no widget. */
    val order: List<PanelSlot>,
    val members: Load<List<PanelMember>> = Load.Loading,
    val menus: Load<List<WeekMenu?>> = Load.Loading,
    val nutrition: Load<HomeNutritionSummary> = Load.Loading,
    /** `null`: Health is hidden here (DEC-330), so the day counts only the diary. */
    val health: Load<HomeHealthSummary>? = Load.Loading,
    /** Complete days before the period that was read; only asked for when the streak fills that period. */
    val earlierDays: Load<Int> = Load.Loading,
    /** The record kept in the member's preferences (INI-P-21). */
    val keptBest: Int? = null,
    val celebrating: Boolean = false,
) {
    private val healthRead: HealthRead
        get() = when (health) {
            null -> HealthRead.Hidden
            is Load.Ready -> HealthRead.Known(health.value)
            else -> HealthRead.Unknown
        }

    /** The streak inside the period that was read; `null` while one of the two modules has no answer. */
    private val nearStreak: Streak?
        get() = nutrition.value()?.takeIf { healthRead != HealthRead.Unknown }?.let { streakOf(me, it, health?.value()) }

    val today: DayProgress? get() = todayOf(me, nutrition.value(), healthRead)

    val streak: Streak?
        get() = nearStreak?.let { near -> if (near.openEnded) earlierDays.value()?.let { near.copy(days = near.days + it) } else near }

    val best: Int get() = streak?.let { bestStreak(keptBest, it.days) } ?: 0

    /** One widget: failed if any of its reads failed, loading while one is missing. A partial number never shows. */
    fun load(slot: PanelSlot): Load<Unit> {
        val day = listOfNotNull(nutrition, health)
        val training = listOfNotNull(members, health)
        val sources = when (slot) {
            PanelSlot.Diary -> listOf(members, nutrition)
            PanelSlot.MenuToday -> listOf(menus)
            PanelSlot.MenuWeek -> listOf(menus, nutrition)
            PanelSlot.WorkoutToday, PanelSlot.WorkoutWeek, PanelSlot.Goals -> training
            PanelSlot.Celebration, PanelSlot.FullDay -> day
            PanelSlot.Streak -> day + members + listOfNotNull(earlierDays.takeIf { nearStreak?.openEnded == true })
        }
        return when {
            Load.Failed in sources -> Load.Failed
            Load.Loading in sources -> Load.Loading
            else -> Load.Ready(Unit)
        }
    }

    /** The energy of the day needs only the diary; its failure is told by the family diary, right below. */
    val energy: Load<HomeNutritionSummary>? get() = nutrition.takeIf { PanelSlot.Diary in order && it != Load.Failed }

    internal fun diary(nutrition: HomeNutritionSummary) = diaryRings(members.value().orEmpty(), nutrition, healthRead)
}

/** The day's energy at the top, before the guide and the notices (RN-INI-PAINEL-002). */
@Composable
fun PanelEnergy(state: PanelUiState, navigate: (MfpRoute) -> Unit) {
    when (val energy = state.energy) {
        null, Load.Failed -> Unit
        Load.Loading -> LateSkeleton { still, modifier -> EnergySkeleton(still, modifier) }
        is Load.Ready -> EnergyWidget(state.me, energy.value, navigate)
    }
}

/**
 * The widgets of today, of the streak and of the week, inside a `MfpWidgetGrid`, in the fixed order of RN-INI-PAINEL-002.
 * [onGenerate] opens the menu or, offline, says why it cannot.
 */
@Composable
fun HomePanel(state: PanelUiState, navigate: (MfpRoute) -> Unit, onGenerate: () -> Unit, retry: () -> Unit) {
    state.order.forEach { slot ->
        key(slot) {
            when (state.load(slot)) {
                Load.Failed -> PanelError(slot, retry)
                Load.Loading -> if (slot != PanelSlot.Celebration) LateSkeleton { still, modifier -> WidgetSkeleton(formatOf(slot), still, modifier) }
                is Load.Ready -> PanelWidget(slot, state, navigate, onGenerate)
            }
        }
    }
}

private fun formatOf(slot: PanelSlot) = when (slot) {
    PanelSlot.FullDay, PanelSlot.Streak, PanelSlot.Goals -> MfpWidgetFormat.Circle
    PanelSlot.WorkoutWeek -> MfpWidgetFormat.Square
    else -> MfpWidgetFormat.Rect
}

/**
 * The first load of the whole panel (RF-APP-DADOS-001, RN-APP-DADOS-007): nothing for 300 ms, then the widgets of [order]
 * in their real sizes, announced once.
 */
@Composable
fun PanelFirstLoad(order: List<PanelSlot>, modifier: Modifier = Modifier) {
    MfpFirstLoad(loading = true) {
        MfpSkeleton(stringResource(R.string.home_loading), modifier.testTag(HomeTags.LOADING)) { still ->
            MfpWidgetGrid {
                if (PanelSlot.Diary in order) EnergySkeleton(still)
                order.filter { it != PanelSlot.Celebration }.forEach { WidgetSkeleton(formatOf(it), still) }
            }
        }
    }
}

/** One widget still loading among the others: it keeps its place from the start and draws the shapes after 300 ms, silent. */
@Composable
private fun LateSkeleton(skeleton: @Composable (still: Boolean, modifier: Modifier) -> Unit) {
    val shown = rememberDelayedFlag(active = true)
    skeleton(rememberReducedMotion(), Modifier.alpha(if (shown) 1f else 0f).clearAndSetSemantics {})
}

@Composable
private fun WidgetSkeleton(format: MfpWidgetFormat, still: Boolean, modifier: Modifier = Modifier) {
    MfpWidget(format, modifier) {
        if (format == MfpWidgetFormat.Circle) {
            MfpSkeletonShape(MfpSkeletonShape.TextSmall, still)
            MfpSkeletonShape(MfpSkeletonShape.Title, still, Modifier.padding(vertical = 4.dp))
            MfpSkeletonShape(MfpSkeletonShape.TextSmall, still)
        } else {
            MfpSkeletonShape(MfpSkeletonShape.TextSmall, still, Modifier.padding(vertical = 9.dp))
            MfpSkeletonShape(MfpSkeletonShape.Title, still)
            MfpSkeletonShape(MfpSkeletonShape.Text, still)
        }
    }
}

@Composable
private fun EnergySkeleton(still: Boolean, modifier: Modifier = Modifier) {
    // As tall as the day summary (72 dp), not the 96 dp of the block.
    MfpSkeletonShape(MfpSkeletonShape.Block, still, modifier.mfpWidgetSlot().height(72.dp).clip(RoundedCornerShape(28.dp)))
}

@Composable
private fun PanelError(slot: PanelSlot, retry: () -> Unit) {
    val (text, tag) = when (slot) {
        PanelSlot.Diary -> R.string.home_diary_load_error to PanelTags.DIARY
        PanelSlot.MenuToday -> R.string.home_meal_load_error to PanelTags.MENU_TODAY
        PanelSlot.WorkoutToday -> R.string.home_workouts_load_error to PanelTags.WORKOUT_TODAY
        PanelSlot.FullDay -> R.string.home_full_day_load_error to PanelTags.FULL_DAY
        PanelSlot.Streak -> R.string.home_streak_load_error to PanelTags.STREAK
        PanelSlot.MenuWeek -> R.string.home_meal_load_error to PanelTags.MENU_WEEK
        PanelSlot.Goals -> R.string.home_goals_load_error to PanelTags.GOALS
        // The error of today's workout already speaks for both widgets of Workouts, as the prototype draws it.
        PanelSlot.WorkoutWeek, PanelSlot.Celebration -> return
    }
    val title = when (slot) {
        PanelSlot.Diary -> R.string.home_widget_diary
        PanelSlot.MenuToday -> R.string.home_widget_menu_today
        PanelSlot.WorkoutToday -> R.string.nav_workouts_section
        PanelSlot.MenuWeek -> R.string.home_widget_menu_week
        else -> null
    }
    WidgetError(formatOf(slot), stringResource(text), retry, Modifier.testTag(tag), title?.let { stringResource(it) })
}

/** Only called with every read of the widget ready ([PanelUiState.load]). */
@Composable
private fun PanelWidget(slot: PanelSlot, state: PanelUiState, navigate: (MfpRoute) -> Unit, onGenerate: () -> Unit) {
    val members = state.members.value().orEmpty()
    val menus = state.menus.value().orEmpty()
    val nutrition = state.nutrition.value()
    val health = state.health?.value()
    val date = state.now.toLocalDate()
    when (slot) {
        PanelSlot.Diary -> nutrition?.let { DiaryWidget(state.diary(it), diaryIsEmpty(it), navigate) }
        PanelSlot.MenuToday -> TodayMenuWidget(todayMenu(menus, state.now), navigate, onGenerate)
        PanelSlot.WorkoutToday -> health?.let { TodayWorkoutWidget(todayWorkouts(members, it, state.me), navigate) }
        PanelSlot.Celebration -> state.streak?.takeIf { state.celebrating }?.let { streak ->
            CelebrationWidget(streak.days, workout = health?.of(state.me)?.on(date)?.workoutRequired == true)
        }
        PanelSlot.FullDay -> state.today?.let { FullDayWidget(it, training = health?.of(state.me)?.today?.state == WorkoutState.InProgress, navigate) }
        PanelSlot.Streak -> state.streak?.let { streak ->
            nutrition?.let { StreakWidget(streak, state.best, familyWeek(members, it, health), navigate) }
        }
        PanelSlot.MenuWeek -> nutrition?.let { MenuWeekWidget(menuWeek(menus, it, state.me, date), navigate, onGenerate) }
        PanelSlot.WorkoutWeek -> health?.let { TrainingWeekWidget(trainingWeek(members, it, date), date, navigate) }
        PanelSlot.Goals -> health?.let { GoalsWidget(goalWidget(members, it, state.me), navigate) }
    }
}
