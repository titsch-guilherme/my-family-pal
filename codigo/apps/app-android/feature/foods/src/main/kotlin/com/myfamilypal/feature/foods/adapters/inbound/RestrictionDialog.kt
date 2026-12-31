package com.myfamilypal.feature.foods.adapters.inbound

import android.content.res.Resources
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.common.nutrition.NutritionNames
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import com.myfamilypal.feature.foods.domain.RestrictionConflict

/** The items about to be logged, [total] of them, and the ones with something the member avoids. */
data class RestrictionWarning(val avoids: DietaryRestrictions, val conflicts: List<RestrictionConflict>, val total: Int)

internal object RestrictionFormat {
    /** Why an allergen is avoided: "intolerância à lactose", or the allergen itself when no restriction names it. */
    fun restrictionOf(avoids: DietaryRestrictions, allergen: String): String =
        avoids.restrictions.firstNotNullOfOrNull { id -> NutritionNames.restrictions.firstOrNull { it.id == id && allergen in it.allergens } }
            ?.let { FoodsFormat.lower(it.name()) } ?: FoodsFormat.lower(FoodsFormat.allergenName(allergen))

    /** "Contém leite: atenção à intolerância à lactose de Guilherme", "Não combina com a dieta vegana de Marina". */
    fun reasons(res: Resources, avoids: DietaryRestrictions, conflict: RestrictionConflict, memberName: String): List<String> =
        conflict.allergens.map { res.getString(R.string.nutrition_restriction_warning, FoodsFormat.lower(FoodsFormat.allergenName(it)), restrictionOf(avoids, it), memberName) } +
            listOfNotNull(
                conflict.diet?.let { res.getString(R.string.diary_diet_warning, FoodsFormat.lower(FoodsFormat.dietName(it)), memberName) },
                if (conflict.gone) res.getString(R.string.diary_restrictions_unchecked_title, memberName) else null,
            )
}

/**
 * RN-ALI-DIARIO-012: the warning before logging, which does not block. One item says the reason in the title (prototype
 * AdicionarAlimento `aviso`); several get a single warning with each item in conflict (`avisoVarios`, Diario `avisoPlanejado`).
 */
@Composable
internal fun RestrictionDialog(warning: RestrictionWarning, memberName: String, onConfirm: () -> Unit, onDismiss: () -> Unit) {
    val res = LocalContext.current.resources
    val conflicts = warning.conflicts
    if (warning.total == 1) {
        val only = conflicts.single()
        MfpDialog(
            title = RestrictionFormat.reasons(res, warning.avoids, only, memberName).joinToString(". "),
            body = when {
                only.gone -> stringResource(R.string.diary_dish_gone_confirm, only.name)
                only.allergens.isEmpty() -> stringResource(R.string.add_food_restriction_confirm_diet)
                else -> stringResource(R.string.add_food_restriction_confirm, only.name, FoodsFormat.lower(FoodsFormat.joinNames(only.allergens.map(FoodsFormat::allergenName))))
            },
            confirm = stringResource(R.string.nutrition_log),
            dismiss = stringResource(R.string.common_cancel),
            onConfirm = onConfirm,
            onDismiss = onDismiss,
        )
        return
    }
    val c = MfpTheme.colors
    MfpDialog(
        title = if (conflicts.size == 1) stringResource(R.string.add_food_restriction_list_title_one) else stringResource(R.string.add_food_restriction_list_title, conflicts.size.toString()),
        confirm = stringResource(R.string.nutrition_log),
        dismiss = stringResource(R.string.common_cancel),
        onConfirm = onConfirm,
        onDismiss = onDismiss,
    ) {
        val text = MaterialTheme.typography.bodyMedium
        // sx-warn: the list scrolls past 40% of the screen, so the question and the buttons are always in sight.
        Column(Modifier.heightIn(max = (LocalConfiguration.current.screenHeightDp * 0.4f).dp).verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            conflicts.forEach { item ->
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text(item.name, style = text.copy(fontSize = 15.sp, lineHeight = 20.25.sp, fontWeight = FontWeight.Bold), color = c.textPrimary)
                    RestrictionFormat.reasons(res, warning.avoids, item, memberName).forEach { Text(it, style = text.copy(fontSize = 14.sp, lineHeight = 19.6.sp), color = c.textSecondary) }
                }
            }
        }
        // mfp-dialog__body, below the list as the prototype draws it.
        Text(stringResource(R.string.add_food_restriction_list_confirm, warning.total.toString()), style = text.copy(fontSize = 15.sp, lineHeight = 22.5.sp), color = c.textSecondary)
    }
}
