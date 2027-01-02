package com.myfamilypal.feature.assistant.adapters.inbound

import android.content.ClipData
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.ClipEntry
import androidx.compose.ui.platform.LocalClipboard
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCard
import com.myfamilypal.core.designsystem.components.MfpCardBody
import com.myfamilypal.core.designsystem.components.MfpCardTitle
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpDividedList
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpSnackbarVisuals
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.feature.assistant.R
import com.myfamilypal.feature.assistant.domain.McpAccess
import com.myfamilypal.feature.assistant.domain.McpClient
import com.myfamilypal.feature.assistant.domain.McpRequest
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch
import java.time.Instant

internal val LINK: ImageVector by lazy { mfpStrokeIcon("Link", "M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7") }

private const val SUPPORT = "support@my-family-pal.com"

/** Conectar outra IA (approved prototype assistente-ia/ConexaoMcp). Only the team grants the access, never this screen. */
@Composable
fun McpRoute(viewModel: McpViewModel = hiltViewModel()) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    val snackbars = remember { SnackbarHostState() }
    val resources by rememberUpdatedState(LocalResources.current)
    LifecycleResumeEffect(viewModel) {
        viewModel.read()
        onPauseOrDispose { }
    }
    LaunchedEffect(viewModel) {
        while (true) {
            delay(60_000)
            viewModel.tick()
        }
    }
    LaunchedEffect(viewModel) {
        // The last answer takes the place of the one still showing.
        viewModel.events.collectLatest { event ->
            val text = when (event) {
                is McpEvent.Allowed -> resources.getString(R.string.assistant_mcp_allowed, event.name)
                McpEvent.Refused -> resources.getString(R.string.assistant_mcp_refused)
                is McpEvent.Disconnected -> resources.getString(R.string.assistant_mcp_disconnected, event.name)
                McpEvent.Withdrawn -> resources.getString(R.string.assistant_mcp_withdrawn)
                McpEvent.Failed -> resources.getString(R.string.assistant_error_failed)
                McpEvent.Offline -> resources.getString(R.string.assistant_offline)
            }
            snackbars.showSnackbar(MfpSnackbarVisuals(text, error = event == McpEvent.Failed || event == McpEvent.Offline))
        }
    }
    val access = state.access
    val granted = access as? McpAccess.Granted
    val asksToAccept = granted != null && !granted.notice.isAccepted
    InnerScreen(
        stringResource(R.string.assistant_mcp_title),
        LocalMfpNavigator.current::back,
        snackbars,
        dock = if (asksToAccept) ({ AcceptDock(state.isChanging, viewModel::accept) }) else null,
    ) {
        when {
            access == null -> NotLoaded(state.hasFailed, state.isOnline, viewModel::read)
            granted == null -> NoAccess(snackbars)
            asksToAccept -> Notice(isNew = granted.notice.acceptedVersion != null)
            else -> {
                granted.requests.forEach { request -> Request(request, state.now, state.isChanging, { viewModel.allow(request) }) { viewModel.refuse(request) } }
                // Who already connected one comes to see it; who did not comes to learn how.
                if (granted.clients.isNotEmpty()) Clients(granted.clients, state.now) { viewModel.ask(McpUiState.Asking.Disconnect(it)) }
                HowTo(granted.serverUrl, snackbars)
                if (granted.clients.isEmpty()) Clients(granted.clients, state.now) { }
                Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    granted.notice.acceptedAt?.let { Note(stringResource(R.string.assistant_mcp_accepted_on, fullDay(it))) }
                    MfpButton(stringResource(R.string.assistant_mcp_withdraw), { viewModel.ask(McpUiState.Asking.Withdraw) }, style = MfpButtonStyle.DangerText)
                }
            }
        }
    }
    state.asking?.let { asking ->
        val client = (asking as? McpUiState.Asking.Disconnect)?.client
        MfpDialog(
            title = if (client != null) stringResource(R.string.assistant_mcp_disconnect_title, client.name) else stringResource(R.string.assistant_mcp_withdraw_title),
            body = stringResource(if (client != null) R.string.assistant_mcp_disconnect_body else R.string.assistant_mcp_withdraw_body),
            confirm = stringResource(if (client != null) R.string.assistant_mcp_disconnect else R.string.assistant_mcp_withdraw_confirm),
            onConfirm = viewModel::confirm,
            onDismiss = viewModel::keep,
            dismiss = stringResource(R.string.assistant_confirm_cancel),
            danger = true,
            busy = state.isChanging,
        )
    }
}

@Composable
private fun AcceptDock(isBusy: Boolean, onAccept: () -> Unit) = MfpActionDock {
    MfpButton(stringResource(R.string.assistant_mcp_accept), onAccept, if (mfpCompactWindow()) Modifier.fillMaxWidth() else Modifier.widthIn(min = 280.dp), large = true, busy = isBusy)
}

@Composable
private fun ColumnScope.NoAccess(snackbars: SnackbarHostState) {
    val uris = LocalUriHandler.current
    val scope = rememberCoroutineScope()
    val failed = stringResource(R.string.assistant_error_failed)
    Spacer(Modifier.weight(1f))
    MfpEmptyState(
        stringResource(R.string.assistant_mcp_no_access_title),
        body = stringResource(R.string.assistant_mcp_no_access_body, SUPPORT),
        icon = LINK,
        module = MfpModule.Assistente,
        actions = {
            // Without an e-mail app on the device, the address is in the text above.
            MfpButton(stringResource(R.string.assistant_mcp_contact), {
                runCatching { uris.openUri("mailto:$SUPPORT") }.onFailure { scope.launch { snackbars.showSnackbar(MfpSnackbarVisuals(failed, error = true)) } }
            }, Modifier.fillMaxWidth())
        },
    )
    Spacer(Modifier.weight(1f))
}

/** [isNew]: the person accepted an earlier text, and the apps stopped until this one is accepted. */
@Composable
private fun Notice(isNew: Boolean) {
    if (isNew) MfpBanner(stringResource(R.string.assistant_mcp_updated_body), tone = MfpTone.Warning, title = stringResource(R.string.assistant_mcp_updated_title), titleGap = 0.dp)
    SectionCard {
        MfpCardTitle(stringResource(R.string.assistant_mcp_notice_title))
        Body(stringResource(R.string.assistant_mcp_notice_intro))
        Points(listOf(R.string.assistant_mcp_notice_data, R.string.assistant_mcp_notice_contract, R.string.assistant_mcp_notice_actions, R.string.assistant_mcp_notice_revoke).map { null to stringResource(it) })
    }
}

/** An app that is new to the person. It works for a while without the answer, and stops after that (RN-IA-MCP-013). */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun Request(request: McpRequest, now: Instant, isBusy: Boolean, onAllow: () -> Unit, onRefuse: () -> Unit) {
    val name = request.name
    val allow = stringResource(R.string.assistant_mcp_allow)
    val refuse = stringResource(R.string.assistant_mcp_refuse)
    SectionCard {
        MfpCardTitle(stringResource(R.string.assistant_mcp_request_title, name))
        Note(stringResource(R.string.assistant_mcp_request_meta, request.site ?: stringResource(R.string.assistant_mcp_request_local), pastInline(request.requestedAt, now)))
        Body(stringResource(R.string.assistant_mcp_request_body))
        val until = request.worksUntil?.takeIf { it > now }
        Body(
            if (until != null) stringResource(R.string.assistant_mcp_request_grace, momentInline(until, now)) else stringResource(R.string.assistant_mcp_request_paused),
            isStrong = true,
        )
        FlowRow(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            // With more than one request, the name says which one each button answers.
            MfpButton(allow, onAllow, Modifier.semantics { contentDescription = "$allow $name" }, busy = isBusy)
            MfpButton(refuse, { if (!isBusy) onRefuse() }, Modifier.semantics { contentDescription = "$refuse $name" }, style = MfpButtonStyle.Text)
        }
    }
}

@Composable
private fun HowTo(serverUrl: String, snackbars: SnackbarHostState) {
    val clipboard = LocalClipboard.current
    val scope = rememberCoroutineScope()
    val copied = stringResource(R.string.assistant_mcp_copied)
    val failed = stringResource(R.string.assistant_error_failed)
    val copy: () -> Unit = {
        scope.launch {
            val isCopied = runCatching { clipboard.setClipEntry(ClipEntry(ClipData.newPlainText(serverUrl, serverUrl))) }.isSuccess
            snackbars.currentSnackbarData?.dismiss()
            snackbars.showSnackbar(MfpSnackbarVisuals(if (isCopied) copied else failed, error = !isCopied))
        }
    }
    val address: @Composable (Modifier) -> Unit = { MfpField(stringResource(R.string.assistant_mcp_address), serverUrl, {}, it, readOnly = true) }
    val button: @Composable () -> Unit = { MfpButton(stringResource(R.string.assistant_mcp_copy), copy, style = MfpButtonStyle.Secondary) }
    SectionCard {
        MfpCardTitle(stringResource(R.string.assistant_mcp_how_title))
        if (mfpCompactWindow()) {
            address(Modifier)
            button()
        } else {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.Bottom) {
                address(Modifier.weight(1f))
                button()
            }
        }
        Points(listOf(R.string.assistant_mcp_step1, R.string.assistant_mcp_step2, R.string.assistant_mcp_step3, R.string.assistant_mcp_step4).mapIndexed { i, step -> "${i + 1}." to stringResource(step) })
    }
}

@Composable
private fun Clients(clients: List<McpClient>, now: Instant, onDisconnect: (McpClient) -> Unit) {
    val disconnect = stringResource(R.string.assistant_mcp_disconnect)
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(stringResource(R.string.assistant_mcp_clients_title), Modifier.semantics { heading() }, style = MaterialTheme.typography.headlineSmall)
        if (clients.isEmpty()) {
            MfpCard(Modifier.fillMaxWidth()) {
                MfpCardTitle(stringResource(R.string.assistant_mcp_clients_empty))
                MfpCardBody(stringResource(R.string.assistant_mcp_clients_empty_body))
            }
        } else MfpDividedList(
            lineInside = true,
            items = clients.map { client ->
                {
                    val button: @Composable () -> Unit = { MfpButton(disconnect, { onDisconnect(client) }, Modifier.semantics { contentDescription = "$disconnect ${client.name}" }, style = MfpButtonStyle.Text) }
                    // In a large font the button goes under the name, which would otherwise break inside a word.
                    if (LocalDensity.current.fontScale > 1.3f) Column(Modifier.fillMaxWidth()) {
                        MfpListItem(client.name, meta = lineOf(client, now), divided = true)
                        button()
                    } else Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        MfpListItem(client.name, Modifier.weight(1f), meta = lineOf(client, now), divided = true)
                        button()
                    }
                }
            },
        )
    }
}

/** Without its last use, which is missing until the first call, the line is only the date: the first half of the text (DEC-2465). */
@Composable
private fun lineOf(client: McpClient, now: Instant): String {
    val line = stringResource(R.string.assistant_mcp_client_meta, fullDay(client.connectedAt), client.lastUsedAt?.let { pastInline(it, now) }.orEmpty())
    return if (client.lastUsedAt != null) line else line.substringBefore(" · ")
}

/** A card whose parts are 12 dp apart. */
@Composable
private fun SectionCard(content: @Composable ColumnScope.() -> Unit) = MfpCard(Modifier.fillMaxWidth()) {
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp), content = content)
}

@Composable
private fun Body(text: String, isStrong: Boolean = false) {
    val style = MaterialTheme.typography.bodyMedium
    Text(text, Modifier.padding(top = 6.dp), color = MfpTheme.colors.textSecondary, style = if (isStrong) style.copy(fontWeight = FontWeight.Bold) else style)
}

/** Each text after its number, or after a dot when it has none. */
@Composable
private fun Points(points: List<Pair<String?, String>>) {
    val style = MaterialTheme.typography.bodyLarge.copy(fontSize = 15.sp, lineHeight = 22.5.sp)
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        points.forEach { (mark, text) ->
            Row(Modifier.fillMaxWidth().semantics(mergeDescendants = true) { }) {
                if (mark != null) Text(mark, Modifier.widthIn(min = 22.dp).padding(end = 6.dp), textAlign = TextAlign.End, style = style)
                else Box(Modifier.width(22.dp).height(with(LocalDensity.current) { style.lineHeight.toDp() }).padding(start = 5.dp), contentAlignment = Alignment.CenterStart) {
                    Box(Modifier.size(6.dp).background(LocalContentColor.current, CircleShape))
                }
                Text(text, Modifier.weight(1f), style = style)
            }
        }
    }
}
