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
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.MenuConflict
import com.myfamilypal.feature.foods.domain.MenuWarning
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

    /** Whose restrictions were not read, or null when all of them were (RN-ALI-RESTRICAO-006). */
    fun unread(res: Resources, warning: MenuWarning): String? = when {
        warning.unreadAll -> res.getString(R.string.menu_restrictions_unread_all)
        warning.unread.isEmpty() -> null
        else -> res.getString(if (warning.unread.size == 1) R.string.menu_restrictions_unread else R.string.menu_restrictions_unread_many, FoodsFormat.joinNames(warning.unread))
    }

    /** Why an item may not suit [meal]: a recipe of other meals, then what each person avoids. Without the final period, as the other reasons. */
    fun reasons(res: Resources, conflict: MenuConflict, meal: Meal): List<String> {
        val otherMeals = conflict.otherMeals.takeIf { it.isNotEmpty() }?.let { meals ->
            res.getString(R.string.menu_incompatible_meal, FoodsFormat.joinNames(meals.map { DiaryFormat.mealInText(res, it) }), DiaryFormat.mealInText(res, meal)).removeSuffix(".")
        }
        return listOfNotNull(otherMeals) + conflict.members.flatMap { reasons(res, it.avoids, it.conflict, it.memberName) }
    }
}

/**
 * RF-ALI-CARDAPIO-021 C07: the one question before items go into a meal of the menu, with the reason and whose it is
 * (prototype AdicionarAlimento `cardapioAviso`). It never blocks.
 */
@Composable
internal fun MenuRestrictionDialog(warning: MenuWarning, meal: Meal, onConfirm: () -> Unit, onDismiss: () -> Unit) {
    val res = LocalContext.current.resources
    val where = DiaryFormat.mealInText(res, meal)
    val unread = RestrictionFormat.unread(res, warning)
    val question = if (warning.total == 1) stringResource(R.string.add_food_use_confirm, where) else stringResource(R.string.add_food_use_list_confirm, warning.total.toString(), where)
    val use = stringResource(R.string.menu_use_anyway)
    if (warning.conflicts.isEmpty()) {
        MfpDialog(title = unread.orEmpty(), body = question, confirm = use, dismiss = stringResource(R.string.common_cancel), onConfirm = onConfirm, onDismiss = onDismiss)
        return
    }
    val body = listOfNotNull(unread, question).joinToString(" ")
    val items = warning.conflicts.map { it.name to RestrictionFormat.reasons(res, it, meal) }
    if (warning.total == 1) {
        MfpDialog(title = items.single().second.joinToString(". "), body = body, confirm = use, dismiss = stringResource(R.string.common_cancel), onConfirm = onConfirm, onDismiss = onDismiss)
    } else {
        ConflictListDialog(items, body, use, onConfirm, onDismiss)
    }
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
    ConflictListDialog(
        conflicts.map { it.name to RestrictionFormat.reasons(res, warning.avoids, it, memberName) },
        stringResource(R.string.add_food_restriction_list_confirm, warning.total.toString()),
        stringResource(R.string.nutrition_log),
        onConfirm,
        onDismiss,
    )
}

/** Each item with its reasons, and the question about all of them. */
@Composable
private fun ConflictListDialog(conflicts: List<Pair<String, List<String>>>, question: String, confirm: String, onConfirm: () -> Unit, onDismiss: () -> Unit) {
    val c = MfpTheme.colors
    MfpDialog(
        title = if (conflicts.size == 1) stringResource(R.string.add_food_restriction_list_title_one) else stringResource(R.string.add_food_restriction_list_title, conflicts.size.toString()),
        confirm = confirm,
        dismiss = stringResource(R.string.common_cancel),
        onConfirm = onConfirm,
        onDismiss = onDismiss,
    ) {
        val text = MaterialTheme.typography.bodyMedium
        // sx-warn: the list scrolls past 40% of the screen, so the question and the buttons are always in sight.
        Column(Modifier.heightIn(max = (LocalConfiguration.current.screenHeightDp * 0.4f).dp).verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            conflicts.forEach { (name, reasons) ->
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text(name, style = text.copy(fontSize = 15.sp, lineHeight = 20.25.sp, fontWeight = FontWeight.Bold), color = c.textPrimary)
                    reasons.forEach { Text(it, style = text.copy(fontSize = 14.sp, lineHeight = 19.6.sp), color = c.textSecondary) }
                }
            }
        }
        // mfp-dialog__body, below the list as the prototype draws it.
        Text(question, style = text.copy(fontSize = 15.sp, lineHeight = 22.5.sp), color = c.textSecondary)
    }
}
