package com.myfamilypal.feature.assistant.adapters.inbound

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpDividedList
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpFirstLoad
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpListItemIcon
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpSkeletonList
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
import com.myfamilypal.feature.assistant.domain.ActionResult
import com.myfamilypal.feature.assistant.domain.AssistantAction
import com.myfamilypal.feature.assistant.domain.ConversationSummary

internal val HISTORY: ImageVector by lazy { mfpStrokeIcon("History", "M3 12a9 9 0 1 0 3-6.7M3 4v4h4M12 8v4l3 2") }
private val TRASH: ImageVector by lazy { mfpStrokeIcon("Trash", "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13") }
private val LIST: ImageVector by lazy { mfpStrokeIcon("List", "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01") }

/** Conversas (approved prototype assistente-ia/HistoricoConversas). */
@Composable
fun ConversationsRoute(viewModel: ConversationsViewModel = hiltViewModel()) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    val navigator = LocalMfpNavigator.current
    val texts by rememberUpdatedState(
        mapOf(
            ConversationsEvent.Deleted to stringResource(R.string.assistant_history_deleted),
            ConversationsEvent.Failed to stringResource(R.string.assistant_error_failed),
            ConversationsEvent.NotLoaded to stringResource(R.string.common_load_error),
            ConversationsEvent.Offline to stringResource(R.string.assistant_offline),
        ),
    )
    val snackbars = remember { SnackbarHostState() }
    LifecycleResumeEffect(viewModel) {
        viewModel.read()
        onPauseOrDispose { }
    }
    LaunchedEffect(viewModel) {
        viewModel.events.collect { event ->
            // Not "back": the assistant is not always the screen below this one.
            if (event == ConversationsEvent.ToConversation) navigator.replace(MfpRoute.Assistant)
            else texts[event]?.let { snackbars.showSnackbar(MfpSnackbarVisuals(it, error = event != ConversationsEvent.Deleted)) }
        }
    }
    val newConversation = stringResource(R.string.assistant_new_conversation)
    val onActions = { navigator.navigate(MfpRoute.AssistantActions) }
    val onConnectAi = if (state.canConnectAi) ({ navigator.navigate(MfpRoute.AssistantMcp) }) else null
    InnerScreen(stringResource(R.string.assistant_history_title), navigator::back, snackbars, actions = { MfpIconButton(MfpGlyphs.Add, newConversation, viewModel::startNew) }) {
        val items = state.list.items
        when {
            items == null -> NotLoaded(state.list.hasFailed, state.list.isOnline, viewModel::read)
            items.isEmpty() -> {
                Spacer(Modifier.weight(1f))
                MfpEmptyState(
                    stringResource(R.string.assistant_history_empty),
                    body = stringResource(R.string.assistant_history_empty_body),
                    icon = HISTORY,
                    module = MfpModule.Assistente,
                    actions = { MfpButton(newConversation, viewModel::startNew, Modifier.fillMaxWidth()) },
                )
                Spacer(Modifier.weight(1f))
                Foot(onDeleteAll = null, onActions, onConnectAi)
            }
            else -> {
                MfpDividedList(lineInside = true, items = items.map { item -> { Conversation(item, { viewModel.resume(item.conversationId) }) { viewModel.ask(ConversationsUiState.Asking.One(item.conversationId)) } } })
                Foot(onDeleteAll = { viewModel.ask(ConversationsUiState.Asking.All) }, onActions, onConnectAi)
            }
        }
    }
    state.asking?.let { asking ->
        val isOne = asking is ConversationsUiState.Asking.One
        MfpDialog(
            title = stringResource(if (isOne) R.string.assistant_history_delete_title else R.string.assistant_history_delete_all_title),
            body = stringResource(R.string.assistant_history_delete_body),
            confirm = stringResource(if (isOne) R.string.assistant_history_delete_confirm else R.string.assistant_history_delete_all_confirm),
            onConfirm = viewModel::delete,
            onDismiss = viewModel::keep,
            dismiss = stringResource(R.string.assistant_confirm_cancel),
            danger = true,
            busy = state.isDeleting,
        )
    }
}

@Composable
private fun Conversation(item: ConversationSummary, onOpen: () -> Unit, onDelete: () -> Unit) {
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        MfpListItem(item.title, Modifier.weight(1f), meta = momentText(item.updatedAt), divided = true, onClick = onOpen)
        // The same button on every row: the title says which conversation it deletes.
        MfpIconButton(TRASH, stringResource(R.string.assistant_history_delete), onDelete, Modifier.padding(end = 4.dp).semantics { stateDescription = item.title })
    }
}

/** Who sees the conversations and for how long, and the way to what the assistant did and, for whom it was granted, to another AI app. */
@Composable
private fun Foot(onDeleteAll: (() -> Unit)?, onActions: () -> Unit, onConnectAi: (() -> Unit)?) {
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Note(stringResource(R.string.assistant_history_retention))
        if (onDeleteAll != null) MfpButton(stringResource(R.string.assistant_history_delete_all), onDeleteAll, style = MfpButtonStyle.DangerText)
        FootLinks(onActions, onConnectAi)
    }
}

@Composable
private fun FootLinks(onActions: () -> Unit, onConnectAi: (() -> Unit)?) {
    Column(Modifier.fillMaxWidth()) {
        MfpListItem(stringResource(R.string.assistant_actions_title), leading = { MfpListItemIcon(LIST, module = MfpModule.Assistente) }, chevron = true, onClick = onActions)
        if (onConnectAi != null) MfpListItem(stringResource(R.string.assistant_mcp_title), leading = { MfpListItemIcon(LINK, module = MfpModule.Assistente) }, chevron = true, onClick = onConnectAi)
    }
}

/** Ações do assistente (approved prototype assistente-ia/AcoesDoAssistente). */
@Composable
fun ActionsRoute(viewModel: ActionsViewModel = hiltViewModel()) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    LifecycleResumeEffect(viewModel) {
        viewModel.read()
        onPauseOrDispose { }
    }
    InnerScreen(stringResource(R.string.assistant_actions_title), LocalMfpNavigator.current::back) {
        val items = state.items
        when {
            items == null -> NotLoaded(state.hasFailed, state.isOnline, viewModel::read)
            items.isEmpty() -> {
                Spacer(Modifier.weight(1f))
                MfpEmptyState(stringResource(R.string.assistant_actions_empty), body = stringResource(R.string.assistant_actions_empty_body), icon = LIST, module = MfpModule.Assistente)
                Spacer(Modifier.weight(1f))
            }
            else -> {
                Note(stringResource(R.string.assistant_actions_period))
                MfpDividedList(lineInside = true, items = items.map { action -> { MfpListItem(action.summary, meta = lineOf(action), divided = true, trailing = { Outcome(action) }) } })
            }
        }
    }
}

@Composable
private fun Outcome(action: AssistantAction) {
    val (text, tone) = when {
        action.isUndone -> R.string.assistant_actions_undone to MfpTone.Neutral
        action.outcome == ActionResult.Done -> R.string.assistant_actions_done to MfpTone.Success
        action.outcome == ActionResult.Declined -> R.string.assistant_actions_declined to MfpTone.Warning
        action.outcome == ActionResult.Failed -> R.string.assistant_actions_failed to MfpTone.Danger
        else -> R.string.assistant_actions_cancelled to MfpTone.Neutral
    }
    MfpBadge(stringResource(text), tone = tone)
}

/** "Para Marina · Hoje, 12:10 · Confirmada por você". */
@Composable
private fun lineOf(action: AssistantAction): String = listOfNotNull(
    action.targetName?.let { stringResource(R.string.assistant_for, it) },
    momentText(action.occurredAt),
    action.requestedBy?.let { stringResource(R.string.assistant_actions_requested_by, it) },
    // Someone else's request was confirmed by who asked, not by who reads the list.
    if (action.isConfirmed && action.requestedBy == null) stringResource(R.string.assistant_actions_confirmed_by_you) else null,
    action.client?.let { stringResource(R.string.assistant_actions_via_client, it) },
).joinToString(" · ")

@Composable
internal fun Note(text: String) = Text(text, color = MfpTheme.colors.textSecondary, style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 18.85.sp))

@Composable
internal fun NotLoaded(hasFailed: Boolean, isOnline: Boolean, onRetry: () -> Unit) {
    if (isOnline && !hasFailed) MfpFirstLoad(loading = true) { MfpSkeletonList(stringResource(R.string.common_loading), leading = false) }
    else MfpEmptyState(
        stringResource(if (isOnline) R.string.common_load_error else R.string.assistant_offline),
        tone = MfpTone.Danger,
        actions = { MfpButton(stringResource(R.string.assistant_retry), onRetry, style = MfpButtonStyle.Outline) },
    )
}

/** What Conversas, Ações do assistente and Conectar outra IA share: the way back, and one centred column from medium up. */
@Composable
internal fun InnerScreen(title: String, onBack: () -> Unit, snackbars: SnackbarHostState? = null, actions: (@Composable () -> Unit)? = null, dock: (@Composable () -> Unit)? = null, content: @Composable ColumnScope.() -> Unit) {
    BoxWithConstraints(Modifier.fillMaxSize().background(MfpTheme.colors.bgApp).navigationBarsPadding()) {
        val margin = if (mfpCompactWindow()) 16.dp else 24.dp
        val side = maxOf(margin, (maxWidth - COLUMN) / 2)
        Column(Modifier.fillMaxSize()) {
            MfpTopBar(title, Modifier.padding(horizontal = side - margin), large = true, onBack = onBack, backLabel = stringResource(R.string.common_back), actions = actions)
            BoxWithConstraints(Modifier.weight(1f).fillMaxWidth()) {
                val room = maxHeight
                Column(
                    Modifier.fillMaxSize().verticalScroll(rememberScrollState()).heightIn(min = room).padding(start = side, end = side, top = 8.dp, bottom = 24.dp),
                    verticalArrangement = Arrangement.spacedBy(16.dp),
                    content = content,
                )
            }
            dock?.let { it() }
        }
        if (snackbars != null) MfpSnackbarHost(snackbars, Modifier.align(Alignment.BottomCenter).padding(bottom = 24.dp))
    }
}
