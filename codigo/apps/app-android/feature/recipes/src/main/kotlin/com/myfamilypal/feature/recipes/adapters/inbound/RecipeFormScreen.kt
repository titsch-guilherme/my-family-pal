package com.myfamilypal.feature.recipes.adapters.inbound

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCheckbox
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpFieldPlace
import com.myfamilypal.core.designsystem.components.MfpFilterChip
import com.myfamilypal.core.designsystem.components.MfpFoodBadgeKind
import com.myfamilypal.core.designsystem.components.MfpFoodItem
import com.myfamilypal.core.designsystem.components.MfpFoodMacro
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpMacro
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpShortFieldRow
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.components.mfpFieldPlace
import com.myfamilypal.core.designsystem.components.mfpShowAtEach
import com.myfamilypal.core.designsystem.components.rememberMfpChoice
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.FoodUnits
import com.myfamilypal.feature.recipes.R
import com.myfamilypal.feature.recipes.adapters.inbound.RecipeFormViewModel.Step
import com.myfamilypal.feature.recipes.domain.FoodDetail
import com.myfamilypal.feature.recipes.domain.FormField
import com.myfamilypal.feature.recipes.domain.Macros
import com.myfamilypal.feature.recipes.domain.MealGroup
import com.myfamilypal.feature.recipes.domain.RecipeIngredient
import com.myfamilypal.feature.recipes.domain.RecipeRules
import kotlinx.coroutines.launch

/**
 * Nova receita / Editar receita (RF-ALI-RECEITA-003, -004, -006, -008): prototype Receitas, states `criar`, `editar`
 * and `ingrediente`. Values per serving come from the ingredients as they are added (no field to type them, RF-006 C02).
 */
@Composable
fun RecipeFormRoute(recipeId: String?, viewModel: RecipeFormViewModel = hiltViewModel()) {
    LaunchedEffect(recipeId) { viewModel.load(recipeId) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    RecipeFormScreen(recipeId, state, busy, error, snackbar, viewModel)
}

@Composable
internal fun RecipeFormScreen(recipeId: String?, state: Load<RecipeFormViewModel.State>, busy: Boolean, error: String?, snackbar: SnackbarHostState, vm: RecipeFormViewModel) {
    val title = stringResource(if (recipeId != null) R.string.recipes_edit_title else R.string.recipes_new_recipe_title)
    val s = (state as? Load.Ready)?.value
    when {
        s == null -> RecipesFrame(title, snackbar) {
            if (state is Load.Failed) RecipesLoadError(vm::retry) else RecipesLoading(RecipesShape.Item)
        }
        !s.context.canEdit -> RecipesFrame(title, snackbar) {
            MfpEmptyState(title = stringResource(R.string.foods_error_adult_required), module = MfpModule.Alimentacao)
        }
        s.step == Step.Search -> IngredientSearch(s, snackbar, vm)
        s.step is Step.Quantity -> IngredientQuantity(s, s.step, snackbar, vm)
        else -> FormStep(title, s, busy, error, snackbar, vm)
    }
}

@Composable
private fun fieldText(field: FormField) = when (field) {
    FormField.Name -> stringResource(R.string.recipes_name_required)
    FormField.Meals -> stringResource(R.string.recipes_pick_one_meal)
    FormField.Servings -> stringResource(R.string.recipes_servings_invalid)
    FormField.PrepMinutes -> stringResource(R.string.recipes_prep_invalid)
    FormField.Ingredients -> stringResource(R.string.recipes_add_one_ingredient)
}

@Composable
private fun FormStep(title: String, s: RecipeFormViewModel.State, busy: Boolean, error: String?, snackbar: SnackbarHostState, vm: RecipeFormViewModel) {
    val res = LocalContext.current.resources
    val form = s.form
    val errors = s.errors
    @Composable fun shown(field: FormField) = if (s.showErrors && field in errors) fieldText(field) else null
    // The first field to correct may be far above the button (DIV-1163): a text field gets the focus, a list is scrolled to.
    val scope = rememberCoroutineScope()
    val focusManager = LocalFocusManager.current
    val places = remember { listOf(FormField.Name, FormField.Servings, FormField.PrepMinutes).associateWith { MfpFieldPlace() } }
    val lists = remember { listOf(FormField.Meals, FormField.Ingredients).associateWith { BringIntoViewRequester() } }
    var attempt by remember { mutableIntStateOf(0) }
    val save = {
        attempt++
        vm.save()
        FormField.entries.firstOrNull { it in errors }?.let { field ->
            places[field]?.let { scope.launch { it.show() } }
            lists[field]?.let {
                // Nothing to type in there; and the message of the ingredients only has a place in the next frame.
                focusManager.clearFocus()
                scope.launch {
                    withFrameNanos { }
                    it.bringIntoView()
                }
            }
        }
    }
    RecipesFrame(
        title = title,
        snackbar = snackbar,
        onBack = vm::cancel,
        gap = 12.dp,
        dock = {
            // sx-dock: only the save button (back cancels); from 600 dp it sits at the end, at least 280 dp wide.
            MfpActionDock {
                MfpButton(stringResource(if (s.recipeId != null) R.string.recipes_save_changes else R.string.recipes_save), { save() }, Modifier.widthIn(min = 280.dp), busy = busy)
            }
        },
    ) {
        if (error != null) MfpBanner(commandErrorText(error), Modifier.mfpShowAtEach(attempt), tone = MfpTone.Danger)
        // RF-ALI-RECEITA-004 C02 (RN-ALI-RECEITA-006): the menus that use it keep the values; generating again uses the new version.
        // The banners sit above the form's stack, 16 dp from it (the page gap), not the 12 of the fields.
        if (s.menuWeeks.isNotEmpty()) MfpBanner(stringResource(R.string.recipes_in_menu_edit_note, RecipesFormat.weeksText(res, s.menuWeeks)), Modifier.padding(bottom = 4.dp), tone = MfpTone.Info)
        MfpField(label = stringResource(R.string.nutrition_name), value = form.name, onValueChange = { v -> vm.change { it.copy(name = v) } }, Modifier.mfpFieldPlace(places.getValue(FormField.Name)), maxLength = 80, error = shown(FormField.Name))
        // sx-fieldset: the legend in the field label style, the checkboxes and the help, 8 dp apart.
        Column(Modifier.bringIntoViewRequester(lists.getValue(FormField.Meals)), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(stringResource(R.string.recipes_meals_question), style = MaterialTheme.typography.labelLarge.copy(fontSize = 13.sp, fontWeight = FontWeight.Bold), color = MfpTheme.colors.textPrimary)
            // The checkbox rows keep their 48 dp targets; the prototype's 44 dp label rows sit 4 dp higher (mfp-checkbox).
            Column(Modifier.trimVertical(top = 4.dp, bottom = 2.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                MealGroup.entries.forEach { g -> MfpCheckbox(RecipesFormat.groupName(res, g), g in form.groups, { vm.toggleGroup(g) }) }
            }
            val mealsError = shown(FormField.Meals)
            Text(
                mealsError ?: stringResource(R.string.recipes_meals_hint),
                if (mealsError != null) Modifier.semantics { liveRegion = LiveRegionMode.Polite } else Modifier,
                style = MaterialTheme.typography.bodySmall.copy(lineHeight = 17.4.sp),
                color = if (mealsError != null) MfpTheme.colors.dangerFg else MfpTheme.colors.textSecondary,
            )
        }
        // sx-fields: stacked on the phone, side by side from 600 dp, 16 dp apart.
        val servingsField: @Composable (Modifier) -> Unit = { m ->
            MfpField(label = stringResource(R.string.recipes_yield_field), value = form.servings, onValueChange = { v -> vm.change { it.copy(servings = v) } }, m.mfpFieldPlace(places.getValue(FormField.Servings)), kind = MfpFieldKind.Integer, error = shown(FormField.Servings))
        }
        val prepField: @Composable (Modifier) -> Unit = { m ->
            MfpField(
                label = stringResource(R.string.recipes_prep_time), value = form.prepMinutes, onValueChange = { v -> vm.change { it.copy(prepMinutes = v) } }, m.mfpFieldPlace(places.getValue(FormField.PrepMinutes)),
                kind = MfpFieldKind.Integer, unit = "min", optionalLabel = stringResource(R.string.nutrition_optional), error = shown(FormField.PrepMinutes),
            )
        }
        if (mfpCompactWindow()) {
            Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                servingsField(Modifier.fillMaxWidth())
                prepField(Modifier.fillMaxWidth())
            }
        } else {
            Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                servingsField(Modifier.weight(1f))
                prepField(Modifier.weight(1f))
            }
        }
        GroupHeading(stringResource(R.string.recipes_ingredients))
        if (form.ingredients.isNotEmpty()) {
            // mfp-list: bordered items 8 dp apart.
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                form.ingredients.forEach { i ->
                    MfpListItem(
                        title = i.name,
                        meta = RecipesFormat.ingredientMeta(res, i),
                        trailing = { Text("${RecipesFormat.kcal(i.values.kcal)} kcal", color = MfpTheme.colors.textSecondary, fontSize = 14.sp) },
                        onClick = { vm.editIngredient(i) },
                    )
                }
            }
        }
        shown(FormField.Ingredients)?.let { Text(it, Modifier.bringIntoViewRequester(lists.getValue(FormField.Ingredients)).semantics { liveRegion = LiveRegionMode.Polite }, color = MfpTheme.colors.dangerFg, fontSize = 13.sp) }
        MfpButton(stringResource(R.string.recipes_add_ingredient), vm::openSearch, Modifier.fillMaxWidth(), style = MfpButtonStyle.Secondary, icon = RecipeIcons.Plus)
        val servings = form.servings.trim().toIntOrNull()
        if (servings != null && servings in 1..50 && form.ingredients.isNotEmpty()) {
            CaloriePanel(RecipeRules.perServing(form.ingredients, servings), stringResource(R.string.recipes_calculated), split = false)
        }
        MfpField(
            label = stringResource(R.string.recipes_instructions), value = form.instructions, onValueChange = { v -> vm.change { it.copy(instructions = v) } },
            kind = MfpFieldKind.LongText, maxLength = 4000, placeholder = stringResource(R.string.recipes_instructions_placeholder), optionalLabel = stringResource(R.string.nutrition_optional),
        )
    }
}

/* ------------------------------------------------------------------------------------------ ingredient */

@Composable
private fun foodMacros(m: Macros) = listOf(
    MfpFoodMacro(stringResource(R.string.foods_carbs_short, RecipesFormat.grams(m.carbsG)), MfpMacro.Kind.Carboidrato),
    MfpFoodMacro(stringResource(R.string.foods_protein_short, RecipesFormat.grams(m.proteinG)), MfpMacro.Kind.Proteina),
    MfpFoodMacro(stringResource(R.string.foods_fat_short, RecipesFormat.grams(m.fatG)), MfpMacro.Kind.Gordura),
)

@Composable
private fun sourceName(family: Boolean) = stringResource(if (family) R.string.recipes_family_catalog else R.string.foods_base_catalog)

@Composable
private fun IngredientSearch(s: RecipeFormViewModel.State, snackbar: SnackbarHostState, vm: RecipeFormViewModel) {
    val res = LocalContext.current.resources
    BackHandler { vm.stepBack() }
    val verified = stringResource(R.string.foods_verified)
    RecipesFrame(stringResource(R.string.recipes_choose_ingredient), snackbar, onBack = vm::stepBack) {
        val placeholder = stringResource(R.string.foods_search_placeholder)
        MfpField(label = placeholder, value = s.searchText, onValueChange = vm::setSearchText, placeholder = placeholder, kind = MfpFieldKind.Search, leadingIcon = RecipeIcons.Search, hideLabel = true)
        MfpFilterChip(stringResource(R.string.add_food_barcode), selected = false, onClick = vm::scanIngredient, Modifier.trimVertical(top = 4.dp, bottom = 4.dp), icon = RecipeIcons.Barcode, action = true)
        when (val r = s.foods) {
            null -> Unit
            Load.Loading -> RecipesLoading(RecipesShape.List, stringResource(R.string.recipes_ingredients))
            is Load.Failed -> RecipesLoadError(null) { vm.setSearchText(s.searchText) }
            is Load.Ready -> if (r.value.isEmpty()) {
                MfpEmptyState(
                    title = stringResource(R.string.add_food_nothing_found, s.searchText.trim()),
                    body = stringResource(R.string.add_food_nothing_found_body),
                    icon = RecipeIcons.Search,
                    module = MfpModule.Alimentacao,
                    actions = { MfpButton(stringResource(R.string.foods_create_food), vm::createFood) },
                )
            } else {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    r.value.forEach { f ->
                        MfpFoodItem(
                            name = f.name,
                            meta = stringResource(R.string.recipes_food_line, sourceName(f.family), RecipesFormat.amount(res, f.baseAmount, f.liquid, 0), RecipesFormat.kcal(f.perDefault.kcal)),
                            macros = foodMacros(f.perDefault),
                            badges = if (f.verified) listOf(MfpFoodBadgeKind.Verified to verified) else emptyList(),
                            onClick = { vm.chooseFood(f.foodId) },
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun IngredientQuantity(s: RecipeFormViewModel.State, step: Step.Quantity, snackbar: SnackbarHostState, vm: RecipeFormViewModel) {
    BackHandler { vm.stepBack() }
    val title = stringResource(R.string.recipes_ingredient)
    when (val f = s.food) {
        is Load.Ready -> QuantityForm(title, f.value, step.editing, s.form.ingredients.any { it.foodId == step.foodId && it.foodId != step.editing?.foodId }, snackbar, vm)
        else -> RecipesFrame(title, snackbar, onBack = vm::stepBack) {
            if (f is Load.Failed) RecipesLoadError(null) { vm.chooseFood(step.foodId, step.editing) } else RecipesLoading(RecipesShape.Item, title)
        }
    }
}

@Composable
private fun QuantityForm(title: String, food: FoodDetail, editing: RecipeIngredient?, duplicate: Boolean, snackbar: SnackbarHostState, vm: RecipeFormViewModel) {
    val res = LocalContext.current.resources
    val measures = remember(food) { RecipesFormat.ingredientMeasures(food) }
    val preferred = editing?.measureId ?: food.defaultMeasureId ?: if (food.liquid) "milliliter" else "gram"
    // In the unit of the preferences: grams of a plain measure are typed in oz (RN-ALI-ALIMENTO-011).
    val us = FoodUnits.us
    val initialQuantity = remember(food, us) { editing?.let { RecipesFormat.fieldQuantity(FoodUnits.typedQuantity(it.quantity, it.measureId)) }.orEmpty() }
    var measureId by retain(food) { mutableStateOf(if (measures.any { it.measureId == preferred }) preferred else measures.first().measureId) }
    var quantity by retain(food) { mutableStateOf(initialQuantity) }
    // When the account's choice arrives with the screen open, a number typed in grams would become ounces; a cup is the same in both units.
    var typedIn by retain(food) { mutableStateOf(us) }
    if (typedIn != us) {
        typedIn = us
        if (FoodUnits.plain(measureId)) quantity = if (measureId == editing?.measureId) initialQuantity else ""
    }
    var tried by retain(food) { mutableStateOf(false) }
    // An ingredient without calories does not help with any target (RN-ALI-RECEITA-014).
    val canFlex = food.per100.kcal > 0
    var flexible by retain(food) { mutableStateOf(editing?.flexible == true) }
    val measure = measures.first { it.measureId == measureId }
    val typed = RecipeRules.parseQuantity(quantity)
    // What was not typed again stays exactly as kept, without the rounding of the field.
    val q = if (typed != null && editing != null && quantity == initialQuantity && measureId == editing.measureId) editing.quantity else typed?.let { FoodUnits.storedQuantity(it, measureId) }?.takeIf { it <= RecipeRules.MAX_QUANTITY }
    val computed = q?.let { RecipeRules.ingredientValues(food, measure, it) }
    val verified = stringResource(R.string.foods_verified)
    val done = {
        tried = true
        if (q != null && computed != null && !duplicate) {
            vm.doneIngredient(RecipeIngredient(food.foodId, food.name, q, computed.second, measureId, measure.name ?: measure.kind, computed.first, food.liquid, food.allergens, canFlex && flexible))
        }
    }
    RecipesFrame(
        title = title,
        snackbar = snackbar,
        onBack = vm::stepBack,
        gap = 12.dp,
        dock = {
            // sx-dock: from 600 dp the buttons sit at the end, the primary at least 280 dp wide.
            MfpActionDock {
                if (editing != null) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        MfpButton(stringResource(R.string.recipes_remove_ingredient), vm::removeIngredient, style = MfpButtonStyle.Text)
                        MfpButton(stringResource(R.string.recipes_save_changes), { done() }, Modifier.weight(1f))
                    }
                } else {
                    MfpButton(stringResource(R.string.nutrition_add), { done() }, Modifier.widthIn(min = 280.dp))
                }
            }
        },
    ) {
        MfpFoodItem(
            name = food.name,
            meta = stringResource(R.string.recipes_food_line, sourceName(food.family), RecipesFormat.amount(res, 100.0, food.liquid, 0), RecipesFormat.kcal(food.per100.kcal)),
            macros = foodMacros(food.per100),
            badges = if (food.verified) listOf(MfpFoodBadgeKind.Verified to verified) else emptyList(),
        )
        if (duplicate) MfpBanner(stringResource(R.string.recipes_duplicate_ingredient), tone = MfpTone.Danger)
        // sx-qty: the amount in 120 dp, the measure in the rest, 12 dp apart.
        val howMuch = stringResource(R.string.add_food_how_much)
        val measureLabel = stringResource(R.string.nutrition_measure)
        val options = measures.map { it.measureId to RecipesFormat.measureOption(res, it, food.liquid) }
        MfpShortFieldRow(howMuch to null, measureLabel to options.firstOrNull { it.first == measureId }?.second, narrow = { short ->
            MfpField(
                label = howMuch, value = quantity, onValueChange = { quantity = it }, short,
                kind = MfpFieldKind.Decimal, error = if (tried && q == null) stringResource(if (typed != null) R.string.add_food_quantity_too_large else R.string.add_food_quantity_invalid) else null,
            )
        }, wide = { rest -> PickerField(measureLabel, measureId, options, { measureId = it }, rest) })
        if (computed != null) {
            val v = computed.second
            Note(
                stringResource(
                    R.string.recipes_ingredient_values,
                    RecipesFormat.amount(res, computed.first, food.liquid), RecipesFormat.kcal(v.kcal), RecipesFormat.num(v.carbsG, 0), RecipesFormat.num(v.proteinG, 0), RecipesFormat.num(v.fatG, 0),
                ),
            )
        }
        if (canFlex) {
            MfpCheckbox(stringResource(R.string.recipes_flexible_quantity), flexible, { flexible = it }, description = stringResource(R.string.recipes_flexible_quantity_hint))
        }
    }
}

/** A choice field: read-only field that opens a sheet with the options. */
@Composable
internal fun PickerField(label: String, value: String, options: List<Pair<String, String>>, onPick: (String) -> Unit, modifier: Modifier = Modifier) {
    var open by retain { mutableStateOf(false) }
    val choosing = rememberMfpChoice(value)
    val shown = options.firstOrNull { it.first == value }?.second.orEmpty()
    Box(modifier) {
        // Drawn as the prototype's select: an editable-looking field with no chevron.
        MfpField(label = label, value = shown, onValueChange = {}, readOnly = true, select = true)
        // Covers the field so a tap opens the options (the field itself is read-only); it hides the field from the
        // screen reader, so it says the name and the value itself.
        Box(Modifier.matchParentSize().clickable(interactionSource = null, indication = null, role = Role.DropdownList) { open = true }
            .semantics { contentDescription = if (shown.isEmpty()) label else "$label: $shown" })
    }
    if (open) {
        MfpSheet(onDismiss = { open = false }, title = label, closeLabel = stringResource(R.string.common_close)) {
            options.forEach { (id, name) ->
                MfpListItem(title = name, selected = id == value, onClick = {
                    choosing()
                    onPick(id)
                    open = false
                })
            }
        }
    }
}
