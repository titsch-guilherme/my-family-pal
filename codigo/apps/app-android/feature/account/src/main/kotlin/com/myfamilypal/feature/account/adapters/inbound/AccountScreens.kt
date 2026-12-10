package com.myfamilypal.feature.account.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.auth.SignInOutcome
import com.myfamilypal.core.designsystem.components.MfpAvatar
import com.myfamilypal.core.designsystem.components.MfpAvatarSize
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCard
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpProgressBar
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.MfpTopBar
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.account.R
import com.myfamilypal.feature.account.domain.AccountRules
import kotlinx.coroutines.flow.Flow

@Composable
private fun CollectNavigation(flow: Flow<AccountNav>) {
    val navigator = LocalMfpNavigator.current
    LaunchedEffect(flow) {
        flow.collect { if (it.reset) navigator.reset(it.route) else navigator.replace(it.route) }
    }
}

/** Coluna de entrada (largura de formulário, centralizada). */
@Composable
private fun EntryColumn(center: Boolean = true, content: @Composable ColumnScope.() -> Unit) {
    Column(
        Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = if (center) Arrangement.Center else Arrangement.Top,
    ) {
        Column(Modifier.widthIn(max = 480.dp).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(16.dp), content = content)
    }
}

@Composable
private fun Secondary(text: String) = Text(text, style = MaterialTheme.typography.bodySmall, color = MfpTheme.colors.textSecondary)

/** Introdução e login Google (TELA-IDF-LOGIN). */
@Composable
fun IntroRoute(viewModel: IntroViewModel = hiltViewModel()) {
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val outcome by viewModel.outcome.collectAsStateWithLifecycle()
    CollectNavigation(viewModel.navigation)
    EntryColumn {
        Text(stringResource(R.string.brand), style = MaterialTheme.typography.headlineLarge)
        when (outcome) {
            SignInOutcome.Failed -> MfpBanner(stringResource(R.string.intro_failed), tone = MfpTone.Danger)
            SignInOutcome.Restricted -> MfpBanner(stringResource(R.string.intro_restricted_body), tone = MfpTone.Warning, title = stringResource(R.string.intro_restricted_title))
            else -> Unit
        }
        MfpButton(
            stringResource(if (busy) R.string.intro_signing_in else R.string.intro_continue),
            viewModel::signIn,
            Modifier.fillMaxWidth(),
            MfpButtonStyle.Google,
            busy = busy,
            large = true,
        )
        Secondary(stringResource(R.string.intro_invite_hint))
        Secondary(stringResource(R.string.intro_legal))
    }
}

/** Sem tela própria: decide o destino depois do login (RF-IDF-AUTH-005). */
@Composable
fun AccountStartRoute(viewModel: AccountStartViewModel = hiltViewModel()) {
    val failed by viewModel.failed.collectAsStateWithLifecycle()
    CollectNavigation(viewModel.navigation)
    EntryColumn {
        if (failed) {
            MfpEmptyState(stringResource(R.string.start_error), tone = MfpTone.Danger) {
                MfpButton(stringResource(R.string.common_retry), viewModel::retry, Modifier.fillMaxWidth())
            }
        } else {
            MfpProgressBar(stringResource(R.string.start_loading))
        }
    }
}

/** Termos no primeiro acesso (TELA-IDF-TERMOS, RF-IDF-AUTH-011). */
@Composable
fun TermsRoute(viewModel: TermsViewModel = hiltViewModel()) {
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val refused by viewModel.refused.collectAsStateWithLifecycle()
    CollectNavigation(viewModel.navigation)
    EntryColumn(center = false) {
        if (refused) {
            MfpEmptyState(stringResource(R.string.terms_refused_title), body = stringResource(R.string.terms_refused_body), icon = Icons.Filled.Close) {
                MfpButton(stringResource(R.string.terms_back_to_start), viewModel::backToStart, Modifier.fillMaxWidth(), MfpButtonStyle.Outline)
            }
            return@EntryColumn
        }
        Text(stringResource(R.string.brand), style = MaterialTheme.typography.labelLarge, color = MfpTheme.colors.textSecondary)
        Text(stringResource(R.string.terms_title), style = MaterialTheme.typography.headlineMedium)
        Text(stringResource(R.string.terms_lead), style = MaterialTheme.typography.bodyLarge, color = MfpTheme.colors.textSecondary)
        MfpCard(Modifier.fillMaxWidth()) {
            val uriHandler = LocalUriHandler.current
            MfpListItem(stringResource(R.string.terms_terms), meta = stringResource(R.string.terms_version), chevron = true, divided = true, onClick = { uriHandler.openUri(viewModel.termsUrl) })
            MfpListItem(stringResource(R.string.terms_policy), meta = stringResource(R.string.terms_version), chevron = true, divided = true, onClick = { uriHandler.openUri(viewModel.policyUrl) })
        }
        MfpBanner(stringResource(R.string.terms_pending))
        if (error) MfpBanner(stringResource(R.string.terms_error), tone = MfpTone.Danger)
        MfpButton(stringResource(if (busy) R.string.terms_accepting else R.string.terms_accept), viewModel::accept, Modifier.fillMaxWidth(), busy = busy, large = true)
        MfpButton(stringResource(R.string.terms_refuse), viewModel::refuse, Modifier.fillMaxWidth(), MfpButtonStyle.Text)
    }
}

/** Perfil da conta sem família (sair e excluir conta). Com família, abre o perfil de membro. */
@Composable
fun ProfileRoute(viewModel: ProfileViewModel = hiltViewModel()) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val reauth by viewModel.needsReauth.collectAsStateWithLifecycle()
    val navigator = LocalMfpNavigator.current
    var dialog by remember { mutableStateOf<String?>(null) }
    CollectNavigation(viewModel.navigation)
    Column(Modifier.fillMaxSize()) {
        MfpTopBar(title = stringResource(R.string.profile_title), large = true)
        EntryColumn(center = false) {
            when (val s = state) {
                ProfileViewModel.State.Loading -> MfpProgressBar(stringResource(R.string.start_loading))
                ProfileViewModel.State.Failed -> MfpEmptyState(stringResource(R.string.start_error), tone = MfpTone.Danger) {
                    MfpButton(stringResource(R.string.common_retry), viewModel::refresh, Modifier.fillMaxWidth())
                }
                is ProfileViewModel.State.Ready -> {
                    MfpListItem(
                        s.context.displayName,
                        meta = stringResource(R.string.profile_no_family),
                        leading = { MfpAvatar(AccountRules.firstName(s.context.displayName), size = MfpAvatarSize.Large) },
                    )
                    if (error) MfpBanner(stringResource(R.string.profile_error), tone = MfpTone.Danger)
                    val full = Modifier.fillMaxWidth()
                    MfpButton(stringResource(R.string.profile_create_family), { navigator.replace(MfpRoute.FamilyCreate) }, full)
                    MfpButton(stringResource(R.string.profile_sign_out), { dialog = "signOut" }, full, MfpButtonStyle.Text)
                    MfpButton(stringResource(R.string.profile_delete), { dialog = "delete" }, full, MfpButtonStyle.Danger, busy = busy)
                }
            }
        }
    }
    when (dialog) {
        "signOut" -> MfpDialog(
            title = stringResource(R.string.profile_sign_out_title),
            body = stringResource(R.string.profile_sign_out_body),
            confirm = stringResource(R.string.profile_sign_out),
            dismiss = stringResource(R.string.common_cancel),
            onConfirm = {
                dialog = null
                viewModel.signOut()
            },
            onDismiss = { dialog = null },
        )
        "delete" -> MfpDialog(
            title = stringResource(R.string.profile_delete_title),
            items = listOf(stringResource(R.string.profile_delete_item1), stringResource(R.string.profile_delete_item2), stringResource(R.string.profile_delete_item3)),
            confirm = stringResource(R.string.profile_delete_confirm),
            dismiss = stringResource(R.string.common_cancel),
            danger = true,
            onConfirm = {
                dialog = null
                viewModel.deleteAccount()
            },
            onDismiss = { dialog = null },
        )
    }
    if (reauth) {
        MfpDialog(
            title = stringResource(R.string.profile_reauth_title),
            body = stringResource(R.string.profile_reauth_body),
            confirm = stringResource(R.string.profile_reauth_confirm),
            onConfirm = viewModel::reauthenticate,
            onDismiss = viewModel::dismissReauth,
        )
    }
}
