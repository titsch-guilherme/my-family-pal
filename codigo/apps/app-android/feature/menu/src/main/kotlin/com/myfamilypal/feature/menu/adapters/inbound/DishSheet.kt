package com.myfamilypal.feature.menu.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpList
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.feature.menu.R
import com.myfamilypal.feature.menu.domain.Dish
import com.myfamilypal.feature.menu.domain.Meal
import java.text.Normalizer

private fun norm(s: String) = Normalizer.normalize(s, Normalizer.Form.NFD).replace(Regex("\\p{M}"), "").lowercase()

/**
 * Everything the family can put in a meal, searchable: "Trocar a receita" and "Ver todas" (prototype Cardapio, states
 * trocarReceita and montarTodas). Any recipe of the family or food marked for the menu, the meal's own first (DEC-104 item
 * 5). [noticeOf] says on the list what the choice brings, instead of asking after it.
 */
@Composable
internal fun DishSheet(title: String, meal: Meal, dishes: Load<List<Dish>>, onClose: () -> Unit, noticeOf: ((Dish) -> String?)? = null, onPick: (Dish) -> Unit) {
    val res = LocalContext.current.resources
    var text by rememberSaveable { mutableStateOf("") }
    MfpSheet(onDismiss = onClose, title = title, closeLabel = stringResource(R.string.common_close)) {
        Stack(Modifier.padding(horizontal = 16.dp)) {
            MfpField(
                label = stringResource(R.string.menu_search_recipes),
                value = text,
                onValueChange = { text = it },
                placeholder = if (noticeOf == null) stringResource(R.string.menu_search_recipes) else null,
                leadingIcon = MenuIcons.Search,
                kind = MfpFieldKind.Search,
            )
            when (dishes) {
                Load.Loading -> MenuLoading(MenuShape.List, stringResource(R.string.nav_recipes))
                is Load.Failed -> Note(stringResource(R.string.common_load_error))
                is Load.Ready -> {
                    val q = norm(text.trim())
                    val shown = dishes.value.filter { q.length < 2 || norm(it.name).contains(q) }
                        .sortedWith(compareByDescending<Dish> { it.serves(meal) }.thenBy { it.name })
                    MfpList {
                        shown.forEach { o ->
                            val kcal = stringResource(R.string.nutrition_kcal_per_serving, MenuFormat.kcal(o.perServing.kcal))
                            val notice = noticeOf?.invoke(o)
                            MfpListItem(
                                title = o.name,
                                meta = if (noticeOf != null) kcal else listOf(o.meals.joinToString(", ") { MenuFormat.mealName(res, it) }, kcal).filter { it.isNotEmpty() }.joinToString(" · "),
                                notice = notice?.let { { DishNotice(it) } },
                                onClick = { onPick(o) },
                            )
                        }
                    }
                }
            }
        }
    }
}
