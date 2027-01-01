package com.myfamilypal.feature.foods.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.material3.SnackbarHostState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.retain.retain
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.common.nutrition.NutritionNames
import com.myfamilypal.core.designsystem.components.MfpShortFieldRow
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpCheckbox
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpList
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpShowAtEach
import com.myfamilypal.core.navigation.FoodUnits
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.FoodRules
import com.myfamilypal.feature.foods.domain.MenuMealGroup

// Medidas (RF-ALI-ALIMENTO-010 C03) and Alérgenos e dietas (RF-ALI-RESTRICAO-006) of a family food; prototype
// Alimentos, states `medidas` and `alergenos`.

@Composable
private fun FamilyFoodFrame(
    title: String,
    viewModel: FamilyFoodViewModel,
    foodId: String,
    snackbar: SnackbarHostState,
    dock: @Composable (busy: Boolean) -> Unit,
    baseAllowed: Boolean = false,
    content: @Composable (FamilyFoodViewModel.Content, ActionError?) -> Unit,
) {
    LaunchedEffect(foodId) { viewModel.load(foodId, baseAllowed) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    CollectEffects(viewModel.effects, snackbar)
    val mainLabel = stringResource(R.string.common_main_action)
    FoodsFrame(
        title = title,
        snackbar = snackbar,
        gap = 12.dp,
        dock = if (state is Load.Ready) ({ MfpActionDock(nutri = true, modifier = Modifier.semantics { contentDescription = mainLabel }) { dock(busy) } }) else null,
    ) {
        when (val s = state) {
            Load.Loading -> FoodsLoading(FoodsShape.Item)
            is Load.Failed -> FoodsLoadError(null, viewModel::retry)
            is Load.Ready -> content(s.value, error)
        }
    }
}

@Composable
fun FoodMeasuresRoute(foodId: String, viewModel: FamilyFoodViewModel = hiltViewModel()) {
    val snackbar = remember { SnackbarHostState() }
    var kind by rememberSaveable { mutableStateOf("serving") }
    // The units are a key: when the account's choice arrives with the screen open, the typed number would change its meaning.
    var equals by rememberSaveable(FoodUnits.us) { mutableStateOf("") }
    var name by rememberSaveable { mutableStateOf("") }
    var submitted by retain { mutableStateOf(false) }
    val amountFocus = remember { FocusRequester() }
    val nameFocus = remember { FocusRequester() }
    // Typed in the unit of the preferences, kept in g or mL (RN-ALI-ALIMENTO-011).
    val liquid = (viewModel.state.collectAsStateWithLifecycle().value as? Load.Ready)?.value?.food?.liquid == true
    val value = FoodRules.parseDecimal(equals)
    val amountInvalid = value == null || value.isNaN() || value <= 0
    val nameMissing = kind == "custom" && name.isBlank()
    val add = {
        submitted = true
        when {
            amountInvalid -> runCatching { amountFocus.requestFocus() }
            nameMissing -> runCatching { nameFocus.requestFocus() }
            else -> viewModel.addMeasure(kind, FoodUnits.stored(value!!, liquid), name) {
                equals = ""
                name = ""
                submitted = false
            }
        }
        Unit
    }
    FamilyFoodFrame(
        title = stringResource(R.string.foods_measures),
        viewModel = viewModel,
        foodId = foodId,
        snackbar = snackbar,
        dock = { busy -> MfpButton(stringResource(R.string.foods_add_measure), add, large = true, busy = busy) },
    ) { c, error ->
        val food = c.food
        val res = LocalContext.current.resources
        Note(stringResource(R.string.foods_measures_of, food.name))
        if (error != null) MfpBanner(commandErrorText(error), Modifier.mfpShowAtEach(), tone = MfpTone.Danger)
        val listLabel = stringResource(R.string.foods_measures)
        MfpList(Modifier.semantics { contentDescription = listLabel }) {
            food.measures.forEach { m ->
                MfpListItem(title = stringResource(R.string.foods_measure_line, "1", FoodsFormat.measureName(res, m)), meta = FoodsFormat.amount(res, m.baseAmount, food.liquid))
            }
        }
        Panel {
            PanelHeading(stringResource(R.string.foods_new_measure))
            // .mfp-nutri-qty: the measure 120 dp wide, the amount takes the rest.
            val measureLabel = stringResource(R.string.nutrition_measure)
            val equalsLabel = stringResource(R.string.foods_equals_to)
            val kinds = NutritionNames.measureKinds.map { it.id to FoodsFormat.measureKindName(res, it.id) }
            MfpShortFieldRow(measureLabel to kinds.firstOrNull { it.first == kind }?.second, equalsLabel to null, narrow = { short ->
                PickerField(measureLabel, kind, kinds, onPick = { kind = it }, short)
            }, wide = { rest ->
                Box(rest) {
                    MfpField(
                        equalsLabel,
                        equals,
                        { equals = it },
                        Modifier.focusRequester(amountFocus),
                        unit = FoodUnits.label(res, food.liquid),
                        kind = MfpFieldKind.Decimal,
                        error = if (submitted && amountInvalid) stringResource(R.string.foods_error_positive) else null,
                    )
                }
            })
            MfpField(
                stringResource(R.string.nutrition_name),
                name,
                { name = it },
                Modifier.focusRequester(nameFocus),
                optionalLabel = if (kind == "custom") null else stringResource(R.string.nutrition_optional),
                maxLength = 40,
                error = if (submitted && nameMissing) stringResource(R.string.foods_error_measure_name) else null,
            )
        }
    }
}

@Composable
fun FoodAllergensRoute(foodId: String, viewModel: FamilyFoodViewModel = hiltViewModel()) {
    val snackbar = remember { SnackbarHostState() }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val food = (state as? Load.Ready)?.value?.food
    // Starts from what the family marked once the food arrives.
    var allergens by retain(food?.foodId) { mutableStateOf(food?.allergens?.toSet() ?: emptySet()) }
    var fits by retain(food?.foodId) { mutableStateOf(food?.let { FamilyFoodViewModel.fitsDiets(it) } ?: emptySet()) }
    FamilyFoodFrame(
        title = stringResource(R.string.foods_allergens_and_diets),
        viewModel = viewModel,
        foodId = foodId,
        snackbar = snackbar,
        dock = { busy ->
            MfpButton(stringResource(R.string.common_save), {
                val conflicts = fits.filter { FamilyFoodViewModel.conflictingAllergens(it, allergens).isNotEmpty() }.toSet()
                viewModel.setAllergens(allergens, fits - conflicts)
            }, large = true, busy = busy)
        },
    ) { c, error ->
        Note(stringResource(R.string.foods_allergens_hint, c.food.name))
        if (error != null) MfpBanner(commandErrorText(error), Modifier.mfpShowAtEach(), tone = MfpTone.Danger)
        // Fieldsets of the prototype: group label, then the 44 dp boxes 12 dp apart (56 dp a row).
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            NutriGroup(stringResource(R.string.foods_contains_heading))
            FamilyFoodViewModel.ALLERGEN_IDS.forEach { id ->
                MfpCheckbox(FoodsFormat.allergenName(id), id in allergens, { on -> allergens = if (on) allergens + id else allergens - id })
            }
        }
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            NutriGroup(stringResource(R.string.foods_fits_diets))
            NutritionNames.diets.forEach { d ->
                val conflict = FamilyFoodViewModel.conflictingAllergens(d.id, allergens)
                MfpCheckbox(
                    FoodsFormat.dietName(d.id),
                    d.id in fits && conflict.isEmpty(),
                    { on -> fits = if (on) fits + d.id else fits - d.id },
                    description = if (conflict.isNotEmpty()) stringResource(R.string.foods_diet_no, FoodsFormat.joinNames(conflict.map { FoodsFormat.lower(FoodsFormat.allergenName(it)) })) else null,
                    enabled = conflict.isEmpty(),
                )
            }
        }
    }
}

/**
 * "Usar no cardápio" (RF-ALI-ALIMENTO-019; prototype Alimentos, state `refeicoes`): the meals where the generated menu
 * may suggest the food in its default measure. A base item is marked without being copied to the family.
 */
@Composable
fun FoodMenuMealsRoute(foodId: String, viewModel: FamilyFoodViewModel = hiltViewModel()) {
    val snackbar = remember { SnackbarHostState() }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val food = (state as? Load.Ready)?.value?.food
    var groups by retain(food?.foodId) { mutableStateOf(food?.menuGroups ?: emptySet()) }
    val res = LocalContext.current.resources
    FamilyFoodFrame(
        title = stringResource(R.string.foods_menu_meals_title),
        viewModel = viewModel,
        foodId = foodId,
        snackbar = snackbar,
        dock = { busy -> MfpButton(stringResource(R.string.common_save), { viewModel.setMenuMeals(groups) }, large = true, busy = busy) },
        baseAllowed = true,
    ) { c, error ->
        Note(stringResource(R.string.foods_menu_meals_hint, c.food.name))
        if (error != null) MfpBanner(commandErrorText(error), Modifier.mfpShowAtEach(), tone = MfpTone.Danger)
        NutriGroup(stringResource(R.string.foods_menu_meals))
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            MenuMealGroup.entries.forEach { g ->
                MfpCheckbox(FoodsFormat.menuGroupName(res, g), g in groups, { on -> groups = if (on) groups + g else groups - g })
            }
        }
    }
}
