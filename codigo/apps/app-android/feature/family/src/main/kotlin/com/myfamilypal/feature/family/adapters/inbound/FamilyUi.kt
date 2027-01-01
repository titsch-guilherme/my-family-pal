package com.myfamilypal.feature.family.adapters.inbound

import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.width
import android.content.Intent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.code
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpSnackbarHost
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.MfpTopBar
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.family.R
import com.myfamilypal.feature.family.application.FamilyUseCases
import com.myfamilypal.feature.family.domain.FamilyRules
import com.myfamilypal.feature.family.domain.NAME_MAX_LENGTH
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlinx.coroutines.delay
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import kotlinx.coroutines.flow.Flow
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.height
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.platform.testTag
import com.myfamilypal.core.designsystem.components.MfpProgressBar
import com.myfamilypal.core.navigation.rememberDestinationScrollState
import java.util.Date

// Pieces shared by the family screens: effects, frame, name and confirmation dialogs.

/** "14 de dezembro" in pt-BR, "December 14" in the others (en-US is the primary language, RNF-I18N-003). */
internal fun formatDate(iso: String, locale: Locale = Locale.getDefault()): String = runCatching {
    val pattern = if (locale.language == "pt") "d 'de' MMMM" else "MMMM d"
    DateTimeFormatter.ofPattern(pattern, locale).format(Instant.parse(iso).atZone(ZoneId.systemDefault()))
}.getOrDefault(iso)

private fun messageText(message: Message): Int = when (message) {
    Message.AfterShare -> R.string.family_after_share
    Message.DependentCreated -> R.string.add_dependent_created
    Message.DependentRemoved -> R.string.dependent_removed
    Message.InviteCancelled -> R.string.pending_cancelled
    Message.OfflineAction -> R.string.data_offline_action
    Message.AboutOffline -> R.string.about_offline
}

/** The notice a screen leaves as it closes ("Convite pronto para Bia..."), taken once by the screen that comes next. */
internal object LeftNotice {
    private var text: String? = null

    fun leave(text: String) { this.text = text }

    fun take(): String? = text.also { text = null }
}

/** Shows the notice the previous screen left (Familia `aposCompartilhar`, DadosEConexao `voltouDaCriacao`). */
@Composable
internal fun ShowLeftNotice(snackbar: SnackbarHostState) {
    LaunchedEffect(Unit) { LeftNotice.take()?.let { snackbar.showSnackbar(it) } }
}

/** Receives the ViewModel effects: navigation, native share sheet (RF-IDF-CONVITE-002) and Snackbar. */
@Composable
internal fun CollectEffects(effects: Flow<FamilyEffect>, snackbar: SnackbarHostState, onShareUnknown: () -> Unit = {}, messageArg: () -> String = { "" }) {
    val navigator = LocalMfpNavigator.current
    val context = LocalContext.current
    val resources by rememberUpdatedState(LocalResources.current)
    // Read when the message is sent: the name typed in the form is not known when the screen opens.
    val arg by rememberUpdatedState(messageArg)
    val chooser = stringResource(R.string.share_chooser)
    LaunchedEffect(effects) {
        effects.collect { effect ->
            when (effect) {
                is FamilyEffect.Navigate -> when {
                    // Entering a family: the screens left open in the other destinations are of the one before (DIV-2761).
                    effect.replace && effect.route == MfpRoute.Home -> navigator.reset(effect.route)
                    effect.replace -> navigator.replace(effect.route)
                    else -> navigator.navigate(effect.route)
                }
                FamilyEffect.Back -> navigator.back()
                is FamilyEffect.Snackbar -> {
                    val text = resources.getString(messageText(effect.message), arg())
                    // Showing waits for the notice to go away, and would hold the way back for as long.
                    if (effect.message.leavesScreen) LeftNotice.leave(text) else snackbar.showSnackbar(text)
                }
                is FamilyEffect.OfflinePull -> snackbar.showSnackbar(context.getString(R.string.data_offline_pull, dataTime(context, effect.savedAt)))
                is FamilyEffect.Share -> if (effect.url == null) {
                    onShareUnknown()
                } else {
                    val message = context.getString(R.string.share_message, effect.inviter, effect.family, effect.url)
                    val send = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, message)
                    context.startActivity(Intent.createChooser(send, chooser))
                }
            }
        }
    }
}

/**
 * Frame of a screen, as in the approved prototypes: fixed TopBar, scrollable body (8/16/24 dp on the phone, 24 dp
 * margins from 600 dp) and optional dock anchored at the bottom. `gap` is the body spacing (12 on the main screens,
 * 16 on the detail, 20 on forms) and `maxWidth` the reading column (560 dp for form/list, 720 dp for detail).
 */
@Composable
internal fun FamilyFrame(
    title: String,
    snackbar: SnackbarHostState,
    modifier: Modifier = Modifier,
    overline: String? = null,
    back: Boolean = true,
    large: Boolean = false,
    actions: (@Composable () -> Unit)? = null,
    dock: (@Composable () -> Unit)? = null,
    gap: Dp = 16.dp,
    maxWidth: Dp = 720.dp,
    /** List-detail from 840 dp (FamiliaAdaptativa): the 360 dp family list beside [content], 24 apart. */
    side: (@Composable ColumnScope.() -> Unit)? = null,
    /** Data and connection (RF-APP-DADOS-001 to -003): pull to refresh, subtle indicator and offline notice. */
    data: FamilyDataUi? = null,
    /** Space under the snackbar: 24 on the screens without the tab bar (proto-snackbar--no-tabbar). */
    snackbarBottom: Dp = 0.dp,
    /** In windows from 600 dp, the snackbar at least this far above the bottom edge (DEC-751: 156 in Família; 84 in the adult profile only from 840 dp, beside the family list). */
    wideBottom: Dp? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    val navigator = LocalMfpNavigator.current
    Scaffold(
        modifier = modifier,
        containerColor = MfpTheme.colors.bgApp,
        topBar = {
            MfpTopBar(
                title = title,
                overline = overline,
                large = large,
                onBack = if (back) navigator::back else null,
                backLabel = stringResource(R.string.common_back),
                actions = actions,
            )
        },
        bottomBar = { dock?.invoke() },
        snackbarHost = { MfpSnackbarHost(snackbar, Modifier.padding(bottom = snackbarBottom), wideBottom = wideBottom) },
    ) { padding ->
        DataFrame(data, Modifier.fillMaxSize().padding(padding)) {
        BoxWithConstraints(Modifier.fillMaxSize()) {
            val margin = if (mfpCompactWindow()) 16.dp else 24.dp
            if (side != null) {
                // mfp-list-detail: list 360, gap 24, detail fills the rest; each pane scrolls on its own.
                Row(Modifier.fillMaxSize().padding(start = margin, end = margin), horizontalArrangement = Arrangement.spacedBy(24.dp)) {
                    Column(Modifier.width(360.dp).fillMaxHeight().verticalScroll(rememberDestinationScrollState()).padding(top = 8.dp, bottom = 24.dp), content = side)
                    Column(
                        Modifier.weight(1f).fillMaxHeight().verticalScroll(rememberDestinationScrollState()).padding(top = 8.dp, bottom = 24.dp),
                        verticalArrangement = Arrangement.spacedBy(gap),
                        content = content,
                    )
                }
                return@BoxWithConstraints
            }
            Column(
                Modifier.fillMaxSize().verticalScroll(rememberDestinationScrollState()).padding(start = margin, end = margin, top = 8.dp, bottom = 24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Column(Modifier.widthIn(max = maxWidth).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(gap), content = content)
            }
        }
        }
    }
}

/** Data and connection state of a family screen, already as text. */
internal class FamilyDataUi(
    val refreshing: Boolean,
    /** "Sem conexão, mostrando dados de 14:32" when offline with data on screen; `null` when online. */
    val offlineText: String?,
    val refreshLabel: String,
    val refreshingLabel: String,
    val refreshedLabel: String,
    val refreshedTick: Int,
    val onRefresh: () -> Unit,
)

/** Time of the stored data, in the device format (14:32 or 2:32 PM). */
internal fun dataTime(context: android.content.Context, savedAt: Long?): String =
    savedAt?.let { android.text.format.DateFormat.getTimeFormat(context).format(Date(it)) } ?: ""

@Composable
internal fun rememberFamilyDataUi(vm: FamilyBaseViewModel, hasData: Boolean): FamilyDataUi {
    val context = LocalContext.current
    val online by vm.online.collectAsStateWithLifecycle()
    val refreshing by vm.refreshing.collectAsStateWithLifecycle()
    val savedAt by vm.savedAt.collectAsStateWithLifecycle()
    val tick by vm.refreshed.collectAsStateWithLifecycle()
    val failed by vm.refreshFailed.collectAsStateWithLifecycle()
    val failedText = stringResource(R.string.data_refresh_failed_showing, dataTime(context, savedAt))
    return FamilyDataUi(
        refreshing = refreshing,
        // Offline, or the last refresh failed with data on screen (APP-P-10, DEC-415; CMP-003 of cr01).
        offlineText = when {
            !hasData -> null
            !online -> stringResource(R.string.data_offline_showing, dataTime(context, savedAt))
            failed -> failedText
            else -> null
        },
        refreshLabel = stringResource(R.string.data_refresh),
        refreshingLabel = stringResource(R.string.data_refreshing),
        refreshedLabel = if (failed) failedText else stringResource(R.string.data_refreshed),
        refreshedTick = tick,
        onRefresh = vm::userRefresh,
    )
}

/**
 * Pull to refresh at the top of the content, with the "Atualizar" action for screen readers; above the content, the
 * 4 dp strip of the subtle indicator and the offline notice; "Atualizado" announced when done (DadosEConexao prototype).
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun DataFrame(data: FamilyDataUi?, modifier: Modifier, content: @Composable () -> Unit) {
    if (data == null) return Box(modifier) { content() }
    var announce by remember { mutableStateOf(false) }
    LaunchedEffect(data.refreshedTick) {
        if (data.refreshedTick > 0) {
            announce = true
            delay(3_000)
            announce = false
        }
    }
    Box(modifier) {
        Column(Modifier.fillMaxSize()) {
            data.offlineText?.let { MfpBanner(it, Modifier.padding(horizontal = 16.dp, vertical = 8.dp), tone = MfpTone.Warning) }
            if (announce) Text(data.refreshedLabel, Modifier.semantics { liveRegion = LiveRegionMode.Polite }.height(0.dp))
            PullToRefreshBox(
                isRefreshing = data.refreshing,
                onRefresh = data.onRefresh,
                modifier = Modifier.weight(1f).fillMaxWidth().semantics {
                    customActions = listOf(CustomAccessibilityAction(data.refreshLabel) { data.onRefresh(); true })
                },
            ) { content() }
        }
        // The 4 dp strip lies over the top of the content and takes no room, as in the prototype and the web
        // (`.mfp-data-progress` is absolute): an in-flow slot pushed every data screen 4 dp down.
        Box(Modifier.fillMaxWidth().padding(horizontal = 16.dp).height(4.dp).testTag(DATA_PROGRESS_TAG)) {
            if (data.refreshing) MfpProgressBar(data.refreshingLabel, Modifier.fillMaxWidth())
        }
    }
}

/** Action that changes family data, offline: shows as unavailable and, when tapped, explains (RF-APP-DADOS-004 C01). */
@Composable
internal fun OfflineGuard(online: Boolean, onBlocked: () -> Unit, content: @Composable (enabled: Boolean) -> Unit) {
    // Passes the dock's full width on to the button at compact sizes (ActionDock: one button fills the row).
    Box(propagateMinConstraints = true) {
        content(online)
        // The disabled control takes no touch: a layer over it explains why (prototype: aria-disabled + Snackbar).
        if (!online) Box(Modifier.matchParentSize().clickable(onClick = onBlocked))
    }
}

internal const val DATA_PROGRESS_TAG = "mfp-data-progress"

@Composable
internal fun errorText(error: MfpError?): String? = when {
    error == null -> null
    error.code == FamilyUseCases.INVALID_NAME -> stringResource(R.string.common_name_invalid)
    error == ReauthenticationRefused -> stringResource(R.string.adult_reauth_refused)
    else -> stringResource(R.string.common_network)
}

@Composable
internal fun ErrorBanner(error: MfpError?) {
    errorText(error)?.let { MfpBanner(it, tone = MfpTone.Danger) }
}

/** Name dialog (rename family, edit name, correct the invite name). */
@Composable
internal fun NameDialog(
    title: String,
    initial: String,
    help: (String) -> String,
    busy: Boolean,
    error: MfpError?,
    onSave: (String) -> Unit,
    onDismiss: () -> Unit,
    label: String = stringResource(R.string.common_name),
) {
    var value by rememberSaveable(initial) { mutableStateOf(initial) }
    MfpDialog(
        title = title,
        confirm = stringResource(R.string.common_save),
        dismiss = stringResource(R.string.common_cancel),
        onConfirm = { onSave(value) },
        onDismiss = onDismiss,
        busy = busy,
    ) {
        MfpField(
            label = label,
            value = value,
            onValueChange = { value = it },
            help = help(value.trim().ifEmpty { "…" }).ifEmpty { null },
            error = errorText(error),
            maxLength = NAME_MAX_LENGTH,
            // Sending from the keyboard: "Concluído" saves, like the button; an invalid name sends nothing.
            onSubmit = { if (!busy && FamilyRules.isValidName(value)) onSave(value) },
        )
    }
}

/** A pending confirmation (simple or reinforced). */
data class Confirm(
    val title: String,
    val confirm: String,
    val onConfirm: () -> Unit,
    val body: String? = null,
    val items: List<String> = emptyList(),
    val dismiss: String? = null,
    val danger: Boolean = items.isNotEmpty(),
    /** 28 dp Dialog icon (reinforced: warning triangle; switching family: exit). */
    val icon: androidx.compose.ui.graphics.vector.ImageVector? = if (items.isNotEmpty()) com.myfamilypal.core.designsystem.components.MfpGlyphs.Warning else null,
)

@Composable
internal fun rememberConfirm() = remember { mutableStateOf<Confirm?>(null) }

@Composable
internal fun ConfirmHost(state: androidx.compose.runtime.MutableState<Confirm?>, busy: Boolean) {
    val spec = state.value ?: return
    MfpDialog(
        title = spec.title,
        body = spec.body,
        items = spec.items,
        confirm = spec.confirm,
        dismiss = spec.dismiss ?: stringResource(R.string.common_cancel),
        danger = spec.danger,
        busy = busy,
        icon = spec.icon,
        onConfirm = {
            spec.onConfirm()
            state.value = null
        },
        onDismiss = { state.value = null },
    )
}

/**
 * proto-facts: two-column grid, the key column as wide as the widest key (`text-secondary`), 16 dp between the
 * columns and 6 between the rows, 14/1.45.
 */
@Composable
internal fun Facts(rows: List<Pair<String, String>>, modifier: Modifier = Modifier) {
    val secondary = com.myfamilypal.core.designsystem.theme.MfpTheme.colors.textSecondary
    val style = MaterialTheme.typography.bodyMedium
    androidx.compose.ui.layout.Layout(
        modifier = modifier.fillMaxWidth(),
        content = {
            rows.forEach { (key, value) ->
                Text(key, style = style, color = secondary)
                Text(value, style = style)
            }
        },
    ) { measurables, constraints ->
        val gapX = 16.dp.roundToPx()
        val keys = measurables.filterIndexed { i, _ -> i % 2 == 0 }
        val values = measurables.filterIndexed { i, _ -> i % 2 == 1 }
        val keyWidth = keys.maxOfOrNull { it.maxIntrinsicWidth(constraints.maxHeight) }?.coerceAtMost(constraints.maxWidth / 2) ?: 0
        val loose = constraints.copy(minWidth = 0, minHeight = 0)
        val kp = keys.map { it.measure(loose.copy(maxWidth = keyWidth)) }
        val vp = values.map { it.measure(loose.copy(maxWidth = (constraints.maxWidth - keyWidth - gapX).coerceAtLeast(0))) }
        // CSS stacks the rows at their exact heights (20.3 dp a line); each Text rounds up to whole pixels, which adds
        // up to a dp over four rows. Rows go at the CSS positions, rounded once.
        val line = style.lineHeight.toPx()
        val exact = kp.indices.map { i -> (maxOf(kp[i].height, vp[i].height) / line).let { kotlin.math.round(it) } * line }
        val gap = 6.dp.toPx()
        val total = (exact.sum() + gap * (exact.size - 1).coerceAtLeast(0)).let { kotlin.math.round(it).toInt() }
        layout(constraints.maxWidth, total) {
            var y = 0f
            kp.indices.forEach { i ->
                kp[i].place(0, kotlin.math.round(y).toInt())
                vp[i].place(keyWidth + gapX, kotlin.math.round(y).toInt())
                y += exact[i] + gap
            }
        }
    }
}
