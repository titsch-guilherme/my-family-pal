package com.myfamilypal.feature.workouts.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.code
import com.myfamilypal.core.navigation.MfpDestinationMember
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.application.CopySource
import com.myfamilypal.feature.workouts.application.ExerciseUseCases
import com.myfamilypal.feature.workouts.application.PlanReturn
import com.myfamilypal.feature.workouts.application.WorkoutUseCases
import com.myfamilypal.feature.workouts.application.WorkoutsOverview
import com.myfamilypal.feature.workouts.domain.ActiveSessionInfo
import com.myfamilypal.feature.workouts.domain.CopyScope
import com.myfamilypal.feature.workouts.domain.Exercise
import com.myfamilypal.feature.workouts.adapters.fieldTime
import com.myfamilypal.feature.workouts.domain.ExerciseVocabulary
import com.myfamilypal.feature.workouts.domain.NewWorkouts
import com.myfamilypal.feature.workouts.domain.PlanModel
import com.myfamilypal.feature.workouts.domain.PlanPlacement
import com.myfamilypal.feature.workouts.domain.Plans
import com.myfamilypal.feature.workouts.domain.QuickLogs
import com.myfamilypal.feature.workouts.domain.SetTarget
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutExercise
import com.myfamilypal.feature.workouts.domain.WorkoutPlan
import com.myfamilypal.feature.workouts.domain.Workouts
import com.myfamilypal.feature.workouts.domain.session.SetTimers
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import java.time.DayOfWeek
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.LocalTime
import java.util.Locale
import javax.inject.Inject

/** Overlay of the Treinos screen: one sheet or dialog at a time. */
sealed interface PlanOverlay {
    data class Actions(val exerciseId: String) : PlanOverlay
    /**
     * Editing the targets of one exercise: text of each cell while typing, the rest and "Aplicar às séries seguintes".
     * [saving] while they are sent: the sheet does not close (RN-APP-TELA-006).
     */
    data class Sets(val exerciseId: String, val loads: List<String>, val reps: List<String>, val rest: String, val applyToNext: Boolean = false, val current: Int = 0, val focused: Boolean = false, val saving: Boolean = false, val failed: Boolean = false) : PlanOverlay
    data class Swap(val exerciseId: String, val suggestions: List<Exercise>) : PlanOverlay
    data object PlanMenu : PlanOverlay
    /** Copy of the plan, or of one workout when [workoutId] is given ("Copiar para…" of the workout actions). */
    data class Copy(val targetId: String?, val workoutId: String? = null) : PlanOverlay
    /** "Ações do treino": edit, copy or delete the workout of the day (RF-SAU-TREINO-004/-005/-016). */
    data class WorkoutActions(val workoutId: String) : PlanOverlay
    data class DeleteWorkout(val workoutId: String) : PlanOverlay
    /**
     * "Novo treino": the name, then the place in the plan. [model] is the plan's (null without one); [cycleDays], how many
     * days it has; [existing], whether a workout the member already has can go in instead.
     */
    data class NewWorkout(
        val name: String,
        val suggested: String,
        val model: PlanModel?,
        val cycleDays: Int = 0,
        val weekday: DayOfWeek? = null,
        val free: Boolean = false,
        val tried: Boolean = false,
        val newPlan: NewPlan? = null,
        val existing: Boolean = false,
    ) : PlanOverlay {
        val full: Boolean get() = model == PlanModel.Cycle && cycleDays >= Plans.CYCLE_MAX
        val placement: PlanPlacement? get() = when {
            model == null || free || full -> null
            weekday != null -> PlanPlacement.Weekday(weekday)
            else -> PlanPlacement.CycleEnd
        }
    }
    /** "Usar um treino que já existe", in a plan by structure. */
    data object AddToPlan : PlanOverlay
    data class RemoveFromPlan(val position: Int) : PlanOverlay
    data object PlanNeedsWorkout : PlanOverlay
    data object ArchivePlan : PlanOverlay
    /**
     * "Registrar treino feito" (RF-SAU-TREINO-007 C04, C05): date, time and minutes as typed. [tried] shows what is wrong
     * after the first "Registrar"; [saving] while it is sent, and [failed] when the service did not take it.
     */
    data class LogDone(
        val workoutId: String,
        val sessionId: String,
        val now: LocalDateTime,
        val date: LocalDate,
        val time: String,
        val minutes: String,
        val estimate: String,
        val tried: Boolean = false,
        val saving: Boolean = false,
        val failed: Boolean = false,
    ) : PlanOverlay {
        val at: LocalDateTime? get() = WorkoutsPlanViewModel.parseTime(time)?.let(date::atTime)
        val dateOk: Boolean get() = QuickLogs.validDate(date, now.toLocalDate())
        val timeOk: Boolean get() = at?.let { !dateOk || it <= now } ?: false
        val minutesOk: Boolean get() = QuickLogs.validMinutes(minutes)
        val changed: Boolean get() = date != now.toLocalDate() || time != clockText(now) || minutes != estimate

        companion object {
            fun clockText(at: LocalDateTime): String = "%02d:%02d".format(at.hour, at.minute)
        }
    }
    /** "Criar plano de treino": its name and model (RF-SAU-TREINO-006/-010). */
    data class CreatePlan(val name: String = "", val weekly: Boolean = false) : PlanOverlay
    /** "Copiar de alguém da família": the plans of the other adults (RF-SAU-TREINO-016). */
    data class CopyFrom(val sources: List<CopySource>) : PlanOverlay
    /** "Por dia da semana": the workout (null is a rest) and the time of each weekday, as typed (RF-SAU-TREINO-006 C01, -010 C08); [newPlan] is the name of a plan being created. */
    data class Weekly(val workouts: Map<DayOfWeek, String?>, val times: Map<DayOfWeek, String>, val newPlan: String? = null, val saving: Boolean = false, val failed: Boolean = false) : PlanOverlay {
        val valid: Boolean get() = workouts.values.any { it != null } && workouts.keys.all { workouts[it] == null || times[it].isNullOrBlank() || WorkoutsPlanViewModel.parseTime(times[it].orEmpty()) != null }
    }
    data class Conflict(val session: ActiveSessionInfo, val workoutId: String) : PlanOverlay
}

/** A plan being created: "Criar plano de treino" of a member without workouts asks for the first one. */
data class NewPlan(val name: String, val weekly: Boolean)

/** Snackbars of the screen: what was removed (with undo), what left the plan, where it was copied or what was not saved. */
sealed interface PlanNotice {
    data class Removed(val name: String, val dayNumber: Int?, val workoutName: String) : PlanNotice
    data class Copied(val targetName: String) : PlanNotice
    data class RemovedFromPlan(val name: String) : PlanNotice
    data class Archived(val planName: String) : PlanNotice
    data object NotSaved : PlanNotice
    /** The workout keeps at least one exercise (RN-SAU-TREINO-004). */
    data object NeedsExercise : PlanNotice
    /** [nextDay]: the day of the structure that comes next, 1-based; null outside a structure plan. */
    data class Logged(val name: String, val date: LocalDate, val today: LocalDate, val nextDay: Int?) : PlanNotice
}

data class PlanUi(
    val overview: WorkoutsOverview,
    val vocabulary: ExerciseVocabulary,
    /** Compact and medium: "Visão geral" (false) or the day detail (true). From 840 dp both panes show. */
    val dayTab: Boolean = false,
    /** Position of the day shown in the detail (the next one by default). */
    val dayPosition: Int? = overview.nextPosition,
    val overlay: PlanOverlay? = null,
    /** A workout outside the plan opened from "Treinos livres" (DEC-192); wins over [dayPosition]. */
    val workoutId: String? = null,
) {
    val day: Workout? get() = workoutId?.let { id -> overview.workouts.firstOrNull { it.id == id } }
        ?: dayPosition?.let { overview.days.getOrNull(it)?.workout }
    val dayNumber: Int? get() = if (workoutId != null) null else dayPosition?.plus(1)
    /** Where the workout on screen is in the plan, to take it out (RF-SAU-TREINO-017); null for a free workout. */
    val planPosition: Int? get() = dayPosition?.takeIf { workoutId == null && overview.days.getOrNull(it)?.workout != null }
    /** The guided session of the workout shown is open: it goes on from there, with no quick log (RF-SAU-TREINO-007 C06). */
    val ongoingHere: Boolean get() = day?.let { it.id == overview.activeSession?.workoutId } ?: false
    /** The overview read again: the detail tab follows the next workout, unless the person chose or opened a day. */
    fun with(read: WorkoutsOverview): PlanUi = copy(overview = read, dayPosition = if (followsNext) read.nextPosition else dayPosition)
    val followsNext: Boolean get() = !dayTab && workoutId == null && dayPosition == overview.nextPosition
    fun exercise(id: String): WorkoutExercise? = day?.exercises?.firstOrNull { it.id == id }
}

@HiltViewModel
class WorkoutsPlanViewModel @Inject constructor(private val workouts: WorkoutUseCases, private val exercises: ExerciseUseCases) : ViewModel() {
    private val _state = MutableStateFlow<Load<PlanUi>>(Load.Loading)
    val state: StateFlow<Load<PlanUi>> = _state
    private val effects = Channel<HealthEffect>(Channel.BUFFERED)
    val effect = effects.receiveAsFlow()
    private val notices = Channel<PlanNotice>(Channel.BUFFERED)
    val notice = notices.receiveAsFlow()
    private var memberId: String? = null
    private var undo: Triple<String, WorkoutExercise, Int>? = null
    private var vocabulary: ExerciseVocabulary? = null

    /** The language [vocabulary] was read in: this screen outlives a change of language made in Preferências (DIV-2295). */
    private var vocabularyLanguage: String? = null

    private val ui get() = (_state.value as? Load.Ready)?.value

    /**
     * One change at a time, in the order they were made (DIV-2160): each one reads the workout or the plan, changes it and
     * saves it whole, so two at once lose one of them, and one held by the gateway's limit would land over the next.
     */
    private val writes = Mutex()

    /** Changes being sent or waiting for their turn. */
    private var sending = 0

    /** A read was left out because a change was on its way: whoever ends last reads again. */
    private var behind = false

    /** Moves on with each change the service took: a read that started before it brings the workout or the plan as it was (DIV-2292). */
    private var changed = 0

    /** Moves on when the days on the service stop being the ones a queued move was dragged over. */
    private var daysChanged = 0

    /** [daysChanged] when the days on screen were read: behind it, the screen still shows days the service does not have. */
    private var daysShown = 0

    private suspend fun <T> inTurn(block: suspend () -> T): T {
        sending++
        try {
            return writes.withLock { block().also { if ((it as Any?) !is MfpResult.Failure) changed++ } }
        } finally {
            sending--
            if (sending == 0 && behind) viewModelScope.launch { refresh() }
        }
    }

    /** A change of the days of the plan: see [daysChanged]. */
    private suspend fun <T> planInTurn(block: suspend () -> MfpResult<T>): MfpResult<T> = inTurn { block().also { if (it is MfpResult.Success) daysChanged++ } }

    /** With another change on its way, what was read or saved is already old, and would undo on screen what comes next. */
    private fun waitsForAnother(): Boolean = (sending > 0).also { if (it) behind = true }

    /**
     * The screen opened, or came back to the front. Without a member, the one chosen in another section of Saúde
     * (RN-APP-NAV-008), then the last one shown here. Back from the session or the library, the workout that was open
     * stays open (DIV-1615).
     */
    fun load(memberId: String? = MfpDestinationMember.selected.value ?: this.memberId) {
        this.memberId = memberId
        viewModelScope.launch {
            showOpenSession()
            refresh(entering = true)
            val member = ui?.overview?.member?.id ?: return@launch
            when (val back = workouts.takeReturnToPlan(member)) {
                null -> Unit
                is PlanReturn.Archived -> notices.send(PlanNotice.Archived(back.planName))
                is PlanReturn.Open -> openWorkout(back.workoutId)
            }
            workouts.takeChangedFromLibrary(member)?.let { showUpdated(it) }
        }
    }

    /**
     * Back from the session, the plan on screen gets the "Treino em andamento" notice before the service is read again: the
     * session is on the device, and a notice that came with the read pushed the list away from a tap (DIV-2412). One that
     * ended goes with the read, so "Iniciar treino" does not offer again the workout just done.
     */
    private suspend fun showOpenSession() {
        val shown = ui?.overview?.member?.id?.takeIf { memberId == null || it == memberId } ?: return
        val open = workouts.openSession(shown) ?: return
        edit { if (it.overview.member.id == shown) it.copy(overview = it.overview.copy(activeSession = open)) else it }
    }

    /** "Tentar de novo", for the same person. */
    fun retry() {
        _state.leaveFailure()
        load(memberId)
    }

    /** The names of the muscles and equipment in the language of the app now; without an answer, the ones read before. */
    private suspend fun readVocabulary(): ExerciseVocabulary? {
        val language = Locale.getDefault().language
        if (vocabulary == null || vocabularyLanguage != language) {
            (exercises.library(null) as? MfpResult.Success)?.value?.catalog?.vocabulary?.let {
                vocabulary = it
                vocabularyLanguage = language
            }
        }
        return vocabulary
    }

    /**
     * [quiet]: without an answer, what is on screen stays, for a read nobody asked for. [entering]: the screen opened or
     * came back to the front.
     */
    private suspend fun refresh(keepView: Boolean = true, quiet: Boolean = false, entering: Boolean = false) {
        val before = ui
        val v = readVocabulary()
        var days: Int
        var r: MfpResult<WorkoutsOverview>
        do {
            days = daysChanged
            val at = changed
            r = workouts.overview(memberId)
        } while (at != changed && sending == 0)
        // A read started before the one on screen, and answered after it, would bring old days back.
        if (days < daysShown || keepView && !entering && waitsForAnother()) return
        behind = false
        when (r) {
            is MfpResult.Success -> {
                daysShown = days
                // A read can take seconds while the projection catches up with a command (ADR-0078). What the person
                // opened meanwhile (a workout, a day) stays: the E2E journey Android 03/06 against dev lost that tap.
                val shown = ui?.takeIf { (keepView || it !== before) && it.overview.member.id == r.value.member.id }
                val previous = when {
                    !entering || shown !== before -> shown
                    // The workout that was open was deleted in its own screen: back to the overview.
                    shown?.day?.id.let { id -> id != null && r.value.workouts.none { it.id == id } } -> null
                    // The plan was archived or changed for another one: its open day is not a day of the new one.
                    shown?.workoutId == null && shown?.overview?.plan?.id != r.value.plan?.id -> null
                    else -> shown?.copy(overlay = null)
                }
                val names = v ?: previous?.vocabulary ?: ExerciseVocabulary(emptyMap(), emptyMap(), emptyMap())
                _state.value = Load.Ready(previous?.with(r.value)?.copy(vocabulary = names) ?: PlanUi(r.value, names))
            }
            is MfpResult.Failure -> if (!quiet) _state.value = Load.Failed(r.error)
        }
    }

    /**
     * After a command that changed a workout: the workout as the command left it shows at once, and the service is read
     * again, a little longer each time, until the read has it too. The read side catches up a moment after the command,
     * and a read taken before that showed the previous state, or the one of the command before (DIV-228, against dev).
     * A read that never catches up in about 10 s is shown as it is.
     */
    private suspend fun showUpdated(updated: Workout) {
        if (waitsForAnother()) return
        edit { it.copy(overview = it.overview.reordered(updated.id, updated.exercises)) }
        val at = changed
        for (wait in SETTLE_WAITS) {
            delay(wait)
            // A later change shows itself: waiting for this one would bring the order before it back (DIV-2292).
            if (at != changed) return
            val days = daysChanged
            val r = workouts.overview(memberId)
            if (at != changed || waitsForAnother()) return
            if (days >= daysShown && r is MfpResult.Success && r.value.workouts.firstOrNull { it.id == updated.id }?.exercises == updated.exercises) {
                val previous = ui?.takeIf { it.overview.member.id == r.value.member.id }
                if (previous != null) {
                    daysShown = days
                    _state.value = Load.Ready(previous.with(r.value))
                }
                return
            }
        }
        refresh()
    }

    private fun edit(change: (PlanUi) -> PlanUi) = _state.update { s -> if (s is Load.Ready) Load.Ready(change(s.value)) else s }

    fun selectMember(id: String) {
        MfpDestinationMember.select(id)
        load(id)
    }
    fun showDay(show: Boolean) = edit { it.copy(dayTab = show) }
    fun openDay(position: Int) = edit { it.copy(dayPosition = position, workoutId = null, dayTab = true) }
    fun openWorkout(id: String) = edit { it.copy(workoutId = id, dayPosition = null, dayTab = true) }
    /** The day the detail tab shows, without leaving the overview. */
    fun focusDay(position: Int) = edit { it.copy(dayPosition = position, workoutId = null) }
    fun close() = edit { it.copy(overlay = null) }
    fun openActions(exerciseId: String) = edit { it.copy(overlay = PlanOverlay.Actions(exerciseId)) }
    fun openPlanMenu() = edit { it.copy(overlay = PlanOverlay.PlanMenu) }
    fun openCopy() = edit { it.copy(overlay = PlanOverlay.Copy(it.overview.copyTargets.firstOrNull()?.id)) }
    fun chooseCopyTarget(id: String) = edit { s -> (s.overlay as? PlanOverlay.Copy)?.let { s.copy(overlay = it.copy(targetId = id)) } ?: s }

    // -------------------------------------------------------------------------------------------- the workout of the day

    fun openWorkoutActions() = edit { s -> s.day?.let { s.copy(overlay = PlanOverlay.WorkoutActions(it.id)) } ?: s }

    /** "Editar treino": its own screen (name, exercises, delete). */
    fun editWorkout() {
        val id = (ui?.overlay as? PlanOverlay.WorkoutActions)?.workoutId ?: ui?.day?.id ?: return
        edit { it.copy(overlay = null) }
        effects.trySend(HealthEffect.Navigate(MfpRoute.WorkoutEdit(id)))
    }

    /** "Registrar como feito": the sheet starts with now and the estimate of the workout (RF-SAU-TREINO-007 C04). */
    fun openLogDone() = edit { s ->
        val id = (s.overlay as? PlanOverlay.WorkoutActions)?.workoutId ?: s.day?.id
        val workout = s.overview.workouts.firstOrNull { it.id == id } ?: return@edit s
        if (s.overview.activeSession?.workoutId == workout.id) return@edit s
        val now = workouts.now()
        val estimate = Workouts.estimatedMinutes(workout).toString()
        s.copy(overlay = PlanOverlay.LogDone(workout.id, workouts.newSessionId(), now, now.toLocalDate(), PlanOverlay.LogDone.clockText(now), estimate, estimate))
    }

    private fun editLogDone(change: (PlanOverlay.LogDone) -> PlanOverlay.LogDone) = edit { s -> (s.overlay as? PlanOverlay.LogDone)?.let { s.copy(overlay = change(it)) } ?: s }
    fun setLogDate(date: LocalDate) = editLogDone { it.copy(date = date) }
    fun setLogTime(text: String) = editLogDone { it.copy(time = text) }
    fun setLogMinutes(text: String) = editLogDone { it.copy(minutes = text) }

    /** "Registrar": the day shows "feito hoje" and the plan moves on; refused, the sheet stays with what was typed. */
    fun logDone() {
        val s = ui ?: return
        val o = s.overlay as? PlanOverlay.LogDone ?: return
        if (o.saving) return
        val workout = s.overview.workouts.firstOrNull { it.id == o.workoutId } ?: return
        val at = o.at
        if (at == null || !o.dateOk || !o.timeOk || !o.minutesOk) return editLogDone { it.copy(tried = true) }
        val plan = s.overview.plan
        val done = Plans.positionDone(plan, workout.id)
        editLogDone { it.copy(tried = true, saving = true, failed = false) }
        viewModelScope.launch {
            if (workouts.logDone(workout, o.sessionId, at, o.minutes.trim().toIntOrNull()) is MfpResult.Success) {
                edit { it.copy(overlay = null) }
                notices.send(PlanNotice.Logged(workout.name, o.date, o.now.toLocalDate(), done?.let { Plans.nextPosition(plan!!.cycle, it) }?.plus(1)))
                refresh()
            } else {
                editLogDone { it.copy(saving = false, failed = true) }
            }
        }
    }

    fun copyWorkout() = edit { s ->
        val id = (s.overlay as? PlanOverlay.WorkoutActions)?.workoutId ?: return@edit s
        s.copy(overlay = PlanOverlay.Copy(s.overview.copyTargets.firstOrNull()?.id, workoutId = id))
    }

    fun askDeleteWorkout() = edit { s -> ((s.overlay as? PlanOverlay.WorkoutActions)?.workoutId ?: s.day?.id)?.let { s.copy(overlay = PlanOverlay.DeleteWorkout(it)) } ?: s }

    /** The workout being deleted: another touch on "Excluir" must not send it again and say that it failed. */
    private var deletingId: String? = null

    /** Deletes the workout; it leaves the plan and the sessions stay (RF-SAU-TREINO-005). */
    fun deleteWorkout() {
        val o = ui?.overlay as? PlanOverlay.DeleteWorkout ?: return
        if (deletingId == o.workoutId) return
        deletingId = o.workoutId
        viewModelScope.launch {
            val deleted = planInTurn { workouts.delete(o.workoutId) } is MfpResult.Success
            deletingId = null
            if (deleted) {
                edit { it.copy(overlay = null, dayPosition = it.overview.nextPosition, workoutId = null, dayTab = false) }
                refresh()
            } else notDone(o)
        }
    }

    /** The notice sits under what is open: [asked] closes, and the member asks again (DIV-2172). */
    private suspend fun notDone(asked: PlanOverlay?) {
        edit { if (it.overlay == asked) it.copy(overlay = null) else it }
        notices.send(PlanNotice.NotSaved)
    }

    /** [notDone] for a change of the plan or of a workout: only its answer may have been lost, so the screen reads again what the service has (DIV-2173). */
    private suspend fun changeNotDone(asked: PlanOverlay?) {
        notDone(asked)
        refresh(quiet = true)
    }

    // -------------------------------------------------------------------------------------------- new workout and new plan

    /**
     * "Novo treino" (RF-SAU-TREINO-003 C05 to C09): the name comes first, suggested with the next free letter after [word]
     * ("Treino D"), then the place in the plan. With [newPlan] it is the first workout of a plan being created.
     */
    fun openNewWorkout(word: String, newPlan: NewPlan? = null) = edit { s ->
        val o = s.overview
        val name = NewWorkouts.nextLetter(o.workouts.map { it.name }, word)?.let { "$word $it" }.orEmpty()
        val weekly = if (newPlan != null) newPlan.weekly else o.plan?.model == PlanModel.Weekly
        s.copy(
            overlay = PlanOverlay.NewWorkout(
                name = name,
                suggested = name,
                model = if (newPlan == null && o.plan == null) null else if (weekly) PlanModel.Weekly else PlanModel.Cycle,
                cycleDays = if (newPlan == null) o.plan?.cycle?.size ?: 0 else 0,
                weekday = if (weekly) NewWorkouts.firstRestDay(o.plan?.weekly.orEmpty(), o.today.dayOfWeek) else null,
                newPlan = newPlan,
                existing = newPlan == null && o.plan != null && o.workouts.isNotEmpty(),
            ),
        )
    }

    private fun editNewWorkout(change: (PlanOverlay.NewWorkout) -> PlanOverlay.NewWorkout) = edit { s -> (s.overlay as? PlanOverlay.NewWorkout)?.let { s.copy(overlay = change(it)) } ?: s }
    fun setNewWorkoutName(text: String) = editNewWorkout { it.copy(name = text) }
    fun setNewWorkoutDay(day: DayOfWeek) = editNewWorkout { it.copy(weekday = day) }
    fun setNewWorkoutFree(free: Boolean) = editNewWorkout { it.copy(free = free) }

    /** "Escolher exercícios": the workout is made only with the first exercise, in the library. */
    fun chooseExercises() {
        val s = ui ?: return
        val o = s.overlay as? PlanOverlay.NewWorkout ?: return
        if (!NewWorkouts.validName(o.name)) return editNewWorkout { it.copy(tried = true) }
        edit { it.copy(overlay = null) }
        effects.trySend(HealthEffect.Navigate(MfpRoute.ExerciseLibrary(mode = "pick", memberId = s.overview.member.id, newName = o.name.trim(), placement = o.placement?.key, planName = o.newPlan?.name)))
    }

    /** "Usar um treino que já existe": the week to fill, or the workouts to put at the end of the cycle. */
    fun useExisting() = if (ui?.overview?.plan?.model == PlanModel.Weekly) openWeekly() else edit { it.copy(overlay = PlanOverlay.AddToPlan) }

    /** The plan as it was when adding a day to it failed: the answer may have been lost, and the day is not added twice (DIV-2099). */
    private var planBeforeFailure: WorkoutPlan? = null

    private suspend fun addingDay(s: PlanUi, add: suspend (seen: WorkoutPlan?) -> MfpResult<WorkoutPlan>): MfpResult<WorkoutPlan> {
        val shown = s.overview.plan
        // Read again since, or of another member: the person sees the day of that attempt, and one more is a new wish.
        val seen = planBeforeFailure?.takeIf { it.id == shown?.id && it.cycle == shown.cycle }
        return add(seen).also { planBeforeFailure = if (it is MfpResult.Failure) shown else null }
    }

    fun addToPlan(workoutId: String) = command { s -> addingDay(s) { workouts.addToCycle(s.overview.member.id, workoutId, it) } }

    fun openCreatePlan() = edit { it.copy(overlay = PlanOverlay.CreatePlan()) }
    fun setPlanName(text: String) = edit { s -> (s.overlay as? PlanOverlay.CreatePlan)?.let { s.copy(overlay = it.copy(name = text)) } ?: s }
    fun setPlanWeekly(weekly: Boolean) = edit { s -> (s.overlay as? PlanOverlay.CreatePlan)?.let { s.copy(overlay = it.copy(weekly = weekly)) } ?: s }

    /**
     * "Salvar" of "Criar plano de treino" (RF-SAU-TREINO-010 C09). A plan needs a workout: without any, the first one is
     * made now and the plan is saved with it. With workouts, the cycle takes them all and the week asks the day of each one.
     */
    fun savePlan(word: String) {
        val s = ui ?: return
        val o = s.overlay as? PlanOverlay.CreatePlan ?: return
        if (!NewWorkouts.validName(o.name)) return
        val name = o.name.trim()
        when {
            s.overview.workouts.isEmpty() -> openNewWorkout(word, NewPlan(name, o.weekly))
            o.weekly -> edit { it.copy(overlay = PlanOverlay.Weekly(DayOfWeek.entries.associateWith { null }, emptyMap(), newPlan = name)) }
            else -> command { workouts.planWithAll(it.overview.member.id, name) }
        }
    }

    // -------------------------------------------------------------------------------------------- out of the plan (RF-SAU-TREINO-017), archive (-018)

    fun askRemoveFromPlan() = edit { s -> s.planPosition?.let { s.copy(overlay = PlanOverlay.RemoveFromPlan(it)) } ?: s }

    fun removeFromPlan() {
        val s = ui ?: return
        val position = (s.overlay as? PlanOverlay.RemoveFromPlan)?.position ?: return
        val name = s.overview.days.getOrNull(position)?.workout?.name ?: return
        edit { it.copy(overlay = null) }
        viewModelScope.launch {
            when (val r = planInTurn { workouts.removeFromPlan(s.overview.member.id, position, seen = s.overview.plan) }) {
                is MfpResult.Success -> {
                    refresh(keepView = false)
                    notices.send(PlanNotice.RemovedFromPlan(name))
                }
                // The plan keeps at least one workout: the way to stop following it is to archive it (C03).
                is MfpResult.Failure ->
                    if (r.error.code == WorkoutUseCases.PLAN_NEEDS_A_WORKOUT) edit { it.copy(overlay = PlanOverlay.PlanNeedsWorkout) } else changeNotDone(null)
            }
        }
    }

    fun askArchive() = edit { it.copy(overlay = PlanOverlay.ArchivePlan) }

    fun archivePlan() {
        val plan = ui?.overview?.plan ?: return
        command(PlanNotice.Archived(plan.name)) { workouts.archivePlan(plan.id) }
    }

    fun openPlans() {
        val s = ui ?: return
        edit { it.copy(overlay = null) }
        effects.trySend(HealthEffect.Navigate(MfpRoute.WorkoutPlans(s.overview.member.id)))
    }

    /** Closes what is open, sends a command that changes the plan and shows the overview again, with [notice] when it worked. */
    private fun command(notice: PlanNotice? = null, block: suspend (PlanUi) -> MfpResult<*>) {
        val s = ui ?: return
        edit { it.copy(overlay = null) }
        viewModelScope.launch {
            if (planInTurn { block(s) } is MfpResult.Failure) return@launch notices.send(PlanNotice.NotSaved)
            refresh(keepView = false)
            if (notice != null) notices.send(notice)
        }
    }

    fun openCopyFrom() {
        val s = ui ?: return
        viewModelScope.launch {
            val list = (workouts.copySources(s.overview.member.id) as? MfpResult.Success)?.value.orEmpty()
            edit { it.copy(overlay = PlanOverlay.CopyFrom(list)) }
        }
    }

    /** Copies the chosen plan as the member's active plan, independent from now on (RF-SAU-TREINO-016). */
    fun copyFrom(planId: String) {
        val s = ui ?: return
        val o = s.overlay ?: return
        viewModelScope.launch {
            if (planInTurn { workouts.copy(CopyScope.Plan, planId, s.overview.member.id) } is MfpResult.Success) {
                edit { it.copy(overlay = null) }
                refresh(keepView = false)
            } else notDone(o)
        }
    }

    // -------------------------------------------------------------------------------------------- targets (RF-SAU-TREINO-011/-015)

    fun editSets(exerciseId: String) = edit { s ->
        val e = s.exercise(exerciseId) ?: return@edit s
        s.copy(overlay = setsOf(e))
    }

    private fun setsOf(e: WorkoutExercise) = PlanOverlay.Sets(e.id, e.sets.map { it.loadKg?.let(::plain).orEmpty() }, e.sets.map { s -> s.reps?.toString() ?: s.durationSeconds?.let(::fieldTime).orEmpty() }, clock(e.restSeconds))

    /** Something in the sets sheet is not as the workout has it: a value, a set added or removed, the "apply" box (DEC-631). */
    fun setsChanged(o: PlanOverlay.Sets, e: WorkoutExercise): Boolean = setsOf(e) != o.copy(current = 0, focused = false, saving = false, failed = false)

    private fun editSetsOverlay(change: (PlanOverlay.Sets) -> PlanOverlay.Sets) = edit { s -> (s.overlay as? PlanOverlay.Sets)?.let { s.copy(overlay = change(it)) } ?: s }

    fun setLoad(index: Int, text: String) = editSetsOverlay { o ->
        val loads = o.loads.toMutableList().also { it[index] = text }
        // "Aplicar às séries seguintes": the load typed in a set goes to the following ones.
        o.copy(loads = if (o.applyToNext) loads.mapIndexed { i, l -> if (i > index) text else l } else loads)
    }
    fun setReps(index: Int, text: String) = editSetsOverlay { o -> o.copy(reps = o.reps.toMutableList().also { it[index] = text }) }
    fun setRest(text: String) = editSetsOverlay { it.copy(rest = text) }
    /** The set being edited (the highlighted row; "Aplicar às séries seguintes" copies its load). */
    fun focusSet(index: Int) = editSetsOverlay { it.copy(current = index, focused = true) }
    /**
     * "Aplicar às séries seguintes": turning it on copies the load of the set being edited to the following ones at once,
     * so the load typed before the box was ticked counts too (RF-SAU-TREINO-007, DIV-229).
     */
    fun toggleApply() = editSetsOverlay { o ->
        val on = !o.applyToNext
        val load = o.loads.getOrNull(o.current)
        o.copy(applyToNext = on, loads = if (on && load != null) o.loads.mapIndexed { i, l -> if (i > o.current) load else l } else o.loads)
    }
    fun addSet() = editSetsOverlay { o -> if (o.loads.size >= Workouts.MAX_SETS) o else o.copy(loads = o.loads + o.loads.lastOrNull().orEmpty(), reps = o.reps + o.reps.lastOrNull().orEmpty()) }
    fun removeSet(index: Int) = editSetsOverlay { o -> if (o.loads.size <= 1) o else o.copy(loads = o.loads.filterIndexed { i, _ -> i != index }, reps = o.reps.filterIndexed { i, _ -> i != index }) }

    fun saveSets() {
        val s = ui ?: return
        val o = s.overlay as? PlanOverlay.Sets ?: return
        if (o.saving) return
        val e = s.exercise(o.exerciseId) ?: return
        val day = s.day ?: return
        val byDuration = e.timer != null || e.sets.any { it.durationSeconds != null } && e.sets.none { it.reps != null }
        val sets = o.reps.indices.map { i ->
            val value = if (byDuration) SetTimers.parse(o.reps[i]) else o.reps[i].trim().toIntOrNull()
            SetTarget(reps = if (byDuration) null else value, durationSeconds = if (byDuration) value else null, loadKg = o.loads[i].replace(',', '.').trim().toDoubleOrNull()?.let { storedLoad(it) })
        }
        val rest = parseRest(o.rest) ?: e.restSeconds
        editSetsOverlay { it.copy(saving = true, failed = false) }
        viewModelScope.launch {
            val r = inTurn { workouts.updateSets(day.id, e.id, sets, rest) }
            if (r is MfpResult.Success) {
                edit { it.copy(overlay = null) }
                showUpdated(r.value)
            } else {
                // What was typed stays, and the sheet says it: the snackbar would be behind it (DIV-2173).
                editSetsOverlay { it.copy(saving = false, failed = true) }
            }
        }
    }

    // -------------------------------------------------------------------------------------------- order, superset, swap, remove

    fun move(exerciseId: String, up: Boolean) = change { day -> workouts.move(day.id, exerciseId, up) }

    /** "Fazer superset com…": with the exercise below, or the one above for the last of the day (RN-SAU-TREINO-013). */
    fun superset(exerciseId: String) = change { day ->
        val i = day.exercises.indexOfFirst { it.id == exerciseId }
        workouts.superset(day.id, exerciseId, withAbove = i == day.exercises.lastIndex)
    }

    fun undoSuperset(exerciseId: String) = change { day -> workouts.undoSuperset(day.id, exerciseId) }

    fun remove(exerciseId: String) {
        val s = ui ?: return
        val day = s.day ?: return
        val index = day.exercises.indexOfFirst { it.id == exerciseId }
        val removed = day.exercises.getOrNull(index) ?: return
        if (day.exercises.size == 1) {
            edit { it.copy(overlay = null) }
            notices.trySend(PlanNotice.NeedsExercise)
            return
        }
        change(onDone = {
            undo = Triple(day.id, removed, index)
            notices.trySend(PlanNotice.Removed(removed.name, s.dayNumber, day.name))
        }) { workouts.remove(day.id, exerciseId) }
    }

    fun undoRemove() {
        val (workoutId, exercise, index) = undo ?: return
        undo = null
        viewModelScope.launch { if (inTurn { workouts.restore(workoutId, exercise, index) } is MfpResult.Success) refresh() else changeNotDone(null) }
    }

    fun openSwap(exerciseId: String) {
        val day = ui?.day ?: return
        viewModelScope.launch {
            val list = (workouts.swapSuggestions(day.id, exerciseId) as? MfpResult.Success)?.value.orEmpty()
            edit { it.copy(overlay = PlanOverlay.Swap(exerciseId, list)) }
        }
    }

    fun swapTo(replacementId: String) {
        val o = ui?.overlay as? PlanOverlay.Swap ?: return
        change { day -> workouts.swap(day.id, o.exerciseId, replacementId) }
    }

    fun searchOther() {
        val s = ui ?: return
        val o = s.overlay as? PlanOverlay.Swap ?: return
        val day = s.day ?: return
        edit { it.copy(overlay = null) }
        effects.trySend(HealthEffect.Navigate(MfpRoute.ExerciseLibrary(mode = "swap", workoutId = day.id, workoutExerciseId = o.exerciseId, memberId = s.overview.member.id)))
    }

    /** The exercise dragged to another place: the list changes at once and the service keeps it (RF-SAU-TREINO-012 C01). */
    fun moveExerciseTo(from: Int, to: Int) {
        val day = ui?.day ?: return
        edit { it.copy(overview = it.overview.reordered(day.id, Workouts.moveBlock(day.exercises, from, to))) }
        // By the exercises, not by their places: a change still on its way may move the places before this one is sent.
        val (moved, target) = (day.exercises.getOrNull(from) ?: return) to (day.exercises.getOrNull(to) ?: return)
        saveOrder { workouts.moveBlock(day.id, moved.id, target.id) }
    }

    /** The new order is already on screen: one that was not saved goes back to what the service has, and says so. */
    private fun saveOrder(block: suspend () -> MfpResult<*>) {
        viewModelScope.launch {
            if (inTurn(block) is MfpResult.Failure) notices.trySend(PlanNotice.NotSaved)
            refresh()
        }
    }

    private fun change(onDone: () -> Unit = {}, block: suspend (Workout) -> MfpResult<Workout>) {
        val s = ui ?: return
        val day = s.day ?: return
        viewModelScope.launch {
            val r = inTurn { block(day) }
            if (r is MfpResult.Success) {
                // What was opened while this one waited stays open.
                edit { if (it.overlay == s.overlay) it.copy(overlay = null) else it }
                onDone()
                showUpdated(r.value)
            } else changeNotDone(s.overlay)
        }
    }

    // -------------------------------------------------------------------------------------------- navigation

    fun addExercise() {
        val s = ui ?: return
        val day = s.day ?: return
        effects.trySend(HealthEffect.Navigate(MfpRoute.ExerciseLibrary(mode = "pick", workoutId = day.id, memberId = s.overview.member.id)))
    }

    /** "Adicionar folga": a rest at the end of the cycle (RF-SAU-TREINO-010). */
    fun addRest() {
        val s = ui ?: return
        viewModelScope.launch { if (inTurn { addingDay(s) { workouts.addRest(s.overview.member.id, it) } } is MfpResult.Success) refresh() else notDone(s.overlay) }
    }

    /** A day of the structure dragged to another position (RF-SAU-TREINO-010 C07); the open detail follows its workout. */
    fun moveDay(from: Int, to: Int) {
        val s = ui ?: return
        val shown = s.day?.id
        edit { u ->
            val moved = u.with(u.overview.withDayMoved(from, to))
            // The day the person had chosen goes with its workout.
            if (moved.followsNext) moved else moved.copy(dayPosition = moved.overview.days.firstOrNull { it.workout?.id == shown }?.position ?: moved.dayPosition)
        }
        val over = daysShown
        saveOrder {
            // The days have no id: over an order that was not saved, or days that changed, these places are of other days.
            val r = if (over == daysChanged) workouts.movePlanDay(s.overview.member.id, from, to) else MfpResult.Failure(MfpError.Conflict())
            r.also { if (it is MfpResult.Failure) daysChanged++ }
        }
    }

    fun openWeekly() = edit { s ->
        val plan = s.overview.plan ?: return@edit s
        s.copy(overlay = PlanOverlay.Weekly(Plans.weekOf(plan), plan.times.mapValues { (_, t) -> "%02d:%02d".format(t.hour, t.minute) }))
    }
    private fun editWeekly(change: (PlanOverlay.Weekly) -> PlanOverlay.Weekly) = edit { s -> (s.overlay as? PlanOverlay.Weekly)?.let { s.copy(overlay = change(it)) } ?: s }
    fun setWeekday(day: DayOfWeek, workoutId: String?) = editWeekly { it.copy(workouts = it.workouts + (day to workoutId)) }
    fun setWeekdayTime(day: DayOfWeek, text: String) = editWeekly { it.copy(times = it.times + (day to text)) }

    fun saveWeekly() {
        val s = ui ?: return
        val o = s.overlay as? PlanOverlay.Weekly ?: return
        if (!o.valid || o.saving) return
        val times = o.times.mapNotNull { (d, t) -> parseTime(t)?.let { d to it } }.toMap()
        editWeekly { it.copy(saving = true, failed = false) }
        // Refused, the sheet stays with the week that was chosen, and says it: the snackbar would be behind it (DIV-2173).
        changePlan({ editWeekly { it.copy(saving = false, failed = true) } }) { workouts.planByWeekday(s.overview.member.id, o.workouts, times, o.newPlan) }
    }

    /** "Por estrutura", from a weekly plan. */
    fun useStructure() {
        val s = ui ?: return
        changePlan({ changeNotDone(s.overlay) }) { workouts.planByStructure(s.overview.member.id) }
    }

    private fun changePlan(onFailure: suspend () -> Unit, block: suspend () -> MfpResult<WorkoutPlan>) {
        viewModelScope.launch {
            if (planInTurn(block) is MfpResult.Success) {
                edit { it.copy(overlay = null) }
                refresh(keepView = false)
            } else onFailure()
        }
    }

    fun library() { ui?.let { effects.trySend(HealthEffect.Navigate(MfpRoute.ExerciseLibrary(memberId = it.overview.member.id))) } }

    fun freeWorkout() { ui?.let { effects.trySend(HealthEffect.Navigate(MfpRoute.WorkoutSession(memberId = it.overview.member.id, free = true))) } }

    fun continueSession() {
        val s = ui ?: return
        edit { it.copy(overlay = null) }
        effects.trySend(HealthEffect.Navigate(MfpRoute.WorkoutSession(memberId = s.overview.member.id)))
    }

    /** "Iniciar treino": with a session already open, ask first (RN-SAU-EXECUCAO-001, TreinosPlano · sessaoAberta). */
    fun start(workoutId: String? = ui?.let { it.day?.id ?: it.overview.nextDay?.workout?.id }) {
        val s = ui ?: return
        val id = workoutId ?: return
        viewModelScope.launch {
            val open = workouts.openSession(s.overview.member.id)
            if (open != null) edit { it.copy(overlay = PlanOverlay.Conflict(open, id)) }
            else effects.send(HealthEffect.Navigate(MfpRoute.WorkoutSession(workoutId = id, memberId = s.overview.member.id)))
        }
    }

    /** An exercise of the day tapped: its page in the session in progress, or the workout not started yet (RF-SAU-EXECUCAO-001 C05, C06). */
    fun openExercise(exerciseId: String) {
        val s = ui ?: return
        val day = s.day ?: return
        val index = day.exercises.indexOfFirst { it.id == exerciseId }.takeIf { it >= 0 } ?: return
        effects.trySend(HealthEffect.Navigate(MfpRoute.WorkoutSession(workoutId = day.id, memberId = s.overview.member.id, exercise = index)))
    }

    /** The session being discarded: another touch must not send it again and say that it failed. */
    private var discardingId: String? = null

    fun discardAndStart() {
        val s = ui ?: return
        val o = s.overlay as? PlanOverlay.Conflict ?: return
        if (discardingId == o.session.sessionId) return
        discardingId = o.session.sessionId
        viewModelScope.launch {
            val discarded = workouts.discardSession(o.session.sessionId) is MfpResult.Success
            discardingId = null
            if (discarded) {
                edit { it.copy(overlay = null) }
                effects.send(HealthEffect.Navigate(MfpRoute.WorkoutSession(workoutId = o.workoutId, memberId = s.overview.member.id)))
                refresh()
            } else notDone(o)
        }
    }

    /** "Copiar": an independent copy of the whole plan (RF-SAU-TREINO-016). */
    fun copy() {
        val s = ui ?: return
        val o = s.overlay as? PlanOverlay.Copy ?: return
        val (scope, source) = if (o.workoutId != null) CopyScope.Workout to o.workoutId else CopyScope.Plan to (s.overview.plan?.id ?: return)
        val target = s.overview.copyTargets.firstOrNull { it.id == o.targetId } ?: return
        // A dependent copies to their own profile: the copy is on this screen, too (RF-SAU-TREINO-016 C04).
        val here = target.id == s.overview.member.id
        viewModelScope.launch {
            val copied = if (here) planInTurn { workouts.copy(scope, source, target.id) } else workouts.copy(scope, source, target.id)
            if (copied is MfpResult.Success) {
                edit { it.copy(overlay = null) }
                notices.send(PlanNotice.Copied(target.name))
                if (here) refresh(keepView = scope == CopyScope.Workout)
            } else notDone(o)
        }
    }

    companion object {
        /** Waits between the reads after a command, about 10 s in all (the same as the goals screens, DIV-225). */
        val SETTLE_WAITS = listOf(300L, 700L, 1000L, 2000L, 3000L, 3000L)

        /** "150" or "22,5" while editing (the field shows what the member types). */
        fun plain(kg: Double): String = shownLoad(kg).let { v -> if (v % 1.0 == 0.0) v.toInt().toString() else v.toString().replace('.', ',') }

        /** "18:00" or "7:30"; null when it is not a time of the day. */
        fun parseTime(text: String): LocalTime? {
            val (h, m) = Regex("""(\d{1,2}):(\d{2})""").matchEntire(text.trim())?.destructured ?: return null
            return if (h.toInt() in 0..23 && m.toInt() in 0..59) LocalTime.of(h.toInt(), m.toInt()) else null
        }

        /** "1:30" or "90" → seconds, within 0 to 10 min. */
        fun parseRest(text: String): Int? {
            val t = text.trim()
            val seconds = if (':' in t) t.substringBefore(':').toIntOrNull()?.let { m -> t.substringAfter(':').toIntOrNull()?.let { m * 60 + it } } else t.toIntOrNull()
            return seconds?.takeIf { it in 0..Workouts.MAX_REST_SECONDS }
        }
    }
}
