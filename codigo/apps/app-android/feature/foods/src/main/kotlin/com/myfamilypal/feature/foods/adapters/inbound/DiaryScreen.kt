package com.myfamilypal.feature.foods.adapters.inbound

import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.retain.retain
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpMiniAvatar
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpFilterChip
import com.myfamilypal.core.designsystem.components.MfpEnergyMacro
import com.myfamilypal.core.designsystem.components.MfpEnergySummary
import com.myfamilypal.core.designsystem.components.MfpFab
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpIcons
import com.myfamilypal.core.designsystem.components.MfpList
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpMealLog
import com.myfamilypal.core.designsystem.components.MfpMealLogItem
import com.myfamilypal.core.designsystem.components.MfpMealStatus
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpSwipePeriod
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.DayTurnEffect
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.domain.DiaryEntry
import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodDiary
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.MealStatus
import com.myfamilypal.feature.foods.domain.PlannedMeal
import com.myfamilypal.feature.foods.domain.RecipeHit
import java.time.LocalDate

/** Diário (RF-ALI-DIARIO-001, -002, -006, -008, -010, -011, -013, -014, -015): prototype Diario. */
@Composable
fun DiaryRoute(memberId: String? = null, date: String? = null, viewModel: DiaryViewModel = hiltViewModel()) {
    LaunchedEffect(memberId, date) { viewModel.load(memberId, date) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val copySources by viewModel.copySources.collectAsStateWithLifecycle()
    val swapResults by viewModel.swapResults.collectAsStateWithLifecycle()
    val online by viewModel.online.collectAsStateWithLifecycle()
    val plannedStep by viewModel.plannedStep.collectAsStateWithLifecycle()
    val plannedOnTheWay by viewModel.plannedOnTheWay.collectAsStateWithLifecycle()
    LeavingScreen(viewModel::inFront, viewModel::leftScreen)
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effects, snackbar)
    ShowNotice(viewModel::takeNotice, snackbar)
    DiaryScreen(
        state = state,
        online = online,
        busy = busy,
        error = error,
        snackbar = snackbar,
        copySources = copySources,
        swapResults = swapResults,
        plannedStep = plannedStep,
        plannedOnTheWay = plannedOnTheWay,
        actions = DiaryActions(
            go = viewModel::go,
            retry = viewModel::retry,
            logPlanned = viewModel::logPlanned,
            giveUpPlanned = viewModel::giveUp,
            leavePlanned = viewModel::leavePlanned,
            searchSwap = viewModel::searchSwap,
            swapFood = viewModel::swapFood,
            swapRecipe = viewModel::swapRecipe,
            remove = viewModel::remove,
            setFavorite = viewModel::setFavorite,
            loadCopySources = viewModel::loadCopySources,
            copy = viewModel::copy,
            clearError = viewModel::clearError,
            canChange = viewModel::canChange,
            checkToday = { viewModel.checkToday() },
        ),
    )
}

/** What the diary screen asks of its ViewModel. */
internal class DiaryActions(
    val go: (LocalDate?, String?) -> Unit,
    val retry: () -> Unit,
    val logPlanned: (Meal, () -> List<PlannedRecord>, Boolean, (List<PlannedRecord>, RestrictionWarning) -> Unit, () -> Unit) -> Unit,
    val giveUpPlanned: () -> Unit,
    /** RN-ALI-DIARIO-024: the sheet closes, and what was asked ends by itself. */
    val leavePlanned: () -> Unit,
    val searchSwap: (String) -> Unit,
    val swapFood: (String, (FoodDetail) -> Unit) -> Unit,
    val swapRecipe: (String, (RecipeHit) -> Unit) -> Unit,
    val remove: (DiaryEntry) -> Unit,
    val setFavorite: (DiaryEntry, Boolean) -> Unit,
    val loadCopySources: (Meal) -> Unit,
    val copy: (LocalDate, Meal, Meal, () -> Unit) -> Unit,
    val clearError: () -> Unit,
    /** RN-ALI-DIARIO-019: false (with the offline notice) when there is no connection. */
    val canChange: () -> Boolean = { true },
    /** RN-ALI-CARDAPIO-028: the day of the device may have changed. */
    val checkToday: () -> Unit = {},
)

@Composable
internal fun DiaryScreen(
    state: Load<DiaryViewModel.Day>,
    online: Boolean = true,
    busy: Boolean,
    error: ActionError?,
    snackbar: SnackbarHostState,
    copySources: Load<List<CopySource>>,
    swapResults: DiaryViewModel.SwapResults,
    plannedStep: PlannedStep? = null,
    plannedOnTheWay: Set<PlannedOnTheWay> = emptySet(),
    actions: DiaryActions,
) {
    val navigator = LocalMfpNavigator.current
    val res = LocalContext.current.resources
    val day = (state as? Load.Ready)?.value
    var addOpen by rememberSaveable { mutableStateOf(false) }
    var moreOpen by rememberSaveable { mutableStateOf(false) }
    var itemOpen by retain { mutableStateOf<DiaryEntry?>(null) }
    var copyTo by retain { mutableStateOf<Meal?>(null) }
    var planned by retain { mutableStateOf<List<PlannedMeal>?>(null) }
    var pickDate by rememberSaveable { mutableStateOf(false) }
    val addLabel = stringResource(R.string.nutrition_add)
    DayTurnEffect(held = busy || addOpen || moreOpen || itemOpen != null || copyTo != null || planned != null || pickDate, actions.checkToday)

    FoodsFrame(
        title = stringResource(R.string.nav_diary),
        snackbar = snackbar,
        modifier = if (day == null) Modifier else Modifier.mfpSwipePeriod({ actions.go(day.date.minusDays(1), null) }, { actions.go(day.date.plusDays(1), null) }),
        // As the web and the prototype Diário `marina` and `lia`: another member's diary names them in the overline.
        overline = stringResource(R.string.nav_nutrition) + (day?.takeIf { !it.self && it.memberName.isNotEmpty() }?.let { " · ${it.memberName}" } ?: ""),
        back = false,
        large = true,
        actions = {
            ShoppingListButton()
            MfpIconButton(FoodIcons.More, stringResource(R.string.nutrition_more_actions), { moreOpen = true })
        },
        fab = if (day?.canLog == true && day.diary is Load.Ready && online) ({ MfpFab(addLabel, { addOpen = true }) }) else null,
    ) {
        SectionNav()
        when {
            state is Load.Failed -> FoodsLoadError(actions.retry)
            day != null -> DayContent(day, online, busy, error, plannedOnTheWay, actions, onOpen = { itemOpen = it }, onCopy = {
                if (actions.canChange()) {
                    actions.loadCopySources(it)
                    copyTo = it
                }
            }, onPlanned = { if (actions.canChange()) planned = it }, onPickDate = { pickDate = true })
        }
        // One loading for the context and the day, so the skeleton neither restarts nor is announced twice.
        if (state is Load.Loading || day?.diary is Load.Loading) FoodsLoading(FoodsShape.Day, stringResource(R.string.nav_diary))
    }

    if (day == null) return
    val diary = (day.diary as? Load.Ready)?.value

    if (pickDate) {
        DiaryDatePicker(day.date, max = null, onPick = { actions.go(it, null) }, onDismiss = { pickDate = false })
    }

    if (addOpen) {
        MfpSheet(onDismiss = { addOpen = false }, title = stringResource(R.string.diary_add_to), closeLabel = stringResource(R.string.common_close)) {
            MfpList {
                Meal.entries.forEach { meal ->
                    val now = day.date == day.today && meal == day.meal
                    MfpListItem(
                        title = DiaryFormat.mealName(res, meal),
                        meta = if (now) "${stringResource(R.string.diary_now)} · ${DiaryFormat.clock(day.now.toLocalTime())}" else null,
                        trailing = if (now) ({ MfpBadge(stringResource(R.string.diary_now), tone = MfpTone.Success) }) else null,
                        onClick = {
                            addOpen = false
                            navigator.navigate(MfpRoute.DiaryAdd(day.memberId, day.date.toString(), meal.wire))
                        },
                    )
                }
                MfpListItem(
                    title = stringResource(R.string.diary_exercise),
                    meta = stringResource(R.string.diary_exercise_hint),
                    onClick = {
                        addOpen = false
                        navigator.navigate(MfpRoute.Workouts)
                    },
                )
            }
        }
    }

    if (moreOpen) {
        MfpSheet(onDismiss = { moreOpen = false }, title = stringResource(R.string.nav_diary), closeLabel = stringResource(R.string.common_close)) {
            MfpList {
                MfpListItem(title = stringResource(R.string.targets_title), onClick = {
                    moreOpen = false
                    navigator.navigate(MfpRoute.MacroTargets(day.memberId))
                })
                MfpListItem(title = stringResource(R.string.restrictions_title), onClick = {
                    moreOpen = false
                    navigator.navigate(MfpRoute.Restrictions(day.memberId))
                })
                MfpListItem(title = stringResource(R.string.diary_nutrients_today), onClick = {
                    moreOpen = false
                    navigator.navigate(MfpRoute.DiaryNutrients(day.memberId, day.date.toString()))
                })
                if (day.canLog) {
                    MfpListItem(title = stringResource(R.string.diary_copy_meal_from_other_day), onClick = {
                        moreOpen = false
                        if (actions.canChange()) {
                            actions.loadCopySources(day.meal)
                            copyTo = day.meal
                        }
                    })
                }
            }
        }
    }

    itemOpen?.let { entry ->
        val title = listOf(entry.name, DiaryFormat.entryMeta(res, entry).substringBefore(" · ")).filter { it.isNotEmpty() }.joinToString(" · ")
        MfpSheet(onDismiss = { itemOpen = null }, title = title, closeLabel = stringResource(R.string.common_close)) {
            MfpList {
                MfpListItem(
                    title = stringResource(if (entry.kind == EntryKind.Quick || entry.sourceId == null) R.string.diary_edit_entry else R.string.diary_edit_entry_hint),
                    onClick = {
                        itemOpen = null
                        if (actions.canChange()) navigator.navigate(MfpRoute.DiaryEntryEdit(day.memberId, day.date.toString(), entry.entryId))
                    },
                )
                if (entry.kind == EntryKind.Food && entry.sourceId != null) {
                    MfpListItem(title = stringResource(R.string.diary_view_food), onClick = {
                        itemOpen = null
                        navigator.navigate(MfpRoute.FoodDetail(entry.sourceId))
                    })
                }
                if (entry.sourceId != null) {
                    val favorite = day.isFavorite(entry)
                    MfpListItem(title = stringResource(if (favorite) R.string.nutrition_unmark_favorite else R.string.nutrition_mark_favorite), onClick = {
                        itemOpen = null
                        actions.setFavorite(entry, !favorite)
                    })
                }
                // As the web and the prototype `itemAcoes`: Remover in the danger colour, no meta on the edit line.
                MfpListItem(title = stringResource(R.string.diary_remove), titleColor = MfpTheme.colors.dangerFg, onClick = {
                    itemOpen = null
                    actions.remove(entry)
                })
            }
        }
    }

    planned?.takeIf { diary != null }?.let { items ->
        PlannedMealSheet(items, diary!!, day.memberName, day.self, swapResults, busy, plannedStep, error, actions, onClose = {
            planned = null
            actions.leavePlanned()
            actions.searchSwap("")
            actions.clearError()
        })
    }

    copyTo?.let { meal ->
        if (diary != null) {
            CopyMealSheet(day, meal, copySources, busy, error, onCopy = actions.copy, onClose = {
                copyTo = null
                actions.clearError()
            })
        }
    }
}

@Composable
private fun DayContent(
    day: DiaryViewModel.Day,
    online: Boolean,
    busy: Boolean,
    error: ActionError?,
    plannedOnTheWay: Set<PlannedOnTheWay>,
    actions: DiaryActions,
    onOpen: (DiaryEntry) -> Unit,
    onCopy: (Meal) -> Unit,
    onPlanned: (List<PlannedMeal>) -> Unit,
    onPickDate: () -> Unit,
) {
    val res = LocalContext.current.resources
    val navigator = LocalMfpNavigator.current
    MemberChips(day.context, day.memberId) { actions.go(null, it) }
    if (!online) MfpBanner(stringResource(R.string.diary_offline_banner), tone = MfpTone.Warning)
    val member = day.member
    if (!day.self && member != null) {
        MfpBanner(stringResource(if (member.dependent) R.string.diary_dependent_banner else R.string.diary_other_adult_banner, member.displayName))
    }
    DayNavigation(day, onPickDate, actions)
    when (val load = day.diary) {
        Load.Loading -> Unit
        is Load.Failed -> FoodsLoadError(actions.retry)
        is Load.Ready -> {
            val d = load.value
            if (day.future && d.plannedMeals.isEmpty()) {
                MfpBanner(stringResource(R.string.diary_no_menu_for_day), actions = {
                    MfpButton(stringResource(R.string.diary_view_menu), { navigator.navigate(MfpRoute.Menu) }, style = MfpButtonStyle.Text, size = MfpButtonSize.Small)
                })
            }
            if (error != null) MfpBanner(commandErrorText(error), tone = MfpTone.Danger)
            // Prototype Diario: the meals stack 12 px apart (.sx-stack, --mfp-space-3).
            NutriSplit(
                gap = 12.dp,
                left = { DaySummary(d, day, onTargets = { navigator.navigate(MfpRoute.MacroTargets(day.memberId)) }) },
            ) {
                // Prototype Diario `futuro` (as the web): the plan notice heads the meals, with the way to the menu.
                if (day.future && d.plannedMeals.isNotEmpty()) {
                    MfpBanner(stringResource(R.string.diary_planned_banner), icon = FoodIcons.Calendar, actions = {
                        MfpButton(stringResource(R.string.diary_view_menu), { navigator.navigate(MfpRoute.Menu) }, style = MfpButtonStyle.Secondary)
                    })
                }
                Meal.entries.forEach { meal -> MealBlock(day, d, meal, busy, PlannedOnTheWay(day.memberId, day.date, meal) in plannedOnTheWay, actions, onOpen, onCopy, onPlanned) }
                // Restriction notes of the day's items come after the meals (prototype Diario).
                d.entries.forEach { e ->
                    e.warnings.forEach { w -> MfpBanner(DiaryFormat.warningNote(res, e.name, w, day.memberName), tone = MfpTone.Warning) }
                }
            }
        }
    }
}

@Composable
private fun DayNavigation(day: DiaryViewModel.Day, onPickDate: () -> Unit, actions: DiaryActions) {
    val res = LocalContext.current.resources
    val (title, subtitle) = DiaryFormat.dayTitle(res, day.date, day.today)
    val pick = stringResource(R.string.diary_pick_another_date)
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        MfpIconButton(MfpIcons.ChevronLeft, stringResource(R.string.diary_previous_day), { actions.go(day.date.minusDays(1), null) })
        Column(
            Modifier
                .weight(1f)
                .clickable(role = Role.Button, onClickLabel = pick, onClick = onPickDate)
                .clearAndSetSemantics { contentDescription = "$title, $subtitle. $pick" },
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            // Prototype Diario day header: 16 px 700 title over a 13 px date, tight lines, as tall as the chevrons.
            Text(title, color = MfpTheme.colors.textPrimary, fontSize = 16.sp, lineHeight = 20.sp, fontWeight = FontWeight.Bold)
            Text(subtitle, color = MfpTheme.colors.textSecondary, fontSize = 13.sp, lineHeight = 17.sp)
        }
        MfpIconButton(MfpIcons.ChevronRight, stringResource(R.string.diary_next_day), { actions.go(day.date.plusDays(1), null) })
    }
    if (day.date != day.today) {
        // The prototype's small text button takes 40 dp of the column; the touch target overflows it, as on the web.
        Row(Modifier.fillMaxWidth().height(40.dp), horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
            MfpButton(
                stringResource(R.string.nutrition_today),
                { actions.go(day.today, null) },
                Modifier.wrapContentHeight(unbounded = true),
                style = MfpButtonStyle.Text,
                size = MfpButtonSize.Small,
            )
        }
    }
}

/** Resumo do dia (RF-ALI-DIARIO-014): ring, sides and macro bars with a target; consumed and "Definir meta" without. */
@Composable
internal fun DaySummary(d: FoodDiary, day: DiaryViewModel.Day, onTargets: () -> Unit) {
    val res = LocalContext.current.resources
    val n = DiaryFormat.summaryNumbers(d.targets, d.totals)
    val consumedLabel = stringResource(if (d.estimated) R.string.diary_estimated else R.string.diary_consumed)
    val macros = DiaryFormat.macroLines(res, d.targets, d.totals).map { m ->
        MfpEnergyMacro(
            kind = m.kind,
            label = m.label,
            text = "${DiaryFormat.kcal(m.consumed)} / ${DiaryFormat.kcal(m.target)} g",
            percent = m.percent,
            description = stringResource(R.string.diary_macro_of, m.label, DiaryFormat.kcal(m.consumed), DiaryFormat.kcal(m.target)),
            short = m.label.take(1),
        )
    }
    // A target with some macros and no calories: what is left per macro, no calorie ring (RN-ALI-DIARIO-003, DIV-1307).
    if (n.target == null && macros.isNotEmpty()) {
        MfpEnergySummary(
            label = stringResource(R.string.diary_day_summary),
            progress = 0f,
            centerLabel = consumedLabel,
            centerValue = DiaryFormat.kcal(n.consumed),
            centerUnit = if (day.date == day.today) stringResource(R.string.diary_kcal_today) else "kcal",
            macros = macros,
            action = { MfpButton(stringResource(R.string.diary_adjust_target), onTargets, Modifier.chipRows(), style = MfpButtonStyle.Text, size = MfpButtonSize.Small, icon = FoodIcons.Edit) },
        )
        return
    }
    if (n.target == null) {
        MfpEnergySummary(
            label = stringResource(R.string.diary_day_summary),
            progress = 0f,
            centerLabel = consumedLabel,
            centerValue = DiaryFormat.kcal(n.consumed),
            centerUnit = if (day.date == day.today) stringResource(R.string.diary_kcal_today) else "kcal",
            hint = stringResource(R.string.diary_set_target_hint),
            // Prototype Diário `lia`: the md button (48 dp), as the web.
            action = { MfpButton(stringResource(R.string.diary_set_target), onTargets, style = MfpButtonStyle.Secondary) },
        )
        return
    }
    val remaining = n.remaining ?: 0.0
    MfpEnergySummary(
        label = stringResource(R.string.diary_day_summary),
        progress = (n.consumed / n.target).toFloat(),
        over = n.over,
        ringLabel = if (d.estimated) {
            "$consumedLabel ${stringResource(R.string.diary_kcal_of, DiaryFormat.kcal(n.consumed), DiaryFormat.kcal(n.target))}"
        } else {
            stringResource(R.string.diary_consumed_of, DiaryFormat.kcal(n.consumed), DiaryFormat.kcal(n.target))
        },
        centerLabel = stringResource(if (n.over) R.string.diary_above else R.string.diary_remaining),
        centerValue = if (n.over) "+${DiaryFormat.kcal(-remaining)}" else DiaryFormat.kcal(remaining),
        centerUnit = "kcal",
        sides = (consumedLabel to DiaryFormat.kcal(n.consumed)) to (stringResource(R.string.diary_target) to DiaryFormat.kcal(n.target)),
        macros = macros,
        // The prototype's 40 dp text button: the 48 dp touch target overlaps the card padding instead of growing the card.
        action = { MfpButton(stringResource(R.string.diary_adjust_target), onTargets, Modifier.chipRows(), style = MfpButtonStyle.Text, size = MfpButtonSize.Small, icon = FoodIcons.Edit) },
    )
}

@Composable
private fun MealBlock(
    day: DiaryViewModel.Day,
    d: FoodDiary,
    meal: Meal,
    busy: Boolean,
    onTheWay: Boolean,
    actions: DiaryActions,
    onOpen: (DiaryEntry) -> Unit,
    onCopy: (Meal) -> Unit,
    onPlanned: (List<PlannedMeal>) -> Unit,
) {
    val res = LocalContext.current.resources
    val navigator = LocalMfpNavigator.current
    val summary = d.meals.firstOrNull { it.meal == meal }
    val entries = d.entries.filter { it.meal == meal }
    val planned = d.plannedMeals.filter { it.meal == meal }
    val range = summary?.range?.let { stringResource(R.string.diary_recommended_range, DiaryFormat.kcal(it.minKcal), DiaryFormat.kcal(it.maxKcal)) }
    // The situation shows once the meal has records (prototype Diario: the dinner still ahead has the range only).
    val status = summary?.status?.takeIf { entries.isNotEmpty() }?.let {
        MfpMealStatus(
            stringResource(
                when (it) {
                    MealStatus.Within -> R.string.diary_within_range
                    MealStatus.Below -> R.string.diary_below_range
                    MealStatus.Above -> R.string.diary_above_range
                },
            ),
            it == MealStatus.Within,
        )
    }
    // RF-ALI-DIARIO-011: in someone else's diary, what a third adult logged says who (prototype Diario `lia`), as the web.
    fun loggedBy(e: DiaryEntry): String {
        val author = if (e.recordedBy == day.context.memberId || e.recordedBy == day.memberId) null else day.context.authorName(e.recordedBy)
        return author?.let { res.getString(R.string.diary_member_logged, it) }.orEmpty()
    }
    val items = if (day.future) {
        planned.flatMap { it.lines }.map { MfpMealLogItem(it.recipeId, it.recipeName, "${DiaryFormat.kcal(it.kcal)} kcal", DiaryFormat.plannedMeta(res, it.portion, it.serving)) }
    } else {
        entries.map { e -> MfpMealLogItem(e.entryId, e.name, "${DiaryFormat.kcal(e.values.kcal)} kcal", listOf(DiaryFormat.entryMeta(res, e), loggedBy(e)).filter { it.isNotEmpty() }.joinToString(" · ").ifEmpty { null }, DiaryFormat.entryIngredients(res, e)) { onOpen(e) } }
    }
    // RF-ALI-DIARIO-006: a meal of the menu not logged from it yet offers "Comi o planejado", which opens its sheet (prototype Diario, `hoje`).
    val plan = planned.firstOrNull()?.takeIf { !day.future && day.canLog && entries.isEmpty() }
    val onTheMenu = stringResource(R.string.diary_on_the_menu)
    MfpMealLog(
        name = DiaryFormat.mealName(res, meal),
        total = DiaryFormat.kcal(summary?.totalKcal ?: 0.0),
        unit = "kcal",
        items = items,
        range = range,
        status = status,
        onHeadClick = if (day.future) null else ({ navigator.navigate(MfpRoute.DiaryMeal(day.memberId, day.date.toString(), meal.wire)) }),
        planned = plan?.let {
            buildAnnotatedString {
                append("$onTheMenu: ")
                withStyle(SpanStyle(fontWeight = FontWeight.Bold)) { append(if (it.items.isEmpty()) it.recipeName else FoodsFormat.plateName(res, it.items.map { i -> i.name })) }
                append(" · ${DiaryFormat.plannedPortion(res, it.portion, it.serving.takeIf { _ -> it.items.isEmpty() })} · ${DiaryFormat.kcal(it.kcal)} kcal")
            }
        },
        plannedAction = plan?.let { { MfpButton(stringResource(R.string.diary_ate_planned), { onPlanned(planned) }, style = MfpButtonStyle.Secondary, size = MfpButtonSize.Small, enabled = !busy && !onTheWay) } },
        actions = if (day.canLog) ({
            val buttons = @Composable {
                // Prototype Diario: the meal's text buttons carry the add and copy icons.
                MfpButton(stringResource(R.string.nutrition_add), { if (actions.canChange()) navigator.navigate(MfpRoute.DiaryAdd(day.memberId, day.date.toString(), meal.wire)) }, style = MfpButtonStyle.Text, size = MfpButtonSize.Small, icon = MfpGlyphs.Add)
                MfpButton(stringResource(R.string.diary_copy_from_other_day), { onCopy(meal) }, style = MfpButtonStyle.Text, size = MfpButtonSize.Small, icon = FoodIcons.CopyDay)
            }
            // In a larger font, the one that does not fit goes to the next line.
            if (LocalDensity.current.fontScale > 1f) FlowRow { buttons() } else Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) { buttons() }
        }) else null,
    )
}
