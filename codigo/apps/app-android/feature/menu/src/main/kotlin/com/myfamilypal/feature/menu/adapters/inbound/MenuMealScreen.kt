package com.myfamilypal.feature.menu.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material3.SnackbarHostState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpCheckbox
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpList
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpPickerField
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.menu.R
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MenuRules
import com.myfamilypal.feature.menu.domain.RecipeOption
import java.text.Normalizer
import java.time.LocalDate

// Adjust a meal of the menu (prototype Cardapio, states refeicao, refeicaoFlexivel and duplicarRefeicao), as the web's MealPage:
// swap the recipe, change each member's serving and flexible ingredients, repeat it on other days or leave it empty.

private enum class MealSheet { Swap, Repeat }

@Composable
fun MenuMealRoute(date: String, meal: String, viewModel: MenuMealViewModel = hiltViewModel()) {
    LaunchedEffect(date, meal) { viewModel.load(date, meal) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    val title = stringResource(R.string.menu_adjust_meal)
    when (val s = state) {
        Load.Loading -> MenuFrame(title, snackbar) { MenuLoading(MenuShape.Meal) }
        is Load.Failed -> MenuFrame(title, snackbar) { MenuLoadError(viewModel::retry) }
        is Load.Ready -> {
            val v = s.value
            if (v == null) {
                MenuFrame(title, snackbar) { MfpEmptyState(title = stringResource(R.string.menu_meal_not_found), module = MfpModule.Alimentacao) }
            } else {
                MealEditor(v, viewModel, snackbar)
            }
        }
    }
}

@Composable
private fun MealEditor(s: MenuMealViewModel.State, vm: MenuMealViewModel, snackbar: SnackbarHostState) {
    val res = LocalContext.current.resources
    val busy by vm.busy.collectAsStateWithLifecycle()
    val error by vm.error.collectAsStateWithLifecycle()
    val confirm by vm.confirm.collectAsStateWithLifecycle()
    var sheet by rememberSaveable { mutableStateOf<MealSheet?>(null) }
    val parsed = s.parsed
    val units by UnitsInUse.state.collectAsStateWithLifecycle()
    val us = units.food == UnitChoice.Food.Us

    MenuFrame(
        stringResource(R.string.menu_adjust_meal),
        snackbar,
        gap = 12.dp,
        dock = {
            MfpActionDock(nutri = true) {
                // mfp-nutri-dock: the button fills the width on the phone; from 600 dp the dock puts it right, at least 280 wide.
                MfpButton(
                    stringResource(R.string.menu_save),
                    vm::save,
                    if (mfpCompactWindow()) Modifier.fillMaxWidth() else Modifier.widthIn(min = 280.dp),
                    enabled = !s.invalid && !s.amountsInvalid(us),
                    busy = busy,
                )
            }
        },
    ) {
        Note("${MenuFormat.dayLong(res, s.meal.date)} · ${MenuFormat.mealName(res, s.meal.meal)}")
        error?.let { MfpBanner(commandErrorText(it), tone = MfpTone.Danger) }
        FamilyMealCard(s.shown, s.context)
        // The page shows the allergen conflicts, as the recipe detail (prototype Cardapio, `refeicao`); a diet conflict is
        // asked when the recipe is swapped in (RF-ALI-CARDAPIO-004 C03, RF-ALI-RESTRICAO-004 C04).
        val allergens = MenuRules.conflicts(s.info, s.restrictions, MenuFormat::restrictionFor).filterIsInstance<MenuRules.Conflict.Allergen>()
        conflictTexts(allergens, s).forEach { MfpBanner("$it.", tone = MfpTone.Warning, icon = MenuIcons.Warning) }
        Panel(stringResource(R.string.menu_servings)) {
            PanelHeading(stringResource(R.string.menu_servings))
            // mfp-nutri-fields: one column on the phone, two from 600 dp, 16 apart.
            val field: @Composable (com.myfamilypal.feature.menu.domain.Member, Modifier) -> Unit = { m, mod ->
                val manual = s.meal.servings.firstOrNull { it.memberId == m.memberId }?.manual == true
                MfpField(
                    label = MenuFormat.memberName(res, s.context.members, m.memberId, s.context.memberId),
                    value = s.texts[m.memberId].orEmpty(),
                    onValueChange = { vm.setServing(m.memberId, it) },
                    modifier = mod,
                    kind = MfpFieldKind.Decimal,
                    help = if (manual) stringResource(R.string.menu_manual_serving) else null,
                    error = if (parsed[m.memberId] == null) stringResource(R.string.menu_servings_hint) else null,
                )
            }
            val columns = if (mfpCompactWindow()) 1 else 2
            Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                s.context.members.chunked(columns).forEach { row ->
                    Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        row.forEach { m -> field(m, Modifier.weight(1f)) }
                        repeat(columns - row.size) { Spacer(Modifier.weight(1f)) }
                    }
                }
            }
            Note(stringResource(R.string.menu_servings_hint))
        }
        if (s.shown.flexibleIngredients.isNotEmpty()) FlexiblePanel(s, us, vm::setAmount)
        MfpList {
            SheetAction(null, stringResource(R.string.menu_swap_recipe)) { vm.loadRecipes(); sheet = MealSheet.Swap }
            SheetAction(null, stringResource(R.string.menu_repeat_other_days)) { sheet = MealSheet.Repeat }
            SheetAction(null, stringResource(R.string.menu_leave_empty), onClick = vm::clear)
        }
    }

    when (sheet) {
        MealSheet.Swap -> SwapSheet(s.meal.meal, vm, onClose = { sheet = null }) { r ->
            sheet = null
            vm.pick(r)
        }
        MealSheet.Repeat -> RepeatMealSheet(s, busy, onClose = { sheet = null }) { dates, meal -> vm.repeat(dates, meal) { sheet = null } }
        null -> Unit
    }
    confirm?.let { c ->
        val reasons = listOfNotNull(
            c.otherMeals?.let { stringResource(R.string.menu_incompatible_meal, it.joinToString(", ") { m -> MenuFormat.mealInText(res, m) }, MenuFormat.mealInText(res, s.meal.meal)) },
        ) + conflictTexts(c.conflicts, s)
        MfpDialog(
            title = stringResource(R.string.menu_incompatible_title, c.recipe.name, MenuFormat.mealInText(res, s.meal.meal)),
            body = reasons.joinToString(" "),
            confirm = stringResource(R.string.menu_use_anyway),
            dismiss = stringResource(R.string.common_cancel),
            onConfirm = vm::confirmPick,
            onDismiss = vm::cancelPick,
        )
    }
}

/** "Ingredientes flexíveis": the recipe's amount, each member's and how much to prepare (RN-ALI-CARDAPIO-018). */
@Composable
private fun FlexiblePanel(s: MenuMealViewModel.State, us: Boolean, onChange: (foodId: String, memberId: String, us: Boolean, text: String) -> Unit) {
    val res = LocalContext.current.resources
    val title = stringResource(R.string.menu_flexible_ingredients)
    Panel(title) {
        PanelHeading(title)
        val units = s.shown.flexibleIngredients.map { MenuFormat.ingredientUnitName(res, it.liquid, us) }.distinct()
        Note(stringResource(R.string.menu_flexible_hint, MenuFormat.listText(units)))
        s.shown.flexibleIngredients.forEach { i ->
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Column {
                    PanelHeading(i.name)
                    Note(stringResource(R.string.menu_flexible_in_recipe, MenuFormat.ingredientAmount(res, i.amountPerServing, i.liquid, us)))
                }
                // mfp-nutri-members: one short field per member, three to a row. Who left the family has none (DIV-2121).
                i.members.filter { a -> s.context.members.any { it.memberId == a.memberId } }.chunked(MEMBERS_PER_ROW).forEach { row ->
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        row.forEach { m ->
                            val name = MenuFormat.memberName(res, s.context.members, m.memberId, s.context.memberId)
                            MfpField(
                                label = name,
                                value = s.amountText(i, m, us),
                                onValueChange = { onChange(i.foodId, m.memberId, us, it) },
                                modifier = Modifier.weight(1f),
                                kind = MfpFieldKind.Decimal,
                                help = if (m.manual) stringResource(R.string.menu_manual_serving) else null,
                                error = if (s.amountOf(i, m, us) == null) stringResource(R.string.menu_flexible_invalid) else null,
                                accessibleName = stringResource(R.string.menu_flexible_for, i.name, name, MenuFormat.ingredientUnitName(res, i.liquid, us)),
                            )
                        }
                        repeat(MEMBERS_PER_ROW - row.size) { Spacer(Modifier.weight(1f)) }
                    }
                }
                Note(stringResource(R.string.menu_flexible_total, MenuFormat.ingredientAmount(res, i.members.sumOf { s.amountOf(i, it, us) ?: 0.0 }, i.liquid, us)))
            }
        }
    }
}

private const val MEMBERS_PER_ROW = 3

/** RN-ALI-RESTRICAO-006: "Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme". */
@Composable
private fun conflictTexts(conflicts: List<MenuRules.Conflict>, s: MenuMealViewModel.State): List<String> = conflicts.map { c ->
    when (c) {
        is MenuRules.Conflict.Allergen -> {
            val name = s.context.members.firstOrNull { it.memberId == c.memberId }?.displayName ?: c.memberId
            val allergen = MenuFormat.allergenName(c.allergen)
            val what = if (c.sources.isNotEmpty()) "$allergen (${c.sources.joinToString(", ")})" else allergen
            stringResource(R.string.nutrition_restriction_warning, what, c.restriction?.let(MenuFormat::restrictionName) ?: allergen, name)
        }
        is MenuRules.Conflict.Diet -> {
            val name = s.context.members.firstOrNull { it.memberId == c.memberId }?.displayName ?: c.memberId
            stringResource(R.string.diary_diet_warning, MenuFormat.dietName(c.diet), name)
        }
    }
}

private fun norm(s: String) = Normalizer.normalize(s, Normalizer.Form.NFD).replace(Regex("\\p{M}"), "").lowercase()

/** "Trocar a receita": any family recipe, the meal's own first (DEC-104 item 5). */
@Composable
private fun SwapSheet(meal: Meal, vm: MenuMealViewModel, onClose: () -> Unit, onPick: (RecipeOption) -> Unit) {
    val res = LocalContext.current.resources
    val recipes by vm.recipes.collectAsStateWithLifecycle()
    var text by rememberSaveable { mutableStateOf("") }
    MfpSheet(onDismiss = onClose, title = stringResource(R.string.menu_choose_recipe), closeLabel = stringResource(R.string.common_close)) {
        MfpField(
            label = stringResource(R.string.menu_search_recipes),
            value = text,
            onValueChange = { text = it },
            modifier = Modifier.padding(horizontal = 16.dp),
            placeholder = stringResource(R.string.menu_search_recipes),
            leadingIcon = MenuIcons.Search,
            kind = MfpFieldKind.Search,
        )
        when (val r = recipes) {
            Load.Loading -> MenuLoading(MenuShape.List, stringResource(R.string.menu_choose_recipe), Modifier.padding(horizontal = 16.dp))
            is Load.Failed -> Note(stringResource(R.string.common_load_error), Modifier.padding(horizontal = 16.dp))
            is Load.Ready -> {
                val q = norm(text.trim())
                r.value.filter { q.length < 2 || norm(it.name).contains(q) }
                    .sortedWith(compareByDescending<RecipeOption> { meal in it.meals }.thenBy { it.name })
                    .forEach { o ->
                        MfpListItem(
                            title = o.name,
                            meta = listOf(o.meals.joinToString(", ") { MenuFormat.mealName(res, it) }, stringResource(R.string.nutrition_kcal_per_serving, MenuFormat.kcal(o.kcal))).filter { it.isNotEmpty() }.joinToString(" · "),
                            onClick = { onPick(o) },
                        )
                    }
            }
        }
    }
}

/**
 * "Repetir o almoço de terça em": the meal and the days of the week that receive it (RF-ALI-CARDAPIO-010), as the web. The
 * meal starts as the same one; into another meal, the same day also counts.
 */
@Composable
private fun RepeatMealSheet(s: MenuMealViewModel.State, busy: Boolean, onClose: () -> Unit, onRepeat: (List<LocalDate>, Meal) -> Unit) {
    val res = LocalContext.current.resources
    var target by remember { mutableStateOf(s.meal.meal) }
    val days = MenuRules.weekDays(MenuRules.mondayOf(s.meal.date)).filter { it != s.meal.date || target != s.meal.meal }
    var marked by remember { mutableStateOf(listOf<LocalDate>()) }
    val picked = marked.filter { it in days }
    MfpSheet(
        onDismiss = onClose,
        title = stringResource(R.string.menu_repeat_meal_in, MenuFormat.mealInText(res, s.meal.meal), MenuFormat.weekdayInText(s.meal.date)),
        closeLabel = stringResource(R.string.common_close),
        busy = busy,
    ) {
        Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            MfpPickerField(
                label = stringResource(R.string.nutrition_meal),
                value = target.wire,
                options = Meal.entries.map { it.wire to MenuFormat.mealName(res, it) },
                onPick = { Meal.of(it)?.let { m -> target = m } },
                closeLabel = stringResource(R.string.common_close),
            )
            days.forEach { d ->
                MfpCheckbox(MenuFormat.dayLong(res, d), d in picked, { on -> marked = if (on) (marked + d).sorted() else marked - d })
            }
            val n = maxOf(1, picked.size)
            MfpButton(
                stringResource(if (picked.size <= 1) R.string.menu_repeat_in_days else R.string.menu_repeat_in_days_plural, n.toString()),
                { onRepeat(picked, target) },
                Modifier.fillMaxWidth(),
                enabled = picked.isNotEmpty(),
                busy = busy,
            )
        }
    }
}
