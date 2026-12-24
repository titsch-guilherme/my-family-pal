package com.myfamilypal.feature.home.adapters.inbound

import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.components.MfpSnackbarHost
import kotlinx.coroutines.launch
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.material3.SnackbarHostState
import com.myfamilypal.core.designsystem.components.MfpIconButton
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.repeatOnLifecycle
import com.myfamilypal.core.designsystem.components.MfpAvatar
import com.myfamilypal.core.designsystem.components.MfpAvatarSize
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCard
import com.myfamilypal.core.designsystem.components.MfpCardActions
import com.myfamilypal.core.designsystem.components.MfpCardOverline
import com.myfamilypal.core.designsystem.components.MfpCardTitle
import com.myfamilypal.core.designsystem.components.MfpCardVariant
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpDividedList
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpListItemIcon
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.MfpProgressBar
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.MfpTopBar
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalAvailableDestinations
import com.myfamilypal.core.navigation.rememberDestinationScrollState
import com.myfamilypal.core.navigation.LocalHomeShortcuts
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.navigation.MfpHomeAnswer
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.ShortcutOption
import com.myfamilypal.feature.home.R
import com.myfamilypal.feature.home.domain.FirstStep
import com.myfamilypal.feature.home.domain.GreetingPeriod
import com.myfamilypal.feature.home.domain.MealSlot
import com.myfamilypal.feature.home.domain.NextWorkout
import com.myfamilypal.feature.home.domain.Notice
import com.myfamilypal.feature.home.domain.WorkoutDay
import com.myfamilypal.feature.home.domain.firstName
import com.myfamilypal.feature.home.domain.greetingPeriod
import java.time.LocalDate
import java.time.format.TextStyle
import java.util.Date
import java.util.Locale
import kotlinx.coroutines.delay

/** Tags of the Home areas (tests and captures). */
object HomeTags {
    const val LOADING = "home-loading"
    const val STEPS = "home-steps"
    const val NOTICE = "home-notice"
    const val MEAL = "home-meal"
    const val WORKOUT = "home-workout"
    const val SHORTCUTS = "home-shortcuts"
    const val ASSISTANT = "home-assistant"
    const val PROGRESS = "home-progress"
}

/** Who the Home talks to when the member acts. */
data class HomeActions(
    val navigate: (MfpRoute) -> Unit = {},
    val refresh: () -> Unit = {},
    val retry: () -> Unit = {},
    val dismissNotice: (String) -> Unit = {},
    val dismissSteps: () -> Unit = {},
    /** An action that changes family data, offline (RF-INI-RESUMO-007 C04). */
    val offlineAction: () -> Unit = {},
)

@Composable
fun HomeRoute(viewModel: HomeViewModel = hiltViewModel()) {
    val available = LocalAvailableDestinations.current
    LaunchedEffect(available) {
        val nutrition = MfpDestination.Nutrition in available.destinations
        viewModel.setLaunched(
            HomeLaunched(
                assistant = MfpDestination.Assistant in available.destinations,
                menu = nutrition,
                recipes = nutrition,
                workouts = MfpDestination.Health in available.destinations,
            ),
        )
    }
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    DisposableEffect(state.answered) {
        MfpHomeAnswer.publish(state.answered)
        onDispose { MfpHomeAnswer.publish(false) }
    }
    val lifecycle = LocalLifecycleOwner.current.lifecycle
    LaunchedEffect(state.withoutFamily, lifecycle) {
        if (state.withoutFamily) lifecycle.repeatOnLifecycle(Lifecycle.State.STARTED) { viewModel.followFamily() }
    }
    val navigator = LocalMfpNavigator.current
    var offlineMessage by remember { mutableStateOf(0) }
    HomeScreen(
        state = state,
        shortcuts = LocalHomeShortcuts.current,
        actions = HomeActions(
            navigate = navigator::navigate,
            refresh = viewModel::refresh,
            retry = viewModel::retry,
            dismissNotice = viewModel::dismissNotice,
            dismissSteps = viewModel::dismissSteps,
            offlineAction = { offlineMessage++ },
        ),
        offlineMessage = offlineMessage,
    )
}

/** "Terça-feira, 8 de dezembro" in the app language and the device time zone (RN-INI-RESUMO-001). */
internal fun longDate(date: LocalDate, locale: Locale): String {
    val weekday = date.dayOfWeek.getDisplayName(TextStyle.FULL, locale)
    val month = date.month.getDisplayName(TextStyle.FULL, locale)
    val text = if (locale.language == "pt") "$weekday, ${date.dayOfMonth} de $month" else "$weekday, $month ${date.dayOfMonth}"
    return text.replaceFirstChar { it.titlecase(locale) }
}

@Composable
private fun weekRange(weekStart: LocalDate, locale: Locale): String {
    val end = weekStart.plusDays(6)
    val month = { d: LocalDate -> d.month.getDisplayName(TextStyle.FULL, locale) }
    return if (weekStart.month == end.month) {
        stringResource(R.string.menu_range_same_month, "${weekStart.dayOfMonth}", "${end.dayOfMonth}", month(end))
    } else {
        stringResource(R.string.menu_range_two_months, "${weekStart.dayOfMonth}", month(weekStart), "${end.dayOfMonth}", month(end))
    }
}

private fun mealLabel(slot: MealSlot) = when (slot) {
    MealSlot.Breakfast -> R.string.nutrition_breakfast
    MealSlot.Lunch -> R.string.nutrition_lunch
    MealSlot.AfternoonSnack -> R.string.nutrition_afternoon_snack
    MealSlot.Dinner -> R.string.nutrition_dinner
    MealSlot.LateSnack -> R.string.nutrition_late_snack
}

@Composable
private fun workoutWhen(w: NextWorkout, locale: Locale): String {
    val day = when (val d = w.day) {
        null -> ""
        WorkoutDay.Today -> stringResource(R.string.nutrition_today)
        WorkoutDay.Tomorrow -> stringResource(R.string.nutrition_tomorrow)
        is WorkoutDay.OnDate -> d.date.dayOfWeek.getDisplayName(TextStyle.FULL, locale)
    }
    val whenText = listOf(day, w.time.orEmpty()).filter { it.isNotEmpty() }.joinToString(" ")
    return if (whenText.isNotEmpty()) stringResource(R.string.workouts_next_workout, whenText)
    else stringResource(R.string.workouts_next_workout, "").removeSuffix(" · ")
}

private fun stepLabel(step: FirstStep) = when (step) {
    FirstStep.AddMembers -> R.string.home_step_add_members
    FirstStep.FirstRecipe -> R.string.home_step_first_recipe
    FirstStep.FirstWorkout -> R.string.home_step_first_workout
    FirstStep.TalkToAssistant -> R.string.home_step_talk_to_assistant
}

private fun stepRoute(step: FirstStep): MfpRoute = when (step) {
    FirstStep.AddMembers -> MfpRoute.Family
    FirstStep.FirstRecipe -> MfpRoute.RecipeCreate
    FirstStep.FirstWorkout -> MfpRoute.Workouts
    FirstStep.TalkToAssistant -> MfpRoute.Assistant
}

private fun shortcutLabel(s: ShortcutOption): Int = when (s.section) {
    MfpRoute.Menu -> R.string.nav_menu_section
    is MfpRoute.Diary -> R.string.nav_diary
    is MfpRoute.Recipes -> R.string.home_recipes
    MfpRoute.Foods -> R.string.home_foods
    MfpRoute.Workouts -> R.string.nav_workouts_section
    MfpRoute.Goals -> R.string.home_goals
    MfpRoute.Measurements -> R.string.nav_measurements
    else -> when (s.destination) {
        MfpDestination.Nutrition -> R.string.nav_menu
        MfpDestination.Health -> R.string.nav_workouts
        MfpDestination.Assistant -> R.string.nav_assistant
        else -> R.string.nav_family
    }
}

private const val MEASUREMENTS_GLYPH = "M4 17 17 4l3 3L7 20zM8 13l2 2M11 10l2 2M14 7l2 2"

private fun shortcutModule(d: MfpDestination) = when (d) {
    MfpDestination.Nutrition -> MfpModule.Alimentacao
    MfpDestination.Health -> MfpModule.Saude
    MfpDestination.Assistant -> MfpModule.Assistente
    else -> null
}

private fun shortcutGlyph(s: ShortcutOption) = when {
    s.section == MfpRoute.Measurements -> MEASUREMENTS_GLYPH
    s.destination == MfpDestination.Nutrition -> MfpNavGlyphs.FOOD
    s.destination == MfpDestination.Health -> MfpNavGlyphs.HEALTH
    s.destination == MfpDestination.Assistant -> MfpNavGlyphs.ASSISTANT
    else -> MfpNavGlyphs.FAMILY
}

/** Time of the stored data, in the device format (14:32 or 2:32 PM). */
private fun dataTime(context: Context, savedAt: Long?): String =
    savedAt?.let { android.text.format.DateFormat.getTimeFormat(context).format(Date(it)) } ?: ""

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(state: HomeUiState, shortcuts: List<ShortcutOption>, actions: HomeActions, modifier: Modifier = Modifier, offlineMessage: Int = 0) {
    val context = LocalContext.current
    val locale = context.resources.configuration.locales[0] ?: Locale.getDefault()
    val ctx = (state.context as? Load.Ready)?.value
    val name = firstName(ctx?.displayName ?: state.sessionName.orEmpty())
    val greeting = when {
        name.isEmpty() -> stringResource(R.string.home_title)
        else -> when (greetingPeriod(state.now)) {
            GreetingPeriod.Morning -> stringResource(R.string.home_greeting_morning, name)
            GreetingPeriod.Afternoon -> stringResource(R.string.home_greeting_afternoon, name)
            GreetingPeriod.Evening -> stringResource(R.string.home_greeting_evening, name)
        }
    }
    val refreshLabel = stringResource(R.string.data_refresh)
    var announce by remember { mutableStateOf(false) }
    LaunchedEffect(state.refreshedTick) {
        if (state.refreshedTick > 0) {
            announce = true
            delay(3_000)
            announce = false
        }
    }
    // The design system's Snackbar (one at a time; the host replaces the previous one).
    val snackbars = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()
    val offlineActionText = stringResource(R.string.data_offline_action)
    val offlinePullText = stringResource(R.string.data_offline_pull, dataTime(context, state.savedAt))
    LaunchedEffect(offlineMessage) {
        if (offlineMessage > 0) snackbars.showSnackbar(offlineActionText)
    }
    val onRefresh = {
        if (state.online) actions.refresh() else scope.launch { snackbars.showSnackbar(offlinePullText) }
        Unit
    }
    // Tapping the Home tab at the root scrolls to the top (RN-APP-NAV-005).
    val scroll = rememberDestinationScrollState()

    // From expanded (840 dp) the Home is a centered 720 dp column, bar and body together, with "Atualizar" in the bar
    // (prototype Inicio; below that, pull to refresh only).
    val expanded = LocalConfiguration.current.screenWidthDp >= 840
    BoxWithConstraints(modifier.fillMaxSize().background(MfpTheme.colors.bgApp)) {
    // layout-margin: compact 16, medium 24; expanded and wider center the 720 dp column.
    val side = if (expanded) maxOf(24.dp, (maxWidth - 720.dp) / 2) else if (mfpCompactWindow()) 16.dp else 24.dp
    Column(Modifier.fillMaxSize()) {
        MfpTopBar(
            title = greeting,
            overline = longDate(state.now.toLocalDate(), locale),
            large = true,
            modifier = Modifier.padding(horizontal = if (expanded) side - 24.dp else 0.dp),
            actions = {
                // "Atualizar" from 600 dp, as the prototype renders it (proto-only-wide); below, pull to refresh only.
                if (LocalConfiguration.current.screenWidthDp >= 600) MfpIconButton(MfpGlyphs.Refresh, refreshLabel, onRefresh)
                if (name.isNotEmpty()) {
                    Box(
                        Modifier.size(48.dp).clickable(role = Role.Button, onClickLabel = stringResource(R.string.profile_title)) { actions.navigate(MfpRoute.Account) }
                            .semantics { contentDescription = context.getString(R.string.profile_title) },
                        contentAlignment = Alignment.Center,
                    ) { MfpAvatar(name, size = MfpAvatarSize.Small) }
                }
            },
        )
        Box(Modifier.weight(1f).fillMaxWidth()) {
            Column(Modifier.fillMaxSize()) {
                val failedText = stringResource(R.string.data_refresh_failed_showing, dataTime(context, state.savedAt))
                if (!state.online && state.savedAt != null) {
                    MfpBanner(stringResource(R.string.data_offline_showing, dataTime(context, state.savedAt)), Modifier.padding(horizontal = side, vertical = 8.dp), tone = MfpTone.Warning, icon = MfpGlyphs.WifiOff)
                } else if (state.refreshFailed && state.savedAt != null) {
                    // A refresh that failed keeps the cards with the time of their data (APP-P-10, DEC-415).
                    MfpBanner(failedText, Modifier.padding(horizontal = side, vertical = 8.dp), tone = MfpTone.Warning)
                }
                if (announce) Text(if (state.refreshFailed) failedText else stringResource(R.string.data_refreshed), Modifier.semantics { liveRegion = LiveRegionMode.Polite }.height(0.dp))
                PullToRefreshBox(
                    isRefreshing = state.refreshing,
                    onRefresh = onRefresh,
                    modifier = Modifier.weight(1f).fillMaxWidth().semantics {
                        customActions = listOf(CustomAccessibilityAction(refreshLabel) { onRefresh(); true })
                    },
                ) {
                    Column(Modifier.fillMaxSize().verticalScroll(scroll).padding(start = side, end = side, top = 8.dp, bottom = 16.dp)) {
                        HomeBody(state, shortcuts, actions, locale)
                    }
                }
            }
            Box(Modifier.fillMaxWidth().padding(horizontal = side).height(4.dp).testTag(HomeTags.PROGRESS)) {
                if (state.refreshing) MfpProgressBar(stringResource(R.string.data_refreshing), Modifier.fillMaxWidth())
            }
            MfpSnackbarHost(snackbars, Modifier.align(Alignment.BottomCenter).padding(bottom = 16.dp), wideBottom = 84.dp)
        }
    }
    }
}

@Composable
private fun HomeBody(state: HomeUiState, shortcuts: List<ShortcutOption>, actions: HomeActions, locale: Locale) {
    when (state.context) {
        Load.Loading -> {
            val loading = stringResource(R.string.home_loading)
            Column(Modifier.testTag(HomeTags.LOADING).semantics { contentDescription = loading }, verticalArrangement = Arrangement.spacedBy(16.dp)) {
                Placeholder(168)
                Placeholder(76)
                Placeholder(76)
                Placeholder(52)
            }
            return
        }
        Load.Failed -> {
            CardError(stringResource(R.string.home_error), actions.retry)
            return
        }
        is Load.Ready -> Unit
    }
    // By the window, as the web media queries (RN-INI-RESUMO-008): one column up to 840 dp and two from there, shortcuts
    // two per row and four from 600 dp; shortcuts and the assistant entry take the whole width (as the web grid).
    val windowWidth = LocalConfiguration.current.screenWidthDp
    Box(Modifier.fillMaxWidth()) {
        val twoColumns = windowWidth >= 840
        val wideShortcuts = windowWidth >= 600
        val cards = buildList<@Composable () -> Unit> {
            stepsCard(state, actions)?.let(::add)
            noticesCard(state, actions, locale)?.let(::add)
            mealCard(state, actions)?.let(::add)
            workoutCard(state, actions, locale)?.let(::add)
        }
        Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
            if (twoColumns) {
                cards.chunked(2).forEach { row ->
                    Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        row.forEach { card -> Box(Modifier.weight(1f)) { card() } }
                        if (row.size == 1) Box(Modifier.weight(1f))
                    }
                }
            } else {
                cards.forEach { it() }
            }
            if (shortcuts.isNotEmpty()) Shortcuts(shortcuts, actions, wideShortcuts)
            if (state.assistantLaunched) AssistantEntry { actions.navigate(MfpRoute.Assistant) }
        }
    }
}

@Composable
private fun Placeholder(height: Int) {
    Box(Modifier.fillMaxWidth().height(height.dp).background(MfpTheme.colors.bgSubtle, RoundedCornerShape(20.dp)).clearAndSetSemantics {})
}

/** The card's error in its own place, with "Tentar de novo" (RF-INI-RESUMO-007 C01). */
@Composable
private fun CardError(text: String, retry: () -> Unit) {
    MfpBanner(text, tone = MfpTone.Danger, actions = {
        // As tall as the small button (36 dp, as the prototype); its 48 dp touch area overflows the row.
        Box(Modifier.height(36.dp), contentAlignment = Alignment.Center) {
            MfpButton(stringResource(R.string.common_retry), onClick = retry, Modifier.wrapContentHeight(unbounded = true), style = MfpButtonStyle.Text, size = MfpButtonSize.Small)
        }
    })
}

/** RF-INI-PASSOS-001 to -003. */
private fun stepsCard(state: HomeUiState, actions: HomeActions): (@Composable () -> Unit)? = when (val s = state.steps) {
    Load.Failed -> { { CardError(stringResource(R.string.home_steps_load_error), actions.retry) } }
    Load.Loading -> { { Placeholder(76) } }
    is Load.Ready -> s.value?.let { steps ->
        {
            MfpCard(Modifier.fillMaxWidth().testTag(HomeTags.STEPS)) {
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                    MfpCardTitle(stringResource(R.string.home_steps_title), Modifier.weight(1f), display = true)
                    // The row is as tall as the small button (36 dp, as the prototype); its 48 dp touch area overflows it.
                    Box(Modifier.height(36.dp), contentAlignment = Alignment.Center) {
                        MfpButton(stringResource(R.string.home_dismiss), onClick = actions.dismissSteps, Modifier.wrapContentHeight(unbounded = true), style = MfpButtonStyle.Text, size = MfpButtonSize.Small)
                    }
                }
                MfpDividedList(
                    Modifier.padding(top = 8.dp),
                    items = steps.filterNot { it.second }.map { (step, _) ->
                        @Composable { MfpListItem(stringResource(stepLabel(step)), chevron = true, compact = true, divided = true, onClick = { actions.navigate(stepRoute(step)) }) }
                    },
                )
            }
        }
    }
}

/** RF-INI-RESUMO-002: the top of the stack; its action opens a screen that changes family data (offline it explains). */
private fun noticesCard(state: HomeUiState, actions: HomeActions, locale: Locale): (@Composable () -> Unit)? = when (val n = state.notices) {
    Load.Failed -> { { CardError(stringResource(R.string.home_notices_load_error), actions.retry) } }
    Load.Loading -> { { Placeholder(168) } }
    is Load.Ready -> n.value.firstOrNull()?.let { top ->
        {
            val (title, action, route, familyData) = when (top) {
                is Notice.FailedInviteNotice -> Quad(stringResource(R.string.home_notice_failed_invite, top.invite.invitedName), stringResource(R.string.home_notice_failed_invite_action), MfpRoute.FamilyMember(top.invite.targetMemberId), false)
                is Notice.DraftMenu -> Quad(stringResource(R.string.home_notice_draft_menu), stringResource(R.string.home_notice_draft_menu_action), MfpRoute.Menu, true)
                is Notice.NoMenu -> Quad(stringResource(R.string.home_notice_no_menu), stringResource(R.string.home_notice_no_menu_action), MfpRoute.Menu, true)
            }
            val overline = when {
                n.value.size > 1 -> stringResource(R.string.home_notice_position, "1", "${n.value.size}")
                top is Notice.DraftMenu -> stringResource(R.string.home_notice_menu_week, weekRange(top.weekStart, locale))
                top is Notice.NoMenu -> stringResource(R.string.home_notice_menu_week, weekRange(top.weekStart, locale))
                else -> null
            }
            MfpCard(Modifier.fillMaxWidth().testTag(HomeTags.NOTICE), variant = MfpCardVariant.Brand) {
                overline?.let { MfpCardOverline(it, color = MfpTheme.colors.textOnBrand) }
                MfpCardTitle(title, display = true)
                MfpCardActions {
                    MfpButton(action, onClick = { if (familyData && !state.online) actions.offlineAction() else actions.navigate(route) }, style = MfpButtonStyle.Secondary, onBrand = true)
                    MfpButton(stringResource(R.string.home_dismiss), onClick = { actions.dismissNotice(top.key) }, style = MfpButtonStyle.Text, onBrand = true)
                }
            }
        }
    }
}

private data class Quad(val title: String, val action: String, val route: MfpRoute, val familyData: Boolean)

/** RF-INI-RESUMO-003. */
private fun mealCard(state: HomeUiState, actions: HomeActions): (@Composable () -> Unit)? = when (val m = state.meal) {
    Load.Failed -> { { CardError(stringResource(R.string.home_meal_load_error), actions.retry) } }
    Load.Loading -> { { Placeholder(76) } }
    is Load.Ready -> m.value?.let { next ->
        {
            val label = stringResource(mealLabel(next.meal.slot))
            val overline = if (next.tomorrow) "$label · ${stringResource(R.string.nutrition_tomorrow)}" else label
            MfpCard(Modifier.fillMaxWidth().testTag(HomeTags.MEAL), onClick = { actions.navigate(MfpRoute.MenuMeal(next.meal.date.toString(), next.meal.slot.wire)) }) {
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                    MfpListItemIcon(mfpStrokeIcon("food", MfpNavGlyphs.FOOD), module = MfpModule.Alimentacao)
                    // mfp-card__title: 4 dp below the overline.
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        MfpCardOverline(stringResource(R.string.home_next_meal, overline))
                        MfpCardTitle(next.meal.recipeName)
                    }
                    if (next.draft) MfpBadge(stringResource(R.string.menu_status_draft), tone = MfpTone.Warning)
                }
            }
        }
    }
}

/** RF-INI-RESUMO-004. */
private fun workoutCard(state: HomeUiState, actions: HomeActions, locale: Locale): (@Composable () -> Unit)? = when (val w = state.workout) {
    Load.Failed -> { { CardError(stringResource(R.string.home_workout_load_error), actions.retry) } }
    Load.Loading -> { { Placeholder(76) } }
    is Load.Ready -> w.value?.let { next ->
        {
            MfpCard(Modifier.fillMaxWidth().testTag(HomeTags.WORKOUT), onClick = { actions.navigate(MfpRoute.Workouts) }) {
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                    MfpListItemIcon(mfpStrokeIcon("health", MfpNavGlyphs.HEALTH), module = MfpModule.Saude)
                    // mfp-card__title: 4 dp below the overline.
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        MfpCardOverline(workoutWhen(next, locale))
                        MfpCardTitle(next.name)
                    }
                }
            }
        }
    }
}

/** RF-INI-ATALHO-001: two per row on a phone, four from 600 dp. */
@Composable
private fun Shortcuts(shortcuts: List<ShortcutOption>, actions: HomeActions, wide: Boolean) {
    Column(Modifier.testTag(HomeTags.SHORTCUTS), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(stringResource(R.string.home_shortcuts_title), style = MaterialTheme.typography.titleMedium, modifier = Modifier.semantics { heading() })
        shortcuts.chunked(if (wide) 4 else 2).forEach { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                row.forEach { s ->
                    MfpCard(Modifier.weight(1f), onClick = { actions.navigate(s.route) }) {
                        MfpListItemIcon(mfpStrokeIcon(s.id, shortcutGlyph(s)), module = shortcutModule(s.destination))
                        Text(stringResource(shortcutLabel(s)), style = MaterialTheme.typography.titleMedium)
                    }
                }
                repeat((if (wide) 4 else 2) - row.size) { Box(Modifier.weight(1f)) }
            }
        }
    }
}

/** RF-INI-RESUMO-005: the assistant's entry, as the Composer `--entry` (opens the Assistant). */
@Composable
private fun AssistantEntry(open: () -> Unit) {
    val c = MfpTheme.colors
    val text = stringResource(R.string.home_assistant_entry)
    Row(
        Modifier.padding(vertical = 8.dp).fillMaxWidth().heightIn(min = 52.dp).testTag(HomeTags.ASSISTANT)
            .background(c.bgSurface, RoundedCornerShape(26.dp))
            .border(1.5.dp, c.borderControl, RoundedCornerShape(26.dp))
            .clip(RoundedCornerShape(26.dp))
            .clickable(role = Role.Button, onClick = open)
            .padding(start = 16.dp, end = 4.dp, top = 4.dp, bottom = 4.dp)
            .semantics(mergeDescendants = true) { role = Role.Button },
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Icon(mfpStrokeIcon("assistant", MfpNavGlyphs.ASSISTANT), null, tint = c.moduleAssistenteFg, modifier = Modifier.size(20.dp))
        Text(text, Modifier.weight(1f), style = MaterialTheme.typography.bodyLarge, color = c.textSecondary)
        Box(Modifier.size(44.dp).background(c.bgBrand, RoundedCornerShape(22.dp)).clearAndSetSemantics {}, contentAlignment = Alignment.Center) {
            Icon(MfpGlyphs.ArrowUp, null, tint = c.textOnBrand, modifier = Modifier.size(20.dp))
        }
    }
}

