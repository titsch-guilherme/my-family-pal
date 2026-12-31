package com.myfamilypal.feature.foods.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.retain.retain
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.common.nutrition.NutritionNames
import com.myfamilypal.core.common.typedNumber
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCheckbox
import com.myfamilypal.core.designsystem.components.MfpCheckboxCard
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpFieldPlace
import com.myfamilypal.core.designsystem.components.MfpList
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpMacro
import com.myfamilypal.core.designsystem.components.MfpMacroSplit
import com.myfamilypal.core.designsystem.components.MfpMacroSplitRow
import com.myfamilypal.core.designsystem.components.MfpSegmentedControl
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpFieldPlace
import com.myfamilypal.core.designsystem.components.mfpShowAtEach
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.SuggestedTarget
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.DiaryRules
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import com.myfamilypal.feature.foods.domain.FoodRules
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.MemberTargets
import com.myfamilypal.feature.foods.domain.PercentSplit
import com.myfamilypal.feature.foods.domain.Targets
import com.myfamilypal.feature.foods.domain.TargetsInput
import com.myfamilypal.feature.foods.domain.TargetsOrigin
import kotlinx.coroutines.launch

// Meta nutricional (RF-ALI-MACRO-001 to -005, -008, -009, -011; prototype MetaNutricional) and Dieta e alergias
// (RF-ALI-RESTRICAO-001 to -003; prototype Restricoes). "Calcular uma meta sugerida" (RF-ALI-MACRO-010) has its own
// screen (TargetsSuggestScreen.kt); a suggestion that got old is flagged here (RF-ALI-MACRO-012).

/** % of each macro: the stored split in percent mode, else from the grams' calories. */
internal fun splitOf(t: Targets): PercentSplit =
    if (t.percentMode && t.percent != null) t.percent
    else FoodRules.calorieSplit(Macros(0.0, t.proteinG ?: 0.0, t.carbsG ?: 0.0, t.fatG ?: 0.0)).let { PercentSplit(it.carbs, it.protein, it.fat) }

private fun splitText(s: PercentSplit) = "${s.carbs}/${s.protein}/${s.fat}"

/** Loads the member's data for one of these screens and shows [content] once it is there. */
@Composable
internal fun <T> MemberFrame(
    title: String,
    state: Load<MemberData<T>>,
    snackbar: SnackbarHostState,
    onRetry: () -> Unit,
    dock: (@Composable (MemberData<T>) -> Unit)? = null,
    /** Another member's data names them above the title (prototypes' "Alimentação · Marina"). */
    named: Boolean = false,
    content: @Composable (MemberData<T>) -> Unit,
) {
    val ready = (state as? Load.Ready)?.value
    val section = stringResource(R.string.nav_nutrition)
    val overline = if (named && ready != null && !ready.self) "$section · ${ready.memberName}" else section
    FoodsFrame(title = title, snackbar = snackbar, overline = overline, dock = if (ready != null && dock != null) ({ dock(ready) }) else null) {
        when (state) {
            Load.Loading -> FoodsLoading(FoodsShape.Item, title)
            is Load.Failed -> FoodsLoadError(onRetry)
            is Load.Ready -> content(state.value)
        }
    }
}

@Composable
internal fun TargetsBanner(s: MemberData<*>) {
    if (s.self) return
    MfpBanner(stringResource(if (s.dependent) R.string.targets_dependent_banner else R.string.targets_other_adult_banner, s.memberName), tone = MfpTone.Info)
}

@Composable
internal fun TargetsSplit(t: Targets) {
    val s = splitOf(t)
    fun g(v: Double?) = if (v == null) "—" else "${DiaryFormat.kcal(v)} g"
    val rows = listOf(
        MfpMacroSplitRow(MfpMacro.Kind.Carboidrato, stringResource(R.string.nutrition_carbs), s.carbs, FoodsFormat.percent(s.carbs), g(t.carbsG)),
        MfpMacroSplitRow(MfpMacro.Kind.Proteina, stringResource(R.string.nutrition_protein), s.protein, FoodsFormat.percent(s.protein), g(t.proteinG)),
        MfpMacroSplitRow(MfpMacro.Kind.Gordura, stringResource(R.string.nutrition_fat), s.fat, FoodsFormat.percent(s.fat), g(t.fatG)),
    )
    // The legend is drawn only: the screen reader gets the grams of the target from the chart's label (DIV-1173).
    val split = stringResource(R.string.nutrition_split_label, s.carbs.toString(), s.protein.toString(), s.fat.toString())
    MfpMacroSplit(rows, label = "$split. ${rows.joinToString { "${it.label} ${it.amount}" }}")
}

/** The split while it does not add up to 100%: the ring shares the real proportions and shows the sum (RF-ALI-MACRO-009 C02). */
@Composable
private fun UnbalancedSplit(s: PercentSplit, sum: Int) {
    val total = FoodsFormat.percent(sum)
    MfpMacroSplit(
        label = "$total. " + stringResource(R.string.nutrition_split_label, s.carbs.toString(), s.protein.toString(), s.fat.toString()),
        rows = listOf(
            MfpMacroSplitRow(MfpMacro.Kind.Carboidrato, stringResource(R.string.nutrition_carbs), s.carbs, FoodsFormat.percent(s.carbs), ""),
            MfpMacroSplitRow(MfpMacro.Kind.Proteina, stringResource(R.string.nutrition_protein), s.protein, FoodsFormat.percent(s.protein), ""),
            MfpMacroSplitRow(MfpMacro.Kind.Gordura, stringResource(R.string.nutrition_fat), s.fat, FoodsFormat.percent(s.fat), ""),
        ),
        center = total,
    )
}

/** Blocks of one `sx-stack`: 12 dp apart. */
@Composable
internal fun Stack(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) =
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp), content = content)

/** RF-ALI-MACRO-003 (see), -005 (remove); links to change (-001, -002, -004) and the history (-008). */
@Composable
fun TargetsRoute(memberId: String, viewModel: TargetsViewModel = hiltViewModel()) {
    LaunchedEffect(memberId) { viewModel.load(memberId) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    val navigator = LocalMfpNavigator.current
    val kept by viewModel.keptStale.collectAsStateWithLifecycle()
    var removeOpen by retain { mutableStateOf(false) }
    CollectEffects(viewModel.effects, snackbar)
    ShowNotice(viewModel::takeNotice, snackbar)
    // Who left the family with the dialog open gave place to the user: it would remove the wrong target (DIV-2148).
    LaunchedEffect((state as? Load.Ready)?.value?.memberId) { removeOpen = false }
    val you = stringResource(R.string.diary_you_lower)
    val edit = { id: String -> navigator.navigate(MfpRoute.MacroTargetsEdit(id)) }
    val suggest = { id: String -> navigator.navigate(MfpRoute.MacroTargetsSuggest(id)) }
    val current = (state as? Load.Ready)?.value
    // Another adult's target changes from the dock (prototype MetaNutricional `outroAdulto`).
    val dock: (@Composable (MemberData<MemberTargets>) -> Unit)? = if (current == null || current.self || current.data.targets == null) null else { s ->
        MfpActionDock(nutri = true) {
            MfpButton(stringResource(R.string.targets_change_of, s.memberName), { edit(s.memberId) }, Modifier.fillMaxWidth(), size = MfpButtonSize.Large)
        }
    }
    MemberFrame(stringResource(R.string.targets_title), state, snackbar, viewModel::retry, dock, named = true) { s ->
        MemberChips(s.context, s.memberId, viewModel::pick)
        TargetsBanner(s)
        val targets = s.data.targets
        if (targets == null) {
            MfpEmptyState(
                title = if (s.self) stringResource(R.string.targets_empty_title) else stringResource(R.string.targets_change_of, s.memberName),
                body = stringResource(R.string.targets_empty_body),
                icon = FoodIcons.Target,
                module = MfpModule.Alimentacao,
                actions = {
                    MfpButton(stringResource(R.string.targets_set_in_grams), { edit(s.memberId) }, Modifier.fillMaxWidth())
                    // RN-ALI-MACRO-004: no suggestion for a dependent.
                    if (!s.dependent) MfpButton(stringResource(R.string.targets_calculate_suggestion), { suggest(s.memberId) }, Modifier.fillMaxWidth(), style = MfpButtonStyle.Outline)
                },
            )
            if (s.dependent) Note(stringResource(R.string.targets_dependent_no_suggestion))
            return@MemberFrame
        }
        val last = s.data.history.firstOrNull()
        // The weight moved since the suggestion: the target never changes by itself.
        if (s.data.staleSuggestion && staleKey(s) !in kept) {
            MfpBanner(
                stringResource(R.string.targets_stale_banner, last?.let { FoodsFormat.shortDate(it.changedAt) }.orEmpty(), WeightFormat.text(s.data.suggestionWeightKg ?: 0.0), WeightFormat.text(s.data.currentWeightKg ?: 0.0), WeightFormat.unit()),
                tone = MfpTone.Warning,
                actions = {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        MfpButton(stringResource(R.string.targets_recalculate), { suggest(s.memberId) }, style = MfpButtonStyle.Text)
                        MfpButton(stringResource(R.string.targets_keep), { viewModel.keepStale(s) }, style = MfpButtonStyle.Text)
                    }
                },
            )
        }
        val goalKg = s.data.weightGoalTargetKg
        val lastChange = when {
            last == null -> null
            targets.origin == TargetsOrigin.Suggested && goalKg != null ->
                stringResource(R.string.targets_defined_by_percent_suggested, FoodsFormat.shortDate(last.changedAt), stringResource(R.string.goals_default_name_reach, WeightFormat.withUnit(goalKg)))
            // The prototype does not say who changed another adult's target (DIV-1722).
            s.self || s.dependent ->
                // Only the date when who changed it left the family (DIV-2121).
                stringResource(R.string.targets_last_change, FoodsFormat.shortDate(last.changedAt), s.who(last.changedBy, you).orEmpty()).removeSuffix(" · ")
            else -> null
        }
        if (s.self) {
            NutriSplit(gap = 12.dp, left = { TargetPanel(targets, lastChange) }) {
                Panel {
                    PanelHeading(stringResource(R.string.targets_who_sees))
                    Note(stringResource(R.string.targets_who_sees_body))
                }
                MfpList {
                    MfpListItem(stringResource(R.string.targets_change), onClick = { edit(s.memberId) })
                    // RN-ALI-MACRO-004: nor for a dependent on their own target.
                    if (!s.dependent) MfpListItem(stringResource(R.string.targets_calculate_suggested), onClick = { suggest(s.memberId) })
                    DailyFoodsRow(s) { navigator.navigate(MfpRoute.MacroTargetsDaily(s.memberId)) }
                    MfpListItem(stringResource(R.string.targets_history), onClick = { navigator.navigate(MfpRoute.MacroTargetsHistory(s.memberId)) })
                    RemoveRow { removeOpen = true }
                }
            }
        } else {
            TargetPanel(targets, lastChange)
            MfpList {
                DailyFoodsRow(s) { navigator.navigate(MfpRoute.MacroTargetsDaily(s.memberId)) }
                // RF-ALI-MACRO-005: the responsible adult also removes a dependent's target.
                if (s.dependent) RemoveRow { removeOpen = true }
            }
        }
        error?.let { MfpBanner(commandErrorText(it), Modifier.mfpShowAtEach(), tone = MfpTone.Danger) }
    }
    if (removeOpen) {
        MfpDialog(
            title = stringResource(R.string.targets_remove_title),
            body = stringResource(R.string.targets_remove_body),
            confirm = stringResource(R.string.diary_remove),
            dismiss = stringResource(R.string.common_cancel),
            danger = true,
            busy = busy,
            onConfirm = {
                removeOpen = false
                viewModel.remove()
            },
            onDismiss = { removeOpen = false },
        )
    }
}

@Composable
private fun TargetPanel(targets: Targets, lastChange: String?) = Panel {
    Note(stringResource(R.string.targets_daily))
    targets.effectiveKcal?.let { BigCalories(it) }
    TargetsSplit(targets)
    lastChange?.let { Note(it) }
}

/** RN-ALI-MACRO-017: whoever sees and changes the target sees and changes the daily foods. */
@Composable
private fun DailyFoodsRow(s: MemberData<MemberTargets>, onClick: () -> Unit) =
    MfpListItem(stringResource(R.string.targets_daily_foods), meta = dailyFoodsMeta(s.data.dailyFoods), onClick = onClick)

@Composable
private fun RemoveRow(onClick: () -> Unit) =
    MfpListItem(stringResource(R.string.targets_remove), titleColor = MfpTheme.colors.dangerFg, onClick = onClick)

private fun parseWhole(s: String): Double? = if (s.isBlank()) null else typedNumber(s).toDoubleOrNull()?.takeIf { it >= 0 && it == Math.floor(it) } ?: Double.NaN
private fun text(v: Double?) = v?.let { if (it == Math.floor(it)) it.toLong().toString() else it.toString() }.orEmpty()

/** RF-ALI-MACRO-001, -002, -004 (grams), -009 (calories and %), -011 (restore the goal's split). */
@Composable
fun TargetsEditRoute(memberId: String, suggested: SuggestedTarget? = null, viewModel: TargetsViewModel = hiltViewModel()) {
    LaunchedEffect(memberId) { viewModel.load(memberId, onlyThisMember = true) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    val ready = (state as? Load.Ready)?.value
    val title = if (ready == null || ready.self) stringResource(R.string.targets_edit_title) else stringResource(R.string.targets_change_of, ready.memberName)
    val goalSplit by viewModel.goalSplit.collectAsStateWithLifecycle()
    LaunchedEffect(ready?.memberId) { ready?.let(viewModel::loadGoalSplit) }
    // Without a target the form starts on the goal's split, so it waits for it; with one, only "Restaurar" does.
    if (ready == null || (goalSplit == null && ready.data.targets == null && suggested == null)) {
        MemberFrame(title, if (ready == null) state else Load.Loading, snackbar, viewModel::retry) {}
        return
    }
    TargetsForm(title, ready, suggested, goalSplit, busy, error, snackbar, viewModel::save)
}

@Composable
private fun TargetsForm(title: String, s: MemberData<MemberTargets>, suggested: SuggestedTarget?, goalSplit: PercentSplit?, busy: Boolean, error: ActionError?, snackbar: SnackbarHostState, onSave: (TargetsInput) -> Unit) {
    // "Ajustar" on the suggestion opens the form with it, in calories and % (RF-ALI-MACRO-010 C01).
    val current = suggested?.let {
        val split = PercentSplit(it.carbs, it.protein, it.fat)
        val (carbs, protein, fat) = DiaryRules.gramsFromPercent(it.kcal.toDouble(), split)
        Targets(it.kcal.toDouble(), protein.toDouble(), carbs.toDouble(), fat.toDouble(), percentMode = true, percent = split)
    } ?: s.data.targets
    val startSplit = current?.let(::splitOf) ?: goalSplit ?: DiaryRules.DEFAULT_SPLIT
    var percentMode by rememberSaveable { mutableStateOf(current?.percentMode == true) }
    var gc by rememberSaveable { mutableStateOf(text(current?.carbsG)) }
    var gp by rememberSaveable { mutableStateOf(text(current?.proteinG)) }
    var gf by rememberSaveable { mutableStateOf(text(current?.fatG)) }
    var pk by rememberSaveable { mutableStateOf(text(current?.effectiveKcal ?: 2000.0)) }
    var pc by rememberSaveable { mutableStateOf(startSplit.carbs.toString()) }
    var pp by rememberSaveable { mutableStateOf(startSplit.protein.toString()) }
    var pf by rememberSaveable { mutableStateOf(startSplit.fat.toString()) }
    var tried by rememberSaveable { mutableStateOf(false) }
    var attempt by remember { mutableIntStateOf(0) }
    val kcalPlace = remember { MfpFieldPlace() }
    val scope = rememberCoroutineScope()

    val c = parseWhole(gc)
    val p = parseWhole(gp)
    val f = parseWhole(gf)
    val gramsOk = listOf(c, p, f).none { it != null && it.isNaN() } && (c ?: 0.0) <= 1000 && (p ?: 0.0) <= 500 && (f ?: 0.0) <= 400
    val anyMacro = c != null || p != null || f != null
    fun z(v: Double?) = if (v == null || v.isNaN()) 0.0 else v
    val gramsKcal = 4 * z(c) + 4 * z(p) + 9 * z(f)

    val k = parseWhole(pk)
    val split = PercentSplit(z(parseWhole(pc)).toInt(), z(parseWhole(pp)).toInt(), z(parseWhole(pf)).toInt())
    val sum = split.carbs + split.protein + split.fat
    val kcalOk = k != null && !k.isNaN() && k >= 800 && k <= 6000
    val fromPct = if (kcalOk) DiaryRules.gramsFromPercent(k!!, split) else null

    fun switchMode(toPercent: Boolean) {
        if (toPercent == percentMode) return
        if (toPercent && anyMacro && gramsOk && gramsKcal > 0) {
            val sp = FoodRules.calorieSplit(Macros(0.0, z(p), z(c), z(f)))
            pk = text(gramsKcal); pc = sp.carbs.toString(); pp = sp.protein.toString(); pf = sp.fat.toString()
        }
        if (!toPercent && fromPct != null && sum == 100) {
            gc = fromPct.first.toString(); gp = fromPct.second.toString(); gf = fromPct.third.toString()
        }
        percentMode = toPercent
        tried = false
    }

    fun save() {
        tried = true
        attempt++
        val input = if (!percentMode) {
            if (!gramsOk || !anyMacro) return
            TargetsInput(false, null, p, c, f, origin = TargetsOrigin.Manual)
        } else {
            // The field that says so may be above what is on screen (DIV-2651).
            if (!kcalOk) {
                scope.launch { kcalPlace.show() }
                return
            }
            if (sum != 100 || fromPct == null) return
            val origin = if (split == goalSplit) TargetsOrigin.DefaultSplit else TargetsOrigin.Manual
            TargetsInput(true, k, fromPct.second.toDouble(), fromPct.first.toDouble(), fromPct.third.toDouble(), split, origin)
        }
        onSave(input)
    }

    FoodsFrame(
        title = title,
        snackbar = snackbar,
        dock = {
            MfpActionDock(nutri = true) {
                MfpButton(stringResource(R.string.common_save), ::save, Modifier.fillMaxWidth(), enabled = !(percentMode && sum != 100), busy = busy, size = MfpButtonSize.Large)
            }
        },
    ) {
        TargetsBanner(s)
        Stack {
            MfpSegmentedControl(
                stringResource(R.string.targets_how_to_set),
                listOf(stringResource(R.string.targets_mode_grams), stringResource(R.string.targets_mode_percent)),
                if (percentMode) 1 else 0,
                { switchMode(it == 1) },
            )
            if (!percentMode) {
                MacroFields("g", gc, { gc = it }, gp, { gp = it }, gf, { gf = it })
                // RN-ALI-MACRO-002: the derived calories show only when the three macros are set (DIV-325).
                if (gramsOk && c != null && p != null && f != null) Note(stringResource(R.string.targets_total_kcal, DiaryFormat.kcal(gramsKcal)))
                if (tried && !gramsOk) MfpBanner(stringResource(R.string.targets_grams_invalid), Modifier.mfpShowAtEach(attempt), tone = MfpTone.Danger)
                if (tried && gramsOk && !anyMacro) MfpBanner(stringResource(R.string.targets_macro_required), Modifier.mfpShowAtEach(attempt), tone = MfpTone.Danger)
            } else {
                MfpField(
                    label = stringResource(R.string.targets_kcal_per_day_field),
                    value = pk,
                    onValueChange = { pk = it },
                    modifier = Modifier.mfpFieldPlace(kcalPlace),
                    kind = MfpFieldKind.Integer,
                    unit = "kcal",
                    error = if (tried && !kcalOk) stringResource(R.string.targets_kcal_invalid) else null,
                )
                MacroFields("%", pc, { pc = it }, pp, { pp = it }, pf, { pf = it })
                if (sum == 100) {
                    Note(stringResource(R.string.targets_sum100, (fromPct?.first ?: 0).toString(), (fromPct?.second ?: 0).toString(), (fromPct?.third ?: 0).toString()))
                    fromPct?.let { TargetsSplit(Targets(k, it.second.toDouble(), it.first.toDouble(), it.third.toDouble(), percentMode = true, percent = split)) }
                } else {
                    Text(stringResource(R.string.targets_sum_not100), Modifier.fillMaxWidth(), color = MfpTheme.colors.dangerFg, fontSize = 13.sp, lineHeight = 18.sp)
                    if (sum > 0) UnbalancedSplit(split, sum)
                }
                // Always there, as the prototype `percentual` draws it with the fields already on the goal's split.
                if (goalSplit != null) {
                    MfpButton(stringResource(R.string.targets_restore_split, splitText(goalSplit)), {
                        pc = goalSplit.carbs.toString(); pp = goalSplit.protein.toString(); pf = goalSplit.fat.toString()
                    }, Modifier.fillMaxWidth(), style = MfpButtonStyle.Text, icon = FoodIcons.Restore)
                }
            }
            // RN-ALI-MACRO-004: no suggestion for a dependent, and the health notice on every edit (DIV-327).
            if (s.dependent && !s.self) Note(stringResource(R.string.targets_dependent_no_suggestion))
            Note(stringResource(R.string.targets_health_notice))
        }
        error?.let { MfpBanner(commandErrorText(it), Modifier.mfpShowAtEach(), tone = MfpTone.Danger) }
    }
}

/** Carbs, protein and fat in one unit (`sx-fields`). */
@Composable
private fun MacroFields(unit: String, carbs: String, onCarbs: (String) -> Unit, protein: String, onProtein: (String) -> Unit, fat: String, onFat: (String) -> Unit) {
    FieldGrid(
        { MfpField(label = stringResource(R.string.nutrition_carbs), value = carbs, onValueChange = onCarbs, kind = MfpFieldKind.Integer, unit = unit) },
        { MfpField(label = stringResource(R.string.nutrition_protein), value = protein, onValueChange = onProtein, kind = MfpFieldKind.Integer, unit = unit) },
        { MfpField(label = stringResource(R.string.nutrition_fat), value = fat, onValueChange = onFat, kind = MfpFieldKind.Integer, unit = unit) },
    )
}

/** RF-ALI-MACRO-008. */
@Composable
fun TargetsHistoryRoute(memberId: String, viewModel: TargetsViewModel = hiltViewModel()) {
    LaunchedEffect(memberId) { viewModel.load(memberId, onlyThisMember = true) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    val you = stringResource(R.string.diary_you_lower)
    val suggested = stringResource(R.string.targets_suggested_by_goal)
    MemberFrame(stringResource(R.string.targets_history_title), state, snackbar, viewModel::retry) { s ->
        MfpList {
            val oldest = s.data.history.lastOrNull()
            s.data.history.forEach { h ->
                val t = h.targets
                // The first target, set in grams, reads as the prototype: "Meta criada: 250 g C…".
                val total = t.effectiveKcal.takeUnless { h === oldest && !t.percentMode }
                val title = when {
                    t.carbsG == null && t.proteinG == null && t.fatG == null -> stringResource(R.string.targets_removed_entry)
                    total != null -> "${DiaryFormat.kcal(total)} kcal · ${splitText(splitOf(t))}"
                    else -> stringResource(R.string.targets_created, t.carbsG?.let { text(it) } ?: "—", t.proteinG?.let { text(it) } ?: "—", t.fatG?.let { text(it) } ?: "—")
                }
                val meta = listOfNotNull(FoodsFormat.shortDate(h.changedAt), s.who(h.changedBy, you), suggested.takeIf { t.origin == TargetsOrigin.Suggested }).joinToString(" · ")
                MfpListItem(title = title, meta = meta)
            }
        }
    }
}

// ------------------------------------------------------------------------------------------- restrictions

private fun restrictionName(id: String) = NutritionNames.restrictions.firstOrNull { it.id == id }?.name() ?: id

@Composable
private fun RestrictionsBanner(s: MemberData<*>) {
    if (!s.self && s.dependent) MfpBanner(stringResource(R.string.restrictions_dependent_banner, s.memberName), tone = MfpTone.Info)
}

/** RF-ALI-RESTRICAO-001 to -003: the member's diet and allergies, each with its "Alterar". */
@Composable
fun RestrictionsRoute(memberId: String, viewModel: RestrictionsViewModel = hiltViewModel()) {
    LaunchedEffect(memberId) { viewModel.load(memberId) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    val navigator = LocalMfpNavigator.current
    CollectEffects(viewModel.effects, snackbar)
    ShowNotice(viewModel::takeNotice, snackbar)
    val firstOpening by viewModel.firstOpening.collectAsStateWithLifecycle()
    MemberFrame(stringResource(R.string.restrictions_title), state, snackbar, viewModel::retry, named = true) { s ->
        MemberChips(s.context, s.memberId, viewModel::pick)
        RestrictionsBanner(s)
        if (firstOpening) MfpBanner(stringResource(R.string.restrictions_health_notice), tone = MfpTone.Info)
        val r = s.data
        Stack {
            RestrictionPanel(stringResource(R.string.restrictions_diet), { navigator.navigate(MfpRoute.RestrictionsDiet(s.memberId)) }) {
                Note(r.diet?.let(FoodsFormat::dietName) ?: stringResource(R.string.restrictions_no_diet))
            }
            RestrictionPanel(stringResource(R.string.restrictions_allergies_and_intolerances), { navigator.navigate(MfpRoute.RestrictionsAllergies(s.memberId)) }) {
                if (r.restrictions.isEmpty()) {
                    Note("—")
                } else {
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        r.restrictions.forEach { MfpBadge(restrictionName(it), tone = MfpTone.Warning) }
                    }
                }
            }
            if (s.self || !s.dependent) Note(stringResource(R.string.restrictions_explain))
        }
    }
}

/** One kind of restriction with its "Alterar" centred under it (prototype Restricoes `ver`). */
@Composable
private fun RestrictionPanel(label: String, onChange: () -> Unit, content: @Composable () -> Unit) {
    val change = stringResource(R.string.restrictions_change)
    Panel {
        PanelHeading(label)
        content()
        MfpButton(change, onChange, Modifier.align(Alignment.CenterHorizontally).semantics { contentDescription = "$change: $label" }, style = MfpButtonStyle.Text, icon = FoodIcons.Edit)
    }
}

@Composable
private fun RestrictionsEdit(
    title: String,
    memberId: String,
    viewModel: RestrictionsViewModel,
    changed: (DietaryRestrictions) -> Boolean,
    onSave: (DietaryRestrictions) -> Unit,
    content: @Composable (MemberData<DietaryRestrictions>) -> Unit,
) {
    LaunchedEffect(memberId) { viewModel.load(memberId, onlyThisMember = true) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    MemberFrame(
        title,
        state,
        snackbar,
        viewModel::retry,
        dock = { s ->
            MfpActionDock(nutri = true) {
                MfpButton(stringResource(R.string.common_save), { onSave(s.data) }, Modifier.fillMaxWidth(), enabled = changed(s.data), busy = busy, size = MfpButtonSize.Large)
            }
        },
    ) { s ->
        RestrictionsBanner(s)
        content(s)
        error?.let { MfpBanner(commandErrorText(it), Modifier.mfpShowAtEach(), tone = MfpTone.Danger) }
    }
}

/** RF-ALI-RESTRICAO-001: the diet, one of the catalog or none. */
@Composable
fun DietRoute(memberId: String, viewModel: RestrictionsViewModel = hiltViewModel()) {
    var choice by rememberSaveable { mutableStateOf<String?>(null) }
    var picked by rememberSaveable { mutableStateOf(false) }
    val hints = mapOf(
        "vegetarian" to stringResource(R.string.restrictions_vegetarian_hint),
        "vegan" to stringResource(R.string.restrictions_vegan_hint),
        "pescatarian" to stringResource(R.string.restrictions_pescatarian_hint),
    )
    fun value(r: DietaryRestrictions) = if (picked) choice else r.diet
    val dietLabel = stringResource(R.string.restrictions_diet)
    RestrictionsEdit(dietLabel, memberId, viewModel, changed = { value(it) != it.diet }, onSave = { viewModel.save(value(it), it.restrictions) }) { s ->
        val options = listOf<Pair<String?, String>>(null to stringResource(R.string.restrictions_no_diet)) + NutritionNames.diets.map { it.id to FoodsFormat.dietName(it.id) }
        Column(Modifier.fillMaxWidth().selectableGroup().semantics { contentDescription = dietLabel }, verticalArrangement = Arrangement.spacedBy(12.dp)) {
            options.forEach { (id, name) ->
                MfpCheckboxCard(name, value(s.data) == id, {
                    choice = id
                    picked = true
                }, description = id?.let { hints[it] }, radio = true, roundMark = true)
            }
        }
    }
}

/** RF-ALI-RESTRICAO-002, -003: allergies and intolerances of the catalog. */
@Composable
fun AllergiesRoute(memberId: String, viewModel: RestrictionsViewModel = hiltViewModel()) {
    var picked by rememberSaveable { mutableStateOf<List<String>?>(null) }
    fun value(r: DietaryRestrictions) = picked ?: r.restrictions
    RestrictionsEdit(
        stringResource(R.string.restrictions_allergies_and_intolerances),
        memberId,
        viewModel,
        changed = { r -> value(r).toSet() != r.restrictions.toSet() },
        onSave = { viewModel.save(it.diet, value(it)) },
    ) { s ->
        val v = value(s.data)
        Stack {
            listOf("allergy" to R.string.restrictions_allergies, "intolerance" to R.string.restrictions_intolerances).forEach { (kind, legend) ->
                NutriGroup(stringResource(legend))
                NutritionNames.restrictions.filter { it.kind == kind }.forEach { r ->
                    val label = if (kind == "allergy") FoodsFormat.allergenName(r.allergens.firstOrNull().orEmpty()) else r.name()
                    MfpCheckbox(label, r.id in v, { on -> picked = if (on) v + r.id else v - r.id })
                }
            }
        }
    }
}
