package com.myfamilypal.feature.workouts.adapters.inbound

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.LocalMinimumInteractiveComponentSize
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.Dp
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.foundation.layout.offset
import androidx.compose.ui.layout.layout
import androidx.compose.foundation.clickable
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.disabled
import androidx.compose.ui.semantics.error
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.LocalMfpOnline
import com.myfamilypal.core.designsystem.components.MfpIconButtonStyle
import com.myfamilypal.core.designsystem.components.MfpIcons
import com.myfamilypal.core.designsystem.components.MfpRereadOnReconnect
import com.myfamilypal.core.designsystem.components.MfpSkeletonList
import com.myfamilypal.core.designsystem.components.MfpSnackbarVisuals
import com.myfamilypal.core.designsystem.components.MfpFirstLoad
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCard
import com.myfamilypal.core.designsystem.components.MfpCardTitle
import com.myfamilypal.core.designsystem.components.MfpCheckboxMark
import com.myfamilypal.core.designsystem.components.MfpChip
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpDividedList
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpHealthGlyphs
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpMuscle
import com.myfamilypal.core.designsystem.components.MfpMuscleLegend
import com.myfamilypal.core.designsystem.components.MfpMuscleLevel
import com.myfamilypal.core.designsystem.components.MfpMuscleMap
import com.myfamilypal.core.designsystem.components.MfpRemovableChip
import com.myfamilypal.core.designsystem.components.MfpSegmented
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpTypingOnSide
import com.myfamilypal.core.designsystem.components.mfpOneColumn
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.ScrollToTopOnReselect
import com.myfamilypal.feature.workouts.R
import com.myfamilypal.feature.workouts.application.ExerciseOverview
import com.myfamilypal.feature.workouts.application.ExerciseProgress
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.Exercise
import com.myfamilypal.feature.workouts.domain.ExerciseOrigin
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.ExerciseVocabulary
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.TimerMode
import com.myfamilypal.feature.workouts.domain.Muscles
import com.myfamilypal.feature.workouts.domain.RecordKind
import com.myfamilypal.feature.workouts.domain.Strength
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.launch

/** Navigation effects of a workouts screen. */
@Composable
internal fun CollectHealthEffects(effects: Flow<HealthEffect>, snackbar: SnackbarHostState? = null) {
    val navigator = LocalMfpNavigator.current
    val res = LocalContext.current.resources
    LaunchedEffect(effects) {
        // Not waited for: the next effect (a retry that worked goes back) must not wait for the notice to leave.
        fun say(text: String) {
            val host = snackbar ?: return
            host.currentSnackbarData?.dismiss()
            launch { host.showSnackbar(MfpSnackbarVisuals(text)) }
        }
        effects.collect { e ->
            when (e) {
                is HealthEffect.Navigate -> navigator.navigate(e.route)
                HealthEffect.Back -> navigator.back()
                HealthEffect.NotSaved -> say(res.getString(R.string.common_network))
                is HealthEffect.OnlyExercise -> say(res.getString(R.string.exercises_delete_only_exercise, e.name))
            }
        }
    }
}

/**
 * What could not be read: the person tries again from here, never a dead end (RN-APP-DADOS-007, DIV-2162). Without a
 * connection it says so, and it reads again on its own when the connection returns (RF-APP-DADOS-003, DIV-2768).
 */
@Composable
internal fun LoadFailed(onRetry: () -> Unit) {
    MfpRereadOnReconnect(onRetry)
    MfpEmptyState(
        stringResource(if (LocalMfpOnline.current) R.string.workouts_error else R.string.data_offline_action),
        tone = MfpTone.Danger,
        actions = { MfpButton(stringResource(R.string.common_retry), onRetry, modifier = Modifier.fillMaxWidth()) },
    )
}

@Composable
internal fun <T> LoadBody(state: Load<T>, onRetry: () -> Unit, content: @Composable (T) -> Unit) {
    when (state) {
        // First load: the skeleton of the list after 300 ms (RN-APP-DADOS-007).
        Load.Loading -> MfpFirstLoad(loading = true) { MfpSkeletonList(stringResource(R.string.common_loading)) }
        is Load.Failed -> LoadFailed(onRetry)
        is Load.Ready -> content(state.value)
    }
}

// ------------------------------------------------------------------------------------------------ Library

/** BibliotecaExercicios · lista, filtro, trocar, vazio (RF-SAU-EXERCICIO-001, RF-SAU-TREINO-003/-014). */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ExerciseLibraryRoute(route: MfpRoute.ExerciseLibrary, viewModel: ExerciseLibraryViewModel = hiltViewModel()) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectHealthEffects(viewModel.effect, snackbar)
    LaunchedEffect(route) { viewModel.load(route) }
    val ui = (state as? Load.Ready)?.value
    val swap = ui?.mode == LibraryMode.Swap
    val title = stringResource(if (swap) R.string.exercises_swap_title else R.string.exercises_title)
    val overline = if (swap && ui?.swapping != null && ui.workout != null) stringResource(R.string.health_join_dot, ui.swapping.name, ui.workout.name) else ui?.newName ?: stringResource(R.string.health_overline_workouts)
    val failure = ui?.failure?.let { stringResource(if (it == SaveFailure.Place) R.string.workouts_place_refused else R.string.workouts_save_failed) }
    LaunchedEffect(failure) { if (failure != null) snackbar.showSnackbar(MfpSnackbarVisuals(failure)) }
    // A phone on its side with the keyboard open: only "Voltar", the field and the results fit (RN-SAU-EXERCICIO-004).
    val tight = mfpTypingOnSide()
    HealthFrame(
        title = title,
        overline = overline,
        snackbar = snackbar,
        snackbarAboveDock = true,
        titled = !tight,
        scroll = false,
        padded = false,
        scrim = ui?.filtersOpen == true,
        dock = if (tight) null else if (ui != null && ui.mode == LibraryMode.Pick && ui.selected.isNotEmpty()) ({
            val count = ui.selected.size
            val text = if (ui.dayNumber != null) stringResource(R.string.exercises_add_count_to_day, count, stringResource(R.string.workouts_day_n, ui.dayNumber)) else stringResource(R.string.exercises_add_count, count)
            val newName = stringResource(R.string.workouts_new_workout)
            MfpActionDock { MfpButton(text, { viewModel.addSelected(newName) }, large = true, busy = ui.busy) }
        }) else if (ui != null && ui.offersSwap) ({
            MfpActionDock { MfpButton(stringResource(R.string.workouts_swap), viewModel::swap, large = true) }
        }) else null,
    ) {
        // Only the rows on screen are composed: the whole library at once froze the screen for seconds.
        val list = rememberLazyListState()
        ScrollToTopOnReselect { list.animateScrollToItem(0) }
        KeepPlaceOnPick(list, ui?.selected.orEmpty())
        LazyColumn(Modifier.fillMaxSize(), list, contentPadding = framePadding()) {
            if (ui == null) item(key = "state") { LoadBody(state, { viewModel.load(route) }) {} } else libraryItems(ui, viewModel, tight)
        }
    }
    if (ui?.filtersOpen == true) FiltersSheet(ui, viewModel)
}

private fun rowKey(exerciseId: String) = "row-$exerciseId"

/**
 * Picking an exercise takes its row to the top of the results, and unpicking takes it back. A list follows the first row
 * on screen by its key, so when that is the row picked it would jump with it: here the list stays where it is.
 */
@Composable
private fun KeepPlaceOnPick(list: LazyListState, selected: List<String>) {
    val before = remember { mutableStateOf(selected) }
    SideEffect {
        val moved = (before.value - selected) + (selected - before.value)
        if (moved.isEmpty()) return@SideEffect
        before.value = selected
        val first = list.layoutInfo.visibleItemsInfo.firstOrNull { it.index == list.firstVisibleItemIndex }?.key
        if (moved.any { rowKey(it) == first }) list.requestScrollToItem(list.firstVisibleItemIndex, list.firstVisibleItemScrollOffset)
    }
}

private fun LazyListScope.libraryItems(s: LibraryUi, vm: ExerciseLibraryViewModel, tight: Boolean) {
    val rows = s.rows
    // The key keeps the search field, and its focus, while the results change under it.
    item(key = "search") { LibraryHead(s, vm, empty = rows.isEmpty(), tight) }
    if (rows.isEmpty()) {
        item(key = "empty") {
            MfpEmptyState(
                title = stringResource(R.string.exercises_empty_title),
                body = if (s.query.isNotBlank()) stringResource(R.string.exercises_empty_body, s.query.trim()) else null,
                icon = MfpHealthGlyphs.Search,
                module = MfpModule.Saude,
                actions = { MfpButton(stringResource(R.string.exercises_create_family), vm::create, modifier = Modifier.fillMaxWidth()) },
            )
        }
        return
    }
    itemsIndexed(rows, key = { _, e -> rowKey(e.id) }, contentType = { _, _ -> "row" }) { i, e ->
        DividedRow(first = i == 0, last = i == rows.lastIndex) { LibraryRow(e, s, vm) }
    }
}

/** The search, the filters and what the rows below are, each 16 apart, as in the other screens. */
@Composable
private fun LibraryHead(s: LibraryUi, vm: ExerciseLibraryViewModel, empty: Boolean, tight: Boolean) = Column(
    Modifier.padding(bottom = if (tight) 4.dp else 16.dp), verticalArrangement = Arrangement.spacedBy(16.dp),
) {
    val vocabulary = s.data.catalog.vocabulary
    val navigator = LocalMfpNavigator.current
    // The field keeps its place in the row, and with it the focus and the keyboard, when "Voltar" comes and goes.
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
        if (tight) MfpIconButton(MfpIcons.ChevronLeft, stringResource(R.string.common_back), navigator::back, style = MfpIconButtonStyle.Outline)
        Box(Modifier.weight(1f)) {
            SearchField(s.query, vm::setQuery, stringResource(R.string.exercises_search_label), stringResource(R.string.exercises_search_placeholder))
        }
    }
    if (tight) return@Column
    SearchTools(s, vm)
    if (!empty) when {
        // A typed name no longer ranks by the same muscles; the filters of the chips go on (PQ-2940).
        s.mode == LibraryMode.Swap -> if (s.query.isBlank()) {
            val muscles = s.swapping?.primaryMuscles.orEmpty().map { lower(vocabulary.muscle(it)) }
            Overline(stringResource(R.string.exercises_same_muscles, joinedList(muscles)))
        }
        s.recentOverline -> Overline(stringResource(R.string.exercises_recent))
    }
}

/** An exercise the search shows though the workout already has it: nothing to tap, and a screen reader says it is not available. */
internal fun Modifier.notOffered() = semantics { disabled() }

@Composable
private fun LibraryRow(e: Exercise, s: LibraryUi, vm: ExerciseLibraryViewModel) {
    val vocabulary = s.data.catalog.vocabulary
    if (e.id in s.inWorkout) return MfpListItem(
        title = e.name,
        modifier = Modifier.notOffered(),
        meta = stringResource(R.string.session_already_in_workout),
        titleColor = MfpTheme.colors.textSecondary,
        divided = true,
        leading = { ExerciseArt(exerciseGlyph(e.equipment)) },
    )
    MfpListItem(
        title = e.name,
        meta = exerciseMeta(e, vocabulary, perSide = true),
        divided = true,
        leading = { ExerciseArt(exerciseGlyph(e.equipment)) },
        onClick = { vm.open(e) },
        trailing = if (e.origin == ExerciseOrigin.Family || s.mode != LibraryMode.Browse) ({
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                if (e.origin == ExerciseOrigin.Family) MfpBadge(stringResource(R.string.exercises_family_badge), module = MfpModule.Saude)
                if (s.mode == LibraryMode.Pick) MfpCheckboxMark(e.id in s.selected, stringResource(R.string.exercises_select, e.name), { vm.toggle(e.id) })
                if (s.mode == LibraryMode.Swap) MfpCheckboxMark(e.id == s.swapChoice, e.name, { vm.open(e) }, radio = true)
            }
        }) else null,
    )
}

/**
 * bl-tools: "Filtros" with how many are active, the shortcut that creates a family exercise (EXR-02) with its hint and,
 * below, only the filters chosen, each one a chip that takes it off (EXR-01).
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun SearchTools(s: LibraryUi, vm: ExerciseLibraryViewModel) {
    val vocabulary = s.data.catalog.vocabulary
    val count = s.activeFilters
    val label = when (count) {
        0 -> stringResource(R.string.exercises_filters)
        1 -> stringResource(R.string.exercises_filters_active_one, count)
        else -> stringResource(R.string.exercises_filters_active, count)
    }
    val filtersFocus = remember { FocusRequester() }
    val equipmentFocus = remember { FocusRequester() }
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        // The Material button reserves 48 dp inside the ones MfpButton already adds; the touch area stays 48 dp.
        CompositionLocalProvider(LocalMinimumInteractiveComponentSize provides 0.dp) {
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                MfpButton(
                    stringResource(R.string.exercises_filters), vm::openFilters,
                    modifier = Modifier.overflowTouchTarget().focusRequester(filtersFocus).semantics { contentDescription = label },
                    style = MfpButtonStyle.Outline, size = MfpButtonSize.Small, icon = WorkoutGlyphs.Filters,
                    trailing = if (count == 0) null else ({ MfpBadge(count.toString(), Modifier.clearAndSetSemantics {}, module = MfpModule.Saude) }),
                )
                if (s.offersCreate) MfpButton(stringResource(R.string.exercises_create_family), vm::create, modifier = Modifier.overflowTouchTarget(), style = MfpButtonStyle.Text, size = MfpButtonSize.Small, icon = MfpGlyphs.Add)
            }
        }
        if (s.offersCreate) Text(stringResource(R.string.exercises_create_hint), style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.Normal), color = MfpTheme.colors.textSecondary)
    }
    if (count == 0) return
    ChipRow(stringResource(R.string.exercises_active_filters)) {
        // The focus goes to the filter that is left or, without any, to "Filtros" (Chip, removable).
        if (s.muscle != MuscleChip.All) {
            val name = muscleChipLabel(s.muscle, vocabulary)
            MfpRemovableChip(name, stringResource(R.string.exercises_remove_filter, name), {
                (if (s.equipment != null) equipmentFocus else filtersFocus).requestFocus()
                vm.selectMuscle(MuscleChip.All)
            })
        }
        if (s.equipment != null) {
            val name = equipmentChipLabel(s.equipment, vocabulary)
            MfpRemovableChip(name, stringResource(R.string.exercises_remove_filter, name), {
                filtersFocus.requestFocus()
                vm.toggleEquipment(s.equipment)
            }, Modifier.focusRequester(equipmentFocus))
        }
    }
}

/** BibliotecaExercicios · filtros: the muscle groups and the equipment, applied as they are touched. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun FiltersSheet(s: LibraryUi, vm: ExerciseLibraryViewModel) {
    val vocabulary = s.data.catalog.vocabulary
    MfpSheet(
        onDismiss = vm::closeFilters,
        title = stringResource(R.string.exercises_filters),
        closeLabel = stringResource(R.string.common_close),
        dimBehind = false,
        unsaved = false,
        actions = {
            val count = s.rows.size
            // bl-panel: 8 under the buttons, besides the padding of the sheet.
            Row(Modifier.padding(bottom = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                MfpButton(if (count == 1) stringResource(R.string.exercises_show_count_one, count) else stringResource(R.string.exercises_show_count, count), vm::closeFilters, Modifier.weight(1f), large = true)
                MfpButton(stringResource(R.string.exercises_clear_filters), vm::clearFilters, style = MfpButtonStyle.Text)
            }
        },
    ) {
        FilterGroup(stringResource(R.string.exercises_filter_muscle), stringResource(R.string.exercises_filter_muscle_label)) {
            MuscleChip.entries.forEach { chip -> MfpChip(muscleChipLabel(chip, vocabulary), selected = s.muscle == chip, onClick = { vm.selectMuscle(chip) }, leading = null) }
        }
        FilterGroup(stringResource(R.string.exercises_equipment), stringResource(R.string.exercises_filter_equipment_label)) {
            EquipmentChip.entries.forEach { chip -> MfpChip(equipmentChipLabel(chip, vocabulary), selected = s.equipment == chip, onClick = { vm.toggleEquipment(chip) }, leading = null) }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun FilterGroup(title: String, label: String, chips: @Composable () -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        // mfp-field__label.
        Text(title, style = MaterialTheme.typography.labelLarge, color = MfpTheme.colors.textPrimary)
        FlowRow(Modifier.fillMaxWidth().spareEnd(4.dp).padding(bottom = 2.dp).semantics { contentDescription = label }, horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) { chips() }
    }
}

@Composable
private fun muscleChipLabel(chip: MuscleChip, v: ExerciseVocabulary): String = when (chip) {
    MuscleChip.All -> stringResource(R.string.exercises_filter_all)
    MuscleChip.Legs -> stringResource(R.string.exercises_filter_legs)
    MuscleChip.Arms -> stringResource(R.string.exercises_filter_arms)
    else -> v.muscle(chip.muscles.first())
}

@Composable
private fun equipmentChipLabel(chip: EquipmentChip, v: ExerciseVocabulary): String = when (chip) {
    EquipmentChip.Dumbbells -> stringResource(R.string.exercises_filter_dumbbells)
    else -> v.equipment(chip.equipment.first())
}

/*
 * The design system has two `MfpChip`: the one of module 03 (40 dp in the layout, as `.mfp-chip`; Compose widens its
 * touch area) and the one of module 02 (48 dp in the layout). With the same arguments Kotlin picks the second, so the
 * chips here pass `leading = null`, which only the first has.
 */

/** bl-chips: one line of chips that scrolls sideways in `compact`, wrapping from `medium` (r11), 8 apart. */
@Composable
internal fun ChipRow(label: String, content: @Composable () -> Unit) {
    if (!com.myfamilypal.core.designsystem.components.mfpCompactWindow()) {
        FlowRow(
            Modifier.fillMaxWidth().padding(bottom = 2.dp).semantics { contentDescription = label },
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) { content() }
        return
    }
    Row(
        Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(bottom = 2.dp).semantics { contentDescription = label },
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) { content() }
}

/** Search Field with the leading magnifier and a visually hidden label (mfp-field--leading). */
@Composable
internal fun SearchField(value: String, onChange: (String) -> Unit, label: String, placeholder: String) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(12.dp)
    BasicTextField(
        value = value,
        onValueChange = onChange,
        singleLine = true,
        textStyle = MaterialTheme.typography.bodyLarge.copy(lineHeight = 22.4.sp, color = c.textPrimary),
        cursorBrush = SolidColor(c.borderFocus),
        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
        modifier = Modifier.fillMaxWidth().heightIn(min = 48.dp).semantics { contentDescription = label },
    ) { inner ->
        Row(
            Modifier.fillMaxWidth().heightIn(min = 48.dp).background(c.bgSurface, shape).border(1.5.dp, c.borderControl, shape).padding(horizontal = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Icon(MfpHealthGlyphs.Search, contentDescription = null, tint = c.textSecondary, modifier = Modifier.size(20.dp))
            Box(Modifier.weight(1f)) {
                if (value.isEmpty()) Text(placeholder, style = MaterialTheme.typography.bodyLarge.copy(lineHeight = 22.4.sp), color = c.textSecondary)
                inner()
            }
        }
    }
}

// ------------------------------------------------------------------------------------------------ Detail

/** BibliotecaExercicios · detalhe (RF-SAU-EXERCICIO-002, -004). */
@Composable
fun ExerciseDetailRoute(route: MfpRoute.ExerciseDetail, viewModel: ExerciseDetailViewModel = hiltViewModel()) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val deleting by viewModel.deleting.collectAsStateWithLifecycle()
    val videoSheet by viewModel.videoSheet.collectAsStateWithLifecycle()
    val videoBusy by viewModel.videoBusy.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    val videoFailed = stringResource(R.string.exercises_video_failed)
    CollectHealthEffects(viewModel.effect, snackbar)
    LaunchedEffect(viewModel, videoFailed) { viewModel.videoFailed.collect { snackbar.showSnackbar(MfpSnackbarVisuals(videoFailed, error = true)) } }
    LaunchedEffect(route) { viewModel.load(route.exerciseId, route.memberId) }
    val countFailed = stringResource(R.string.workouts_error)
    LaunchedEffect(viewModel, countFailed) { viewModel.countFailed.collect { snackbar.showSnackbar(MfpSnackbarVisuals(countFailed)) } }
    val ready = (state as? Load.Ready)?.value
    HealthFrame(
        title = ready?.exercise?.name.orEmpty(),
        overline = stringResource(R.string.health_overline_workouts),
        snackbar = snackbar,
        snackbarAboveDock = true,
        actions = if (ready?.canEdit == true) ({
            MfpIconButton(MfpGlyphs.Edit, stringResource(R.string.common_edit), viewModel::duplicateOrEdit)
            MfpIconButton(WorkoutGlyphs.Trash, stringResource(R.string.common_delete), viewModel::askDelete)
        }) else null,
        dock = if (ready != null && route.adding) ({ MfpActionDock { MfpButton(stringResource(R.string.exercises_add_to_workout), viewModel::addToWorkout, large = true) } }) else null,
    ) {
        LoadBody(state, { viewModel.load(route.exerciseId, route.memberId) }) { o -> DetailBody(o, videoBusy, viewModel) }
    }
    videoSheet?.let { ExerciseVideoSheet(it, videoBusy, viewModel::typeVideoLink, viewModel::saveVideo, viewModel::closeVideo) }
    val count = deleting
    if (count != null && ready != null) {
        MfpDialog(
            title = stringResource(R.string.exercises_delete_title, ready.exercise.name),
            body = when (count) {
                0 -> stringResource(R.string.exercises_delete_body_unused)
                1 -> stringResource(R.string.exercises_delete_body_one, count)
                else -> stringResource(R.string.exercises_delete_body, count)
            },
            confirm = stringResource(R.string.common_delete),
            dismiss = stringResource(R.string.common_cancel),
            danger = true,
            onConfirm = viewModel::confirmDelete,
            onDismiss = viewModel::dismissDelete,
        )
    }
}

@Composable
private fun DetailBody(o: ExerciseOverview, videoBusy: Boolean, vm: ExerciseDetailViewModel) {
    val e = o.exercise
    val v = o.catalog.vocabulary
    val left: @Composable () -> Unit = {
        Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Box(
                Modifier.fillMaxWidth().height(180.dp).background(MfpTheme.colors.moduleSaudeBg, RoundedCornerShape(20.dp))
                    .semantics { contentDescription = "" ; role = Role.Image },
                contentAlignment = Alignment.Center,
            ) {
                Icon(exerciseGlyph(e.equipment), contentDescription = stringResource(R.string.exercises_illustration_label), tint = MfpTheme.colors.moduleSaudeFg, modifier = Modifier.size(96.dp))
            }
            o.video?.let { ExerciseVideoCard(it, videoBusy, vm::editVideo, vm::removeVideo) }
            Facts(listOf(
                stringResource(R.string.exercises_equipment) to (if (e.perDumbbell) stringResource(R.string.exercises_equipment_per_dumbbell, v.equipment(e.equipment)) else v.equipment(e.equipment)),
                stringResource(R.string.exercises_log_type) to logTypeText(e.logType, e.timer, v),
                stringResource(R.string.exercises_origin) to stringResource(if (e.origin == ExerciseOrigin.Base) R.string.exercises_origin_library else R.string.exercises_origin_family),
            ))
            if (e.origin == ExerciseOrigin.Base) {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    MfpButton(stringResource(R.string.exercises_duplicate), vm::duplicateOrEdit, style = MfpButtonStyle.Outline, modifier = Modifier.fillMaxWidth())
                    Text(stringResource(R.string.exercises_duplicate_help), style = bodySm(), color = MfpTheme.colors.textSecondary)
                }
            }
            val last = o.last
            if (last != null) {
                MfpCard(Modifier.fillMaxWidth()) {
                    MfpCardTitle(stringResource(R.string.exercises_last_time))
                    Text(stringResource(R.string.health_join_dot, longDate(last.date), setsLine(last, e.perDumbbell)), style = bodySm(), modifier = Modifier.padding(top = 2.dp))
                    o.lastOneRepMax?.let { Text(stringResource(R.string.exercises_estimated1rm, kg(it)), style = bodySm(), color = MfpTheme.colors.textSecondary, modifier = Modifier.offset(y = (-2).dp)) }
                    // margin-top 10 on a 36dp button: the 48dp touch target overflows the layout instead of adding room.
                    MfpButton(stringResource(R.string.exercises_view_history_records), vm::history, style = MfpButtonStyle.Outline, size = MfpButtonSize.Small,
                        modifier = Modifier.overflowTouchTarget())
                }
            }
        }
    }
    val right: @Composable () -> Unit = {
        Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
            if ((e.primaryMuscles + e.secondaryMuscles).any { it in MUSCLE_MAP }) {
                MfpCard(Modifier.fillMaxWidth()) {
                    MfpCardTitle(stringResource(R.string.exercises_muscles))
                    MuscleFigure(e.primaryMuscles, e.secondaryMuscles, v, Modifier.padding(top = 8.dp))
                }
            }
            if (e.steps.isNotEmpty()) {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    SectionTitle(stringResource(R.string.exercises_how_to), Modifier.semantics { heading() })
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        e.steps.forEachIndexed { i, step ->
                            Row {
                                Text("${i + 1}.", style = body15(), modifier = Modifier.width(20.dp))
                                Text(step, style = body15())
                            }
                        }
                    }
                }
            }
            MfpBanner(stringResource(R.string.exercises_disclaimer), icon = WorkoutGlyphs.Info)
        }
    }
    TwoPanes(left, right)
}

/** bl-split: one column, two from 840 dp ([mfpOneColumn] keeps one). */
@Composable
internal fun TwoPanes(left: @Composable () -> Unit, right: @Composable () -> Unit) {
    BoxWithConstraints(Modifier.fillMaxWidth()) {
        if (maxWidth >= 600.dp && androidx.compose.ui.platform.LocalConfiguration.current.screenWidthDp >= 840 && !mfpOneColumn()) {
            Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                Box(Modifier.weight(1f)) { left() }
                Box(Modifier.weight(1f)) { right() }
            }
        } else {
            Column(verticalArrangement = Arrangement.spacedBy(16.dp)) { left(); right() }
        }
    }
}

@Composable
private fun Facts(rows: List<Pair<String, String>>) {
    val c = MfpTheme.colors
    // bl-facts: two columns (auto, 1fr), 6 × 16 apart, 14/1.45.
    Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) { rows.forEach { Text(it.first, style = body14(), color = c.textSecondary) } }
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) { rows.forEach { Text(it.second, style = body14(), color = c.textPrimary) } }
    }
}

/** "14 kg × 12, 12, 12 e 10" (same load) or "13 × 12 · 14 × 10" (different loads); "por halter" for a pair. */
@Composable
internal fun setsLine(session: ExerciseSession, perDumbbell: Boolean): String {
    // What was logged says how the set reads: a time, or repetitions.
    if (session.sets.any { it.durationSeconds != null && it.reps == null }) return session.sets.map { s -> s.durationSeconds?.let { setTime(it) } ?: "${s.reps ?: 0}" }.joinToString(DOT)
    val loads = session.sets.map { it.loadKg }.distinct()
    val text = if (loads.size == 1 && loads[0] != null) {
        stringResource(R.string.health_set_weight_reps, kg(loads[0]!!), joinedList(session.sets.map { (it.reps ?: 0).toString() }))
    } else {
        val locale = appLocale()
        session.sets.joinToString(DOT) { s -> s.loadKg?.let { "${number(shownLoad(it), locale)} × ${s.reps ?: 0}" } ?: "${s.reps ?: 0}" }
    }
    return if (perDumbbell) "$text ${stringResource(R.string.health_per_dumbbell)}" else text
}

private val MUSCLE_MAP = mapOf(
    Muscles.CHEST to MfpMuscle.Chest, Muscles.BACK to MfpMuscle.Back, Muscles.SHOULDERS to MfpMuscle.Shoulders, Muscles.BICEPS to MfpMuscle.Biceps,
    Muscles.TRICEPS to MfpMuscle.Triceps, Muscles.FOREARMS to MfpMuscle.Forearms, Muscles.ABS to MfpMuscle.Abs, Muscles.LOWER_BACK to MfpMuscle.LowerBack,
    Muscles.GLUTES to MfpMuscle.Glutes, Muscles.QUADRICEPS to MfpMuscle.Quads, Muscles.HAMSTRINGS to MfpMuscle.Hamstrings, Muscles.CALVES to MfpMuscle.Calves,
)

private val FRONT = setOf(MfpMuscle.Shoulders, MfpMuscle.Chest, MfpMuscle.Biceps, MfpMuscle.Forearms, MfpMuscle.Abs, MfpMuscle.Quads, MfpMuscle.Calves)

/** MuscleMap of the exercise (or of the day) with its legend. */
@Composable
internal fun MuscleFigure(primary: List<String>, secondary: List<String>, v: ExerciseVocabulary, modifier: Modifier = Modifier) {
    val map = buildMap {
        secondary.mapNotNull(MUSCLE_MAP::get).forEach { put(it, MfpMuscleLevel.Secondary) }
        primary.mapNotNull(MUSCLE_MAP::get).forEach { put(it, MfpMuscleLevel.Primary) }
    }
    val front = map.keys.filter { it in FRONT }
    val back = map.keys.filter { it !in FRONT }
    fun names(keys: List<MfpMuscle>) = keys.mapNotNull { m -> MUSCLE_MAP.entries.firstOrNull { it.value == m }?.key }
    val frontCaption = stringResource(R.string.health_map_front)
    val backCaption = stringResource(R.string.health_map_back)
    val locale = appLocale()
    Column(modifier) {
        MfpMuscleMap(
            muscles = map,
            frontCaption = frontCaption,
            backCaption = backCaption,
            frontLabel = "$frontCaption: " + joinedList(names(front).map { lower(v.muscle(it)) }),
            backLabel = "$backCaption: " + joinedList(names(back).map { lower(v.muscle(it)) }),
        )
        MfpMuscleLegend(
            primary = primary.takeIf { it.isNotEmpty() }?.let { stringResource(R.string.exercises_primary_list, it.joinToString(", ") { m -> v.muscle(m).lowercase(locale) }) },
            secondary = secondary.takeIf { it.isNotEmpty() }?.let { stringResource(R.string.exercises_secondary_list, it.joinToString(", ") { m -> v.muscle(m).lowercase(locale) }) },
        )
    }
}

@Composable internal fun bodySm() = MaterialTheme.typography.bodySmall.copy(fontSize = 14.sp, lineHeight = 20.3.sp, fontWeight = FontWeight.Normal)
@Composable internal fun body14() = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp, lineHeight = 20.3.sp)
@Composable internal fun body15() = MaterialTheme.typography.bodyMedium.copy(fontSize = 15.sp, lineHeight = 22.5.sp)

// ------------------------------------------------------------------------------------------------ History

/** BibliotecaExercicios · historico (RF-SAU-EXERCICIO-005, -006). */
@Composable
fun ExerciseHistoryRoute(route: MfpRoute.ExerciseHistory, viewModel: ExerciseHistoryViewModel = hiltViewModel()) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val metric by viewModel.metric.collectAsStateWithLifecycle()
    LaunchedEffect(route) { viewModel.load(route.exerciseId, route.memberId) }
    val ready = (state as? Load.Ready)?.value
    val who = ready?.let { p -> if (p.memberId == p.viewer.memberId) stringResource(R.string.health_you_lower) else p.viewer.member(p.memberId)?.name.orEmpty() }
    HealthFrame(
        title = ready?.exercise?.name.orEmpty(),
        overline = who?.let { stringResource(R.string.health_join_dot, stringResource(R.string.session_history), it) },
        snackbar = null,
    ) {
        LoadBody(state, { viewModel.load(route.exerciseId, route.memberId) }) { p -> HistoryBody(p, metric, viewModel::select) }
    }
}

@Composable
private fun HistoryBody(p: ExerciseProgress, metric: HistoryMetric, onMetric: (HistoryMetric) -> Unit) {
    val c = MfpTheme.colors
    val e = p.exercise
    val labels = listOf(stringResource(R.string.exercises_metric1rm), stringResource(R.string.exercises_metric_heaviest), stringResource(R.string.exercises_metric_volume))
    MfpSegmented(labels, HistoryMetric.entries.indexOf(metric), { onMetric(HistoryMetric.entries[it]) }, label = stringResource(R.string.exercises_chart_metric_label))
    val chronological = p.sessions.sortedBy { it.date }
    val values = chronological.map { s ->
        when (metric) {
            HistoryMetric.OneRepMax -> Strength.sessionOneRepMax(s.sets)
            HistoryMetric.Heaviest -> s.sets.mapNotNull { it.loadKg }.maxOrNull()
            HistoryMetric.Volume -> Strength.volume(s.sets, e.equipment == Equipment.DUMBBELL_PAIR)
        }
    }
    if (chronological.isNotEmpty()) {
        val points = chronological.zip(values).filter { it.second != null }.map { it.first.date to it.second!! }
        if (points.isNotEmpty()) {
            val first = points.first()
            val lastP = points.last()
            val chartLabel = stringResource(R.string.exercises_chart_label, labels[HistoryMetric.entries.indexOf(metric)], kg(first.second), shortDate(first.first), kg(lastP.second), shortDate(lastP.first))
            Column {
                LineChart(points.map { it.second }, Modifier.fillMaxWidth().height(160.dp).semantics { contentDescription = chartLabel; role = Role.Image })
                // Every date up to six sessions (bl-chart__x), otherwise four spread ticks.
                val ticks = if (points.size <= 6) points.indices.toList() else listOf(0, (points.size - 1) / 3, 2 * (points.size - 1) / 3, points.size - 1).distinct()
                Row(Modifier.fillMaxWidth().padding(top = 4.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                    ticks.forEach { Text(shortDate(points[it].first), style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp, lineHeight = 13.2.sp, fontWeight = FontWeight.Normal), color = c.textSecondary) }
                }
            }
        }
    }
    if (p.records.isNotEmpty()) {
        SectionTitle(stringResource(R.string.exercises_records), Modifier.semantics { heading() })
        val boxes = p.records.map { r ->
            val date = shortDate(r.date)
            when (r.kind) {
                RecordKind.Heaviest -> Triple(stringResource(R.string.exercises_metric_heaviest), kg(r.value), if (e.perDumbbell) stringResource(R.string.health_join_dot, stringResource(R.string.health_per_dumbbell), date) else date)
                RecordKind.OneRepMax -> Triple(stringResource(R.string.exercises_metric1rm), kg(r.value), stringResource(R.string.health_join_dot, stringResource(R.string.health_set_weight_reps, kg(r.loadKg ?: 0.0), r.reps ?: 0), date))
                RecordKind.MostReps -> Triple(stringResource(R.string.exercises_record_most_reps), r.value.toInt().toString(), r.loadKg?.let { stringResource(R.string.health_join_dot, stringResource(R.string.exercises_record_with_weight, kg(it)), date) } ?: date)
                RecordKind.Volume -> Triple(stringResource(R.string.exercises_record_volume), kg(r.value), stringResource(R.string.health_join_dot, stringResource(R.string.exercises_record_in_session), date))
            }
        }
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            boxes.chunked(2).forEach { pair ->
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    pair.forEach { (label, value, small) -> RecordBox(label, value, small, Modifier.weight(1f)) }
                    if (pair.size == 1) Box(Modifier.weight(1f))
                }
            }
        }
    }
    if (p.sessions.isNotEmpty()) {
        SectionTitle(stringResource(R.string.exercises_sessions), Modifier.semantics { heading() })
        val unit = if (e.perDumbbell) " " + stringResource(R.string.exercises_unit_per_dumbbell, loadLabel()) else ""
        // The unit ("(kg por halter)") is said once, on the first session of the list.
        MfpDividedList(items = p.sessions.mapIndexed { i, s ->
            {
                val locale = appLocale()
                val sets = s.sets.joinToString(DOT) { set -> set.loadKg?.let { "${number(shownLoad(it), locale)} × ${set.reps ?: 0}" } ?: "${set.reps ?: 0}" } + if (i == 0) unit else ""
                val note = s.note?.let { stringResource(R.string.health_note_ref, it) }
                MfpListItem(
                    title = stringResource(R.string.health_join_dot, longDate(s.date), s.workoutName),
                    meta = listOfNotNull(sets, note).joinToString(DOT),
                    divided = true,
                )
            }
        })
    }
}

@Composable
private fun RecordBox(label: String, value: String, small: String, modifier: Modifier) {
    val c = MfpTheme.colors
    Column(modifier.background(c.accentBg, RoundedCornerShape(12.dp)).padding(horizontal = 12.dp, vertical = 10.dp)) {
        Text(label, color = c.accentFg, style = MaterialTheme.typography.labelSmall.copy(fontSize = 12.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.Medium))
        Text(value, color = c.accentFg, style = MaterialTheme.typography.headlineSmall.copy(fontSize = 18.sp, lineHeight = 21.6.sp, fontWeight = FontWeight.SemiBold), modifier = Modifier.padding(top = 2.dp))
        Text(small, color = c.accentFg, style = MaterialTheme.typography.labelSmall.copy(fontSize = 12.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.Normal))
    }
}

/** bl-chart: dashed grid at 25 % and 56 %, the line in `module-saude-fg`, the record point in `accent-fg`. */
@Composable
private fun LineChart(values: List<Double>, modifier: Modifier) {
    val c = MfpTheme.colors
    Canvas(modifier) {
        val w = size.width
        val h = size.height
        val dash = PathEffect.dashPathEffect(floatArrayOf(3.dp.toPx(), 4.dp.toPx()))
        listOf(40f / 160f, 90f / 160f).forEach { f -> drawLine(c.borderDefault, Offset(0f, h * f), Offset(w, h * f), 1.dp.toPx(), pathEffect = dash) }
        drawLine(c.borderDefault, Offset(0f, h - 0.5.dp.toPx()), Offset(w, h - 0.5.dp.toPx()), 1.dp.toPx())
        val min = values.min()
        val max = values.max()
        val sx = w / 320f
        fun x(i: Int) = if (values.size == 1) w / 2 else (10f + i * (300f / (values.size - 1))) * sx
        fun y(v: Double) = h * ((130f - (if (max == min) 0.5f else ((v - min) / (max - min)).toFloat()) * 78f) / 160f)
        val path = Path()
        values.forEachIndexed { i, v -> if (i == 0) path.moveTo(x(i), y(v)) else path.lineTo(x(i), y(v)) }
        drawPath(path, c.moduleSaudeFg, style = Stroke(2.5.dp.toPx()))
        val record = values.indexOfFirst { it == max }
        values.forEachIndexed { i, v ->
            val r = (if (i == record) 5 else 4).dp.toPx()
            drawCircle(if (i == record) c.accentFg else c.bgSurface, r, Offset(x(i), y(v)))
            drawCircle(if (i == record) c.accentFg else c.moduleSaudeFg, r, Offset(x(i), y(v)), style = Stroke(2.dp.toPx()))
        }
    }
}

// ------------------------------------------------------------------------------------------------ Create

/** BibliotecaExercicios · criar (RF-SAU-EXERCICIO-003, -004): new family exercise, a duplicate of a base one, or an edit. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ExerciseCreateRoute(route: MfpRoute.ExerciseCreate, viewModel: ExerciseCreateViewModel = hiltViewModel()) {
    val f by viewModel.state.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectHealthEffects(viewModel.effect, snackbar)
    LaunchedEffect(route) { viewModel.load(route.name, route.copyOf, route.workoutId) }
    val v = f.vocabulary
    HealthFrame(
        title = stringResource(if (f.editingId != null) R.string.exercises_edit_title else R.string.exercises_create_title),
        overline = stringResource(R.string.health_overline_workouts),
        snackbar = snackbar,
        snackbarAboveDock = true,
        maxWidth = 560.dp,
        dock = {
            MfpActionDock {
                MfpButton(stringResource(if (f.editingId != null) R.string.common_save else R.string.exercises_save_and_add), viewModel::save, large = true, busy = f.busy, enabled = v != null)
            }
        },
    ) {
        if (v == null) {
            if (f.failed) LoadFailed { viewModel.load(route.name, route.copyOf, route.workoutId) }
            else MfpFirstLoad(loading = true) { MfpSkeletonList(stringResource(R.string.common_loading)) }
            return@HealthFrame
        }
        MfpField(
            label = stringResource(R.string.common_name),
            value = f.name,
            onValueChange = viewModel::setName,
            error = if (f.nameInvalid) stringResource(R.string.exercises_name_invalid) else null,
        )
        Column {
            FieldLabel(stringResource(R.string.exercises_primary_muscle))
            // bl-chips: one scrolling line in `compact`, wrapping from `medium` (r11).
            ChipRow(stringResource(R.string.exercises_primary_muscle)) {
                val shown = if (f.allMuscles) f.muscleOrder else (f.suggested + f.primaries).distinct()
                shown.forEach { m -> MfpChip(v.muscle(m), selected = m in f.primaries, onClick = { viewModel.selectMuscle(m) }, leading = null) }
                if (!f.allMuscles) MfpChip(stringResource(R.string.exercises_more_muscles), action = true, onClick = viewModel::showAllMuscles)
            }
        }
        EquipmentSelect(f.equipment, f.equipmentOrder, v, viewModel::setEquipment)
        // "Como registrar" is a select, as Equipamento (r11): the ways of logging, with the time that counts down apart from the one that counts up.
        Column {
            ChoiceSelect(
                label = stringResource(R.string.exercises_how_to_log),
                value = f.logType?.let { logTypeText(it, f.timerMode, v) }.orEmpty(),
                options = LOG_CHOICES.map { it to logTypeText(it.first, it.second, v) },
                onSelect = { (type, mode) -> viewModel.setLogType(type, mode) },
                error = if (f.logTypeMissing) stringResource(R.string.exercises_log_type_required) else null,
            )
            if (f.logType == LogType.Duration) {
                val hint = if (f.timerMode == TimerMode.Stopwatch) R.string.exercises_log_type_stopwatch_hint else R.string.exercises_log_type_countdown_hint
                Text(stringResource(hint), Modifier.padding(top = 6.dp), style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp, lineHeight = 17.4.sp, fontWeight = FontWeight.Medium), color = MfpTheme.colors.textSecondary)
            }
        }
        Text(stringResource(R.string.exercises_create_help), style = bodySm(), color = MfpTheme.colors.textSecondary)
    }
}

/** The options of "Como registrar" (RN-SAU-EXERCICIO-010). */
private val LOG_CHOICES = listOf(
    LogType.WeightReps to null, LogType.Reps to null, LogType.Duration to TimerMode.Countdown,
    LogType.Duration to TimerMode.Stopwatch, LogType.DistanceDuration to TimerMode.Stopwatch,
)

/** How an exercise is logged; the ones done by time say how it is counted. */
@Composable
private fun logTypeText(type: LogType, mode: TimerMode?, v: ExerciseVocabulary): String = when (type) {
    LogType.DistanceDuration -> stringResource(R.string.exercises_log_type_distance)
    LogType.Duration -> stringResource(if (mode == TimerMode.Stopwatch) R.string.exercises_log_type_stopwatch else R.string.exercises_log_type_countdown)
    else -> v.logType(type)
}

@Composable
private fun FieldLabel(text: String) {
    Text(text, Modifier.padding(bottom = 8.dp), style = MaterialTheme.typography.labelLarge.copy(fontSize = 13.sp, fontWeight = FontWeight.Bold), color = MfpTheme.colors.textPrimary)
}

/** Select of the equipment (a read-only Field that opens the list). */
@Composable
private fun EquipmentSelect(value: String, options: List<String>, v: ExerciseVocabulary, onSelect: (String) -> Unit) {
    val ids = listOf(Equipment.OTHER) + options.filterNot { it == Equipment.OTHER }
    ChoiceSelect(stringResource(R.string.exercises_equipment), v.equipment(value), ids.map { it to v.equipment(it) }, onSelect = onSelect)
}

/** A select (`<select class="mfp-field__input">`): the field as drawn by the prototype, opening the options on touch. */
@Composable
internal fun <T> ChoiceSelect(label: String, value: String, options: List<Pair<T, String>>, error: String? = null, onSelect: (T) -> Unit) {
    var open by remember { mutableStateOf(false) }
    Box {
        MfpField(label = label, value = value, onValueChange = {}, error = error)
        Box(
            Modifier.matchParentSize().clickable(role = Role.DropdownList, onClickLabel = label) { open = true }
                .semantics {
                    contentDescription = if (value.isEmpty()) label else "$label: $value"
                    if (error != null) error(error)
                },
        )
        DropdownMenu(open, onDismissRequest = { open = false }) {
            options.forEach { (id, text) -> DropdownMenuItem(text = { Text(text) }, onClick = { onSelect(id); open = false }) }
        }
    }
}

/** For screens that list exercises of a session or workout: the library meta of a base or family exercise. */
internal fun Exercise.isFamily() = origin == ExerciseOrigin.Family

/**
 * Lets the content use [spare] of the margin at its end. The four first groups fill the 320 dp of the panel in a 360 dp
 * window to the last one, and the rounding of each chip to pixels would send the fourth to another line.
 */
private fun Modifier.spareEnd(spare: Dp): Modifier = layout { measurable, constraints ->
    val p = measurable.measure(constraints.copy(minWidth = 0, maxWidth = constraints.maxWidth + spare.roundToPx()))
    layout(constraints.maxWidth, p.height) { p.placeRelative(0, 0) }
}

/** Lays the control out at its drawn size: the minimum touch target (48dp) still receives touches, overflowing by 4dp. */
internal fun Modifier.overflowTouchTarget(): Modifier = layout { measurable, constraints ->
    val p = measurable.measure(constraints)
    val trim = 4.dp.roundToPx().coerceAtMost(p.height / 4)
    layout(p.width, p.height - 2 * trim) { p.place(0, -trim) }
}
