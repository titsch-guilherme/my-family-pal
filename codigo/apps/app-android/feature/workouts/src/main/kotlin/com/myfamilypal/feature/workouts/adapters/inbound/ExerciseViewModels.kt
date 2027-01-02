package com.myfamilypal.feature.workouts.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.code
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.application.ExerciseOverview
import com.myfamilypal.feature.workouts.application.ExerciseProgress
import com.myfamilypal.feature.workouts.application.ExerciseUseCases
import com.myfamilypal.feature.workouts.application.LibraryData
import com.myfamilypal.feature.workouts.application.WorkoutUseCases
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.Exercise
import com.myfamilypal.feature.workouts.domain.ExerciseDraft
import com.myfamilypal.feature.workouts.domain.ExerciseOrigin
import com.myfamilypal.feature.workouts.domain.ExerciseQuery
import com.myfamilypal.feature.workouts.domain.ExerciseSearch
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.Muscles
import com.myfamilypal.feature.workouts.domain.PlanPlacement
import com.myfamilypal.feature.workouts.domain.TimerMode
import com.myfamilypal.feature.workouts.domain.VideoLink
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutExercise
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.flow.updateAndGet
import kotlinx.coroutines.launch
import javax.inject.Inject

/** Loading state shared by the workouts screens. */
sealed interface Load<out T> {
    data object Loading : Load<Nothing>
    data class Ready<T>(val value: T) : Load<T>
    data class Failed(val error: MfpError) : Load<Nothing>
}

/** A read that failed and is tried again shows the loading meanwhile, not the error. */
internal fun <T> MutableStateFlow<Load<T>>.leaveFailure() = update { if (it is Load.Failed) Load.Loading else it }

/** One-shot outcomes for the screen: go somewhere, go back, or show a snackbar. */
sealed interface HealthEffect {
    data class Navigate(val route: MfpRoute) : HealthEffect
    data object Back : HealthEffect
    /** The command failed and nothing changed: the screen says so and stays, to try again. */
    data object NotSaved : HealthEffect
    /** The exercise was not deleted: it is the only one of a workout, which has to change first (RF-SAU-EXERCICIO-004 C04). */
    data class OnlyExercise(val name: String) : HealthEffect
}

/** Group chips of the library (RF-SAU-EXERCICIO-001): "Todos" plus the prototype's groups. */
enum class MuscleChip(val muscles: Set<String>) {
    All(emptySet()), Back(setOf(Muscles.BACK)), Chest(setOf(Muscles.CHEST)), Legs(Muscles.LEGS), Shoulders(setOf(Muscles.SHOULDERS)),
    Arms(Muscles.ARMS), Abs(setOf(Muscles.ABS)), Cardio(setOf(Muscles.CARDIO)),
}

enum class EquipmentChip(val equipment: Set<String>) {
    Dumbbells(Equipment.DUMBBELLS), Barbell(setOf(Equipment.BARBELL)), Machine(setOf(Equipment.MACHINE)), Cable(setOf(Equipment.CABLE)), Bodyweight(setOf(Equipment.BODYWEIGHT)),
}

/** How the library was opened: to browse, to pick exercises for a workout, or to swap one (RF-SAU-TREINO-014). */
enum class LibraryMode { Browse, Pick, Swap;
    companion object { fun of(value: String) = when (value) { "pick" -> Pick; "swap" -> Swap; else -> Browse } }
}

data class LibraryUi(
    val data: LibraryData,
    val mode: LibraryMode,
    val query: String = "",
    val muscle: MuscleChip = MuscleChip.All,
    val equipment: EquipmentChip? = null,
    val selected: List<String> = emptyList(),
    val workout: Workout? = null,
    /** "Dia 3": position of the workout in the member's plan (the dock says where the exercises go). */
    val dayNumber: Int? = null,
    val swapping: WorkoutExercise? = null,
    val busy: Boolean = false,
    /** A new workout: its name and its place in the plan, chosen before the exercises (RF-SAU-TREINO-003 C05 to C07). */
    val newName: String? = null,
    val placement: PlanPlacement? = null,
    /** The new workout is the first one of a new plan with this name (RF-SAU-TREINO-010). */
    val planName: String? = null,
    val failure: SaveFailure? = null,
    /** Swap: the exercise chosen to replace the one of the workout (single choice, "Trocar"). */
    val swapChoice: String? = null,
    /** The "Filtros" sheet is open; each choice in it applies at once (RF-SAU-EXERCICIO-001 C07). */
    val filtersOpen: Boolean = false,
) {
    val activeFilters: Int get() = (if (muscle == MuscleChip.All) 0 else 1) + (if (equipment == null) 0 else 1)

    /** "Criar exercício da família" by the search: the empty search has its own, and a swap only chooses among what exists. */
    val offersCreate: Boolean get() = mode != LibraryMode.Swap && rows.isNotEmpty()

    val query_: ExerciseQuery get() = ExerciseQuery(query, muscle.muscles, equipment?.equipment.orEmpty())

    /**
     * Chosen exercises stay on top while the member keeps searching; then the results (RN-SAU-EXERCICIO-004).
     * Searched once for each state: the screen reads them several times each time it draws (DIV-2411).
     */
    val rows: List<Exercise> by lazy(LazyThreadSafetyMode.NONE) { found() }

    /** In a swap, what the workout already has, the exercise being swapped too: none can be chosen (RN-SAU-TREINO-014). */
    val inWorkout: Set<String> by lazy(LazyThreadSafetyMode.NONE) {
        if (mode == LibraryMode.Swap) workout?.exercises?.map { it.exerciseId }.orEmpty().toSet() + listOfNotNull(swapping?.exerciseId) else emptySet()
    }

    /** "Trocar" is only for a choice the person sees: the search may have left it out of the list. */
    val offersSwap: Boolean get() = mode == LibraryMode.Swap && rows.any { it.id == swapChoice }

    private fun found(): List<Exercise> {
        val all = data.catalog.exercises
        // "Buscar outro exercício": the library in its usual order, with the muscle chip of the exercise preselected
        // (same primary group first, RN-SAU-TREINO-014), without the exercise being swapped.
        // Without a search, the section "Mesmos músculos" shows the first suggestions (RN-SAU-TREINO-014).
        // The workout's own exercises are not offered (r11: Remada unilateral, already in Puxar 1, is not listed), but a
        // typed name finds them, shown as already there, so that the search never denies an exercise that exists.
        if (mode == LibraryMode.Swap) {
            if (query.isNotBlank()) return data.search(query_)
            val found = data.search(query_).filterNot { it.id in inWorkout }
            val source = all.firstOrNull { it.id == swapping?.exerciseId } ?: return found.take(SWAP_SUGGESTIONS)
            val ids = found.map { it.id }.toSet()
            return ExerciseSearch.swapSuggestions(all, source, inWorkout).filter { it.id in ids }.take(SWAP_SUGGESTIONS)
        }
        val pinned = selected.mapNotNull { id -> all.firstOrNull { it.id == id } }
        return pinned + results.filterNot { it.id in selected }
    }

    /** What the search finds, the chosen ones too, in the order of RN-SAU-EXERCICIO-004; searched once, as [rows]. */
    private val results: List<Exercise> by lazy(LazyThreadSafetyMode.NONE) { data.search(query_) }

    /**
     * "Usados recentemente" only when the list starts with an exercise the member did: who never trained sees the library
     * without it (DIV-2913). Choosing an exercise does not change it.
     */
    val recentOverline: Boolean get() =
        mode != LibraryMode.Swap && muscle == MuscleChip.All && equipment == null && results.firstOrNull()?.id in data.lastUsed

    companion object {
        /** "Mesmos músculos": the first three suggestions (BibliotecaExercicios `trocar`). */
        const val SWAP_SUGGESTIONS = 5
    }
}

/** Why the new workout was not saved: the place in the plan is gone (saving again keeps it free), or anything else. */
enum class SaveFailure { Place, Other }

@HiltViewModel
class ExerciseLibraryViewModel @Inject constructor(private val exercises: ExerciseUseCases, private val workouts: WorkoutUseCases) : ViewModel() {
    private val _state = MutableStateFlow<Load<LibraryUi>>(Load.Loading)
    val state: StateFlow<Load<LibraryUi>> = _state
    private val effects = Channel<HealthEffect>(Channel.BUFFERED)
    val effect = effects.receiveAsFlow()
    private var knownFamily: Set<String>? = null

    fun load(route: MfpRoute.ExerciseLibrary) {
        _state.leaveFailure()
        viewModelScope.launch {
            val data = when (val r = exercises.library(route.memberId)) {
                is MfpResult.Success -> r.value
                is MfpResult.Failure -> { _state.value = Load.Failed(r.error); return@launch }
            }
            val workout = route.workoutId?.let { (workouts.workout(it) as? MfpResult.Success)?.value }
            val day = workout?.let { w -> (workouts.overview(w.memberId) as? MfpResult.Success)?.value?.plan?.cycle?.indexOf(w.id)?.takeIf { it >= 0 }?.plus(1) }
            val mode = LibraryMode.of(route.mode)
            val swapping = workout?.exercises?.firstOrNull { it.id == route.workoutExerciseId }
            // A family exercise created from here (empty search, "Criar exercício da família") comes back chosen.
            val family = data.catalog.exercises.filter { it.origin == ExerciseOrigin.Family }.map { it.id }.toSet()
            val created = knownFamily?.let { family - it }.orEmpty()
            knownFamily = family
            val previous = (_state.value as? Load.Ready)?.value
            // Chosen in the detail; one left by a choice that is over is dropped.
            val picked = listOfNotNull(exercises.takePickedInDetail())
            _state.value = Load.Ready(
                previous?.copy(data = data, workout = workout, dayNumber = day, selected = (previous.selected + created + picked).distinct(), query = if (created.isEmpty()) previous.query else "")
                    ?: LibraryUi(data, mode, workout = workout, dayNumber = day, swapping = swapping, muscle = if (mode == LibraryMode.Swap) muscleChipOf(swapping) else MuscleChip.All, newName = route.newName,
                        placement = PlanPlacement.of(route.placement), planName = route.planName).let { ui -> if (mode == LibraryMode.Swap) ui.copy(swapChoice = ui.rows.firstOrNull()?.id) else ui },
            )
        }
    }

    private fun muscleChipOf(exercise: WorkoutExercise?): MuscleChip =
        exercise?.primaryMuscles?.firstOrNull()?.let { m -> MuscleChip.entries.firstOrNull { it != MuscleChip.All && m in it.muscles } } ?: MuscleChip.All

    private fun edit(change: (LibraryUi) -> LibraryUi) = _state.update { s -> if (s is Load.Ready) Load.Ready(change(s.value)) else s }

    fun setQuery(text: String) = edit { it.copy(query = text) }
    fun openFilters() = edit { it.copy(filtersOpen = true) }
    fun closeFilters() = edit { it.copy(filtersOpen = false) }
    fun clearFilters() = edit { it.copy(muscle = MuscleChip.All, equipment = null) }
    /** The group chosen; a second touch goes back to "Todos". */
    fun selectMuscle(chip: MuscleChip) = edit { it.copy(muscle = if (it.muscle == chip) MuscleChip.All else chip) }
    fun toggleEquipment(chip: EquipmentChip) = edit { it.copy(equipment = if (it.equipment == chip) null else chip) }
    /** Picks or unpicks an exercise; in a swap the choice is single ("Trocar"). */
    fun toggle(exerciseId: String) = edit { s ->
        if (s.mode == LibraryMode.Swap) s.copy(swapChoice = exerciseId)
        else s.copy(selected = if (exerciseId in s.selected) s.selected - exerciseId else s.selected + exerciseId)
    }

    fun open(exercise: Exercise) {
        val s = (_state.value as? Load.Ready)?.value ?: return
        when (s.mode) {
            LibraryMode.Swap -> edit { it.copy(swapChoice = exercise.id) }
            else -> effects.trySend(HealthEffect.Navigate(MfpRoute.ExerciseDetail(exercise.id, s.data.memberId, adding = s.mode == LibraryMode.Pick)))
        }
    }

    fun create() {
        val s = (_state.value as? Load.Ready)?.value ?: return
        effects.trySend(HealthEffect.Navigate(MfpRoute.ExerciseCreate(name = s.query.trim().ifEmpty { null }, workoutId = s.workout?.id)))
    }

    /** The workout as it was when adding to it failed: coming back from an exercise reads it again, maybe already with what was chosen (DIV-2099). */
    private var addingTo: Workout? = null

    /**
     * "Adicionar 2 ao Dia 3": the chosen exercises go to the end of the workout (RF-SAU-EXERCICIO-001 C05). Without a
     * workout ("Novo treino"), they make a new one with the name and the place chosen before; [defaultName] when there is none.
     */
    fun addSelected(defaultName: String = "") {
        val s = (_state.value as? Load.Ready)?.value ?: return
        val workout = s.workout
        viewModelScope.launch {
            edit { it.copy(busy = true, failure = null) }
            val result = if (workout != null) workouts.addExercises(workout.id, s.selected, seen = addingTo ?: workout) else workouts.create(s.data.memberId, s.newName ?: defaultName, s.selected, s.placement, s.planName)
            addingTo = if (result is MfpResult.Failure) addingTo ?: workout else null
            when (result) {
                is MfpResult.Success -> {
                    if (workout != null) (result.value as? Workout)?.let(workouts::changedFromLibrary)
                    effects.send(HealthEffect.Back)
                }
                is MfpResult.Failure -> edit {
                    // The plan changed meanwhile: the place goes away and the next save keeps the workout free.
                    if (result.error.code in WorkoutUseCases.PLACE_REFUSED) it.copy(busy = false, failure = SaveFailure.Place, placement = null)
                    else it.copy(busy = false, failure = SaveFailure.Other)
                }
            }
        }
    }

    /** "Trocar": the chosen exercise takes the place of the one of the workout (RF-SAU-TREINO-014). */
    fun swap() { (_state.value as? Load.Ready)?.value?.swapChoice?.let(::swapTo) }

    /** The swap was sent, and it was not refused: another touch must not go back twice. */
    private var swapSent = false

    private fun swapTo(exerciseId: String) {
        val s = (_state.value as? Load.Ready)?.value ?: return
        val workout = s.workout ?: return
        val old = s.swapping ?: return
        if (swapSent) return
        swapSent = true
        viewModelScope.launch {
            val result = workouts.swap(workout.id, old.id, exerciseId)
            swapSent = result is MfpResult.Success
            if (result is MfpResult.Success) {
                workouts.changedFromLibrary(result.value)
                effects.send(HealthEffect.Back)
            } else effects.send(HealthEffect.NotSaved)
        }
    }
}

// ------------------------------------------------------------------------------------------------ Detail

/** The sheet "Vídeo de execução" (RF-SAU-EXERCICIO-007): [invalid] and [failed] go away when the link changes. */
data class VideoSheetUi(val link: String = "", val invalid: Boolean = false, val failed: Boolean = false)

@HiltViewModel
class ExerciseDetailViewModel @Inject constructor(private val exercises: ExerciseUseCases) : ViewModel() {
    private val _state = MutableStateFlow<Load<ExerciseOverview>>(Load.Loading)
    val state: StateFlow<Load<ExerciseOverview>> = _state
    private val effects = Channel<HealthEffect>(Channel.BUFFERED)
    val effect = effects.receiveAsFlow()
    /** Workouts that would lose the exercise (delete dialog), or null when the dialog is closed. */
    val deleting = MutableStateFlow<Int?>(null)
    /** The sheet that adds or changes the family's video, or null when it is closed. */
    val videoSheet = MutableStateFlow<VideoSheetUi?>(null)
    /** The video is being saved or taken away. */
    val videoBusy = MutableStateFlow(false)
    private val videoFailures = Channel<Unit>(Channel.BUFFERED)
    /** Taking the video away failed: with no sheet open, the screen says it in a snackbar. */
    val videoFailed = videoFailures.receiveAsFlow()
    private val countFailures = Channel<Unit>(Channel.BUFFERED)
    /** The workouts could not be counted: the dialog stays closed, since "em nenhum treino" would be a guess (DIV-2019). */
    val countFailed = countFailures.receiveAsFlow()
    private var memberId: String? = null

    fun load(exerciseId: String, memberId: String?) {
        _state.leaveFailure()
        this.memberId = memberId
        viewModelScope.launch {
            _state.value = when (val r = exercises.overview(exerciseId, memberId)) {
                is MfpResult.Success -> Load.Ready(r.value)
                is MfpResult.Failure -> Load.Failed(r.error)
            }
        }
    }

    private val ready get() = (_state.value as? Load.Ready)?.value

    fun history() { ready?.let { effects.trySend(HealthEffect.Navigate(MfpRoute.ExerciseHistory(it.exercise.id, memberId))) } }

    /** Base: "Duplicar como exercício da família"; family: edit it (same form). */
    fun duplicateOrEdit() { ready?.let { effects.trySend(HealthEffect.Navigate(MfpRoute.ExerciseCreate(copyOf = it.exercise.id))) } }

    fun askDelete() {
        val id = ready?.exercise?.id ?: return
        viewModelScope.launch {
            when (val using = exercises.workoutsUsing(id)) {
                is MfpResult.Success -> deleting.value = using.value
                is MfpResult.Failure -> countFailures.send(Unit)
            }
        }
    }

    fun dismissDelete() { deleting.value = null }

    /** The deletion was sent, and it was not refused: another touch must neither send it again nor go back twice. */
    private var deleteSent = false

    fun confirmDelete() {
        val exercise = ready?.exercise ?: return
        if (deleteSent) return
        deleteSent = true
        viewModelScope.launch {
            val r = exercises.delete(exercise.id)
            deleteSent = r is MfpResult.Success
            // The notice sits under the confirmation: it closes either way, and the member asks again (DIV-2180).
            deleting.value = null
            effects.send(
                when {
                    r !is MfpResult.Failure -> HealthEffect.Back
                    r.error.code == ExerciseUseCases.ONLY_EXERCISE_OF_WORKOUT -> HealthEffect.OnlyExercise(exercise.name)
                    else -> HealthEffect.NotSaved
                },
            )
        }
    }

    fun editVideo() { if (ready?.video?.canChange == true && !videoBusy.value) videoSheet.value = VideoSheetUi() }

    fun closeVideo() { videoSheet.value = null }

    fun typeVideoLink(link: String) = videoSheet.update { it?.copy(link = link, invalid = false, failed = false) }

    /** "Salvar": a link that is not of YouTube stays in the field with the error, and nothing is sent (C03). */
    fun saveVideo() {
        val sheet = videoSheet.value ?: return
        if (VideoLink.normalize(sheet.link) == null) { videoSheet.value = sheet.copy(invalid = true, failed = false); return }
        changeVideo(sheet.link) { ok -> videoSheet.update { if (ok) null else it?.copy(failed = true) } }
    }

    fun removeVideo() = changeVideo(null) { ok -> if (!ok) videoFailures.trySend(Unit) }

    private fun changeVideo(link: String?, done: (Boolean) -> Unit) {
        val id = ready?.exercise?.id ?: return
        if (videoBusy.value) return
        videoBusy.value = true
        viewModelScope.launch {
            val r = exercises.setVideo(id, link)
            if (r is MfpResult.Success) _state.update { s ->
                // The same link again changes nothing in the service: who added it and when stay.
                if (s !is Load.Ready || (link != null && s.value.video?.video?.url == r.value?.video?.url)) s else Load.Ready(s.value.copy(video = r.value))
            }
            videoBusy.value = false
            done(r is MfpResult.Success)
        }
    }

    /** "Adicionar ao treino": back to the choice of exercises, with this one chosen (FL-SAU-EXERCICIO-01 A1). */
    fun addToWorkout() {
        exercises.pickedInDetail(ready?.exercise?.id ?: return)
        effects.trySend(HealthEffect.Back)
    }
}

// ------------------------------------------------------------------------------------------------ History

enum class HistoryMetric { OneRepMax, Heaviest, Volume }

@HiltViewModel
class ExerciseHistoryViewModel @Inject constructor(private val exercises: ExerciseUseCases) : ViewModel() {
    private val _state = MutableStateFlow<Load<ExerciseProgress>>(Load.Loading)
    val state: StateFlow<Load<ExerciseProgress>> = _state
    val metric = MutableStateFlow(HistoryMetric.OneRepMax)

    fun load(exerciseId: String, memberId: String?) {
        _state.leaveFailure()
        viewModelScope.launch {
            _state.value = when (val r = exercises.progress(exerciseId, memberId)) {
                is MfpResult.Success -> Load.Ready(r.value)
                is MfpResult.Failure -> Load.Failed(r.error)
            }
        }
    }

    fun select(m: HistoryMetric) { metric.value = m }
}

// ------------------------------------------------------------------------------------------------ Create / edit

data class ExerciseForm(
    val name: String = "",
    /** Primary groups, up to [ExerciseSearch.PRIMARY_MAX] (r11 `criar`: Glúteos and Quadríceps). */
    val primaries: List<String> = emptyList(),
    val equipment: String = Equipment.OTHER,
    /** Null until the person picks one: nothing comes chosen (RF-SAU-EXERCICIO-003 C02, as the web and the iPhone). */
    val logType: LogType? = null,
    /** How the time counts; only for [LogType.Duration]. */
    val timerMode: TimerMode? = null,
    val secondary: List<String> = emptyList(),
    val allMuscles: Boolean = false,
    val editingId: String? = null,
    val duplicatedFrom: String? = null,
    val suggested: List<String> = emptyList(),
    val muscleOrder: List<String> = emptyList(),
    val equipmentOrder: List<String> = emptyList(),
    val vocabulary: com.myfamilypal.feature.workouts.domain.ExerciseVocabulary? = null,
    /** A save was tried: the fields that are missing are highlighted until they are filled in. */
    val checked: Boolean = false,
    val busy: Boolean = false,
    /** The library could not be read, and there is no form without it. */
    val failed: Boolean = false,
) {
    val nameInvalid: Boolean get() = checked && name.trim().length !in 1..ExerciseSearch.NAME_MAX
    val logTypeMissing: Boolean get() = checked && logType == null
}

@HiltViewModel
class ExerciseCreateViewModel @Inject constructor(private val exercises: ExerciseUseCases, private val workouts: WorkoutUseCases) : ViewModel() {
    private val _state = MutableStateFlow(ExerciseForm())
    val state: StateFlow<ExerciseForm> = _state
    private val effects = Channel<HealthEffect>(Channel.BUFFERED)
    val effect = effects.receiveAsFlow()

    fun load(name: String?, copyOf: String?, workoutId: String? = null) {
        _state.update { it.copy(failed = false) }
        viewModelScope.launch {
            val data = (exercises.library(null) as? MfpResult.Success)?.value
                ?: return@launch _state.update { it.copy(failed = it.vocabulary == null) }
            val vocabulary = data.catalog.vocabulary
            val source = copyOf?.let { id -> data.catalog.exercises.firstOrNull { it.id == id } }
            // The four groups most used as primary in the library, then "Mais…" for the whole list.
            val byLibrary = data.catalog.exercises.flatMap { it.primaryMuscles }.groupingBy { it }.eachCount()
                .entries.sortedWith(compareByDescending<Map.Entry<String, Int>> { it.value }.thenBy { vocabulary.muscles.keys.indexOf(it.key) }).map { it.key }
            // Created from a workout's library (Pernas 1): its muscles first, by weight in the workout (primary 2,
            // secondary 1, as the workout summary), then in the library's order: Glúteos, Quadríceps, Posteriores, Panturrilhas.
            val scores = mutableMapOf<String, Int>()
            workoutId?.let { (workouts.workout(it) as? MfpResult.Success)?.value }?.exercises.orEmpty().forEach { e ->
                e.primaryMuscles.forEach { scores[it] = (scores[it] ?: 0) + 2 }
                (e.secondaryMuscles - e.primaryMuscles.toSet()).forEach { scores[it] = (scores[it] ?: 0) + 1 }
            }
            val order = vocabulary.muscles.keys.toList()
            val fromWorkout = scores.keys.sortedWith(compareByDescending<String> { scores[it] ?: 0 }.thenBy { order.indexOf(it) })
            val frequent = (fromWorkout + byLibrary).distinct()
            val base = ExerciseForm(
                name = name.orEmpty(),
                vocabulary = vocabulary,
                muscleOrder = vocabulary.muscles.keys.toList(),
                equipmentOrder = vocabulary.equipment.keys.toList(),
            )
            _state.value = when {
                source == null -> base.copy(suggested = frequent.take(SUGGESTED))
                source.origin == ExerciseOrigin.Family -> base.copy(
                    name = source.name, primaries = source.primaryMuscles.take(ExerciseSearch.PRIMARY_MAX), secondary = source.secondaryMuscles, equipment = source.equipment,
                    logType = source.logType, timerMode = source.timer, editingId = source.id, suggested = (source.primaryMuscles + frequent).distinct().take(SUGGESTED),
                )
                else -> exercises.duplicateDraft(source).let { d ->
                    base.copy(name = d.name, primaries = d.primaryMuscles.take(ExerciseSearch.PRIMARY_MAX), secondary = d.primaryMuscles.drop(ExerciseSearch.PRIMARY_MAX) + d.secondaryMuscles, equipment = d.equipment,
                        logType = d.logType, timerMode = TimerMode.of(d.logType, d.timerMode), duplicatedFrom = source.id, suggested = (d.primaryMuscles + frequent).distinct().take(SUGGESTED))
                }
            }
        }
    }

    fun setName(v: String) = _state.update { it.copy(name = v.take(ExerciseSearch.NAME_MAX)) }
    /** Toggles a primary group; a fourth one is ignored (ExerciseSearch.PRIMARY_MAX). */
    fun selectMuscle(id: String) = _state.update {
        when {
            id in it.primaries -> it.copy(primaries = it.primaries - id)
            it.primaries.size >= ExerciseSearch.PRIMARY_MAX -> it
            else -> it.copy(primaries = it.primaries + id)
        }
    }
    fun showAllMuscles() = _state.update { it.copy(allMuscles = true) }
    fun setEquipment(id: String) = _state.update { it.copy(equipment = id) }
    /** "Como registrar"; an exercise by time says how the clock counts (RF-SAU-EXERCICIO-003 C05). */
    fun setLogType(t: LogType, mode: TimerMode? = null) = _state.update { it.copy(logType = t, timerMode = TimerMode.of(t, mode)) }

    /** "Salvar e adicionar": creates (or saves) the family exercise; the library that opened the form picks it. */
    fun save() {
        val f = _state.updateAndGet { it.copy(checked = true) }
        val logType = f.logType
        if (f.busy || f.nameInvalid || logType == null) return
        val draft = ExerciseDraft(f.name, f.primaries, f.secondary.filter { it !in f.primaries }, f.equipment, logType, f.duplicatedFrom, f.timerMode)
        viewModelScope.launch {
            _state.update { it.copy(busy = true) }
            val r = if (f.editingId != null) exercises.update(f.editingId, draft) else exercises.create(draft)
            if (r is MfpResult.Success) return@launch effects.send(HealthEffect.Back)
            _state.update { it.copy(busy = false) }
            effects.send(HealthEffect.NotSaved)
        }
    }

    companion object { const val SUGGESTED = 4 }
}

