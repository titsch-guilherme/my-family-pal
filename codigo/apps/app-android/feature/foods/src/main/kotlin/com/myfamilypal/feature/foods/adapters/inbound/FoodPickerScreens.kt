package com.myfamilypal.feature.foods.adapters.inbound

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.width
import androidx.compose.material3.SnackbarHostState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.components.MfpShortFieldRow
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpFilterChip
import com.myfamilypal.core.designsystem.components.MfpFoodBadgeKind
import com.myfamilypal.core.designsystem.components.MfpFoodItem
import com.myfamilypal.core.designsystem.components.MfpFoodMacro
import com.myfamilypal.core.designsystem.components.MfpMacro
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.navigation.FoodUnits
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.CompositeRules
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodIngredient
import com.myfamilypal.feature.foods.domain.FoodSource
import com.myfamilypal.feature.foods.domain.Macros

/**
 * The two steps of [FoodPicker], as the ingredient of a recipe (Receitas, `ingrediente`). [duplicates]: foods already
 * chosen, refused with a message. [searchTitle] and [title]: the name of each step. [onBarcode]: offers "Código de
 * barras" beside the search (RF-ALI-ALIMENTO-022); without it only the name finds a food.
 */
@Composable
internal fun FoodPickerScreens(state: FoodPicker.State, picker: FoodPicker, title: String, duplicates: Set<String>, snackbar: SnackbarHostState, searchTitle: String = stringResource(R.string.recipes_choose_ingredient), error: String? = null, busy: Boolean = false, onBarcode: (() -> Unit)? = null, onDone: (FoodIngredient) -> Unit) {
    BackHandler { picker.back() }
    if (state.foodId == null) {
        SearchStep(state.search, searchTitle, picker, snackbar, onBarcode)
        return
    }
    when (val food = state.food) {
        is Load.Ready -> QuantityStep(food.value, title, food.value.foodId in duplicates, picker, snackbar, error, busy, onDone)
        else -> FoodsFrame(title, snackbar, onBack = picker::back) {
            if (food is Load.Failed) FoodsLoadError { picker.choose(state.foodId) } else FoodsLoading()
        }
    }
}

@Composable
private fun SearchStep(search: FoodPicker.Search, title: String, picker: FoodPicker, snackbar: SnackbarHostState, onBarcode: (() -> Unit)?) {
    val res = LocalContext.current.resources
    FoodsFrame(title, snackbar, onBack = picker::back) {
        val placeholder = stringResource(R.string.foods_search_placeholder)
        MfpField(placeholder, search.text, picker::setText, placeholder = placeholder, kind = MfpFieldKind.Search, leadingIcon = FoodIcons.Search, hideLabel = true)
        if (onBarcode != null) MfpFilterChip(stringResource(R.string.add_food_barcode), selected = false, onClick = onBarcode, Modifier.chipRows(), icon = FoodIcons.Barcode, action = true)
        when (val r = search.results) {
            null -> Unit
            Load.Loading -> FoodsLoading()
            is Load.Failed -> FoodsLoadError(picker::retrySearch)
            is Load.Ready -> if (r.value.isEmpty()) {
                MfpEmptyState(title = stringResource(R.string.add_food_nothing_found, search.text.trim()), icon = FoodIcons.Search, module = MfpModule.Alimentacao)
            } else {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    r.value.forEach { f ->
                        PickedFood(f.name, f.source, f.verified, FoodsFormat.amount(res, f.baseAmount, f.liquid), f.perDefault) { picker.choose(f.foodId) }
                    }
                }
            }
        }
    }
}

/** "Da família · 100 mL · 62 kcal", with the macros and the verified badge. */
@Composable
private fun PickedFood(name: String, source: FoodSource, verified: Boolean, size: String, values: Macros, onClick: (() -> Unit)? = null) {
    val from = stringResource(if (source == FoodSource.Family) R.string.recipes_family_catalog else R.string.foods_base_catalog)
    MfpFoodItem(
        name = name,
        meta = stringResource(R.string.recipes_food_line, from, size, FoodsFormat.num(values.kcal, 0)),
        macros = listOf(
            MfpFoodMacro(stringResource(R.string.foods_carbs_short, FoodsFormat.num(values.carbsG, 0)), MfpMacro.Kind.Carboidrato),
            MfpFoodMacro(stringResource(R.string.foods_protein_short, FoodsFormat.num(values.proteinG, 0)), MfpMacro.Kind.Proteina),
            MfpFoodMacro(stringResource(R.string.foods_fat_short, FoodsFormat.num(values.fatG, 0)), MfpMacro.Kind.Gordura),
        ),
        badges = if (verified) listOf(MfpFoodBadgeKind.Verified to stringResource(R.string.foods_verified)) else emptyList(),
        onClick = onClick,
    )
}

@Composable
private fun QuantityStep(food: FoodDetail, title: String, duplicate: Boolean, picker: FoodPicker, snackbar: SnackbarHostState, error: String?, busy: Boolean, onDone: (FoodIngredient) -> Unit) {
    val res = LocalContext.current.resources
    val measures = DiaryFormat.recordableMeasures(food)
    var measureId by rememberSaveable(food.foodId) { mutableStateOf(food.defaultMeasureId ?: if (food.liquid) "milliliter" else "gram") }
    var quantity by rememberSaveable(food.foodId) { mutableStateOf("") }
    var tried by rememberSaveable(food.foodId) { mutableStateOf(false) }
    val measure = measures.firstOrNull { it.measureId == measureId } ?: measures.first()
    // A slice or a serving is the same in both units.
    OnUnitsChange(FoodUnits.us) { if (FoodUnits.plain(measure.measureId)) quantity = "" }
    // Grams and milliliters are typed in oz and fl oz in US, and kept in g and mL (RN-ALI-ALIMENTO-011).
    val typed = DiaryFormat.parseQuantity(quantity)?.let { FoodUnits.storedQuantity(it, measure.measureId) }
    val ingredient = typed?.let { CompositeRules.ingredient(food, measure, it) }
    val mainLabel = stringResource(R.string.common_main_action)
    FoodsFrame(
        title = title,
        snackbar = snackbar,
        onBack = picker::back,
        gap = 12.dp,
        dock = {
            MfpActionDock(Modifier.semantics { contentDescription = mainLabel }, nutri = true) {
                MfpButton(stringResource(R.string.nutrition_add), {
                    tried = true
                    if (ingredient != null && !duplicate) onDone(ingredient)
                }, large = true, busy = busy)
            }
        },
    ) {
        PickedFood(food.name, food.source, food.verified, FoodsFormat.basis(food.liquid), food.per100)
        if (error != null) MfpBanner(error, tone = MfpTone.Danger)
        if (duplicate) MfpBanner(stringResource(R.string.foods_duplicate_ingredient), tone = MfpTone.Danger)
        val howMuch = stringResource(R.string.add_food_how_much)
        val measureLabel = stringResource(R.string.nutrition_measure)
        val options = measures.map { it.measureId to DiaryFormat.measureOption(res, it, food.liquid) }
        MfpShortFieldRow(howMuch to null, measureLabel to options.firstOrNull { it.first == measure.measureId }?.second, narrow = { short ->
            MfpField(
                howMuch, quantity, { quantity = it }, short,
                kind = MfpFieldKind.Decimal, error = if (tried && typed == null) stringResource(R.string.add_food_quantity_invalid) else null,
            )
        }, wide = { rest -> PickerField(measureLabel, measure.measureId, options, { measureId = it }, rest) })
        if (ingredient != null) {
            val v = ingredient.values
            Note(
                stringResource(
                    R.string.recipes_ingredient_values,
                    FoodsFormat.amount(res, ingredient.baseAmount, food.liquid), FoodsFormat.num(v.kcal, 0), FoodsFormat.num(v.carbsG, 0), FoodsFormat.num(v.proteinG, 0), FoodsFormat.num(v.fatG, 0),
                ),
            )
        }
    }
}
