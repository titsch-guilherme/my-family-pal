package com.myfamilypal.feature.foods.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCheckbox
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.designsystem.theme.cssLineBox
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.CompositeRules
import com.myfamilypal.feature.foods.domain.FieldError
import com.myfamilypal.feature.foods.domain.FoodForm
import com.myfamilypal.feature.foods.domain.MenuMealGroup

/**
 * "Pelos ingredientes" (RF-ALI-ALIMENTO-018): the ingredients, the name of the serving they add up to, its values and,
 * in a new food, the meals of the generated menu. Prototype Alimentos, state `criarComposto`.
 */
@Composable
internal fun CompositeFields(form: FoodForm, editing: Boolean, servingNameError: FieldError?, servingNameModifier: Modifier, onEdit: ((FoodForm) -> FoodForm) -> Unit, onAddIngredient: () -> Unit) {
    val res = LocalContext.current.resources
    val serving = CompositeRules.serving(form.ingredients)
    val amount = FoodsFormat.amount(serving.amount, "g")
    FormGroup(stringResource(R.string.recipes_ingredients))
    if (form.ingredients.isNotEmpty()) {
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            form.ingredients.forEach { i ->
                val quantity = "${FoodsFormat.num(i.quantity, 2)} ${DiaryFormat.measureLabel(res, i.measureName, i.quantity)}"
                MfpListItem(
                    title = i.name,
                    meta = "$quantity · ${FoodsFormat.num(i.values.kcal, 0)} kcal",
                    trailing = { MfpIconButton(FoodIcons.Trash, stringResource(R.string.foods_remove_ingredient, i.name), { onEdit { f -> f.copy(ingredients = f.ingredients - i) } }) },
                )
            }
        }
    }
    MfpButton(stringResource(R.string.recipes_add_ingredient), onAddIngredient, Modifier.fillMaxWidth(), style = MfpButtonStyle.Secondary, icon = FoodIcons.Plus)
    MfpField(
        stringResource(R.string.foods_serving_name),
        form.servingName,
        { v -> onEdit { it.copy(servingName = v) } },
        servingNameModifier,
        help = if (form.ingredients.isNotEmpty()) stringResource(R.string.foods_composite_serving_help, amount) else null,
        error = errorText(servingNameError),
        maxLength = 40,
    )
    if (form.ingredients.isNotEmpty()) {
        val label = stringResource(R.string.nutrition_calories)
        Panel(Modifier.semantics { contentDescription = label; liveRegion = LiveRegionMode.Polite }) {
            Note(stringResource(R.string.foods_composite_serving, form.servingName.trim().ifEmpty { stringResource(R.string.nutrition_serving) }, amount))
            Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                // sx-big: Fraunces 600 34/1.1, the unit in DM Sans 500 14.
                Text(
                    FoodsFormat.num(serving.values.kcal, 0),
                    Modifier.cssLineBox(37.4.sp),
                    style = MaterialTheme.typography.displayLarge.copy(fontSize = 34.sp, lineHeight = 37.4.sp, fontFeatureSettings = "tnum"),
                    color = MfpTheme.colors.textPrimary,
                )
                Text("kcal", Modifier.padding(bottom = 5.dp), color = MfpTheme.colors.textSecondary, fontSize = 14.sp, fontWeight = FontWeight.Medium)
            }
            Note(stringResource(R.string.foods_macros_line, FoodsFormat.num(serving.values.carbsG, 0), FoodsFormat.num(serving.values.proteinG, 0), FoodsFormat.num(serving.values.fatG, 0)))
        }
    }
    // An existing food has its own screen for this ("No cardápio", RF-ALI-ALIMENTO-019).
    if (!editing) {
        FormGroup(stringResource(R.string.foods_menu_meals))
        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            MenuMealGroup.entries.forEach { g ->
                MfpCheckbox(FoodsFormat.menuGroupName(res, g), g in form.menuGroups, { on -> onEdit { it.copy(menuGroups = if (on) it.menuGroups + g else it.menuGroups - g) } })
            }
        }
    }
}
