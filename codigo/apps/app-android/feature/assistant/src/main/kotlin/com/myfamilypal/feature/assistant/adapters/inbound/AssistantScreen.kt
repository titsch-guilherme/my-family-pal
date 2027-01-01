package com.myfamilypal.feature.assistant.adapters.inbound

import android.content.Context
import android.content.Intent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.isImeVisible
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpChip
import com.myfamilypal.core.designsystem.components.MfpComposer
import com.myfamilypal.core.designsystem.components.MfpComposerLabels
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpHideTabBar
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.MfpSnackbarHost
import com.myfamilypal.core.designsystem.components.MfpSnackbarVisuals
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.MfpTopBar
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.assistant.R
import com.myfamilypal.feature.assistant.application.CoachNotice
import com.myfamilypal.feature.assistant.domain.ActingAs
import com.myfamilypal.feature.assistant.domain.AssistantStart
import com.myfamilypal.feature.assistant.domain.Availability
import com.myfamilypal.feature.assistant.domain.Chosen
import com.myfamilypal.feature.assistant.domain.Decision
import com.myfamilypal.feature.assistant.domain.Feedback
import com.myfamilypal.feature.assistant.domain.MAX_MESSAGE_LENGTH
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.SharedInvite
import java.text.NumberFormat
import kotlinx.coroutines.flow.collectLatest

/** From medium up, bar, messages and field share one centred column. */
internal val COLUMN = 720.dp

/** How much of the screen the panel of the workout takes at most: some of the conversation is always in view. */
private const val PANEL_SHARE = 0.6f

private val SPARK: ImageVector by lazy { mfpStrokeIcon("Spark", MfpNavGlyphs.ASSISTANT) }

/** What the person can do on the screen of the assistant. */
data class AssistantActions(
    val write: (String) -> Unit = {},
    val send: (String) -> Unit = {},
    val suggest: (id: String, label: String) -> Unit = { _, _ -> },
    val stop: () -> Unit = {},
    val retry: (Message) -> Unit = {},
    val choose: (Chosen, label: String) -> Unit = { _, _ -> },
    val decide: (pendingActionId: String, Decision) -> Unit = { _, _ -> },
    val restart: () -> Unit = {},
    val fieldFocused: () -> Unit = {},
    val open: (MfpRoute) -> Unit = {},
    val shareInvite: (inviteId: String) -> Unit = {},
    val dismissUnknownLink: () -> Unit = {},
    val pickPhoto: (address: String) -> Unit = {},
    val removePhoto: () -> Unit = {},
    val dictate: (isAllowed: Boolean) -> Unit = {},
    val stopDictation: () -> Unit = {},
    /** "Como fazer" of the panel of the workout. */
    val askInWorkout: (String) -> Unit = {},
    val workout: WorkoutActions = WorkoutActions(),
    val undo: (actionId: String) -> Unit = {},
    val rate: (messageId: String, Feedback) -> Unit = { _, _ -> },
)

@Composable
fun AssistantRoute(viewModel: AssistantViewModel = hiltViewModel()) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    val navigator = LocalMfpNavigator.current
    LifecycleResumeEffect(viewModel) {
        viewModel.onShown()
        onPauseOrDispose { viewModel.onHidden() }
    }
    LaunchedEffect(state.hasNoFamily) { if (state.hasNoFamily) navigator.reset(MfpRoute.AccountStart) }
    val context = LocalContext.current
    LaunchedEffect(viewModel) { viewModel.shares.collect { context.share(it) } }
    val actions = remember(viewModel, navigator) {
        AssistantActions(viewModel::write, viewModel::send, viewModel::suggest, viewModel::stop, viewModel::retry, viewModel::choose, viewModel::decide, viewModel::restart, viewModel::fieldFocused, navigator::navigate, viewModel::shareInvite, viewModel::dismissUnknownLink, viewModel::pickPhoto, viewModel::removePhoto, viewModel::dictate, viewModel::stopDictation, viewModel::askInWorkout,
            with(viewModel.coach) {
                WorkoutActions(::enter, ::leave, ::step, ::log, ::skip, ::goTo, ::adjustRest, ::skipRest, ::finish, ::discard, ::undo, ::start, openFull = { navigator.navigate(MfpRoute.WorkoutSession(memberId = it)) }, now = ::now)
            },
            viewModel::undo, viewModel::rate,
        )
    }
    val freeWorkout = stringResource(R.string.workouts_free_workout)
    SideEffect { viewModel.freeWorkoutName = freeWorkout }
    val snackbars = remember { SnackbarHostState() }
    LaunchedEffect(viewModel) { viewModel.notices.collectLatest { snackbars.tell(it, context, viewModel.coach::unskip) } }
    AssistantScreen(state, viewModel.text, actions, snackbars = snackbars)
}

private suspend fun SnackbarHostState.tell(notice: CoachNotice, context: Context, unskip: (CoachNotice.Skipped) -> Unit) {
    when (notice) {
        CoachNotice.Failed -> showSnackbar(MfpSnackbarVisuals(context.getString(R.string.assistant_error_failed), error = true))
        is CoachNotice.Skipped -> {
            val touch = showSnackbar(MfpSnackbarVisuals(context.getString(R.string.assistant_workout_skipped), context.getString(R.string.assistant_card_undo)))
            if (touch == SnackbarResult.ActionPerformed) unskip(notice)
        }
    }
}

/** The share sheet of the device: the person chooses where the link goes, and sends it. */
private fun Context.share(invite: SharedInvite) {
    val message = getString(R.string.share_message, invite.inviterName, invite.familyName, invite.url)
    startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, message), getString(R.string.share_chooser)))
}

/** Assistente (approved prototype assistente-ia/Assistente): start and conversation. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun AssistantScreen(state: AssistantUiState, text: String, actions: AssistantActions, modifier: Modifier = Modifier, snackbars: SnackbarHostState = remember { SnackbarHostState() }) {
    val field = remember { FocusRequester() }
    LaunchedEffect(state.wantsField, state.isFieldEnabled) {
        if (state.wantsField && state.isFieldEnabled) {
            field.requestFocus()
            actions.fieldFocused()
        }
    }
    /** "Ajustar" was touched: the field asks what to change. */
    var isAdjusting by rememberSaveable(state.conversation.conversationId) { mutableStateOf(false) }
    val adjust: () -> Unit = {
        isAdjusting = true
        field.requestFocus()
    }
    /** "Tirar foto" or "Escolher da galeria" is being chosen. */
    var isChoosingPhoto by rememberSaveable { mutableStateOf(false) }
    PhotoChooser(isChoosingPhoto, onClose = { isChoosingPhoto = false }, onPicked = actions.pickPhoto)
    val pickPhoto = { isChoosingPhoto = true }.takeIf { state.takesPhotos && state.isFieldEnabled }
    val photoProblem = when (state.photo.problem) {
        PhotoProblem.NotAccepted -> stringResource(R.string.assistant_attachment_invalid)
        PhotoProblem.Unreadable -> stringResource(R.string.assistant_photo_unreadable)
        null -> null
    }
    BoxWithConstraints(modifier.fillMaxSize().background(MfpTheme.colors.bgApp)) {
        if (state.isInviteLinkUnknown) {
            MfpDialog(
                title = stringResource(R.string.share_chooser),
                body = stringResource(R.string.share_unknown_link),
                confirm = stringResource(R.string.common_close),
                onConfirm = actions.dismissUnknownLink,
                onDismiss = actions.dismissUnknownLink,
                dismiss = stringResource(R.string.assistant_confirm_cancel),
            )
        }
        val margin = if (mfpCompactWindow()) 16.dp else 24.dp
        val side = maxOf(margin, (maxWidth - COLUMN) / 2)
        val panelRoom = maxHeight * PANEL_SHARE
        val keyboard = LocalFocusManager.current
        // Between two sets the field and the panel take the room of the navigation; the drawer and the rail stay.
        if (state.coach.isWorkoutMode) MfpHideTabBar()
        val ownsBottom = state.coach.isWorkoutMode || !mfpCompactWindow()
        Column(Modifier.fillMaxSize().then(if (ownsBottom) Modifier.navigationBarsPadding() else Modifier)) {
            MfpTopBar(
                title = stringResource(R.string.assistant_title),
                modifier = Modifier.padding(horizontal = side - margin),
                large = true,
                onBack = if (state.isResumed) ({ actions.open(MfpRoute.AssistantConversations) }) else null,
                backLabel = stringResource(R.string.common_back),
                actions = {
                    MfpIconButton(MfpGlyphs.Add, stringResource(R.string.assistant_new_conversation), onClick = {
                        actions.restart()
                        isAdjusting = false
                        if (state.isFieldEnabled) field.requestFocus()
                    })
                    MfpIconButton(HISTORY, stringResource(R.string.assistant_history_title), { actions.open(MfpRoute.AssistantConversations) })
                },
            )
            Box(Modifier.weight(1f).fillMaxWidth()) {
                if (state.conversation.messages.isEmpty()) Greeting(state, side, photoProblem, showsGreeting = !state.coach.isWorkoutMode)
                else ConversationView(
                    conversation = state.conversation,
                    contentPadding = PaddingValues(start = side, end = side, top = 8.dp, bottom = 24.dp),
                    onRetry = actions.retry.takeIf { state.isFieldEnabled && !state.conversation.isBusy },
                    onChoose = actions.choose.takeIf { state.isFieldEnabled && !state.conversation.isBusy },
                    // A card already shown can still be decided when the limit or a pause begins: it calls no model.
                    onDecide = actions.decide.takeIf { state.online && !state.conversation.isAnswering },
                    onAdjust = adjust.takeIf { state.isFieldEnabled },
                    onOpen = actions.open,
                    onShareInvite = actions.shareInvite.takeIf { state.online },
                    onPickPhoto = pickPhoto,
                    photoProblem = photoProblem,
                    sharingInviteId = state.sharingInviteId,
                    banner = stateBanner(state),
                    onStartWorkout = actions.workout.start,
                    outcomes = state.coach.outcomes,
                    onUndoSet = actions.workout.undo,
                    onUndo = actions.undo.takeIf { state.online && !state.conversation.isBusy },
                    onRate = actions.rate.takeIf { state.online },
                    onOpenWorkout = state.coach.workout?.let { { actions.workout.openFull(it.target?.memberId) } },
                )
                MfpSnackbarHost(snackbars, Modifier.align(Alignment.BottomCenter).padding(bottom = 16.dp))
            }
            WorkoutPanel(
                state.coach,
                isTyping = WindowInsets.isImeVisible,
                onExpand = { keyboard.clearFocus() },
                onAsk = actions.askInWorkout.takeIf { state.online && state.isFieldEnabled && !state.conversation.isBusy },
                actions = actions.workout,
                maxHeight = panelRoom,
                modifier = Modifier.padding(horizontal = if (mfpCompactWindow()) 0.dp else side),
            )
            Field(
                state, text, field, side,
                actions = actions.copy(send = { request ->
                    actions.send(request)
                    isAdjusting = false
                }),
                isAdjusting = isAdjusting,
                onPickPhoto = pickPhoto,
            )
        }
    }
}

@Composable
private fun Greeting(state: AssistantUiState, side: Dp, photoProblem: String?, showsGreeting: Boolean) {
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(start = side, end = side, top = 8.dp, bottom = 24.dp)) {
        stateBanner(state)?.let { banner -> Box(Modifier.padding(bottom = 16.dp)) { banner() } }
        // The greeting stays in the middle of what the banner leaves, and scrolls when that is less than its height.
        Spacer(Modifier.weight(1f))
        if (showsGreeting) Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
            MfpEmptyState(stringResource(R.string.assistant_greeting), icon = SPARK, module = MfpModule.Assistente, heading = true)
        }
        Spacer(Modifier.weight(1f))
        if (photoProblem != null) ProblemBubble(photoProblem)
    }
}

/** Above everything: why the assistant cannot answer now (no connection, a pause, the limit of the month), and why it cannot hear. */
@Composable
private fun stateBanner(state: AssistantUiState): (@Composable () -> Unit)? {
    val cannotAnswer = answerBanner(state)
    if (state.dictation != DictationState.Denied) return cannotAnswer
    return {
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            cannotAnswer?.invoke()
            MicrophoneDenied()
        }
    }
}

@Composable
private fun answerBanner(state: AssistantUiState): (@Composable () -> Unit)? {
    val start = state.start
    return when {
        !state.online -> { { MfpBanner(stringResource(R.string.assistant_offline), tone = MfpTone.Warning, icon = MfpGlyphs.WifiOff) } }
        start?.availability == Availability.Paused -> { { MfpBanner(pausedBody(start.pausedUntil), title = stringResource(R.string.assistant_paused_title)) } }
        start?.availability == Availability.LimitReached -> {
            { MfpBanner(start.limitResetsOn?.let { stringResource(R.string.assistant_limit_body, longDay(it)) }.orEmpty(), title = stringResource(R.string.assistant_limit_title)) }
        }
        else -> null
    }
}

@Composable
private fun Field(state: AssistantUiState, text: String, field: FocusRequester, side: Dp, actions: AssistantActions, isAdjusting: Boolean, onPickPhoto: (() -> Unit)?) {
    val length = lengthOf(text)
    val name = state.actorName
    val suggestions = if (!state.coach.isWorkoutMode && state.conversation.messages.isEmpty() && text.isEmpty() && state.photo.photo == null && state.dictation != DictationState.Listening && state.isFieldEnabled) state.start?.suggestions.orEmpty().mapNotNull { id -> suggestionText(id)?.let { id to it } } else emptyList()
    val label = stringResource(R.string.assistant_input_label)
    val isListening = state.dictation == DictationState.Listening
    val hint = when {
        isListening -> stringResource(R.string.assistant_voice_listening)
        isAdjusting -> stringResource(R.string.assistant_proposal_adjust_hint)
        state.coach.isWorkoutMode && state.online -> stringResource(R.string.assistant_workout_voice_hint)
        // Between two buttons there is no room for the whole name.
        state.takesPhotos -> stringResource(R.string.assistant_input_short)
        else -> label
    }
    MfpComposer(
        value = text,
        onValueChange = actions.write,
        onSend = actions.send,
        labels = MfpComposerLabels(label, hint, stringResource(R.string.assistant_send), stringResource(R.string.assistant_stop)),
        enabled = state.isFieldEnabled,
        responding = state.conversation.isAnswering,
        onStop = actions.stop,
        context = name?.let { stringResource(R.string.assistant_acting_as, it) },
        actorName = name,
        overLimit = if (length > MAX_MESSAGE_LENGTH) stringResource(R.string.assistant_counter, NumberFormat.getIntegerInstance(appLocale()).format(length)) else null,
        suggestions = if (suggestions.isEmpty()) null else {
            {
                suggestions.forEach { (id, resource) ->
                    val suggestion = stringResource(resource)
                    MfpChip(suggestion, suggestion = true, onClick = { actions.suggest(id, suggestion) })
                }
            }
        },
        leading = if (!state.takesPhotos || isListening) null else {
            { MfpIconButton(CAMERA, stringResource(R.string.assistant_photo_attach), { onPickPhoto?.invoke() }, enabled = onPickPhoto != null) }
        },
        attachment = state.photo.photo?.let { photo -> { AttachedPhoto(photo, actions.removePhoto) } },
        trailing = if (state.dictation == DictationState.None) null else {
            { DictationButton(isListening, state.isFieldEnabled, state.coach.isWorkoutMode, actions.dictate, actions.stopDictation) }
        },
        status = if (isListening) stringResource(R.string.assistant_voice_listening) else null,
        waiting = state.photo.isPreparing,
        focus = field,
        contentPadding = PaddingValues(horizontal = side),
    )
}

@Preview(showBackground = true)
@Composable
private fun AssistantScreenPreview() {
    MfpTheme {
        AssistantScreen(AssistantUiState(start = AssistantStart(Availability.Available, actingAs = ActingAs("1", "Guilherme"), suggestions = listOf("weeklyMenu", "logMeal"))), "", AssistantActions())
    }
}
