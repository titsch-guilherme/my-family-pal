package com.myfamilypal.feature.foods.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.common.nutrition.NutritionNames
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCheckboxCard
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpMacro
import com.myfamilypal.core.designsystem.components.MfpMacroSplit
import com.myfamilypal.core.designsystem.components.MfpMacroSplitRow
import com.myfamilypal.core.designsystem.components.MfpSegmentedControl
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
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

// Meta nutricional (RF-ALI-MACRO-001 to -005, -008, -009, -011; prototype MetaNutricional) and Dieta e alergias
// (RF-ALI-RESTRICAO-001 to -003; prototype Restricoes). "Calcular uma meta sugerida" (RF-ALI-MACRO-010, -012) needs
// the weight goal of module 03: not offered yet (DEC-070, DEC-102).

/** % of each macro: the stored split in percent mode, else from the grams' calories. */
internal fun splitOf(t: Targets): PercentSplit =
    if (t.percentMode && t.percent != null) t.percent
    else FoodRules.calorieSplit(Macros(0.0, t.proteinG ?: 0.0, t.carbsG ?: 0.0, t.fatG ?: 0.0)).let { PercentSplit(it.carbs, it.protein, it.fat) }

private fun splitText(s: PercentSplit) = "${s.carbs}/${s.protein}/${s.fat}"

/** Loads the member's data for one of these screens and shows [content] once it is there. */
@Composable
private fun <T> MemberFrame(
    title: String,
    state: Load<MemberData<T>>,
    snackbar: SnackbarHostState,
    onRetry: () -> Unit,
    dock: (@Composable (MemberData<T>) -> Unit)? = null,
    content: @Composable (MemberData<T>) -> Unit,
) {
    val ready = (state as? Load.Ready)?.value
    FoodsFrame(title = title, snackbar = snackbar, dock = if (ready != null && dock != null) ({ dock(ready) }) else null) {
        when (state) {
            Load.Loading -> FoodsLoading(FoodsShape.Item, title)
            is Load.Failed -> FoodsLoadError(onRetry)
            is Load.Ready -> content(state.value)
        }
    }
}

@Composable
private fun TargetsBanner(s: MemberData<*>) {
    if (s.self) return
    MfpBanner(stringResource(if (s.dependent) R.string.targets_dependent_banner else R.string.targets_other_adult_banner, s.memberName), tone = MfpTone.Info)
}

@Composable
private fun TargetsSplit(t: Targets) {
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

@Composable
private fun BigKcal(value: Double) {
    Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(DiaryFormat.kcal(value), color = MfpTheme.colors.textPrimary, fontSize = 34.sp, fontWeight = FontWeight.Bold, lineHeight = 38.sp)
        Text("kcal", Modifier.padding(bottom = 5.dp), color = MfpTheme.colors.textSecondary, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
    }
}

/** RF-ALI-MACRO-003 (see), -005 (remove); links to change (-001, -002, -004) and the history (-008). */
@Composable
fun TargetsRoute(memberId: String, viewModel: TargetsViewModel = hiltViewModel()) {
    LaunchedEffect(memberId) { viewModel.load(memberId) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    val navigator = LocalMfpNavigator.current
    var removeOpen by remember { mutableStateOf(false) }
    CollectEffects(viewModel.effects, snackbar)
    ShowNotice(viewModel::takeNotice, snackbar)
    MemberFrame(stringResource(R.string.targets_title), state, snackbar, viewModel::retry) { s ->
        TargetsBanner(s)
        val targets = s.data.targets
        val edit = { navigator.navigate(MfpRoute.MacroTargetsEdit(s.memberId)) }
        if (targets == null) {
            MfpEmptyState(
                title = if (s.self) stringResource(R.string.targets_empty_title) else stringResource(R.string.targets_change_of, s.memberName),
                body = stringResource(R.string.targets_empty_body),
                icon = FoodIcons.Target,
                module = MfpModule.Alimentacao,
                actions = { MfpButton(stringResource(R.string.targets_set_in_grams), edit, Modifier.fillMaxWidth()) },
            )
            if (s.dependent) Note(stringResource(R.string.targets_dependent_no_suggestion))
            return@MemberFrame
        }
        val you = stringResource(R.string.diary_you_lower)
        Panel {
            PanelHeading(stringResource(R.string.targets_daily))
            targets.effectiveKcal?.let { BigKcal(it) }
            TargetsSplit(targets)
            s.data.history.firstOrNull()?.let { Note(stringResource(R.string.targets_last_change, FoodsFormat.shortDate(it.changedAt), s.who(it.changedBy, you))) }
            Note(stringResource(R.string.targets_health_notice))
        }
        Panel {
            PanelHeading(stringResource(R.string.targets_who_sees))
            Note(stringResource(R.string.targets_who_sees_body))
        }
        MfpButton(
            if (s.self) stringResource(R.string.targets_change) else stringResource(R.string.targets_change_of, s.memberName),
            edit,
            Modifier.fillMaxWidth(),
            style = MfpButtonStyle.Outline,
        )
        MfpButton(stringResource(R.string.targets_history), { navigator.navigate(MfpRoute.MacroTargetsHistory(s.memberId)) }, Modifier.fillMaxWidth(), style = MfpButtonStyle.Text)
        MfpButton(stringResource(R.string.targets_remove), { removeOpen = true }, Modifier.fillMaxWidth(), style = MfpButtonStyle.Text)
        error?.let { MfpBanner(commandErrorText(it), tone = MfpTone.Danger) }
    }
    if (removeOpen) {
        MfpDialog(
            title = stringResource(R.string.targets_remove_title),
            body = stringResource(R.string.targets_remove_body),
            confirm = stringResource(R.string.targets_remove),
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

private fun parseWhole(s: String): Double? = if (s.isBlank()) null else s.trim().replace(',', '.').toDoubleOrNull()?.takeIf { it >= 0 && it == Math.floor(it) } ?: Double.NaN
private fun text(v: Double?) = v?.let { if (it == Math.floor(it)) it.toLong().toString() else it.toString() }.orEmpty()

/** RF-ALI-MACRO-001, -002, -004 (grams), -009 (calories and %), -011 (restore the goal's split). */
@Composable
fun TargetsEditRoute(memberId: String, viewModel: TargetsViewModel = hiltViewModel()) {
    LaunchedEffect(memberId) { viewModel.load(memberId) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    val ready = (state as? Load.Ready)?.value
    val title = if (ready == null || ready.self) stringResource(R.string.targets_edit_title) else stringResource(R.string.targets_change_of, ready.memberName)
    if (ready == null) {
        MemberFrame(title, state, snackbar, viewModel::retry) {}
        return
    }
    TargetsForm(title, ready, busy, error, snackbar, viewModel::save)
}

@Composable
private fun TargetsForm(title: String, s: MemberData<MemberTargets>, busy: Boolean, error: ActionError?, snackbar: SnackbarHostState, onSave: (TargetsInput) -> Unit) {
    val current = s.data.targets
    val startSplit = current?.let(::splitOf) ?: DiaryRules.DEFAULT_SPLIT
    var percentMode by rememberSaveable { mutableStateOf(current?.percentMode == true) }
    var gc by rememberSaveable { mutableStateOf(text(current?.carbsG)) }
    var gp by rememberSaveable { mutableStateOf(text(current?.proteinG)) }
    var gf by rememberSaveable { mutableStateOf(text(current?.fatG)) }
    var pk by rememberSaveable { mutableStateOf(text(current?.effectiveKcal ?: 2000.0)) }
    var pc by rememberSaveable { mutableStateOf(startSplit.carbs.toString()) }
    var pp by rememberSaveable { mutableStateOf(startSplit.protein.toString()) }
    var pf by rememberSaveable { mutableStateOf(startSplit.fat.toString()) }
    var tried by rememberSaveable { mutableStateOf(false) }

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
        val input = if (!percentMode) {
            if (!gramsOk || !anyMacro) return
            TargetsInput(false, null, p, c, f, origin = TargetsOrigin.Manual)
        } else {
            if (!kcalOk || sum != 100 || fromPct == null) return
            val origin = if (split == DiaryRules.DEFAULT_SPLIT) TargetsOrigin.DefaultSplit else TargetsOrigin.Manual
            TargetsInput(true, k, fromPct.second.toDouble(), fromPct.first.toDouble(), fromPct.third.toDouble(), split, origin)
        }
        onSave(input)
    }

    FoodsFrame(
        title = title,
        snackbar = snackbar,
        dock = { MfpActionDock { MfpButton(stringResource(R.string.common_save), ::save, Modifier.fillMaxWidth(), enabled = !(percentMode && sum != 100), busy = busy) } },
    ) {
        TargetsBanner(s)
        MfpSegmentedControl(
            stringResource(R.string.targets_how_to_set),
            listOf(stringResource(R.string.targets_mode_grams), stringResource(R.string.targets_mode_percent)),
            if (percentMode) 1 else 0,
            { switchMode(it == 1) },
        )
        if (!percentMode) {
            MfpField(label = stringResource(R.string.nutrition_carbs), value = gc, onValueChange = { gc = it }, kind = MfpFieldKind.Integer, unit = "g")
            MfpField(label = stringResource(R.string.nutrition_protein), value = gp, onValueChange = { gp = it }, kind = MfpFieldKind.Integer, unit = "g")
            MfpField(label = stringResource(R.string.nutrition_fat), value = gf, onValueChange = { gf = it }, kind = MfpFieldKind.Integer, unit = "g")
            Note(stringResource(R.string.targets_total_kcal, DiaryFormat.kcal(gramsKcal)))
            if (tried && !gramsOk) MfpBanner(stringResource(R.string.targets_grams_invalid), tone = MfpTone.Danger)
            if (tried && gramsOk && !anyMacro) MfpBanner(stringResource(R.string.targets_macro_required), tone = MfpTone.Danger)
        } else {
            MfpField(
                label = stringResource(R.string.targets_kcal_per_day_field),
                value = pk,
                onValueChange = { pk = it },
                kind = MfpFieldKind.Integer,
                unit = "kcal",
                error = if (tried && !kcalOk) stringResource(R.string.targets_kcal_invalid) else null,
            )
            MfpField(label = stringResource(R.string.nutrition_carbs), value = pc, onValueChange = { pc = it }, kind = MfpFieldKind.Integer, unit = "%")
            MfpField(label = stringResource(R.string.nutrition_protein), value = pp, onValueChange = { pp = it }, kind = MfpFieldKind.Integer, unit = "%")
            MfpField(label = stringResource(R.string.nutrition_fat), value = pf, onValueChange = { pf = it }, kind = MfpFieldKind.Integer, unit = "%")
            if (sum == 100) {
                Note(stringResource(R.string.targets_sum100, (fromPct?.first ?: 0).toString(), (fromPct?.second ?: 0).toString(), (fromPct?.third ?: 0).toString()))
            } else {
                Text(stringResource(R.string.targets_sum_not100), Modifier.fillMaxWidth(), color = MfpTheme.colors.dangerFg, fontSize = 13.sp)
            }
            if (split != DiaryRules.DEFAULT_SPLIT) {
                val d = DiaryRules.DEFAULT_SPLIT
                MfpButton(stringResource(R.string.targets_restore_split, splitText(d)), {
                    pc = d.carbs.toString(); pp = d.protein.toString(); pf = d.fat.toString()
                }, Modifier.fillMaxWidth(), style = MfpButtonStyle.Text)
            }
        }
        error?.let { MfpBanner(commandErrorText(it), tone = MfpTone.Danger) }
    }
}

/** RF-ALI-MACRO-008. */
@Composable
fun TargetsHistoryRoute(memberId: String, viewModel: TargetsViewModel = hiltViewModel()) {
    LaunchedEffect(memberId) { viewModel.load(memberId) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    val you = stringResource(R.string.diary_you_lower)
    val suggested = stringResource(R.string.targets_suggested_by_goal)
    MemberFrame(stringResource(R.string.targets_history_title), state, snackbar, viewModel::retry) { s ->
        s.data.history.forEach { h ->
            val t = h.targets
            val total = t.effectiveKcal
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
    MemberFrame(stringResource(R.string.restrictions_title), state, snackbar, viewModel::retry) { s ->
        RestrictionsBanner(s)
        val r = s.data
        val change = stringResource(R.string.restrictions_change)
        val dietLabel = stringResource(R.string.restrictions_diet)
        val allergiesLabel = stringResource(R.string.restrictions_allergies_and_intolerances)
        Panel {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    PanelHeading(dietLabel)
                    Note(r.diet?.let(FoodsFormat::dietName) ?: stringResource(R.string.restrictions_no_diet))
                }
                MfpButton(change, { navigator.navigate(MfpRoute.RestrictionsDiet(s.memberId)) }, Modifier.semantics { contentDescription = "$change: $dietLabel" }, style = MfpButtonStyle.Text)
            }
        }
        Panel {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    PanelHeading(allergiesLabel)
                    if (r.restrictions.isEmpty()) Note("—")
                    r.restrictions.forEach { Note(restrictionName(it)) }
                }
                MfpButton(change, { navigator.navigate(MfpRoute.RestrictionsAllergies(s.memberId)) }, Modifier.semantics { contentDescription = "$change: $allergiesLabel" }, style = MfpButtonStyle.Text)
            }
        }
        Note(stringResource(R.string.restrictions_explain))
        MfpBanner(stringResource(R.string.restrictions_health_notice), tone = MfpTone.Info)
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
    LaunchedEffect(memberId) { viewModel.load(memberId) }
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
        dock = { s -> MfpActionDock { MfpButton(stringResource(R.string.common_save), { onSave(s.data) }, Modifier.fillMaxWidth(), enabled = changed(s.data), busy = busy) } },
    ) { s ->
        RestrictionsBanner(s)
        content(s)
        error?.let { MfpBanner(commandErrorText(it), tone = MfpTone.Danger) }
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
        Column(Modifier.fillMaxWidth().selectableGroup().semantics { contentDescription = dietLabel }, verticalArrangement = Arrangement.spacedBy(8.dp)) {
            options.forEach { (id, name) ->
                MfpListItem(title = name, meta = id?.let { hints[it] }, selected = value(s.data) == id, onClick = {
                    choice = id
                    picked = true
                })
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
        listOf("allergy" to R.string.restrictions_allergies, "intolerance" to R.string.restrictions_intolerances).forEach { (kind, legend) ->
            GroupHeading(stringResource(legend))
            NutritionNames.restrictions.filter { it.kind == kind }.forEach { r ->
                val label = if (kind == "allergy") FoodsFormat.allergenName(r.allergens.firstOrNull().orEmpty()) else r.name()
                MfpCheckboxCard(label, r.id in v, { on -> picked = if (on) v + r.id else v - r.id })
            }
        }
        Note(stringResource(R.string.restrictions_explain))
    }
}
