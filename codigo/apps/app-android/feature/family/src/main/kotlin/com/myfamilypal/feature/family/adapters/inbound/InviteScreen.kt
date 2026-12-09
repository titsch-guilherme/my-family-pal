package com.myfamilypal.feature.family.adapters.inbound

import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpAvatar
import com.myfamilypal.core.designsystem.components.MfpAvatarSize
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpProgressBar
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.family.R
import com.myfamilypal.feature.family.domain.InvitePreview
import com.myfamilypal.feature.family.domain.InviteType

/**
 * Aceitar convite pelo link (RF-IDF-CONVITE-004 e -009 a -014). Expirado, usado, cancelado e inexistente
 * aparecem iguais; quem já está em outra família precisa sair antes (uma família por conta).
 */
@Composable
fun InviteRoute(token: String, viewModel: InviteViewModel = hiltViewModel()) {
    LaunchedEffect(token) { viewModel.load(token) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.actionError.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    val confirm = rememberConfirm()
    val navigator = LocalMfpNavigator.current
    CollectEffects(viewModel.effect, snackbar)
    val full = Modifier.fillMaxWidth()
    val goHome = { navigator.reset(MfpRoute.Home) }

    FamilyFrame(title = "My Family Pal", snackbar = snackbar, back = false) {
        when (val s = state) {
            InviteViewModel.State.Loading -> MfpProgressBar(stringResource(R.string.accept_loading))
            InviteViewModel.State.NetworkError -> MfpEmptyState(stringResource(R.string.accept_network_title), body = stringResource(R.string.accept_network_body), icon = Icons.Filled.Warning, tone = MfpTone.Danger) {
                MfpButton(stringResource(R.string.common_retry), viewModel::refresh, full)
            }
            InviteViewModel.State.Unavailable -> MfpEmptyState(stringResource(R.string.accept_unavailable_title), body = stringResource(R.string.accept_unavailable_body), icon = Icons.Filled.Close, tone = MfpTone.Danger) {
                MfpButton(stringResource(R.string.accept_go_to_app), goHome, full, MfpButtonStyle.Outline)
            }
            InviteViewModel.State.AlreadyMember -> MfpEmptyState(stringResource(R.string.accept_already_title), body = stringResource(R.string.accept_already_body), icon = Icons.Filled.Check, tone = MfpTone.Success) {
                MfpButton(stringResource(R.string.accept_go_home), goHome, full)
            }
            is InviteViewModel.State.SignedOut -> {
                Intro(s.preview)
                MfpButton(stringResource(if (s.preview.type == InviteType.Link) R.string.accept_sign_in_and_link else R.string.accept_sign_in_and_accept), viewModel::signInAndAccept, full, MfpButtonStyle.Outline, large = true)
                Legal(viewModel)
            }
            is InviteViewModel.State.Ready -> {
                Intro(s.preview)
                ErrorBanner(error)
                MfpButton(stringResource(if (s.preview.type == InviteType.Link) R.string.accept_link else R.string.accept_accept), viewModel::accept, full, busy = busy, large = true)
                if (!s.registered) Legal(viewModel)
            }
            is InviteViewModel.State.LinkInFamily -> MfpEmptyState(stringResource(R.string.accept_link_in_family_title), body = stringResource(R.string.accept_link_in_family_body, s.preview.invitedName), icon = Icons.Filled.Person) {
                MfpButton(stringResource(R.string.accept_other_account), viewModel::signInWithOtherAccount, full, MfpButtonStyle.Outline)
                MfpButton(stringResource(R.string.accept_go_to_app), goHome, full, MfpButtonStyle.Text)
            }
            is InviteViewModel.State.OtherFamily -> {
                val current = s.data.family.name
                val inviter = s.preview.inviterFirstName
                Intro(s.preview)
                if (s.blocked) {
                    MfpBanner(stringResource(R.string.accept_blocked_body, current), tone = MfpTone.Warning, title = stringResource(R.string.accept_blocked_title))
                    MfpButton(stringResource(R.string.accept_open_members), { navigator.reset(MfpRoute.Family) }, full, MfpButtonStyle.Secondary)
                    MfpButton(stringResource(R.string.accept_keep), goHome, full, MfpButtonStyle.Outline)
                } else {
                    MfpBanner(stringResource(R.string.accept_other_body), tone = MfpTone.Warning, title = stringResource(R.string.accept_other_title, current))
                    ErrorBanner(error)
                    val spec = if (s.onlyAdult) {
                        Confirm(
                            stringResource(R.string.accept_switch_only_title, current), stringResource(R.string.accept_switch_only_confirm, current), viewModel::switchAndAccept,
                            items = listOf(stringResource(R.string.accept_switch_only_item1, current), stringResource(R.string.accept_switch_only_item2), stringResource(R.string.accept_switch_item3, inviter, s.preview.invitedName)),
                        )
                    } else {
                        Confirm(
                            stringResource(R.string.accept_switch_title, current, inviter), stringResource(R.string.accept_switch_confirm), viewModel::switchAndAccept,
                            items = listOf(stringResource(R.string.accept_switch_item1, current), stringResource(R.string.accept_switch_item2, current), stringResource(R.string.accept_switch_item3, inviter, s.preview.invitedName)),
                        )
                    }
                    MfpButton(stringResource(R.string.accept_switch), { confirm.value = spec }, full, MfpButtonStyle.Danger, busy = busy)
                    MfpButton(stringResource(R.string.accept_keep), goHome, full, MfpButtonStyle.Outline)
                }
            }
        }
    }
    ConfirmHost(confirm, busy)
}

@Composable
private fun Intro(preview: InvitePreview.Valid) {
    val link = preview.type == InviteType.Link
    Row(horizontalArrangement = Arrangement.spacedBy((-12).dp)) {
        MfpAvatar(preview.inviterFirstName, size = MfpAvatarSize.XLarge)
        MfpAvatar(preview.invitedName, size = MfpAvatarSize.XLarge, tone = 2, placeholder = !link)
    }
    Text(
        stringResource(if (link) R.string.accept_link_overline else R.string.accept_overline, preview.inviterFirstName),
        style = MaterialTheme.typography.labelMedium,
        color = MfpTheme.colors.textSecondary,
    )
    Text(
        stringResource(if (link) R.string.accept_link_title else R.string.accept_title, if (link) preview.invitedName else preview.inviterFirstName),
        style = MaterialTheme.typography.headlineMedium,
    )
    Text(
        if (link) stringResource(R.string.accept_link_lead, preview.inviterFirstName, preview.invitedName) else stringResource(R.string.accept_lead, preview.invitedName),
        style = MaterialTheme.typography.bodyLarge,
        color = MfpTheme.colors.textSecondary,
    )
}

@Composable
private fun Legal(viewModel: InviteViewModel) {
    val uriHandler = LocalUriHandler.current
    Text(stringResource(R.string.accept_legal), style = MaterialTheme.typography.bodySmall, color = MfpTheme.colors.textSecondary)
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        MfpButton(stringResource(R.string.accept_terms_link), { uriHandler.openUri(viewModel.termsUrl) }, style = MfpButtonStyle.Text)
        MfpButton(stringResource(R.string.accept_policy_link), { uriHandler.openUri(viewModel.policyUrl) }, style = MfpButtonStyle.Text)
    }
}
