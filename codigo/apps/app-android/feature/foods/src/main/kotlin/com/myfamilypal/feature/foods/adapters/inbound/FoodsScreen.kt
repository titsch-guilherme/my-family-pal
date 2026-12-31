package com.myfamilypal.feature.foods.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.SnackbarHostState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpFilterChip
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpFab
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpFoodBadgeKind
import com.myfamilypal.core.designsystem.components.MfpFoodItem
import com.myfamilypal.core.designsystem.components.MfpFoodMacro
import com.myfamilypal.core.designsystem.components.MfpMacro
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.FoodSummary

/** Category chips of the list, as in the approved prototype (DEC-071). */
internal val CATEGORY_CHIPS = listOf("bread-and-bakery", "fruits", "dairy", "poultry", "beverages")

/** Alimentos (RF-ALI-ALIMENTO-001, -012, -015): prototype Alimentos, states `lista` and `vazioFamilia`. */
@Composable
fun FoodsRoute(viewModel: FoodsListViewModel = hiltViewModel()) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val opening by viewModel.opening.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    ShowNotice(viewModel::takeNotice, snackbar)
    val navigator = LocalMfpNavigator.current
    FoodsScreen(
        state = state,
        opening = opening,
        snackbar = snackbar,
        onText = viewModel::setText,
        onCategory = viewModel::setCategory,
        onOpen = { navigator.navigate(MfpRoute.FoodDetail(it)) },
        onCreate = { navigator.navigate(MfpRoute.FoodCreate) },
        onBarcode = { navigator.navigate(MfpRoute.FoodBarcode) },
        onMore = viewModel::loadMore,
        onRetry = viewModel::retry,
    )
}

@Composable
internal fun FoodsScreen(
    state: Load<FoodsListViewModel.State>,
    opening: FoodsListViewModel.Opening,
    snackbar: SnackbarHostState,
    onText: (String) -> Unit,
    onCategory: (String) -> Unit,
    onOpen: (String) -> Unit,
    onCreate: () -> Unit,
    onBarcode: () -> Unit = {},
    onMore: () -> Unit,
    onRetry: () -> Unit,
) {
    val ready = (state as? Load.Ready)?.value
    val canEdit = ready?.context?.canEdit == true
    val addLabel = stringResource(R.string.nutrition_add)
    FoodsFrame(
        title = stringResource(R.string.foods_title),
        snackbar = snackbar,
        overline = stringResource(R.string.nav_nutrition),
        back = false,
        large = true,
        gap = 16.dp,
        actions = { ShoppingListButton() },
        fab = if (canEdit && ready?.emptyFamily == false) ({ MfpFab(addLabel, onCreate) }) else null,
    ) {
        SectionNav()
        if (state is Load.Failed) {
            FoodsLoadError(onRetry)
        } else {
            // The search and the categories are there from the first load; what the user asks meanwhile is kept.
            SearchControls(ready?.text ?: opening.text, ready?.category ?: opening.category, categories = ready?.emptyFamily != true, onText, onCategory, onBarcode)
            if (ready == null || ready.results is Load.Loading) FoodsLoading() else ListBody(ready, onOpen, onCreate, onBarcode, onMore, onRetry)
        }
    }
}

@Composable
private fun SearchControls(text: String, category: String, categories: Boolean, onText: (String) -> Unit, onCategory: (String) -> Unit, onBarcode: () -> Unit) {
    val placeholder = stringResource(R.string.foods_search_placeholder)
    MfpField(label = placeholder, value = text, onValueChange = onText, placeholder = placeholder, kind = MfpFieldKind.Search, leadingIcon = FoodIcons.Search, hideLabel = true)
    if (categories) {
        // RF-ALI-ALIMENTO-002: the reader from the list (prototype Alimentos; the web's `mfp-nutri-chips`).
        FlowRow(Modifier.fillMaxWidth().chipRows()) {
            MfpFilterChip(stringResource(R.string.add_food_scan_title), selected = false, onClick = onBarcode, icon = FoodIcons.Barcode, action = true)
        }
        val label = stringResource(R.string.foods_category)
        FlowRow(
            Modifier.fillMaxWidth().chipRows().semantics { contentDescription = label }.selectableGroup(),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            MfpFilterChip(stringResource(R.string.foods_all), selected = category.isEmpty(), onClick = { onCategory("") }, radio = true, check = false)
            CATEGORY_CHIPS.forEach { id -> MfpFilterChip(FoodsFormat.categoryName(id), selected = category == id, onClick = { onCategory(id) }, radio = true, check = false) }
        }
    }
}

@Composable
private fun ListBody(
    s: FoodsListViewModel.State,
    onOpen: (String) -> Unit,
    onCreate: () -> Unit,
    onBarcode: () -> Unit,
    onMore: () -> Unit,
    onRetry: () -> Unit,
) {
    when (val r = s.results) {
        Load.Loading -> Unit
        is Load.Failed -> FoodsLoadError(onRetry)
        is Load.Ready -> {
            val items = r.value.items
            val create: (@Composable () -> Unit)? = if (s.context.canEdit) ({ MfpButton(stringResource(R.string.foods_create_food), onCreate, Modifier.fillMaxWidth()) }) else null
            when {
                s.emptyFamily -> MfpEmptyState(
                    title = stringResource(R.string.foods_empty_family_title),
                    body = stringResource(R.string.foods_empty_family_body),
                    icon = FoodIcons.Leaf,
                    module = MfpModule.Alimentacao,
                    // Prototype Alimentos `vazioFamilia`: the barcode reader is the empty state's second action, not a chip.
                    actions = {
                        create?.invoke()
                        MfpButton(stringResource(R.string.add_food_scan_title), onBarcode, Modifier.fillMaxWidth(), style = MfpButtonStyle.Outline)
                    },
                )
                items.isEmpty() -> MfpEmptyState(
                    title = if (s.searching) stringResource(R.string.add_food_nothing_found, s.text.trim()) else stringResource(R.string.foods_empty),
                    body = if (s.context.canEdit) stringResource(R.string.add_food_nothing_found_body) else null,
                    icon = FoodIcons.Search,
                    module = MfpModule.Alimentacao,
                    actions = create?.let { { it() } },
                )
                else -> {
                    val family = r.value.family
                    val base = r.value.base
                    if (family.isNotEmpty()) {
                        NutriGroup(stringResource(R.string.foods_from_family_count, family.size.toString()))
                        FoodStack(family, s.favorites, onOpen)
                    }
                    if (base.isNotEmpty()) {
                        NutriGroup(stringResource(R.string.foods_base_catalog))
                        FoodStack(base, s.favorites, onOpen)
                    }
                    if (r.value.nextCursor != null) {
                        MfpButton(stringResource(R.string.foods_load_more), onMore, Modifier.fillMaxWidth(), style = MfpButtonStyle.Outline, busy = r.value.loadingMore)
                    }
                }
            }
        }
    }
}

@Composable
private fun FoodStack(items: List<FoodSummary>, favorites: Set<String>, onOpen: (String) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        items.forEach { item -> FoodRow(item, favorite = item.foodId in favorites) { onOpen(item.foodId) } }
    }
}

@Composable
internal fun FoodRow(item: FoodSummary, favorite: Boolean = false, onClick: () -> Unit) {
    val verified = stringResource(R.string.foods_verified)
    val favoriteLabel = stringResource(R.string.nutrition_favorite)
    MfpFoodItem(
        name = item.name,
        meta = foodMeta(item),
        macros = foodMacros(item),
        badges = listOfNotNull(
            if (item.verified) MfpFoodBadgeKind.Verified to verified else null,
            if (favorite) MfpFoodBadgeKind.Favorite to favoriteLabel else null,
        ),
        onClick = onClick,
    )
}

/** Whole grams on the list line, as the prototype draws it ("G 0 g"); fiber when the food informs it. */
@Composable
internal fun foodMacros(item: FoodSummary): List<MfpFoodMacro> {
    val m = item.perDefault
    val fiber = item.nutrients["fiber"]
    return listOfNotNull(
        MfpFoodMacro(stringResource(R.string.foods_carbs_short, FoodsFormat.num(m.carbsG, 0)), MfpMacro.Kind.Carboidrato),
        MfpFoodMacro(stringResource(R.string.foods_protein_short, FoodsFormat.num(m.proteinG, 0)), MfpMacro.Kind.Proteina),
        MfpFoodMacro(stringResource(R.string.foods_fat_short, FoodsFormat.num(m.fatG, 0)), MfpMacro.Kind.Gordura),
        fiber?.takeIf { it > 0 }?.let { MfpFoodMacro("${FoodsFormat.nutrientName("fiber")} ${FoodsFormat.num(it, 0)} ${FoodsFormat.nutrientUnit("fiber")}") },
    )
}

/** "1 unidade · 40 g · 120 kcal", or "100 g · 61 kcal" without a measure. */
@Composable
internal fun foodMeta(item: FoodSummary): String {
    val res = LocalContext.current.resources
    val total = FoodsFormat.amount(res, item.baseAmount, item.liquid)
    val kcal = FoodsFormat.num(item.perDefault.kcal, 0)
    val measure = item.defaultMeasure ?: return "$total · $kcal kcal"
    val line = stringResource(R.string.foods_measure_line, FoodsFormat.num(item.defaultQuantity ?: 1.0, 2), FoodsFormat.defaultMeasureName(res, measure))
    return stringResource(R.string.foods_item_meta, line, total, kcal)
}
