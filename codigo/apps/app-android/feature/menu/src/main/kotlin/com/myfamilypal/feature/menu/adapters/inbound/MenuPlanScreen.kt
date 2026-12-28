package com.myfamilypal.feature.menu.adapters.inbound

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.layout.layout
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.lifecycle.viewmodel.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCheckbox
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpIcons
import com.myfamilypal.core.designsystem.components.MfpStepProgress
import com.myfamilypal.core.designsystem.components.MfpStepState
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.menu.R
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MenuPlan
import com.myfamilypal.feature.menu.domain.MenuRules
import java.time.LocalDate

// "Montar passo a passo" (prototype Cardapio, states montarInicio, montarResumo and montarSubstituir), as the web's
// PlanPage: the week and the meals to plan, a step for each day (MenuPlanDay.kt) and the summary that creates the draft.
// RF-ALI-CARDAPIO-016.

@Composable
fun MenuPlanRoute(week: String, resume: Boolean, viewModel: MenuPlanViewModel = hiltViewModel()) {
    LaunchedEffect(week, resume) { viewModel.load(week, resume) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    BackHandler(onBack = viewModel::back)
    when (val s = state) {
        is Load.Ready -> key(s.value.step, s.value.waiting != null) { PlanStep(s.value, viewModel, snackbar) }
        else -> MenuFrame(stringResource(R.string.menu_plan_title), snackbar, overline = MenuFormat.weekRange(LocalContext.current.resources, MenuRules.mondayOf(LocalDate.parse(week))), onBack = viewModel::back) {
            if (s is Load.Failed) MenuLoadError(viewModel::retry) else MenuLoading(MenuShape.Day)
        }
    }
}

@Composable
private fun PlanStep(s: MenuPlanViewModel.State, vm: MenuPlanViewModel, snackbar: SnackbarHostState) {
    val plan = s.plan
    when {
        s.waiting != null -> PlanFrame(s, vm, snackbar) { GeneratingPanel(ready = s.waiting == MenuPlanViewModel.Waiting.Ready, onDone = vm::showCompleted) }
        plan == null || s.step == null -> PlanStart(s, vm, snackbar)
        s.atSummary -> PlanSummary(s, plan, vm, snackbar)
        else -> PlanDay(s, plan, vm, snackbar)
    }
}

/** The frame of every step: the week over the title, "Voltar" to the step before and the button of the step. */
@Composable
internal fun PlanFrame(
    s: MenuPlanViewModel.State,
    vm: MenuPlanViewModel,
    snackbar: SnackbarHostState,
    dock: (@Composable (Modifier) -> Unit)? = null,
    content: @Composable () -> Unit,
) = MenuFrame(
    stringResource(R.string.menu_plan_title),
    snackbar,
    overline = MenuFormat.weekRange(LocalContext.current.resources, s.weekStart),
    onBack = vm::back,
    dock = dock?.let { button -> { MfpActionDock(nutri = true) { button(if (mfpCompactWindow()) Modifier.fillMaxWidth() else Modifier.widthIn(min = 280.dp)) } } },
) { content() }

/** `sx-stack`: what belongs together, 12 apart. */
@Composable
internal fun Stack(modifier: Modifier = Modifier, content: @Composable () -> Unit) =
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) { content() }

/** A small button takes the 40 dp of its pill in the page; what Material keeps around it for the touch goes over the neighbors (`mfp-button--sm::before`). */
internal fun Modifier.smallButton() = layout { measurable, constraints ->
    val button = measurable.measure(constraints)
    val over = 8.dp.roundToPx()
    layout(button.width, button.height - 2 * over) { button.place(0, -over) }
}

/** Title of a step (`mfp-menu-dish`). */
@Composable
internal fun StepTitle(text: String, modifier: Modifier = Modifier) =
    Text(text, modifier.semantics { heading() }, color = MfpTheme.colors.textPrimary, style = MaterialTheme.typography.headlineSmall)

@Composable
private fun PlanStart(s: MenuPlanViewModel.State, vm: MenuPlanViewModel, snackbar: SnackbarHostState) {
    val res = LocalContext.current.resources
    var meals by rememberSaveable(s.weekStart, stateSaver = MealsSaver) { mutableStateOf(s.plan?.meals ?: MenuPlan.FIRST_MEALS) }
    val restricted = s.restrictions.any { it.diet != null || it.excludedAllergens.isNotEmpty() }
    val considered = listOfNotNull(
        s.withTarget.takeIf { it.isNotEmpty() }?.let { m -> stringResource(R.string.menu_plan_targets_of, MenuFormat.listText(m.map { it.displayName })) },
        if (restricted) "${MenuFormat.tableRestrictionsText(res, s.context.members, s.restrictions).replaceFirstChar { it.titlecase() }}." else null,
    )
    PlanFrame(s, vm, snackbar, dock = { MfpButton(stringResource(R.string.menu_plan_begin), { vm.begin(meals) }, it, enabled = meals.isNotEmpty(), large = true) }) {
        Stack {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                val before = s.weekStart.minusWeeks(1)
                MfpIconButton(MfpIcons.ChevronLeft, stringResource(R.string.menu_previous_week), { vm.goWeek(before) }, enabled = !MenuRules.isPastWeek(before, s.today))
                Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(weekTitle(res, s.weekStart, s.today), color = MfpTheme.colors.textPrimary, fontSize = 16.sp, lineHeight = 20.8.sp, fontWeight = FontWeight.Bold)
                    Text(MenuFormat.weekRange(res, s.weekStart), color = MfpTheme.colors.textSecondary, fontSize = 13.sp, lineHeight = 16.9.sp)
                }
                MfpIconButton(MfpIcons.ChevronRight, stringResource(R.string.menu_next_week), { vm.goWeek(s.weekStart.plusWeeks(1)) })
            }
            Note(stringResource(R.string.menu_plan_intro))
            val title = stringResource(R.string.menu_plan_meals_to_plan)
            Panel(title, gap = 4.dp) {
                PanelHeading(title)
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Meal.entries.forEach { m -> MfpCheckbox(MenuFormat.mealName(res, m), m in meals, { on -> meals = if (on) meals + m else meals - m }) }
                }
            }
            if (considered.isNotEmpty()) {
                Panel {
                    PanelHeading(stringResource(R.string.menu_plan_considered))
                    Note(considered.joinToString(" "))
                }
            }
        }
    }
}

private val MealsSaver = androidx.compose.runtime.saveable.listSaver<List<Meal>, String>(save = { list -> list.map { it.wire } }, restore = { list -> list.mapNotNull(Meal::of) })

/** The days of the week and its summary: where the plan is, what is ready, and a tap to go there. */
@Composable
internal fun PlanProgress(s: MenuPlanViewModel.State, plan: MenuPlan, vm: MenuPlanViewModel) {
    val res = LocalContext.current.resources
    val list = stringResource(R.string.menu_plan_days_of_week)
    val summary = stringResource(R.string.menu_plan_week_summary)
    MfpStepProgress(
        steps = s.days.mapIndexed { i, d -> if (i == s.step) MfpStepState.Current else if (plan.isDayReady(d)) MfpStepState.Done else MfpStepState.Todo },
        modifier = Modifier.semantics { contentDescription = list },
        label = if (s.atSummary) summary else stringResource(R.string.menu_plan_day_count, ((s.step ?: 0) + 1).toString(), s.days.size.toString()),
        stepLabel = { i ->
            val day = MenuFormat.dayLong(res, s.days[i])
            if (i == s.step) res.getString(R.string.menu_plan_current_day, day) else if (plan.isDayReady(s.days[i])) res.getString(R.string.menu_plan_ready_day, day) else day
        },
        onSelect = vm::goTo,
        summaryLabel = summary,
        summaryCurrent = s.atSummary,
    )
}

/** "Completar com o app" was refused; the choices are as they were. */
@Composable
internal fun CompleteError(s: MenuPlanViewModel.State, vm: MenuPlanViewModel) {
    s.completeError?.let { PlanError(it, vm::complete) }
}

/** The service did not answer; what was chosen is still on this device. */
@Composable
internal fun PlanError(code: String, onRetry: () -> Unit) = MfpBanner(
    if (code == "network") stringResource(R.string.menu_plan_offline) else commandErrorText(code),
    tone = MfpTone.Danger,
    actions = { MfpButton(stringResource(R.string.common_retry), onRetry, style = MfpButtonStyle.Text) },
)

@Composable
private fun PlanSummary(s: MenuPlanViewModel.State, plan: MenuPlan, vm: MenuPlanViewModel, snackbar: SnackbarHostState) {
    val res = LocalContext.current.resources
    val busy by vm.busy.collectAsStateWithLifecycle()
    val error by vm.error.collectAsStateWithLifecycle()
    val missing = plan.missingCount(s.days)
    // A dish of a meal that is no longer planned does not count: it would create an empty week.
    val nothing = plan.choicesToSend(s.days).none { it.recipeId != null }
    PlanFrame(
        s, vm, snackbar,
        dock = { MfpButton(stringResource(R.string.menu_plan_create), vm::create, it, enabled = !nothing && s.menu !is Load.Loading, busy = busy && !s.replacing, large = true) },
    ) {
        Stack {
            PlanProgress(s, plan, vm)
            Column {
                StepTitle(stringResource(R.string.menu_plan_week_title))
                Note(stringResource(R.string.menu_plan_week_hint, MenuFormat.weekRange(res, s.weekStart)))
            }
            CompleteError(s, vm)
            error?.takeIf { it != "menu-exists" }?.let { MfpBanner(commandErrorText(it), tone = MfpTone.Danger) }
            if (missing > 0) {
                MfpBanner(
                    if (missing == 1) stringResource(R.string.menu_plan_missing_one) else stringResource(R.string.menu_plan_missing, missing.toString()),
                    tone = MfpTone.Warning,
                    icon = MenuIcons.Warning,
                    actions = { MfpButton(stringResource(R.string.menu_plan_complete), vm::complete, style = MfpButtonStyle.Secondary) },
                )
            }
            s.previewError?.let { PlanError(it, vm::retryPreview) }
            WeekCards(s, plan) { vm.goTo(it) }
        }
    }
    if (s.replacing) {
        MfpDialog(
            title = stringResource(R.string.menu_plan_replace_title),
            body = stringResource(R.string.menu_plan_replace_body, MenuFormat.weekRangeShort(res, s.weekStart)),
            confirm = stringResource(R.string.menu_replace),
            dismiss = stringResource(R.string.common_cancel),
            busy = busy,
            onConfirm = vm::confirmReplace,
            onDismiss = vm::cancelReplace,
        )
    }
}
