package com.myfamilypal.feature.foods.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.SnackbarHostState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.common.nutrition.NutritionNames
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpSegmentedControl
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.FieldError
import com.myfamilypal.feature.foods.domain.FoodForm
import com.myfamilypal.feature.foods.domain.FoodRules
import com.myfamilypal.feature.foods.domain.FormField
import com.myfamilypal.feature.foods.domain.Macros

/** Optional nutrients offered by the form, as in the prototype; on edit, also the ones the food already informs. */
private val FORM_NUTRIENTS = listOf("fiber", "sugars", "sodium")

/**
 * Cadastrar / editar alimento (RF-ALI-ALIMENTO-005, -006, -011, -012, -016): values per 100 g / 100 mL or per label
 * serving, solid or liquid; blank calories are computed from the macros (4/4/9). Prototype Alimentos, states `criar`
 * and `criarPorcao`.
 */
@Composable
fun FoodFormRoute(foodId: String?, viewModel: FoodFormViewModel = hiltViewModel(), barcode: String? = null) {
    LaunchedEffect(foodId) { viewModel.load(foodId, barcode) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    FoodFormScreen(foodId != null, state, busy, error, snackbar, viewModel::edit, viewModel::save)
}

@Composable
internal fun FoodFormScreen(
    editing: Boolean,
    state: Load<FoodFormViewModel.Content>,
    busy: Boolean,
    error: ActionError?,
    snackbar: SnackbarHostState,
    onEdit: ((FoodForm) -> FoodForm) -> Unit,
    onSave: () -> FormField?,
) {
    val focus = remember { FormField.entries.associateWith { FocusRequester() } }
    val mainLabel = stringResource(R.string.common_main_action)
    val save = { onSave()?.let { field -> runCatching { focus.getValue(field).requestFocus() } } }
    FoodsFrame(
        title = stringResource(if (editing) R.string.foods_edit_food else R.string.foods_create_food),
        snackbar = snackbar,
        gap = 12.dp,
        maxWidth = 560.dp,
        dock = if (state is Load.Ready) ({
            MfpActionDock(Modifier.semantics { contentDescription = mainLabel }) {
                MfpButton(stringResource(R.string.common_save), { save() }, large = true, busy = busy)
            }
        }) else null,
    ) {
        when (state) {
            Load.Loading -> FoodsLoading()
            is Load.Failed -> FoodsLoadError(null)
            is Load.Ready -> FormBody(state.value, error, focus, onEdit)
        }
    }
    val barcodeTaken = error?.code == "barcode-in-family"
    LaunchedEffect(barcodeTaken) { if (barcodeTaken) runCatching { focus.getValue(FormField.Barcode).requestFocus() } }
}

@Composable
private fun errorText(error: FieldError?): String? = when (error) {
    FieldError.Name -> stringResource(R.string.foods_error_name_required)
    FieldError.Required -> stringResource(R.string.foods_error_macro_required)
    FieldError.MacrosOver100 -> stringResource(R.string.foods_error_macros_over100)
    FieldError.Positive -> stringResource(R.string.foods_error_positive)
    FieldError.Barcode -> stringResource(R.string.foods_error_barcode)
    null -> null
}

@Composable
private fun FormBody(c: FoodFormViewModel.Content, error: ActionError?, focus: Map<FormField, FocusRequester>, onEdit: ((FoodForm) -> FoodForm) -> Unit) {
    val form = c.form
    val errors = c.shownErrors
    val barcodeTaken = error?.code == "barcode-in-family"
    val unit = FoodsFormat.unit(form.liquid)
    val optional = stringResource(R.string.nutrition_optional)
    fun Modifier.at(field: FormField) = this.focusRequester(focus.getValue(field))

    if (error != null && !barcodeTaken) MfpBanner(commandErrorText(error), tone = MfpTone.Danger)

    val name = @Composable {
        MfpField(stringResource(R.string.nutrition_name), form.name, { v -> onEdit { it.copy(name = v) } }, Modifier.at(FormField.Name), error = errorText(errors[FormField.Name]), maxLength = 80)
    }
    val barcode = @Composable {
        if (!c.editing) {
            MfpField(
                stringResource(R.string.add_food_barcode),
                form.barcode,
                { v -> onEdit { it.copy(barcode = v) } },
                Modifier.at(FormField.Barcode),
                optionalLabel = if (form.perServing) null else optional,
                kind = MfpFieldKind.Integer,
                error = if (barcodeTaken) stringResource(R.string.foods_error_barcode_taken) else errorText(errors[FormField.Barcode]),
            )
        }
    }
    val basis = @Composable {
        if (!c.editing) {
            MfpSegmentedControl(
                label = stringResource(R.string.foods_how_to_enter),
                options = listOf(stringResource(R.string.foods_per100g), stringResource(R.string.foods_per_label_serving)),
                selected = if (form.perServing) 1 else 0,
                onSelect = { i -> onEdit { it.copy(perServing = i == 1) } },
                // Natural width, as the prototype's three ways of entering (`criar`).
                inline = true,
            )
        }
    }
    val macros = @Composable {
        MacroPair(
            { MacroField(stringResource(R.string.nutrition_calories), "kcal", form.kcal, errors[FormField.Kcal], Modifier.at(FormField.Kcal)) { v -> onEdit { it.copy(kcal = v) } } },
            { MacroField(stringResource(R.string.nutrition_carbs), "g", form.carbsG, errors[FormField.CarbsG], Modifier.at(FormField.CarbsG)) { v -> onEdit { it.copy(carbsG = v) } } },
        )
        MacroPair(
            { MacroField(stringResource(R.string.nutrition_protein), "g", form.proteinG, errors[FormField.ProteinG], Modifier.at(FormField.ProteinG)) { v -> onEdit { it.copy(proteinG = v) } } },
            { MacroField(stringResource(R.string.nutrition_fat), "g", form.fatG, errors[FormField.FatG], Modifier.at(FormField.FatG)) { v -> onEdit { it.copy(fatG = v) } } },
        )
    }

    if (form.perServing) {
        name()
        barcode()
        basis()
        MacroPair(
            {
                MacroField(stringResource(R.string.foods_label_serving), unit, form.servingAmount, errors[FormField.ServingAmount], Modifier.at(FormField.ServingAmount)) { v ->
                    onEdit { it.copy(servingAmount = v) }
                }
            },
            {
                MfpField(stringResource(R.string.foods_serving_name), form.servingName, { v -> onEdit { it.copy(servingName = v) } }, optionalLabel = optional, maxLength = 40)
            },
        )
        macros()
        storedPreview(form, unit)?.let { Note(it) }
    } else {
        name()
        PickerField(
            label = stringResource(R.string.foods_category),
            value = form.category,
            options = listOf("" to "") + NutritionNames.categories.map { it.id to FoodsFormat.categoryName(it.id) },
            onPick = { v -> onEdit { it.copy(category = v) } },
        )
        basis()
        if (!c.editing) {
            MfpSegmentedControl(
                label = stringResource(R.string.foods_unit_label),
                options = listOf(stringResource(R.string.foods_solid), stringResource(R.string.foods_liquid)),
                selected = if (form.liquid) 1 else 0,
                onSelect = { i -> onEdit { it.copy(liquid = i == 1) } },
            )
        }
        macros()
        NutriGroup(stringResource(R.string.foods_other_nutrients_optional))
        val extra = (FORM_NUTRIENTS + c.initial.nutrients.keys).distinct()
        extra.chunked(2).forEach { pair ->
            MacroPair(
                { NutrientField(pair[0], form, optional, onEdit) },
                pair.getOrNull(1)?.let { id -> @Composable { NutrientField(id, form, optional, onEdit) } },
            )
        }
        barcode()
    }
}

@Composable
private fun NutrientField(id: String, form: FoodForm, optional: String, onEdit: ((FoodForm) -> FoodForm) -> Unit) {
    MfpField(
        FoodsFormat.nutrientName(id),
        form.nutrients[id].orEmpty(),
        { v -> onEdit { it.copy(nutrients = it.nutrients + (id to v)) } },
        optionalLabel = optional,
        unit = FoodsFormat.nutrientUnit(id),
        kind = MfpFieldKind.Decimal,
    )
}

@Composable
private fun MacroField(label: String, unit: String, value: String, error: FieldError?, modifier: Modifier, onChange: (String) -> Unit) {
    MfpField(label, value, onChange, modifier, unit = unit, kind = MfpFieldKind.Decimal, error = errorText(error))
}

/** Two fields (mfp-nutri-fields): one column with gap 16 on a compact window, side by side from 600 dp. */
@Composable
private fun MacroPair(first: @Composable () -> Unit, second: (@Composable () -> Unit)?) {
    if (mfpCompactWindow()) {
        Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            first()
            second?.invoke()
        }
        return
    }
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        androidx.compose.foundation.layout.Box(Modifier.weight(1f)) { first() }
        androidx.compose.foundation.layout.Box(Modifier.weight(1f)) { second?.invoke() }
    }
}

/** "O app guarda por 100 g (217 kcal) e cria a medida “fatia = 30 g”." while the serving values are valid. */
@Composable
private fun storedPreview(form: FoodForm, unit: String): String? {
    val serving = FoodRules.parseDecimal(form.servingAmount)?.takeIf { !it.isNaN() && it > 0 } ?: return null
    val carbs = FoodRules.parseDecimal(form.carbsG)?.takeUnless { it.isNaN() } ?: return null
    val protein = FoodRules.parseDecimal(form.proteinG)?.takeUnless { it.isNaN() } ?: return null
    val fat = FoodRules.parseDecimal(form.fatG)?.takeUnless { it.isNaN() } ?: return null
    val kcal = FoodRules.parseDecimal(form.kcal)?.takeUnless { it.isNaN() } ?: FoodRules.kcalFromMacros(protein, carbs, fat)
    val per100 = FoodRules.servingToPer100(Macros(kcal, protein, carbs, fat), serving)
    val measure = stringResource(R.string.foods_measure_equals, form.servingName.trim().ifEmpty { stringResource(R.string.nutrition_serving) }, FoodsFormat.amount(serving, unit))
    return stringResource(R.string.foods_stored_per100, FoodsFormat.num(per100.kcal, 0), measure)
}
