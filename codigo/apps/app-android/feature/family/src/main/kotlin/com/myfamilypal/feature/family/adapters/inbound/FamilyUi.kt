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
import androidx.compose.foundation.rememberScrollState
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
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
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
import java.util.Date

// Peças compartilhadas pelas telas de família: efeitos, moldura, diálogos de nome e de confirmação.

/** "14 de dezembro" em pt-BR, "December 14" nos demais (en-US é o idioma primário, RNF-I18N-003). */
internal fun formatDate(iso: String, locale: Locale = Locale.getDefault()): String = runCatching {
    val pattern = if (locale.language == "pt") "d 'de' MMMM" else "MMMM d"
    DateTimeFormatter.ofPattern(pattern, locale).format(Instant.parse(iso).atZone(ZoneId.systemDefault()))
}.getOrDefault(iso)

/** Recebe os efeitos do ViewModel: navegação, folha nativa de compartilhamento (RF-IDF-CONVITE-002) e Snackbar. */
@Composable
internal fun CollectEffects(effects: Flow<FamilyEffect>, snackbar: SnackbarHostState, onShareUnknown: () -> Unit = {}, messageArg: () -> String = { "" }) {
    val navigator = LocalMfpNavigator.current
    val context = LocalContext.current
    val texts = mapOf(
        Message.AfterShare to R.string.family_after_share,
        Message.DependentCreated to R.string.add_dependent_created,
        Message.DependentRemoved to R.string.dependent_removed,
        Message.InviteCancelled to R.string.pending_cancelled,
        Message.OfflineAction to R.string.data_offline_action,
    ).mapValues { stringResource(it.value, messageArg()) }
    val chooser = stringResource(R.string.share_chooser)
    LaunchedEffect(effects) {
        effects.collect { effect ->
            when (effect) {
                is FamilyEffect.Navigate -> if (effect.replace) navigator.replace(effect.route) else navigator.navigate(effect.route)
                FamilyEffect.Back -> navigator.back()
                is FamilyEffect.Snackbar -> snackbar.showSnackbar(texts.getValue(effect.message))
                is FamilyEffect.OfflinePull -> snackbar.showSnackbar(context.getString(R.string.data_offline_pull, dataTime(context, effect.savedAt)))
                is FamilyEffect.Share -> if (effect.url == null) {
                    onShareUnknown()
                } else {
                    val message = context.getString(R.string.share_message, effect.inviter, effect.url)
                    val send = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, message)
                    context.startActivity(Intent.createChooser(send, chooser))
                }
            }
        }
    }
}

/**
 * Moldura de uma tela, como nos protótipos aprovados: TopBar fixa, corpo rolável (8/16/24 dp no celular, margens de
 * 24 dp a partir de 600 dp) e dock opcional ancorado embaixo. `gap` é o espaçamento do corpo (12 nas telas principais,
 * 16 no detalhe, 20 nos formulários) e `maxWidth` a coluna de leitura (560 dp de formulário/lista, 720 dp de detalhe).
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
    /** Dados e conexão (RF-APP-DADOS-001 a -003): puxar para atualizar, indicador discreto e aviso sem conexão. */
    data: FamilyDataUi? = null,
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
        snackbarHost = { MfpSnackbarHost(snackbar) },
    ) { padding ->
        DataFrame(data, Modifier.fillMaxSize().padding(padding)) {
        BoxWithConstraints(Modifier.fillMaxSize()) {
            val margin = if (mfpCompactWindow()) 16.dp else 24.dp
            if (side != null) {
                // mfp-list-detail: list 360, gap 24, detail fills the rest; each pane scrolls on its own.
                Row(Modifier.fillMaxSize().padding(start = margin, end = margin), horizontalArrangement = Arrangement.spacedBy(24.dp)) {
                    Column(Modifier.width(360.dp).fillMaxHeight().verticalScroll(rememberScrollState()).padding(top = 8.dp, bottom = 24.dp), content = side)
                    Column(
                        Modifier.weight(1f).fillMaxHeight().verticalScroll(rememberScrollState()).padding(top = 8.dp, bottom = 24.dp),
                        verticalArrangement = Arrangement.spacedBy(gap),
                        content = content,
                    )
                }
                return@BoxWithConstraints
            }
            Column(
                Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(start = margin, end = margin, top = 8.dp, bottom = 24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Column(Modifier.widthIn(max = maxWidth).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(gap), content = content)
            }
        }
        }
    }
}

/** Estado de dados e conexão de uma tela da família, já em texto. */
internal class FamilyDataUi(
    val refreshing: Boolean,
    /** "Sem conexão, mostrando dados de 14:32" quando offline com dados na tela; `null` com conexão. */
    val offlineText: String?,
    val refreshLabel: String,
    val refreshingLabel: String,
    val refreshedLabel: String,
    val refreshedTick: Int,
    val onRefresh: () -> Unit,
)

/** Hora dos dados guardados, no formato do aparelho (14:32 ou 2:32 PM). */
internal fun dataTime(context: android.content.Context, savedAt: Long?): String =
    savedAt?.let { android.text.format.DateFormat.getTimeFormat(context).format(Date(it)) } ?: ""

@Composable
internal fun rememberFamilyDataUi(vm: FamilyBaseViewModel, hasData: Boolean): FamilyDataUi {
    val context = LocalContext.current
    val online by vm.online.collectAsStateWithLifecycle()
    val refreshing by vm.refreshing.collectAsStateWithLifecycle()
    val savedAt by vm.savedAt.collectAsStateWithLifecycle()
    val tick by vm.refreshed.collectAsStateWithLifecycle()
    return FamilyDataUi(
        refreshing = refreshing,
        offlineText = if (!online && hasData) stringResource(R.string.data_offline_showing, dataTime(context, savedAt)) else null,
        refreshLabel = stringResource(R.string.data_refresh),
        refreshingLabel = stringResource(R.string.data_refreshing),
        refreshedLabel = stringResource(R.string.data_refreshed),
        refreshedTick = tick,
        onRefresh = vm::userRefresh,
    )
}

/**
 * Puxar para atualizar no topo do conteúdo, com a ação "Atualizar" para leitores de tela; acima do conteúdo, a faixa
 * de 4 dp do indicador discreto e o aviso sem conexão; "Atualizado" anunciado ao terminar (protótipo DadosEConexao).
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
    Column(modifier) {
        Box(Modifier.fillMaxWidth().height(4.dp).testTag(DATA_PROGRESS_TAG)) {
            if (data.refreshing) MfpProgressBar(data.refreshingLabel, Modifier.fillMaxWidth())
        }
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
}

/** Ação que muda dados da família, sem conexão: aparece indisponível e, ao tocar, explica (RF-APP-DADOS-004 C01). */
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
    else -> stringResource(R.string.common_network)
}

@Composable
internal fun ErrorBanner(error: MfpError?) {
    errorText(error)?.let { MfpBanner(it, tone = MfpTone.Danger) }
}

/** Diálogo de nome (renomear família, editar nome, corrigir nome do convite). */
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
            // Envio pelo teclado: "Concluído" salva, como o botão; nome inválido não envia nada.
            onSubmit = { if (!busy && FamilyRules.isValidName(value)) onSave(value) },
        )
    }
}

/** Uma confirmação pendente (simples ou reforçada). */
data class Confirm(
    val title: String,
    val confirm: String,
    val onConfirm: () -> Unit,
    val body: String? = null,
    val items: List<String> = emptyList(),
    val dismiss: String? = null,
    val danger: Boolean = items.isNotEmpty(),
    /** Ícone de 28 dp do Dialog (reforçada: triângulo de alerta; trocar de família: sair). */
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
 * proto-facts: grade de duas colunas, a das chaves com a largura da maior chave (`text-secondary`), 16 dp entre as
 * colunas e 6 entre as linhas, 14/1,45.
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
