package com.myfamilypal.feature.foods.adapters.inbound

import android.content.res.Resources
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.SnackbarHostState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpList
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpShowAtEach
import com.myfamilypal.core.navigation.FoodUnits
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.DailyFood
import com.myfamilypal.feature.foods.domain.DailyFoods

// Alimentos do dia a dia (RF-ALI-MACRO-013, RN-ALI-MACRO-017): what a member with a target eats every day outside the
// menu's meals, which the menu takes off the target. Prototype MetaNutricional, state `diaADia`; "Adicionar alimento"
// chooses the food and its amount in two steps, as in a composite food.

/** "2 alimentos · 191 kcal por dia" on the target screen; nothing without foods. */
@Composable
internal fun dailyFoodsMeta(daily: DailyFoods?): String? {
    if (daily == null || daily.items.isEmpty()) return null
    val kcal = DiaryFormat.kcal(daily.totals.kcal)
    return if (daily.items.size == 1) stringResource(R.string.targets_daily_foods_one, kcal) else stringResource(R.string.targets_daily_foods_count, daily.items.size.toString(), kcal)
}

/** "1 xícara (210 g) · 73 kcal · alimento composto", "30 g · 118 kcal". */
private fun itemMeta(res: Resources, food: DailyFood): String {
    val measured = DiaryFormat.quantityText(res, food.quantity, food.measureName)
    val size = if (FoodUnits.plain(food.measureName)) measured else res.getString(R.string.foods_composite_serving, measured, FoodUnits.baseAmount(res, food.baseAmount, food.liquid))
    return listOfNotNull(size, "${DiaryFormat.kcal(food.values.kcal)} kcal", if (food.composite) res.getString(R.string.targets_composite_food) else null).joinToString(" · ")
}

@Composable
fun DailyFoodsRoute(memberId: String, viewModel: DailyFoodsViewModel = hiltViewModel()) {
    LaunchedEffect(memberId) { viewModel.load(memberId, onlyThisMember = true) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val picking by viewModel.picker.state.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    val navigator = LocalMfpNavigator.current
    CollectEffects(viewModel.effects, snackbar)
    // C03: without a target there is nothing to take the foods off, so the screen gives way to the target.
    val noTarget = (state as? Load.Ready)?.value?.data?.targets.let { state is Load.Ready && it == null }
    LaunchedEffect(noTarget) { if (noTarget) navigator.back() }
    if (noTarget) return
    val errorText = error?.let { commandErrorText(it) }
    picking?.let { step ->
        val title = stringResource(R.string.add_food_title)
        FoodPickerScreens(step, viewModel.picker, title, duplicates = emptySet(), snackbar, searchTitle = title, error = errorText, busy = busy, onDone = viewModel::chosen)
        return
    }
    val res = LocalContext.current.resources
    MemberFrame(stringResource(R.string.targets_daily_foods), state, snackbar, viewModel::retry, named = true) { s ->
        val daily = s.data.dailyFoods
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Panel {
                Note(if (s.self) stringResource(R.string.targets_daily_foods_note) else stringResource(R.string.targets_daily_foods_note_of, s.memberName))
                Column(Modifier.semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite }) {
                    BigCalories(daily?.totals?.kcal ?: 0.0, stringResource(R.string.targets_kcal_per_day))
                }
            }
            if (!daily?.items.isNullOrEmpty()) {
                MfpList {
                    daily.items.forEach { food ->
                        MfpListItem(
                            title = food.name,
                            meta = itemMeta(res, food),
                            trailing = { MfpIconButton(FoodIcons.Trash, stringResource(R.string.foods_remove_ingredient, food.name), { viewModel.remove(food.foodId) }) },
                        )
                    }
                }
            }
            errorText?.let { MfpBanner(it, Modifier.mfpShowAtEach(), tone = MfpTone.Danger) }
            MfpButton(stringResource(R.string.add_food_title), viewModel::add, Modifier.fillMaxWidth(), style = MfpButtonStyle.Secondary, icon = FoodIcons.Plus)
        }
    }
}
