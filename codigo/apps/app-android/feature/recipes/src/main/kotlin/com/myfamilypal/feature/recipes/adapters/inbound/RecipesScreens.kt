package com.myfamilypal.feature.recipes.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.common.code
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCard
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpFab
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpFilterChip
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNutritionFacts
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.recipes.R
import com.myfamilypal.feature.recipes.domain.MealGroup
import com.myfamilypal.feature.recipes.domain.MemberRestrictions
import com.myfamilypal.feature.recipes.domain.RecipeDetail
import com.myfamilypal.feature.recipes.domain.RecipeIngredient
import com.myfamilypal.feature.recipes.domain.RecipeRules
import com.myfamilypal.feature.recipes.domain.RecipeSummary
import com.myfamilypal.feature.recipes.domain.RecipesContext

/** Order of the meal chips in the prototype. */
private val CHIPS = listOf(MealGroup.LunchAndDinner, MealGroup.Breakfast, MealGroup.Snacks)

/** Receitas (RF-ALI-RECEITA-001, -010; RF-ALI-RESTRICAO-005 C02): prototype Receitas, states `lista`, `vazio` and `catalogoBase`. */
@Composable
fun RecipesRoute(viewModel: RecipesListViewModel = hiltViewModel(), meal: String? = null) {
    LaunchedEffect(meal) { viewModel.openOn(meal) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val opening by viewModel.opening.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    ShowNotice(viewModel::takeNotice, snackbar)
    val navigator = LocalMfpNavigator.current
    RecipesScreen(
        state = state,
        opening = opening,
        snackbar = snackbar,
        onText = viewModel::setText,
        onFilter = viewModel::setFilter,
        onToggleApp = viewModel::toggleApp,
        onOpen = { navigator.navigate(MfpRoute.RecipeDetail(it)) },
        onOpenApp = { navigator.navigate(MfpRoute.AppRecipeDetail(it)) },
        onCreate = { navigator.navigate(MfpRoute.RecipeCreate) },
        onRetry = viewModel::retry,
        onRetryResults = viewModel::retryResults,
    )
}

@Composable
internal fun RecipesScreen(
    state: Load<RecipesListViewModel.State>,
    opening: RecipesListViewModel.Opening,
    snackbar: SnackbarHostState,
    onText: (String) -> Unit,
    onFilter: (RecipesListViewModel.Filter?) -> Unit,
    onToggleApp: () -> Unit,
    onOpen: (String) -> Unit,
    onOpenApp: (String) -> Unit,
    onCreate: () -> Unit,
    onRetry: () -> Unit,
    onRetryResults: () -> Unit,
) {
    val s = (state as? Load.Ready)?.value
    val addLabel = stringResource(R.string.nutrition_add)
    RecipesFrame(
        title = stringResource(R.string.recipes_title),
        snackbar = snackbar,
        back = false,
        actions = { ShoppingListButton() },
        fab = if (s != null && s.context.canEdit && !s.emptyFamily && !s.fromApp) ({ MfpFab(addLabel, onCreate) }) else null,
    ) {
        SectionNav()
        when {
            state is Load.Failed -> RecipesLoadError(onRetry)
            s?.emptyFamily == true -> MfpEmptyState(
                title = stringResource(R.string.recipes_empty),
                body = stringResource(R.string.recipes_empty_body),
                icon = RecipeIcons.Leaf,
                module = MfpModule.Alimentacao,
                actions = {
                    if (s.context.canEdit) MfpButton(stringResource(R.string.add_food_create_recipe), onCreate, Modifier.fillMaxWidth())
                    MfpButton(stringResource(R.string.recipes_view_from_app), onToggleApp, Modifier.fillMaxWidth(), style = MfpButtonStyle.Outline)
                },
            )
            else -> {
                // The search and the chips are there from the first load; what the user asks meanwhile is kept.
                SearchControls(s?.asked ?: opening, onText, onFilter, onToggleApp)
                if (s == null || s.shown is Load.Loading) RecipesLoading(RecipesShape.Cards) else ListBody(s, onOpen, onOpenApp, onRetryResults)
            }
        }
    }
}

@Composable
private fun SearchControls(asked: RecipesListViewModel.Opening, onText: (String) -> Unit, onFilter: (RecipesListViewModel.Filter?) -> Unit, onToggleApp: () -> Unit) {
    val res = LocalContext.current.resources
    val placeholder = stringResource(R.string.recipes_search_placeholder)
    MfpField(label = placeholder, value = asked.text, onValueChange = onText, placeholder = placeholder, kind = MfpFieldKind.Search, leadingIcon = RecipeIcons.Search, hideLabel = true)
    val label = stringResource(R.string.recipes_meal_group)
    FlowRow(
        Modifier.fillMaxWidth().trimVertical(4.dp).semantics { contentDescription = label }.selectableGroup(),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        // Each chip keeps a 48 dp touch target around its 40 dp pill, which already makes the prototype's 8 dp row gap.
        verticalArrangement = Arrangement.spacedBy(0.dp),
    ) {
        MfpFilterChip(stringResource(R.string.recipes_all), selected = asked.filter == null && !asked.fromApp, onClick = { onFilter(null) }, radio = true)
        CHIPS.forEach { g ->
            val f = RecipesListViewModel.Filter.Group(g)
            MfpFilterChip(RecipesFormat.groupName(res, g), selected = asked.filter == f, onClick = { onFilter(f) }, radio = true)
        }
        MfpFilterChip(stringResource(R.string.recipes_favorites), selected = asked.filter == RecipesListViewModel.Filter.Favorites, onClick = { onFilter(RecipesListViewModel.Filter.Favorites) }, radio = true)
        // Not one more meal: it goes together with the meal chips, so it is a toggle beside their single choice.
        MfpFilterChip(stringResource(R.string.recipes_from_app), selected = asked.fromApp, onClick = onToggleApp)
    }
    if (asked.fromApp) Note(stringResource(R.string.recipes_from_app_note))
}

@Composable
private fun ListBody(s: RecipesListViewModel.State, onOpen: (String) -> Unit, onOpenApp: (String) -> Unit, onRetry: () -> Unit) {
    when (s.shown) {
        Load.Loading -> Unit
        is Load.Failed -> RecipesLoadError(onRetry)
        is Load.Ready -> {
            val items = if (s.fromApp) s.appItems.map { it.recipe } else s.items
            val copied = if (s.fromApp) s.appItems.filter { it.familyRecipeId != null }.map { it.recipe.recipeId }.toSet() else emptySet()
            if (items.isEmpty()) {
                MfpEmptyState(
                    title = if (s.searching) stringResource(R.string.add_food_nothing_found, s.text.trim()) else stringResource(R.string.recipes_empty),
                    icon = RecipeIcons.Search,
                    module = MfpModule.Alimentacao,
                )
            } else {
                RecipeGrid(items) { RecipeCard(it, s.excluded, s.context.displayName, inFamily = it.recipeId in copied) { if (s.fromApp) onOpenApp(it.recipeId) else onOpen(it.recipeId) } }
            }
        }
    }
}

/** "4 porções · 40 min · 620 kcal por porção". */
@Composable
internal fun summaryNote(r: RecipeSummary): String {
    val res = LocalContext.current.resources
    return listOfNotNull(
        r.servings?.let { stringResource(R.string.recipes_servings_count, it.toString()) },
        r.prepMinutes?.let { RecipesFormat.prepText(res, it) },
        stringResource(R.string.nutrition_kcal_per_serving, RecipesFormat.kcal(r.perServing.kcal)),
    ).joinToString(" · ")
}

@Composable
private fun RecipeCard(recipe: RecipeSummary, excluded: List<String>, member: String, inFamily: Boolean, onClick: () -> Unit) {
    val res = LocalContext.current.resources
    val meals = recipe.meals.takeIf { it.isNotEmpty() }?.let { stringResource(R.string.recipes_meals_line, RecipesFormat.mealsText(res, it)) }
    val m = recipe.perServing
    val macros = stringResource(R.string.recipes_macro_line, RecipesFormat.num(m.proteinG, 0), RecipesFormat.num(m.carbsG, 0), RecipesFormat.num(m.fatG, 0))
    MfpCard(Modifier.fillMaxWidth().fillMaxHeight(), onClick = onClick) {
        // The prototype's card: the title and the two notes without a gap, then the badges 10 dp below.
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Column {
                Text(recipe.name, color = MfpTheme.colors.textPrimary, fontSize = 17.sp, lineHeight = 22.sp, fontWeight = FontWeight.SemiBold)
                Note(summaryNote(recipe))
                Note(listOfNotNull(meals, macros).joinToString(" · "))
            }
            AllergenBadges(recipe.allergens, excluded, member, inFamily)
        }
    }
}

/** sx-grid: one column on the phone, two from 600 dp and three from 1200 dp, 12 dp apart; a row takes its tallest card. */
@Composable
internal fun <T> RecipeGrid(items: List<T>, card: @Composable (T) -> Unit) {
    val width = LocalConfiguration.current.screenWidthDp
    val columns = when {
        width >= 1200 -> 3
        width >= 600 -> 2
        else -> 1
    }
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        items.chunked(columns).forEach { row ->
            Row(Modifier.fillMaxWidth().height(IntrinsicSize.Max), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                row.forEach { r -> Box(Modifier.weight(1f).fillMaxHeight()) { card(r) } }
                repeat(columns - row.size) { Spacer(Modifier.weight(1f)) }
            }
        }
    }
}

/* -------------------------------------------------------------------------------------------- detail */

/**
 * Receita (RF-ALI-RECEITA-002, -005, -006, -009; RF-ALI-RESTRICAO-005 C01): prototype Receitas, states `detalhe`,
 * `acoes` and `excluir`.
 */
@Composable
fun RecipeDetailRoute(recipeId: String, viewModel: RecipeDetailViewModel = hiltViewModel()) {
    LaunchedEffect(recipeId) { viewModel.load(recipeId) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    ShowNotice(viewModel::takeNotice, snackbar)
    RecipeDetailScreen(state, busy, error, snackbar, viewModel::toggleFavorite, viewModel::delete, viewModel::clearError, viewModel::retry)
}

@Composable
internal fun RecipeDetailScreen(
    state: Load<RecipeDetailViewModel.Content>,
    busy: Boolean,
    error: String?,
    snackbar: SnackbarHostState,
    onFavorite: () -> Unit,
    onDelete: (onDone: () -> Unit) -> Unit,
    onClearError: () -> Unit,
    onRetry: () -> Unit,
) {
    val navigator = LocalMfpNavigator.current
    val res = LocalContext.current.resources
    var sheet by remember { mutableStateOf(false) }
    var confirmDelete by remember { mutableStateOf(false) }
    var ingredient by remember { mutableStateOf<RecipeIngredient?>(null) }
    val c = (state as? Load.Ready)?.value
    val moreLabel = stringResource(R.string.nutrition_more_actions)
    val log = { c?.let { navigator.navigate(MfpRoute.DiaryAdd("", "", "", it.recipe.recipeId)) } }
    RecipesFrame(
        title = c?.recipe?.name ?: stringResource(R.string.recipes_title),
        snackbar = snackbar,
        actions = if (c != null) ({ MfpIconButton(RecipeIcons.More, moreLabel, { sheet = true }) }) else null,
        dock = if (c != null) ({ MfpActionDock { MfpButton(stringResource(R.string.recipes_log_to_diary), { log() }, Modifier.widthIn(min = 280.dp), large = true) } }) else null,
    ) {
        when (state) {
            Load.Loading -> RecipesLoading(RecipesShape.Item)
            is Load.Failed -> if (state.error.code == "recipe-not-found") {
                MfpEmptyState(title = stringResource(R.string.recipes_not_found), module = MfpModule.Alimentacao)
            } else {
                RecipesLoadError(onRetry)
            }
            is Load.Ready -> DetailSplit(
                { DetailBody(state.value.context, state.value.recipe, state.value.restrictions, error.takeIf { !confirmDelete }) },
                { DetailSecondary(state.value.recipe) { ingredient = it } },
            )
        }
    }
    if (c == null) return
    val r = c.recipe
    if (sheet) {
        MfpSheet(onDismiss = { sheet = false }, title = r.name, closeLabel = stringResource(R.string.common_close)) {
          // mfp-list: the actions 8 dp apart.
          Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            if (c.context.canEdit) {
                SheetAction(RecipeIcons.Edit, stringResource(R.string.nutrition_edit)) {
                    sheet = false
                    navigator.navigate(MfpRoute.RecipeEdit(r.recipeId))
                }
            }
            SheetAction(RecipeIcons.Plus, stringResource(R.string.recipes_log_to_diary)) {
                sheet = false
                log()
            }
            SheetAction(RecipeIcons.Heart, stringResource(if (c.favorite) R.string.recipes_unmark_favorite else R.string.recipes_mark_favorite)) {
                sheet = false
                onFavorite()
            }
            if (c.context.canEdit) {
                SheetAction(RecipeIcons.Trash, stringResource(R.string.nutrition_delete), danger = true) {
                    sheet = false
                    onClearError()
                    confirmDelete = true
                }
            }
          }
        }
    }
    if (confirmDelete) {
        MfpDialog(
            title = stringResource(R.string.nutrition_delete_named, r.name),
            body = if (r.menuWeeks.isNotEmpty()) stringResource(R.string.recipes_delete_body, RecipesFormat.weeksText(res, r.menuWeeks)) else stringResource(R.string.recipes_delete_body_plain),
            confirm = stringResource(R.string.nutrition_delete),
            dismiss = stringResource(R.string.common_cancel),
            danger = true,
            busy = busy,
            onConfirm = { onDelete { confirmDelete = false } },
            onDismiss = { confirmDelete = false },
            content = error?.let { e -> { Text(commandErrorText(e), color = MfpTheme.colors.dangerFg, fontSize = 14.sp) } },
        )
    }
    ingredient?.let { i ->
        MfpSheet(onDismiss = { ingredient = null }, title = i.name, closeLabel = stringResource(R.string.common_close)) {
            val (values, base) = RecipeRules.ingredientPerServing(i, r.servings)
            Note(
                stringResource(
                    R.string.recipes_ingredient_per_serving,
                    base?.let { RecipesFormat.amount(res, it, i.liquid) } ?: RecipesFormat.ingredientMeta(res, i),
                    RecipesFormat.kcal(values.kcal),
                    RecipesFormat.num(values.carbsG, 1),
                    RecipesFormat.num(values.proteinG, 1),
                    RecipesFormat.num(values.fatG, 1),
                ),
            )
        }
    }
}

/**
 * sx-split: one column on the phone and the tablet; from 840 dp the summary (2fr, at least 300 dp) beside the ingredients
 * and nutrients (3fr), 16 dp apart, each a 12 dp stack.
 */
@Composable
private fun DetailSplit(summary: @Composable () -> Unit, secondary: @Composable () -> Unit) {
    if (LocalConfiguration.current.screenWidthDp >= 840) {
        BoxWithConstraints(Modifier.fillMaxWidth()) {
            // minmax(300px, 2fr) beside 3fr: the summary takes 2/5 of the row, never less than 300 dp.
            val summaryWidth = maxOf(300.dp, (maxWidth - 16.dp) * 2 / 5)
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp), verticalAlignment = Alignment.Top) {
                Column(Modifier.width(summaryWidth), verticalArrangement = Arrangement.spacedBy(12.dp)) { summary() }
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(12.dp)) { secondary() }
            }
        }
    } else {
        Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) { summary() }
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) { secondary() }
        }
    }
}

@Composable
private fun DetailBody(context: RecipesContext, r: RecipeDetail, restrictions: MemberRestrictions?, error: String?) {
    val res = LocalContext.current.resources
    if (error != null) MfpBanner(commandErrorText(error), tone = MfpTone.Danger)
    if (restrictions != null) {
        RecipeRules.restrictionConflicts(r, restrictions.excludedAllergens).forEach { conflict ->
            val restriction = RecipesFormat.restrictionFor(conflict.allergen, restrictions.restrictions)
            val allergen = RecipesFormat.lower(RecipesFormat.allergenName(conflict.allergen)) +
                if (conflict.ingredients.isNotEmpty()) " (${conflict.ingredients.joinToString(", ") { RecipesFormat.lower(it) }})" else ""
            val what = RecipesFormat.lower(restriction?.let { RecipesFormat.restrictionName(it) } ?: RecipesFormat.allergenName(conflict.allergen))
            MfpBanner(stringResource(R.string.nutrition_restriction_warning, allergen, what, context.displayName) + ".", tone = MfpTone.Warning, icon = RecipeIcons.Warning)
        }
    }
    CaloriePanel(r.perServing, stringResource(R.string.recipes_yields_short, r.servings.toString()))
    val facts = listOfNotNull(
        stringResource(R.string.recipes_servings_count, r.servings.toString()),
        r.prepMinutes?.let { RecipesFormat.prepText(res, it) },
        r.meals.takeIf { it.isNotEmpty() }?.let { stringResource(R.string.recipes_meals_line, RecipesFormat.mealsText(res, it)) },
    ).joinToString(" · ")
    Note(facts)
}

@Composable
private fun DetailSecondary(r: RecipeDetail, onIngredient: (RecipeIngredient) -> Unit) {
    IngredientsPanel(r, onIngredient)
    if (!r.instructions.isNullOrBlank()) {
        Panel {
            PanelHeading(stringResource(R.string.recipes_instructions))
            Note(r.instructions)
        }
    }
    Panel {
        PanelHeading(stringResource(R.string.recipes_nutrients_per_serving))
        MfpNutritionFacts(factsRows(r), note = if (r.partialNutrients.isNotEmpty()) stringResource(R.string.recipes_partial_note) else null)
    }
}

/** [onIngredient] null: the items only show the quantity and the calories. */
@Composable
private fun IngredientsPanel(r: RecipeDetail, onIngredient: ((RecipeIngredient) -> Unit)?) {
    val res = LocalContext.current.resources
    Panel {
        PanelHeading(stringResource(R.string.recipes_ingredients))
        if (r.ingredients.any { it.flexible }) Note(stringResource(R.string.recipes_flexible_note))
        // mfp-list: bordered items 8 dp apart.
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            r.ingredients.forEach { i ->
                MfpListItem(
                    title = i.name,
                    meta = RecipesFormat.ingredientMeta(res, i),
                    trailing = {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                            if (i.flexible) MfpBadge(stringResource(R.string.recipes_flexible), tone = MfpTone.Info)
                            Text("${RecipesFormat.kcal(i.values.kcal)} kcal", color = MfpTheme.colors.textSecondary, fontSize = 14.sp)
                        }
                    },
                    onClick = onIngredient?.let { open -> { open(i) } },
                )
            }
        }
    }
}

/**
 * Receita do app (RF-ALI-RECEITA-010): prototype Receitas, state `detalheBase`. Read only: ingredients and values per
 * serving, with no preparation and no address of another site (DEC-521). An adult adds it to the family; while the family
 * has the copy, the button opens it (RN-ALI-RECEITA-012).
 */
@Composable
fun AppRecipeRoute(baseRecipeId: String, viewModel: AppRecipeViewModel = hiltViewModel()) {
    LaunchedEffect(baseRecipeId) { viewModel.load(baseRecipeId) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    val navigator = LocalMfpNavigator.current
    val c = (state as? Load.Ready)?.value
    val mainAction: Pair<Int, () -> Unit>? = when {
        c == null -> null
        c.familyRecipeId != null -> R.string.recipes_view_in_family to { navigator.navigate(MfpRoute.RecipeDetail(c.familyRecipeId)) }
        c.context.canEdit -> R.string.recipes_add_to_family to viewModel::addToFamily
        else -> null
    }
    RecipesFrame(
        title = c?.recipe?.name ?: stringResource(R.string.recipes_title),
        snackbar = snackbar,
        dock = mainAction?.let { (label, action) -> { MfpActionDock { MfpButton(stringResource(label), action, Modifier.widthIn(min = 280.dp), large = true, busy = busy) } } },
    ) {
        when (val s = state) {
            Load.Loading -> RecipesLoading(RecipesShape.Item)
            is Load.Failed -> if (s.error.code == "base-recipe-not-found") {
                MfpEmptyState(title = stringResource(R.string.recipes_not_found), module = MfpModule.Alimentacao)
            } else {
                RecipesLoadError(viewModel::retry)
            }
            is Load.Ready -> DetailSplit(
                {
                    MfpBanner(stringResource(R.string.recipes_from_app_recipe_note), tone = MfpTone.Info)
                    DetailBody(s.value.context, s.value.recipe, s.value.restrictions, error)
                },
                { IngredientsPanel(s.value.recipe, onIngredient = null) },
            )
        }
    }
}
