package com.myfamilypal.feature.menu.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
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
import androidx.compose.runtime.retain.retain
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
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
import com.myfamilypal.core.designsystem.components.mfpShowAtEach
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.rememberDestinationScrollState
import com.myfamilypal.feature.menu.R
import com.myfamilypal.feature.menu.domain.Dish
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuRules
import java.text.Normalizer
import java.time.LocalDate

// Adjust a meal of the menu (prototype Cardapio, states refeicao, refeicaoFlexivel, trocarReceita and duplicarRefeicao), as the web's MealPage:
// change the serving and the flexible ingredients of one person at a time, seeing the effect on their day, swap the dish,
// repeat it on other days or leave it empty.

private enum class MealSheet { Swap, Repeat }

@Composable
fun MenuMealRoute(date: String, meal: String, viewModel: MenuMealViewModel = hiltViewModel()) {
    LaunchedEffect(date, meal) { viewModel.load(date, meal) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val empty by viewModel.empty.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    val title = stringResource(R.string.menu_adjust_meal)
    when (val s = state) {
        Load.Loading -> MenuFrame(title, snackbar) { MenuLoading(MenuShape.Meal) }
        is Load.Failed -> MenuFrame(title, snackbar) { MenuLoadError(viewModel::retry) }
        is Load.Ready -> {
            val v = s.value
            val none = empty
            if (v == null && none != null) {
                EmptyMeal(none, viewModel, snackbar)
            } else if (v == null) {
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
    val previewing by vm.previewing.collectAsStateWithLifecycle()
    val error by vm.error.collectAsStateWithLifecycle()
    val confirm by vm.confirm.collectAsStateWithLifecycle()
    var sheet by rememberSaveable { mutableStateOf<MealSheet?>(null) }
    val scroll = rememberDestinationScrollState()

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
                    enabled = !previewing,
                    busy = busy,
                    large = true,
                )
            }
        },
        scroll = scroll,
    ) {
        Column {
            Text(s.shown.recipeName, Modifier.semantics { heading() }, color = MfpTheme.colors.textPrimary, style = MaterialTheme.typography.headlineSmall)
            Note("${MenuFormat.dayLong(res, s.meal.date)} · ${MenuFormat.mealName(res, s.meal.meal)} · ${perServingText(s.shown)}")
        }
        error?.let { MfpBanner(commandErrorText(it), Modifier.mfpShowAtEach(), tone = MfpTone.Danger) }
        // The page shows the allergen conflicts, as the recipe detail (prototype Cardapio, `refeicao`); a diet conflict is
        // asked when the recipe is swapped in (RF-ALI-CARDAPIO-004 C03, RF-ALI-RESTRICAO-004 C04).
        val allergens = MenuRules.conflicts(s.info, s.restrictions, MenuFormat::restrictionFor).filterIsInstance<MenuRules.Conflict.Allergen>()
        conflictTexts(allergens, s.context).forEach { MfpBanner("$it.", tone = MfpTone.Warning, icon = MenuIcons.Warning) }
        if (s.unread.isNotEmpty()) {
            MfpBanner(
                MenuFormat.unreadText(res, s.unread), tone = MfpTone.Warning, icon = MenuIcons.Warning,
                actions = { MfpButton(stringResource(R.string.common_retry), vm::retryRestrictions, style = MfpButtonStyle.Text, busy = s.readingRestrictions) },
            )
        }
        PeopleChips(s.context.copy(members = s.people), s.member.memberId, vm::select)
        // Another person starts over: what was being typed, or announced, was about the one before.
        key(s.member.memberId) {
            DayImpact(s, Modifier.stayInSight(scroll))
            AmountBars(s, previewing, onChange = { vm.setPortion(s.member.memberId, it) }, onBack = vm::backToCalculated)
        }
        MfpList {
            SheetAction(null, stringResource(R.string.menu_swap_recipe)) { vm.loadDishes(); sheet = MealSheet.Swap }
            SheetAction(null, stringResource(R.string.menu_repeat_other_days)) { sheet = MealSheet.Repeat }
            SheetAction(null, stringResource(R.string.menu_leave_empty), onClick = vm::clear)
        }
    }

    when (sheet) {
        MealSheet.Swap -> {
            val dishes by vm.dishes.collectAsStateWithLifecycle()
            DishSheet(stringResource(R.string.menu_choose_recipe), s.meal.meal, dishes, onClose = { sheet = null }) { dish ->
                sheet = null
                vm.pick(dish)
            }
        }
        MealSheet.Repeat -> RepeatMealSheet(s, busy, onClose = { sheet = null }) { dates, meal -> vm.repeat(dates, meal) { sheet = null } }
        null -> Unit
    }
    confirm?.let { ConfirmDish(it, s.meal.meal, s.context, vm) }
}

/** A meal without a dish: opens on the choice of one, which goes into the menu at once (RF-ALI-CARDAPIO-019 C03). */
@Composable
private fun EmptyMeal(s: MenuMealViewModel.Empty, vm: MenuMealViewModel, snackbar: SnackbarHostState) {
    val res = LocalContext.current.resources
    val busy by vm.busy.collectAsStateWithLifecycle()
    val error by vm.error.collectAsStateWithLifecycle()
    val confirm by vm.confirm.collectAsStateWithLifecycle()
    val dishes by vm.dishes.collectAsStateWithLifecycle()
    var open by rememberSaveable { mutableStateOf(true) }
    val choose = stringResource(R.string.menu_choose_recipe)
    MenuFrame(stringResource(R.string.menu_adjust_meal), snackbar, gap = 12.dp) {
        Note("${MenuFormat.dayLong(res, s.slot.date)} · ${MenuFormat.mealName(res, s.slot.meal)}")
        error?.let { MfpBanner(commandErrorText(it), Modifier.mfpShowAtEach(), tone = MfpTone.Danger) }
        MfpEmptyState(title = stringResource(R.string.menu_no_meal), module = MfpModule.Alimentacao, actions = { MfpButton(choose, { vm.loadDishes(); open = true }, busy = busy) })
    }
    if (open) {
        DishSheet(choose, s.slot.meal, dishes, onClose = { open = false }) { dish ->
            open = false
            vm.pick(dish)
        }
    }
    confirm?.let { ConfirmDish(it, s.slot.meal, s.context, vm) }
}

/** A dish of other meals or with a restriction of someone at the table asks first (RF-ALI-CARDAPIO-004 C03, RF-ALI-RESTRICAO-004 C04). */
@Composable
private fun ConfirmDish(c: MenuMealViewModel.Confirm, meal: Meal, context: MenuContext, vm: MenuMealViewModel) {
    val res = LocalContext.current.resources
    val reasons = listOfNotNull(
        c.otherMeals?.let { stringResource(R.string.menu_incompatible_meal, it.joinToString(", ") { m -> MenuFormat.mealInText(res, m) }, MenuFormat.mealInText(res, meal)) },
    ) + conflictTexts(c.conflicts, context) + listOfNotNull(c.unread.takeIf { it.isNotEmpty() }?.let { MenuFormat.unreadText(res, it) })
    MfpDialog(
        title = stringResource(R.string.menu_incompatible_title, c.dish.name, MenuFormat.mealInText(res, meal)),
        // Each reason is a sentence: the catalog ends some with a period and some without it.
        // Without the family's list there is nobody to name, and the question goes alone.
        body = reasons.takeIf { it.isNotEmpty() }?.joinToString(" ") { if (it.endsWith(".")) it else "$it." },
        confirm = stringResource(R.string.menu_use_anyway),
        dismiss = stringResource(R.string.common_cancel),
        onConfirm = vm::confirmPick,
        onDismiss = vm::cancelPick,
    )
}

/** RN-ALI-RESTRICAO-006: "Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme". */
@Composable
private fun conflictTexts(conflicts: List<MenuRules.Conflict>, context: MenuContext): List<String> = conflicts.map { c ->
    when (c) {
        is MenuRules.Conflict.Allergen -> {
            val name = context.members.firstOrNull { it.memberId == c.memberId }?.displayName ?: c.memberId
            val allergen = MenuFormat.allergenName(c.allergen)
            val what = if (c.sources.isNotEmpty()) "$allergen (${c.sources.joinToString(", ")})" else allergen
            stringResource(R.string.nutrition_restriction_warning, what, c.restriction?.let(MenuFormat::restrictionName) ?: allergen, name)
        }
        is MenuRules.Conflict.Diet -> {
            val name = context.members.firstOrNull { it.memberId == c.memberId }?.displayName ?: c.memberId
            stringResource(R.string.diary_diet_warning, MenuFormat.dietName(c.diet), name)
        }
        is MenuRules.Conflict.Unnamed -> "${MenuFormat.restrictionCodeName(c.code)}.".replaceFirstChar { it.uppercase() }
    }
}

/**
 * "Repetir o almoço de terça em": the meal and the days of the week that receive it (RF-ALI-CARDAPIO-010), as the web. The
 * meal starts as the same one; into another meal, the same day also counts.
 */
@Composable
private fun RepeatMealSheet(s: MenuMealViewModel.State, busy: Boolean, onClose: () -> Unit, onRepeat: (List<LocalDate>, Meal) -> Unit) {
    val res = LocalContext.current.resources
    var target by retain { mutableStateOf(s.meal.meal) }
    val days = MenuRules.weekDays(MenuRules.mondayOf(s.meal.date)).filter { it != s.meal.date || target != s.meal.meal }
    var marked by retain { mutableStateOf(listOf<LocalDate>()) }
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
