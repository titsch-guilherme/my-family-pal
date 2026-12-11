package com.myfamilypal.feature.family.adapters.inbound

import androidx.compose.ui.platform.LocalContext
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.padding
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.components.MfpCardActions
import com.myfamilypal.core.designsystem.components.MfpCardBody
import com.myfamilypal.core.designsystem.components.MfpCardTitle
import com.myfamilypal.core.designsystem.components.MfpDividedList
import com.myfamilypal.core.designsystem.components.MfpListItemIcon
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpAvatar
import com.myfamilypal.core.designsystem.components.MfpAvatarSize
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCard
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpProgressBar
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.avatarToneFor
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.family.R
import com.myfamilypal.feature.family.domain.FamilyRules
import com.myfamilypal.feature.family.domain.InviteState
import com.myfamilypal.feature.family.domain.InviteType
import com.myfamilypal.feature.family.domain.MemberKind
import com.myfamilypal.feature.family.domain.MemberRole
import com.myfamilypal.feature.family.domain.MemberStatus

// Detalhe de um membro: PerfilAdulto, Dependente ou MembroPendente. As ações seguem o papel de quem vê
// (RN-IDF-MEMBRO-012); o serviço verifica cada uma de novo.

@Composable
fun MemberRoute(memberId: String, viewModel: MemberViewModel = hiltViewModel()) {
    LaunchedEffect(memberId) { viewModel.load(memberId) }
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.actionError.collectAsStateWithLifecycle()
    val reauth by viewModel.needsReauth.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    val confirm = rememberConfirm()
    var renaming by remember { mutableStateOf(false) }
    var unknownLink by remember { mutableStateOf(false) }
    val content = (state as? Load.Ready)?.value
    CollectEffects(viewModel.effect, snackbar, onShareUnknown = { unknownLink = true }, messageArg = { content?.member?.displayName.orEmpty() })

    val title = when {
        content == null -> ""
        content.own && content.member.kind == MemberKind.Adult -> stringResource(R.string.adult_own_title)
        else -> content.member.displayName
    }
    val pendingInvite = content?.let { FamilyRules.inviteOf(it.data.invites, it.member.memberId, InviteType.Join) }
    val pendingExpired = pendingInvite?.state == InviteState.Expired
    FamilyFrame(
        title = title,
        snackbar = snackbar,
        dock = if (content?.member?.status == MemberStatus.Pending && pendingInvite != null) ({
            MfpActionDock {
                MfpButton(
                    stringResource(if (pendingExpired) R.string.pending_renew else R.string.pending_share_again),
                    onClick = { if (pendingExpired) viewModel.renewInvite() else viewModel.shareAgain(pendingInvite) },
                    icon = MfpGlyphs.Share,
                    busy = busy,
                    large = true,
                )
            }
        }) else null,
    ) {
        when (val s = state) {
            Load.Loading -> MfpProgressBar(stringResource(R.string.common_loading))
            is Load.Failed -> MfpEmptyState(stringResource(R.string.member_not_found), tone = MfpTone.Danger)
            is Load.Ready -> {
                ErrorBanner(error)
                val c = s.value
                when {
                    c.member.status == MemberStatus.Pending -> PendingMember(c, viewModel, confirm, onRename = { renaming = true })
                    c.member.kind == MemberKind.Dependent -> DependentProfile(c, viewModel, confirm, onRename = { renaming = true })
                    else -> AdultProfile(c, viewModel, confirm, onRename = { renaming = true })
                }
            }
        }
    }
    ConfirmHost(confirm, busy)
    if (renaming && content != null) {
        val pending = content.member.status == MemberStatus.Pending
        val resources = LocalContext.current.resources
        NameDialog(
            title = stringResource(if (pending) R.string.pending_fix_name else R.string.adult_edit_name),
            initial = content.member.displayName,
            help = { if (pending) resources.getString(R.string.pending_fix_name_help, it) else "" },
            busy = busy,
            error = error,
            onSave = { viewModel.rename(it) { renaming = false } },
            onDismiss = {
                viewModel.clearError()
                renaming = false
            },
        )
    }
    if (unknownLink) {
        MfpDialog(
            title = stringResource(R.string.share_chooser),
            body = stringResource(R.string.share_unknown_link),
            confirm = stringResource(R.string.common_close),
            onConfirm = { unknownLink = false },
            onDismiss = { unknownLink = false },
            dismiss = stringResource(R.string.common_cancel),
        )
    }
    if (reauth) {
        MfpDialog(
            title = stringResource(R.string.adult_reauth_title),
            body = stringResource(R.string.adult_reauth_body),
            confirm = stringResource(R.string.adult_reauth_confirm),
            onConfirm = viewModel::reauthenticate,
            onDismiss = viewModel::dismissReauth,
        )
    }
}

/** Cartão do cabeçalho (mfp-card__header): avatar lg, nome (title 17/700), meta (body-sm), selo; `facts` 16 abaixo. */
@Composable
private fun Header(c: MemberViewModel.Content, name: String, meta: String, facts: List<Pair<String, String>> = emptyList(), badge: @Composable () -> Unit) {
    MfpCard(Modifier.fillMaxWidth()) {
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
            MfpAvatar(c.member.displayName, tone = avatarToneFor(c.member.memberId), size = MfpAvatarSize.Large)
            Column(Modifier.weight(1f)) {
                Text(name, style = MaterialTheme.typography.titleMedium)
                Text(meta, style = MaterialTheme.typography.bodyMedium, color = MfpTheme.colors.textSecondary)
            }
            badge()
        }
        if (facts.isNotEmpty()) Facts(facts, Modifier.padding(top = 12.dp))
    }
}

@Composable
private fun Actions(modifier: Modifier = Modifier, content: @Composable () -> Unit) = Column(modifier, verticalArrangement = Arrangement.spacedBy(12.dp)) { content() }

@Composable
private fun AdultProfile(c: MemberViewModel.Content, vm: MemberViewModel, confirm: MutableState<Confirm?>, onRename: () -> Unit) {
    val navigator = LocalMfpNavigator.current
    val m = c.member
    val name = m.displayName
    val onlyAdmin = FamilyRules.isOnlyAdmin(c.data.family, m.memberId)
    val onlyAdult = FamilyRules.isOnlyActiveAdult(c.data.members, m.memberId)
    val roleLabel = stringResource(if (m.role == MemberRole.Admin) R.string.role_admin else R.string.role_member)
    val facts = buildList {
        if (c.own) c.profile.email?.let { add(stringResource(R.string.adult_email) to it) }
        add(stringResource(R.string.adult_role) to roleLabel)
        add(stringResource(R.string.adult_status) to stringResource(R.string.badge_active))
        if (c.own) add(stringResource(R.string.adult_family) to c.data.family.name)
    }
    Header(c, if (c.own) stringResource(R.string.common_you, name) else name, stringResource(R.string.family_meta_adult, roleLabel), facts) {
        MfpBadge(stringResource(R.string.badge_active), tone = MfpTone.Success)
    }
    if (c.own && onlyAdmin && !onlyAdult) MfpBanner(stringResource(R.string.adult_only_admin_note))
    if (c.own && onlyAdult) MfpBanner(stringResource(R.string.adult_only_adult_note))

    // Textos dos diálogos (montados aqui: dependem de recursos).
    val leaveBlocked = Confirm(stringResource(R.string.adult_leave_blocked_title), stringResource(R.string.adult_leave_blocked_confirm), { navigator.back() }, body = stringResource(R.string.adult_leave_blocked_body), dismiss = stringResource(R.string.adult_leave_blocked_cancel))
    val leaveOnly = Confirm(stringResource(R.string.adult_leave_only_title), stringResource(R.string.adult_leave_only_confirm), vm::leave, items = listOf(stringResource(R.string.adult_leave_only_item1), stringResource(R.string.adult_leave_only_item2), stringResource(R.string.adult_leave_only_item3)))
    val leave = Confirm(stringResource(R.string.adult_leave_title, c.data.family.name), stringResource(R.string.adult_leave), vm::leave, items = listOf(stringResource(R.string.adult_leave_item1), stringResource(R.string.adult_leave_item2), stringResource(R.string.adult_leave_item3)))
    val signOut = Confirm(stringResource(R.string.adult_sign_out_title), stringResource(R.string.common_sign_out), vm::signOut, body = stringResource(R.string.adult_sign_out_body))
    val deleteFamily = Confirm(stringResource(R.string.adult_delete_family_title), stringResource(R.string.adult_delete_family_confirm), vm::deleteAccount, items = listOf(stringResource(R.string.adult_delete_family_item1, c.data.family.name), stringResource(R.string.adult_delete_family_item2), stringResource(R.string.adult_delete_item4)))
    val delete = Confirm(stringResource(R.string.adult_delete_title), stringResource(R.string.adult_delete_confirm), vm::deleteAccount, items = listOf(stringResource(R.string.adult_delete_item1), stringResource(R.string.adult_delete_item2), stringResource(R.string.adult_delete_item3), stringResource(R.string.adult_delete_item4)))
    val demoteSelf = Confirm(stringResource(R.string.adult_demote_self_title), stringResource(R.string.adult_demote_self_confirm), { vm.changeRole(MemberRole.Member) }, body = stringResource(R.string.adult_demote_self_body))
    val promote = Confirm(stringResource(R.string.adult_promote_title, name), stringResource(R.string.adult_promote), { vm.changeRole(MemberRole.Admin) }, body = stringResource(R.string.adult_promote_body, name))
    val demote = Confirm(stringResource(R.string.adult_demote_title, name), stringResource(R.string.adult_demote_confirm), { vm.changeRole(MemberRole.Member) }, body = stringResource(R.string.adult_demote_body, name))
    val remove = Confirm(stringResource(R.string.adult_remove_title, name), stringResource(R.string.adult_remove), vm::remove, items = listOf(stringResource(R.string.adult_remove_item1, name), stringResource(R.string.adult_remove_item2, name), stringResource(R.string.adult_remove_item3, name)))

    Actions {
        val full = Modifier.fillMaxWidth()
        if (c.own) {
            MfpButton(stringResource(R.string.adult_edit_name), onRename, full, MfpButtonStyle.Outline)
            if (m.role == MemberRole.Admin && !onlyAdmin) MfpButton(stringResource(R.string.adult_demote_self), { confirm.value = demoteSelf }, full, MfpButtonStyle.Outline)
            MfpButton(stringResource(R.string.adult_leave), { confirm.value = if (onlyAdmin && !onlyAdult) leaveBlocked else if (onlyAdult) leaveOnly else leave }, full, MfpButtonStyle.Danger)
            MfpButton(stringResource(R.string.common_sign_out), { confirm.value = signOut }, full, MfpButtonStyle.Text)
            MfpButton(stringResource(R.string.adult_delete_account), { confirm.value = if (onlyAdmin || onlyAdult) deleteFamily else delete }, full, MfpButtonStyle.Danger)
        } else if (c.data.viewer.isAdmin) {
            if (m.role == MemberRole.Admin) MfpButton(stringResource(R.string.adult_demote), { confirm.value = demote }, full, MfpButtonStyle.Outline)
            else MfpButton(stringResource(R.string.adult_promote), { confirm.value = promote }, full, MfpButtonStyle.Secondary)
            MfpButton(stringResource(R.string.adult_remove), { confirm.value = remove }, full, MfpButtonStyle.Danger)
        }
    }
    // Preferências do próprio perfil, depois das ações da conta: Personalizar navegação (RF-APP-NAV-010, APP-P-07).
    if (c.own) MfpListItem(stringResource(R.string.navigation_customize), chevron = true, onClick = { navigator.navigate(MfpRoute.NavigationSettings) })
    if (!c.own) Text(stringResource(R.string.adult_privacy), style = MaterialTheme.typography.bodySmall.copy(lineHeight = 18.sp), color = MfpTheme.colors.textSecondary)
}

/** Glyphs of the dependent's "Você controla tudo" list (prototype Dependente). */
private object DependentGlyphs {
    val food by lazy { mfpStrokeIcon("DepFood", MfpNavGlyphs.FOOD) }
    val health by lazy { mfpStrokeIcon("DepHealth", MfpNavGlyphs.HEALTH) }
    val workout by lazy { mfpStrokeIcon("DepWorkout", "M6.5 6.5 17.5 17.5M4 9l5-5M15 20l5-5M2 11l2-2M13 22l2-2M11 2l-2 2M22 13l-2 2") }
}

@Composable
private fun DependentProfile(c: MemberViewModel.Content, vm: MemberViewModel, confirm: MutableState<Confirm?>, onRename: () -> Unit) {
    val navigator = LocalMfpNavigator.current
    val m = c.member
    val name = m.displayName
    val guardian = c.data.viewer.isAdmin
    val link = FamilyRules.inviteOf(c.data.invites, m.memberId, InviteType.Link)
    val linkState = when {
        m.hasLinkedAccount -> "linked"
        link == null -> "none"
        link.state == InviteState.Open -> "pending"
        else -> "expired"
    }
    Header(c, if (c.own) stringResource(R.string.common_you, name) else name, stringResource(if (guardian) R.string.dependent_meta else R.string.dependent_meta_other)) {
        MfpBadge(stringResource(R.string.badge_dependent), tone = MfpTone.Info)
    }
    if (!guardian) return
    MfpCard(Modifier.fillMaxWidth()) {
        MfpCardTitle(stringResource(R.string.dependent_control_title), display = true)
        MfpCardBody(stringResource(R.string.dependent_control_body, name))
        // mfp-list--divided, 12 above, compact rows with the module icon tile.
        MfpDividedList(
            Modifier.padding(top = 8.dp),
            items = listOf(
                { MfpListItem(stringResource(R.string.dependent_goals), leading = { MfpListItemIcon(DependentGlyphs.food, module = MfpModule.Alimentacao) }, chevron = true, divided = true, compact = true, onClick = { navigator.navigate(MfpRoute.Goals) }) },
                { MfpListItem(stringResource(R.string.dependent_objectives), leading = { MfpListItemIcon(DependentGlyphs.health, module = MfpModule.Saude) }, chevron = true, divided = true, compact = true, onClick = { navigator.navigate(MfpRoute.Goals) }) },
                { MfpListItem(stringResource(R.string.dependent_workouts), leading = { MfpListItemIcon(DependentGlyphs.workout, module = MfpModule.Saude) }, chevron = true, divided = true, compact = true, onClick = { navigator.navigate(MfpRoute.Workouts) }) },
            ),
        )
    }
    MfpCard(Modifier.fillMaxWidth()) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(
                // "Conta Google (opcional)": the parenthesis in body-sm, DM Sans, text-secondary.
                stringResource(R.string.dependent_account_title).let { title ->
                    val cut = title.indexOf('(').takeIf { it > 0 } ?: title.length
                    buildAnnotatedString {
                        append(title.substring(0, cut))
                        withStyle(SpanStyle(fontFamily = MaterialTheme.typography.bodyMedium.fontFamily, fontSize = 14.sp, fontWeight = FontWeight.Normal, color = MfpTheme.colors.textSecondary)) {
                            append(title.substring(cut))
                        }
                    }
                },
                style = MaterialTheme.typography.headlineSmall,
                modifier = Modifier.weight(1f).semantics { heading() },
            )
            when (linkState) {
                "linked" -> MfpBadge(stringResource(R.string.dependent_linked), tone = MfpTone.Success)
                "none" -> MfpBadge(stringResource(R.string.dependent_no_account))
                else -> MfpBadge(stringResource(R.string.dependent_link_pending), tone = MfpTone.Warning)
            }
        }
        Text(
            when (linkState) {
                "linked" -> stringResource(R.string.dependent_linked_body, name)
                "pending" -> stringResource(R.string.dependent_link_pending_body, name, formatDate(link!!.expiresAt))
                "expired" -> stringResource(R.string.dependent_link_expired_body, name)
                else -> stringResource(R.string.dependent_no_account_body, name)
            },
            Modifier.padding(top = 2.dp),
            style = MaterialTheme.typography.bodyMedium,
            color = MfpTheme.colors.textSecondary,
        )
        val full = Modifier.fillMaxWidth()
        val cancelLink = Confirm(stringResource(R.string.dependent_cancel_link_title), stringResource(R.string.pending_cancel), { link?.let { vm.revokeInvite(it, leaveScreen = false) } }, body = stringResource(R.string.dependent_cancel_link_body, name), danger = true)
        val unlink = Confirm(stringResource(R.string.dependent_unlink_title, name), stringResource(R.string.dependent_unlink), vm::unlink, body = stringResource(R.string.dependent_unlink_body, name))
        val convert = Confirm(stringResource(R.string.dependent_convert_title, name), stringResource(R.string.dependent_convert_confirm), vm::convertToAdult, items = listOf(stringResource(R.string.dependent_convert_item1, name), stringResource(R.string.dependent_convert_item2, name), stringResource(R.string.dependent_convert_item3)))
        // mfp-card__actions in a column: 16 above, 8 apart.
        MfpCardActions(stacked = true) {
            when (linkState) {
                "none" -> MfpButton(stringResource(R.string.dependent_share_link), vm::inviteAccountLink, full, icon = MfpGlyphs.Share)
                "pending" -> MfpButton(stringResource(R.string.dependent_share_again), { vm.shareAgain(link!!) }, full, icon = MfpGlyphs.Share)
                "expired" -> MfpButton(stringResource(R.string.dependent_renew_link), vm::renewInvite, full)
                "linked" -> {
                    MfpButton(stringResource(R.string.dependent_unlink), { confirm.value = unlink }, full, MfpButtonStyle.Outline)
                    MfpButton(stringResource(R.string.dependent_convert), { confirm.value = convert }, full, MfpButtonStyle.Secondary)
                }
            }
            if (linkState == "pending" || linkState == "expired") MfpButton(stringResource(R.string.dependent_cancel_link), { confirm.value = cancelLink }, full, MfpButtonStyle.Outline)
        }
        if (linkState != "linked") Text(stringResource(R.string.dependent_convert_help), Modifier.padding(top = 8.dp), style = MaterialTheme.typography.bodySmall.copy(lineHeight = 18.sp), color = MfpTheme.colors.textSecondary)
    }
    val remove = Confirm(stringResource(R.string.dependent_remove_title, name), stringResource(R.string.dependent_remove_confirm), vm::remove, items = listOf(stringResource(R.string.dependent_remove_item1, name), stringResource(R.string.dependent_remove_item2), stringResource(R.string.dependent_remove_item3)))
    Actions {
        MfpButton(stringResource(R.string.adult_edit_name), onRename, Modifier.fillMaxWidth(), MfpButtonStyle.Outline)
        MfpButton(stringResource(R.string.adult_remove), { confirm.value = remove }, Modifier.fillMaxWidth(), MfpButtonStyle.Danger)
    }
}

@Composable
private fun PendingMember(c: MemberViewModel.Content, vm: MemberViewModel, confirm: MutableState<Confirm?>, onRename: () -> Unit) {
    val name = c.member.displayName
    val invite = FamilyRules.inviteOf(c.data.invites, c.member.memberId, InviteType.Join)
    val expired = invite?.state == InviteState.Expired
    Header(c, name, stringResource(if (expired) R.string.family_meta_pending_expired else R.string.family_meta_pending_open)) {
        MfpBadge(stringResource(R.string.badge_pending), tone = MfpTone.Warning)
    }
    if (expired) MfpBanner(stringResource(R.string.pending_expired_body, name), tone = MfpTone.Warning, title = stringResource(R.string.pending_expired_title), icon = MfpGlyphs.Clock)
    if (invite != null) {
        MfpCard(Modifier.fillMaxWidth()) {
            MfpCardTitle(stringResource(R.string.pending_invite))
            Facts(
                listOf(
                    stringResource(R.string.pending_situation) to stringResource(if (expired) R.string.pending_expired_on else R.string.pending_valid_until, formatDate(invite.expiresAt)),
                    stringResource(R.string.pending_link) to stringResource(R.string.pending_link_hidden),
                    stringResource(R.string.pending_sees, name) to stringResource(R.string.pending_sees_value, name),
                ),
                // margin-top 10 (4 of the card + 6)
                Modifier.padding(top = 6.dp),
            )
        }
    }
    val cancel = invite?.let {
        Confirm(stringResource(R.string.pending_cancel_title, name), stringResource(R.string.pending_cancel), { vm.revokeInvite(it, leaveScreen = true) }, body = stringResource(R.string.pending_cancel_body, name), dismiss = stringResource(R.string.pending_keep), danger = true)
    }
    // mfp-stack with margin-top 4: the help line and the buttons, 12 apart.
    Actions(Modifier.padding(top = 4.dp)) {
        Text(stringResource(if (expired) R.string.pending_renew_help else R.string.pending_share_again_help), style = MaterialTheme.typography.bodyMedium, color = MfpTheme.colors.textSecondary)
        MfpButton(stringResource(R.string.pending_fix_name), onRename, Modifier.fillMaxWidth(), MfpButtonStyle.Outline)
        if (cancel != null) MfpButton(stringResource(R.string.pending_cancel), { confirm.value = cancel }, Modifier.fillMaxWidth(), MfpButtonStyle.Danger)
    }
}
