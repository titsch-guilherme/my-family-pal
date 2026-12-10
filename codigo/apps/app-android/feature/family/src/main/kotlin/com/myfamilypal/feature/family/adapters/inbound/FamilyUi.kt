package com.myfamilypal.feature.family.adapters.inbound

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
import kotlinx.coroutines.flow.Flow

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
    ).mapValues { stringResource(it.value, messageArg()) }
    val chooser = stringResource(R.string.share_chooser)
    LaunchedEffect(effects) {
        effects.collect { effect ->
            when (effect) {
                is FamilyEffect.Navigate -> if (effect.replace) navigator.replace(effect.route) else navigator.navigate(effect.route)
                FamilyEffect.Back -> navigator.back()
                is FamilyEffect.Snackbar -> snackbar.showSnackbar(texts.getValue(effect.message))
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
        BoxWithConstraints(Modifier.fillMaxSize().padding(padding)) {
            val margin = if (this.maxWidth < 600.dp) 16.dp else 24.dp
            Column(
                Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(start = margin, end = margin, top = 8.dp, bottom = 24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Column(Modifier.widthIn(max = maxWidth).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(gap), content = content)
            }
        }
    }
}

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
            help = help(value.trim().ifEmpty { "…" }),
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
        onConfirm = {
            spec.onConfirm()
            state.value = null
        },
        onDismiss = { state.value = null },
    )
}

/** Linhas "chave: valor" de um cartão. */
@Composable
internal fun Facts(rows: List<Pair<String, String>>) {
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        rows.forEach { (key, value) ->
            Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                Text(key, style = MaterialTheme.typography.bodyMedium, color = com.myfamilypal.core.designsystem.theme.MfpTheme.colors.textSecondary, modifier = Modifier.widthIn(min = 80.dp))
                Text(value, style = MaterialTheme.typography.bodyMedium)
            }
        }
    }
}
