package com.myfamilypal.feature.assistant.application

import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessagePart.SessionAction.Action
import com.myfamilypal.feature.assistant.domain.SessionContext
import com.myfamilypal.feature.assistant.domain.SetUndo
import com.myfamilypal.feature.assistant.domain.Workout
import com.myfamilypal.feature.assistant.domain.WorkoutDone
import com.myfamilypal.feature.assistant.domain.WorkoutOnDevice
import com.myfamilypal.feature.assistant.domain.WorkoutValue
import com.myfamilypal.feature.assistant.domain.contextOf
import java.time.Duration
import java.time.Instant
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

/** For how long a set logged by talking can be undone (RN-IA-TREINO-006). */
private val UNDO_WINDOW: Duration = Duration.ofMinutes(10)

data class CoachState(
    val workout: Workout? = null,
    /** The workout mode is on: the panel shows, and not only the strip "Treino em andamento". */
    val isOpen: Boolean = false,
    /** The person left the mode here: the strip says "Voltar ao treino". */
    val hasLeft: Boolean = false,
    /** Being saved or discarded. */
    val isEnding: Boolean = false,
    /** What became of each request of the assistant to this device, by [MessagePart.SessionAction.key]. */
    val outcomes: Map<String, ActionOutcome> = emptyMap(),
) {
    val isWorkoutMode: Boolean get() = isOpen && workout != null
}

sealed interface ActionOutcome {
    /** Asked before this screen opened: it is only told. */
    data object Past : ActionOutcome
    data object Running : ActionOutcome
    data class Done(val canUndo: Boolean = false) : ActionOutcome
    data class Finished(val summary: WorkoutDone) : ActionOutcome
    data object Undone : ActionOutcome

    /** The workout changed before the answer: nothing was done (RF-IA-TREINO-003 C06). */
    data object Stale : ActionOutcome
    data object Failed : ActionOutcome
}

/** What the screen says once, over the conversation. */
sealed interface CoachNotice {
    data object Failed : CoachNotice

    /** With "Desfazer", which is [Coach.unskip]. */
    data class Skipped(val sessionId: String, val itemId: String) : CoachNotice
}

/**
 * The workout in progress beside the conversation (ADR-0065). What is touched here never calls the model; what the
 * assistant asks of the workout is applied here, once, when it arrives. [scope] runs on one thread (the main one).
 */
class Coach(private val device: WorkoutOnDevice, private val scope: CoroutineScope, private val notify: (CoachNotice) -> Unit, private val onDone: (WorkoutDone) -> Unit, private val onSent: (sessionId: String) -> Unit = {}) {
    private val state = MutableStateFlow(CoachState())
    val current: StateFlow<CoachState> = state.asStateFlow()

    fun now(): Instant = device.now()

    /** One change after the other. */
    private val changes = Mutex()
    private val isVisible = MutableStateFlow(false)
    private var following: String? = null

    /** Steps made by the conversation itself, from the revision after to the one before: they do not make an answer stale. */
    private val ownSteps = mutableMapOf<Pair<String, Int>, Int>()
    private val undos = mutableMapOf<String, SetUndo>()

    /** [initial]: what it asked was done, or not, before this screen opened. */
    fun begin(initial: Conversation = Conversation()) {
        state.update { it.copy(outcomes = pastOf(initial)) }
        scope.launch { device.changes.collect { read() } }
        scope.launch {
            device.sent.collect { sessionId ->
                state.update { now -> now.copy(outcomes = now.outcomes.mapValues { (_, outcome) -> if (outcome is ActionOutcome.Finished && outcome.summary.sessionId == sessionId) ActionOutcome.Finished(outcome.summary.copy(isSynced = true)) else outcome }) }
                onSent(sessionId)
            }
        }
        scope.launch {
            combine(state, isVisible) { now, visible -> now.workout?.sessionId?.takeIf { visible && now.isOpen && !now.workout.isIdle } }
                .distinctUntilChanged().collectLatest { sessionId -> if (sessionId != null) device.accompany(sessionId) }
        }
    }

    fun onVisible(visible: Boolean) {
        isVisible.value = visible
        // The hours without activity pass with nothing changing.
        if (visible) scope.launch { read() }
    }

    private suspend fun read() {
        val workout = following?.let { device.open(it) } ?: device.open()
        following = workout?.sessionId
        state.update { if (workout == null) it.copy(workout = null, isOpen = false, hasLeft = false) else it.copy(workout = workout) }
    }

    private fun show(workout: Workout) {
        following = workout.sessionId
        state.update { it.copy(workout = workout, isOpen = true, hasLeft = false) }
    }

    fun enter() = state.update { it.copy(isOpen = it.workout != null, hasLeft = false) }

    fun leave() = state.update { it.copy(isOpen = false, hasLeft = true) }

    /** "Começar treino" on a card. Who has a workout in progress goes on with it: only one at a time (RN-SAU-EXECUCAO-001). */
    fun start(workoutId: String, memberId: String?) {
        scope.launch { if (!begin(workoutId, memberId)) notify(CoachNotice.Failed) }
    }

    private suspend fun begin(workoutId: String?, memberId: String?, sessionId: String? = null): Boolean = changes.withLock {
        val workout = device.start(workoutId, memberId, sessionId)
        if (workout != null) show(workout)
        workout != null
    }

    private fun change(edit: suspend (Workout) -> Unit) {
        val sessionId = state.value.workout?.sessionId ?: return
        scope.launch {
            changes.withLock {
                if (state.value.isEnding) return@withLock
                edit(device.open(sessionId) ?: return@withLock)
                read()
            }
        }
    }

    fun step(value: WorkoutValue, direction: Int) = change { device.step(it.sessionId, value, direction) }

    fun log() = change { if (it.exercise?.pendingSet != null) device.log(it.sessionId) }

    fun skip() = change { workout ->
        val itemId = workout.exercise?.takeIf { !it.isFinished }?.itemId ?: return@change
        device.skip(workout.sessionId)
        notify(CoachNotice.Skipped(workout.sessionId, itemId))
    }

    fun unskip(skipped: CoachNotice.Skipped) = change { if (it.sessionId == skipped.sessionId) device.unskip(it.sessionId, skipped.itemId) }

    fun goTo(exercise: Int) = change { device.goTo(it.sessionId, exercise) }

    fun adjustRest(seconds: Int) = change { if (it.rest != null) device.adjustRest(it.sessionId, seconds) }

    fun skipRest() = change { device.skipRest(it.sessionId) }

    fun finish() {
        val sessionId = state.value.workout?.sessionId ?: return
        scope.launch { save(sessionId)?.let(onDone) ?: notify(CoachNotice.Failed) }
    }

    fun discard() {
        val sessionId = state.value.workout?.sessionId ?: return
        scope.launch { if (end { device.discard(sessionId).takeIf { it } } == null) notify(CoachNotice.Failed) }
    }

    private suspend fun save(sessionId: String): WorkoutDone? = end { device.finish(sessionId) }

    private suspend fun <T> end(how: suspend () -> T?): T? {
        if (state.value.isEnding) return null
        state.update { it.copy(isEnding = true) }
        return try {
            changes.withLock { how() }.also { read() }
        } finally {
            state.update { it.copy(isEnding = false) }
        }
    }

    /** What goes with a request in the workout mode: what is on the panel now. */
    fun context(freeWorkout: String): SessionContext? = state.value.takeIf { it.isOpen }?.workout?.let { contextOf(it, freeWorkout) }

    /** Applies what the assistant asked of the workout, once: the same answer read again asks nothing. */
    suspend fun follow(conversation: Conversation) {
        for ((key, part) in actionsOf(conversation)) {
            if (key in state.value.outcomes) continue
            tell(key, ActionOutcome.Running)
            val outcome = apply(key, part)
            tell(key, outcome)
            if (outcome == ActionOutcome.Done(canUndo = true)) scope.launch {
                delay(UNDO_WINDOW.toMillis())
                if (state.value.outcomes[key] == outcome) tell(key, ActionOutcome.Done())
            }
        }
    }

    private fun actionsOf(conversation: Conversation): List<Pair<String, MessagePart.SessionAction>> = conversation.messages.flatMap { message ->
        message.parts.mapIndexedNotNull { index, part -> (part as? MessagePart.SessionAction)?.let { MessagePart.SessionAction.key(message.messageId, index) to it } }
    }

    private fun tell(key: String, outcome: ActionOutcome) = state.update { it.copy(outcomes = it.outcomes + (key to outcome)) }

    private suspend fun apply(key: String, part: MessagePart.SessionAction): ActionOutcome {
        if (part.action == Action.Start) return if (begin(part.workoutId, part.target?.memberId, part.sessionId)) ActionOutcome.Done() else ActionOutcome.Failed
        val workout = device.open(part.sessionId)?.takeIf { it.isStill(part.sessionRevision) } ?: return ActionOutcome.Stale
        return when (part.action) {
            Action.LogSet -> logSaid(key, workout, part)
            Action.Finish -> save(workout.sessionId)?.let { ActionOutcome.Finished(it) } ?: ActionOutcome.Failed
            else -> if (end { device.discard(workout.sessionId).takeIf { it } } != null) ActionOutcome.Done() else ActionOutcome.Failed
        }
    }

    private suspend fun logSaid(key: String, workout: Workout, part: MessagePart.SessionAction): ActionOutcome = changes.withLock {
        val undo = part.set?.let { device.logSaid(workout.sessionId, it) } ?: return@withLock ActionOutcome.Stale
        device.open(workout.sessionId)?.let { ownSteps[it.sessionId to it.revision] = workout.revision }
        undos[key] = undo
        read()
        ActionOutcome.Done(canUndo = true)
    }

    /** "fiz 10, terminei" logs the set and then finishes: the set it logged is no reason to stop. */
    private fun Workout.isStill(revision: Int): Boolean =
        generateSequence(this.revision) { ownSteps[sessionId to it] }.take(ownSteps.size + 1).any { it == revision }

    /** "Desfazer" of a set logged by talking (RF-IA-TREINO-003 C07). */
    fun undo(key: String) {
        val undo = undos.remove(key) ?: return
        scope.launch {
            val undone = changes.withLock { device.undo(undo).also { read() } }
            tell(key, if (undone) ActionOutcome.Undone else ActionOutcome.Done())
            if (!undone) notify(CoachNotice.Failed)
        }
    }

    private fun pastOf(conversation: Conversation) = actionsOf(conversation).associate { (key) -> key to ActionOutcome.Past }

    /** Another conversation comes to the screen: what it asked of the workout is only told, never done again. */
    fun resume(stored: Conversation) {
        forget()
        state.update { it.copy(outcomes = pastOf(stored)) }
    }

    /** "Nova conversa": what the old one asked is no longer on the screen. */
    fun forget() {
        undos.clear()
        ownSteps.clear()
        state.update { it.copy(outcomes = emptyMap()) }
    }
}
