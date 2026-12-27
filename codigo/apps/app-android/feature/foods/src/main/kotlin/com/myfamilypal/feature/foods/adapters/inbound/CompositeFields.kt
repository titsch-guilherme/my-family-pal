package com.myfamilypal.feature.foods.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCheckbox
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.CompositeRules
import com.myfamilypal.feature.foods.domain.FieldError
import com.myfamilypal.feature.foods.domain.FoodForm
import com.myfamilypal.feature.foods.domain.FormField
import com.myfamilypal.feature.foods.domain.MenuMealGroup

/**
 * "Pelos ingredientes" (RF-ALI-ALIMENTO-018, -021): the ingredients, how many servings they make, the name of one, its
 * values and, in a new food, the meals of the generated menu. Prototype Alimentos, states `criarComposto`,
 * `criarCompostoPorcoes` and `criarCompostoErro`.
 */
@Composable
internal fun CompositeFields(form: FoodForm, editing: Boolean, errors: Map<FormField, FieldError>, at: (FormField) -> Modifier, onEdit: ((FoodForm) -> FoodForm) -> Unit, onAddIngredient: () -> Unit) {
    val res = LocalContext.current.resources
    val servings = CompositeRules.servings(form.servings)
    val serving = CompositeRules.serving(form.ingredients, servings ?: 1)
    val amount = FoodsFormat.amount(res, serving.amount, liquid = false)
    // There is a serving to show: an invalid number of servings makes none.
    val composed = form.ingredients.isNotEmpty() && servings != null
    val servingHelp = when {
        !composed -> null
        servings == 1 -> stringResource(R.string.foods_composite_serving_help, amount)
        else -> stringResource(R.string.foods_composite_servings_help, FoodsFormat.amount(res, CompositeRules.serving(form.ingredients).amount, liquid = false), servings.toString(), amount)
    }
    NutriGroup(stringResource(R.string.recipes_ingredients))
    if (form.ingredients.isNotEmpty()) {
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            form.ingredients.forEach { i ->
                val quantity = DiaryFormat.quantityText(res, i.quantity, i.measureName)
                MfpListItem(
                    title = i.name,
                    meta = "$quantity · ${FoodsFormat.num(i.values.kcal, 0)} kcal",
                    trailing = { MfpIconButton(FoodIcons.Trash, stringResource(R.string.foods_remove_ingredient, i.name), { onEdit { f -> f.copy(ingredients = f.ingredients - i) } }) },
                )
            }
        }
    }
    MfpButton(stringResource(R.string.recipes_add_ingredient), onAddIngredient, Modifier.fillMaxWidth(), style = MfpButtonStyle.Secondary, icon = FoodIcons.Plus)
    FieldGrid(
        {
            MfpField(
                stringResource(R.string.recipes_yield_field),
                form.servings,
                { v -> onEdit { it.copy(servings = v) } },
                at(FormField.Servings),
                kind = MfpFieldKind.Integer,
                error = errorText(errors[FormField.Servings]),
            )
        },
        {
            MfpField(
                stringResource(R.string.foods_serving_name),
                form.servingName,
                { v -> onEdit { it.copy(servingName = v) } },
                at(FormField.ServingName),
                help = servingHelp,
                error = errorText(errors[FormField.ServingName]),
                maxLength = 40,
            )
        },
    )
    if (composed) {
        // Read as one text when an ingredient changes the sum: serving, calories and macros.
        Panel(Modifier.semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite }) {
            Note(stringResource(R.string.foods_composite_serving, form.servingName.trim().ifEmpty { stringResource(R.string.nutrition_serving) }, amount))
            BigCalories(serving.values.kcal)
            Note(stringResource(R.string.foods_macros_line, FoodsFormat.num(serving.values.carbsG, 0), FoodsFormat.num(serving.values.proteinG, 0), FoodsFormat.num(serving.values.fatG, 0)))
        }
    }
    // An existing food has its own screen for this ("No cardápio", RF-ALI-ALIMENTO-019).
    if (!editing) {
        NutriGroup(stringResource(R.string.foods_menu_meals))
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            MenuMealGroup.entries.forEach { g ->
                MfpCheckbox(FoodsFormat.menuGroupName(res, g), g in form.menuGroups, { on -> onEdit { it.copy(menuGroups = if (on) it.menuGroups + g else it.menuGroups - g) } })
            }
        }
    }
}
