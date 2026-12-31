package com.myfamilypal.feature.family.adapters.inbound

import com.myfamilypal.core.navigation.LocalAvailableDestinations
import com.myfamilypal.core.designsystem.theme.cssLineBox
import com.myfamilypal.core.designsystem.components.MfpIconButton
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.ui.platform.LocalContext
import com.myfamilypal.core.auth.PasswordConfirmation
import com.myfamilypal.core.auth.PasswordPrompt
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
import com.myfamilypal.core.designsystem.components.MfpDangerAction
import com.myfamilypal.core.designsystem.components.MfpDangerZone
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
import androidx.compose.runtime.saveable.rememberSaveable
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
import com.myfamilypal.core.designsystem.components.MfpPasswordDialog
import com.myfamilypal.core.designsystem.components.MfpPasswordDialogTexts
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
    val navigator = LocalMfpNavigator.current
    val confirm = rememberConfirm()
    val renaming by viewModel.renaming.collectAsStateWithLifecycle()
    val renamingFamily by viewModel.renamingFamily.collectAsStateWithLifecycle()
    var unknownLink by rememberSaveable { mutableStateOf(false) }
    val training by viewModel.training.state.collectAsStateWithLifecycle()
    var editingTraining by rememberSaveable { mutableStateOf(false) }
    val content = (state as? Load.Ready)?.value
    CollectEffects(viewModel.effect, snackbar, onShareUnknown = { unknownLink = true }, messageArg = { content?.member?.displayName.orEmpty() })
    ShowLeftNotice(snackbar)

    val title = when {
        content == null -> ""
        content.own && content.member.kind == MemberKind.Adult -> stringResource(R.string.adult_own_title)
        else -> content.member.displayName
    }
    val pendingInvite = content?.let { FamilyRules.inviteOf(it.data.invites, it.member.memberId, InviteType.Join) }
    val pendingExpired = pendingInvite?.state == InviteState.Expired
    // From 840 dp the profile is the detail of the family list-detail (FamiliaAdaptativa): Família in the top bar,
    // the list on the left with this member selected, and the name as the detail's heading.
    // Your own profile stays a single pane (PerfilAdulto · proprio*), reached from "Seu perfil".
    val wide = familyListDetail() && content != null && !content.own
    val online by viewModel.online.collectAsStateWithLifecycle()
    FamilyFrame(
        data = rememberFamilyDataUi(viewModel, hasData = content != null),
        title = if (wide) stringResource(R.string.family_title) else title,
        overline = if (wide) content!!.data.family.name else null,
        large = wide,
        back = !wide,
        side = if (wide) ({ FamilyListPane(content!!.data, selected = memberId) }) else null,
        // A profile on its own (below 840 dp, or your own profile) has no TabBar: the snackbar sits 24 up, as the
        // Snackbar spec asks of an internal screen and the web does (Dependente `criado`, `about.css`; review of PR 462).
        // Beside the family list (840 dp and up) the adult's profile keeps it 84 up (DEC-751).
        wideBottom = if (wide && content?.member?.kind == MemberKind.Adult) 84.dp else null,
        snackbarBottom = if (!wide) 24.dp else 0.dp,
        // The family's rename pencil stays in the TopBar of the list-detail, over any profile (FamiliaAdaptativa).
        actions = if (wide && content!!.data.viewer.isAdmin) ({
            OfflineGuard(online, viewModel::requireOnline) { enabled ->
                MfpIconButton(MfpGlyphs.Edit, stringResource(R.string.family_rename), onClick = { viewModel.renamingFamily.value = true }, enabled = enabled)
            }
        }) else null,
        snackbar = snackbar,
        dock = if (wide && content!!.data.viewer.isGuardian) ({
            MfpActionDock(withTabBar = true) {
                OfflineGuard(online, viewModel::requireOnline) { enabled ->
                    MfpButton(stringResource(if (content.data.viewer.isAdmin) R.string.family_add else R.string.family_add_dependent), onClick = { navigator.navigate(MfpRoute.FamilyAdd) }, icon = MfpGlyphs.Add, large = true, enabled = enabled)
                }
            }
        }) else if (!wide && content?.member?.status == MemberStatus.Pending && pendingInvite != null) ({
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
            is Load.Failed -> if (s.error.memberIsGone) {
                MfpEmptyState(stringResource(R.string.member_not_found), tone = MfpTone.Danger)
            } else {
                // Nothing on screen yet and the read failed: as in the member list, and in the web's profile.
                MfpEmptyState(stringResource(R.string.family_load_error), tone = MfpTone.Danger, actions = { MfpButton(stringResource(R.string.common_retry), onClick = viewModel::refresh) })
            }
            is Load.Ready -> {
                if (wide) Text(title, Modifier.semantics { heading() }.cssLineBox(26.4.sp), style = MaterialTheme.typography.headlineMedium.copy(fontSize = 22.sp, lineHeight = 26.4.sp))
                val c = s.value
                // The refused reauthentication goes below the header (PerfilAdulto · reautenticacaoRecusada).
                if (error != ReauthenticationRefused) ErrorBanner(error)
                CompositionLocalProvider(LocalWideDetail provides wide) { when {
                    c.member.status == MemberStatus.Pending -> PendingMember(c, viewModel, confirm, onRename = { viewModel.renaming.value = true })
                    c.member.kind == MemberKind.Dependent -> DependentProfile(c, viewModel, confirm, onRename = { viewModel.renaming.value = true }, onTraining = { editingTraining = true })
                    else -> AdultProfile(c, viewModel, confirm, onRename = { viewModel.renaming.value = true })
                } }
            }
        }
    }
    ConfirmHost(confirm, busy)
    if (editingTraining && content != null) {
        LaunchedEffect(viewModel) { viewModel.openTraining() }
        TrainingDefaultsSheet(
            training,
            dependentName = content.member.displayName,
            onSave = { viewModel.training.save(it) { editingTraining = false } },
            onRetry = viewModel.training::read,
            onDismiss = { editingTraining = false },
        )
    }
    if (renaming && content != null) {
        val pending = content.member.status == MemberStatus.Pending
        val resources = LocalContext.current.resources
        NameDialog(
            title = stringResource(if (pending) R.string.pending_fix_name else R.string.adult_edit_name),
            initial = content.member.displayName,
            help = { if (pending) resources.getString(R.string.pending_fix_name_help, it) else resources.getString(R.string.adult_edit_name_help) },
            busy = busy,
            error = error,
            onSave = { viewModel.rename(it) },
            onDismiss = {
                viewModel.clearError()
                viewModel.renaming.value = false
            },
        )
    }
    if (renamingFamily && content != null) {
        val renameHelp = stringResource(R.string.family_rename_help)
        NameDialog(
            title = stringResource(R.string.family_rename_title),
            initial = content.data.family.name,
            help = { renameHelp },
            busy = busy,
            error = error,
            onSave = { viewModel.renameFamily(it) },
            onDismiss = {
                viewModel.clearError()
                viewModel.renamingFamily.value = false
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
            dismiss = stringResource(R.string.common_cancel),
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
        // proto-facts: 16 below the header (12 + the card's 4 dp spacing), in the single pane and in the list-detail.
        if (facts.isNotEmpty()) Facts(facts, Modifier.padding(top = 12.dp))
    }
}

@Composable
private fun Actions(modifier: Modifier = Modifier, content: @Composable () -> Unit) =
    // In the list-detail the actions are an mfp-cluster (wrap, 8 apart) of hugging buttons; otherwise a 12 dp stack.
    if (LocalWideDetail.current) FlowRow(modifier, horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) { content() }
    else Column(modifier, verticalArrangement = Arrangement.spacedBy(12.dp)) { content() }

/** True when the profile is the detail pane of the family list-detail (≥ 840 dp). */
private val LocalWideDetail = staticCompositionLocalOf { false }

/** Action button width: the full column in a single pane, the label's width in the list-detail cluster. */
@Composable
private fun actionWidth(): Modifier = if (LocalWideDetail.current) Modifier else Modifier.fillMaxWidth()

/** "Confirme que é você" with the current password (PerfilAdulto · reautenticarSenha*, RF-IDF-AUTH-010 C05 to C07). */
@Composable
private fun DeleteWithPassword(prompt: PasswordPrompt, vm: MemberViewModel, deletesFamily: Boolean) {
    val navigator = LocalMfpNavigator.current
    MfpPasswordDialog(
        MfpPasswordDialogTexts(
            title = stringResource(R.string.adult_reauth_title),
            body = stringResource(R.string.adult_reauth_password_body),
            label = stringResource(R.string.password_current_password),
            show = stringResource(R.string.password_show_password),
            hide = stringResource(R.string.password_hide_password),
            forgot = stringResource(R.string.password_forgot),
            google = if (prompt.withGoogleToo) stringResource(R.string.adult_reauth_with_google) else null,
            cancel = stringResource(R.string.common_cancel),
            confirm = stringResource(if (deletesFamily) R.string.adult_delete_family_confirm else R.string.adult_delete_confirm),
            busy = stringResource(R.string.adult_reauth_deleting),
        ),
        error = if (prompt.problem == PasswordConfirmation.Wrong) stringResource(R.string.password_current_wrong) else null,
        locked = if (prompt.problem == PasswordConfirmation.TooManyAttempts) stringResource(R.string.password_too_many) else null,
        busy = prompt.busy,
        onEdit = vm::editPassword,
        onSubmit = vm::deleteWithPassword,
        onForgot = {
            vm.dismissPassword()
            navigator.navigate(MfpRoute.PasswordForgot)
        },
        onGoogle = vm::confirmWithGoogle,
        onDismiss = vm::dismissPassword,
    )
}

/** "Trocar senha": only for an account with a password, while the sign-in with it is on (RF-IDF-SENHA-007 C01 and C02). */
@Composable
private fun ChangePasswordEntry(vm: MemberViewModel) {
    val navigator = LocalMfpNavigator.current
    val signInOn by vm.passwordChange.signInOn.collectAsStateWithLifecycle()
    if (!vm.hasPassword || !signInOn) return
    MfpListItem(
        title = stringResource(R.string.password_profile_item),
        chevron = true,
        onClick = {
            vm.passwordChange.seen()
            navigator.navigate(MfpRoute.AccountPassword)
        },
    )
}

/** Back from "Trocar senha" with a new one (C03). */
@Composable
private fun PasswordChangedNotice(vm: MemberViewModel) {
    val changed by vm.passwordChange.changed.collectAsStateWithLifecycle()
    if (changed) MfpBanner(stringResource(R.string.password_changed), tone = MfpTone.Success)
}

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
    Header(c, if (c.own) stringResource(R.string.common_you, name) else name, stringResource(if (c.own && vm.hasPassword) R.string.family_meta_adult_password else R.string.family_meta_adult, roleLabel), facts) {
        MfpBadge(stringResource(R.string.badge_active), tone = MfpTone.Success)
    }
    if (c.own) PasswordChangedNotice(vm)
    val error by vm.actionError.collectAsStateWithLifecycle()
    if (error == ReauthenticationRefused) ErrorBanner(error)
    if (c.own && onlyAdmin && !onlyAdult) MfpBanner(stringResource(R.string.adult_only_admin_note))
    if (c.own && onlyAdult) MfpBanner(stringResource(R.string.adult_only_adult_note))

    // Textos dos diálogos (montados aqui: dependem de recursos).
    val leaveBlocked = Confirm(stringResource(R.string.adult_leave_blocked_title), stringResource(R.string.adult_leave_blocked_confirm), { navigator.back() }, body = stringResource(R.string.adult_leave_blocked_body), dismiss = stringResource(R.string.adult_leave_blocked_cancel))
    val leaveOnly = Confirm(stringResource(R.string.adult_leave_only_title), stringResource(R.string.adult_leave_only_confirm), vm::leave, items = listOf(stringResource(R.string.adult_leave_only_item1), stringResource(R.string.adult_leave_only_item2), stringResource(R.string.adult_leave_only_item3)))
    val leave = Confirm(stringResource(R.string.adult_leave_title, c.data.family.name), stringResource(R.string.adult_leave), vm::leave, items = listOf(stringResource(R.string.adult_leave_item1), stringResource(R.string.adult_leave_item2), stringResource(R.string.adult_leave_item3)))
    val signOut = Confirm(stringResource(R.string.adult_sign_out_title), stringResource(R.string.common_sign_out), vm::signOut, body = stringResource(R.string.adult_sign_out_body))
    // Who loses access (the other active adults) and what is deleted (the dependents' profiles), one item each,
    // as in PerfilAdulto · confirmarExcluirContaUltimoAdmin.
    val losing = c.data.members.filter { it.kind == MemberKind.Adult && it.status == MemberStatus.Active && it.memberId != m.memberId }
        .map { it.displayName }
    val deleted = c.data.members.filter { it.kind == MemberKind.Dependent }
        .map { it.displayName }
    val deleteFamily = Confirm(
        stringResource(R.string.adult_delete_family_title),
        stringResource(R.string.adult_delete_family_confirm),
        vm::deleteAccount,
        items = listOf(
            stringResource(R.string.adult_delete_family_item1, c.data.family.name),
            if (losing.isEmpty()) stringResource(R.string.adult_delete_family_pending_invites) else stringResource(R.string.adult_delete_family_losing_access, losing.joinToString(", ")),
            if (deleted.isEmpty()) stringResource(R.string.adult_delete_family_deleted_no_dependents) else stringResource(R.string.adult_delete_family_deleted, deleted.joinToString(", ")),
            stringResource(R.string.adult_delete_item4),
        ),
    )
    val delete = Confirm(stringResource(R.string.adult_delete_title), stringResource(R.string.adult_delete_confirm), vm::deleteAccount, items = listOf(stringResource(R.string.adult_delete_item1), stringResource(R.string.adult_delete_item2), stringResource(R.string.adult_delete_item3), stringResource(R.string.adult_delete_item4)))
    val passwordPrompt by vm.passwordPrompt.collectAsStateWithLifecycle()
    passwordPrompt?.let { prompt -> DeleteWithPassword(prompt, vm, deletesFamily = onlyAdmin || onlyAdult) }
    val demoteSelf = Confirm(stringResource(R.string.adult_demote_self_title), stringResource(R.string.adult_demote_self_confirm), { vm.changeRole(MemberRole.Member) }, body = stringResource(R.string.adult_demote_self_body))
    val promote = Confirm(stringResource(R.string.adult_promote_title, name), stringResource(R.string.adult_promote), { vm.changeRole(MemberRole.Admin) }, body = stringResource(R.string.adult_promote_body, name))
    val demote = Confirm(stringResource(R.string.adult_demote_title, name), stringResource(R.string.adult_demote_confirm), { vm.changeRole(MemberRole.Member) }, body = stringResource(R.string.adult_demote_body, name))
    val remove = Confirm(stringResource(R.string.adult_remove_title, name), stringResource(R.string.adult_remove), vm::remove, items = listOf(stringResource(R.string.adult_remove_item1, name), stringResource(R.string.adult_remove_item2, name), stringResource(R.string.adult_remove_item3, name)))

    // A member viewing another adult has no action: no empty block (and no gap) above the privacy note (PerfilAdulto · membroVeOutro).
    if (c.own || c.data.viewer.isAdmin) Actions {
        val full = actionWidth()
        if (c.own) {
            MfpButton(stringResource(R.string.adult_edit_name), onRename, full, MfpButtonStyle.Outline)
            if (m.role == MemberRole.Admin && !onlyAdmin) MfpButton(stringResource(R.string.adult_demote_self), { confirm.value = demoteSelf }, full, MfpButtonStyle.Outline)
            MfpButton(stringResource(R.string.common_sign_out), { confirm.value = signOut }, full, MfpButtonStyle.Text)
        } else if (c.data.viewer.isAdmin) {
            if (m.role == MemberRole.Admin) MfpButton(stringResource(R.string.adult_demote), { confirm.value = demote }, full, MfpButtonStyle.Outline)
            else MfpButton(stringResource(R.string.adult_promote), { confirm.value = promote }, full, MfpButtonStyle.Secondary)
        }
    }
    // Preferências (r27, IDF-P-25): language, units and "Personalizar navegação", after the account actions and before the
    // danger zone (PerfilAdulto, FamiliaAdaptativa).
    if (c.own) {
        PreferencesEntry()
        ChangePasswordEntry(vm)
    }
    // The adult's own profile screen gives the note 18 of line height; the list-detail uses the plain caption (12/1.3).
    if (!c.own) Text(stringResource(R.string.adult_privacy), style = if (LocalWideDetail.current) MaterialTheme.typography.bodySmall else MaterialTheme.typography.bodySmall.copy(lineHeight = 18.sp), color = MfpTheme.colors.textSecondary)
    // Zona de perigo (RN-IDF-MEMBRO-014, RF-IDF-MEMBRO-008 C03 and C04): the actions that delete data or take access away
    // leave the list and go to the last section, each with what it deletes. Nothing for whoever has no such action.
    val danger = when {
        c.own -> listOf(
            MfpDangerAction(
                "leave",
                stringResource(R.string.adult_leave),
                stringResource(if (onlyAdult) R.string.adult_leave_note_only_adult else if (onlyAdmin) R.string.adult_leave_note_last_admin else R.string.adult_leave_note),
            ) { confirm.value = if (onlyAdmin && !onlyAdult) leaveBlocked else if (onlyAdult) leaveOnly else leave },
            MfpDangerAction(
                "delete",
                stringResource(R.string.adult_delete_account),
                stringResource(if (onlyAdmin || onlyAdult) R.string.adult_delete_note_family else R.string.adult_delete_note),
            ) { confirm.value = if (onlyAdmin || onlyAdult) deleteFamily else delete },
        )
        c.data.viewer.isAdmin -> listOf(MfpDangerAction("remove", stringResource(R.string.adult_remove), stringResource(R.string.adult_remove_note, name)) { confirm.value = remove })
        else -> emptyList()
    }
    MfpDangerZone(stringResource(R.string.adult_danger_zone), danger)
}

/** Glyphs of the dependent's "Você controla tudo" list (prototype Dependente). */
private object DependentGlyphs {
    val food by lazy { mfpStrokeIcon("DepFood", MfpNavGlyphs.FOOD) }
    val health by lazy { mfpStrokeIcon("DepHealth", MfpNavGlyphs.HEALTH) }
    val workout by lazy { mfpStrokeIcon("DepWorkout", "M6.5 6.5 17.5 17.5M4 9l5-5M15 20l5-5M2 11l2-2M13 22l2-2M11 2l-2 2M22 13l-2 2") }
    val training by lazy { mfpStrokeIcon("DepTraining", "M4 7h10M18 7h2M4 17h2M10 17h10M18 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM10 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0z") }
}

@Composable
private fun DependentProfile(c: MemberViewModel.Content, vm: MemberViewModel, confirm: MutableState<Confirm?>, onRename: () -> Unit, onTraining: () -> Unit) {
    val navigator = LocalMfpNavigator.current
    val m = c.member
    val name = m.displayName
    // Every active adult is a guardian of the dependent (RN-IDF-MEMBRO-004, DIV-015).
    val guardian = c.data.viewer.isGuardian
    val link = FamilyRules.inviteOf(c.data.invites, m.memberId, InviteType.Link)
    val linkState = when {
        m.hasLinkedAccount -> "linked"
        link == null -> "none"
        link.state == InviteState.Open -> "pending"
        else -> "expired"
    }
    val wide = LocalWideDetail.current
    // List-detail (FamiliaAdaptativa): the account situation is a fact of the profile card; its actions join the profile's.
    val accountFact = when (linkState) {
        "linked" -> listOfNotNull(stringResource(R.string.dependent_linked), c.profile.email).joinToString(" · ")
        "none" -> stringResource(R.string.dependent_no_account) + " " + stringResource(R.string.dependent_optional)
        else -> stringResource(R.string.dependent_link_pending)
    }
    val headerFacts = if (wide && guardian) listOf(stringResource(R.string.dependent_account_title_short) to accountFact) else emptyList()
    Header(c, if (c.own) stringResource(R.string.common_you, name) else name, stringResource(if (guardian) R.string.dependent_meta else R.string.dependent_meta_other), headerFacts) {
        MfpBadge(stringResource(R.string.badge_dependent), tone = MfpTone.Info)
    }
    if (c.own) PasswordChangedNotice(vm)
    if (!guardian) {
        // A dependent with a linked account signs out from their own profile (RF-IDF-AUTH-008). No "Delete account"
        // (RN-IDF-AUTH-010) and no "Leave family" (RN-IDF-MEMBRO-007): only the guardian unlinks or removes.
        if (c.own) {
            val signOut = Confirm(stringResource(R.string.adult_sign_out_title), stringResource(R.string.common_sign_out), vm::signOut, body = stringResource(R.string.adult_sign_out_body))
            Actions { MfpButton(stringResource(R.string.common_sign_out), { confirm.value = signOut }, actionWidth(), MfpButtonStyle.Text) }
            ChangePasswordEntry(vm)
        }
        return
    }
    // Shortcuts to the dependent's modules: in dev and prod only the implemented ones (ADR-0051); with none, the card is hidden.
    val available = LocalAvailableDestinations.current
    val controls = buildList<@Composable () -> Unit> {
        if (available.allows(MfpRoute.Goals)) add { MfpListItem(stringResource(R.string.dependent_goals), leading = if (wide) null else ({ MfpListItemIcon(DependentGlyphs.food, module = MfpModule.Alimentacao) }), chevron = true, divided = true, compact = true, onClick = { navigator.navigate(MfpRoute.Goals) }) }
        if (available.allows(MfpRoute.Goals)) add { MfpListItem(stringResource(R.string.dependent_objectives), leading = if (wide) null else ({ MfpListItemIcon(DependentGlyphs.health, module = MfpModule.Saude) }), chevron = true, divided = true, compact = true, onClick = { navigator.navigate(MfpRoute.Goals) }) }
        if (available.allows(MfpRoute.Workouts)) add { MfpListItem(stringResource(R.string.dependent_workouts), leading = if (wide) null else ({ MfpListItemIcon(DependentGlyphs.workout, module = MfpModule.Saude) }), chevron = true, divided = true, compact = true, onClick = { navigator.navigate(MfpRoute.Workouts) }) }
        // With or without a linked account: who changes them is the guardian (RF-SAU-TREINO-019 C05, DEC-1151).
        if (available.allows(MfpRoute.Workouts)) add { MfpListItem(stringResource(R.string.preferences_training), leading = if (wide) null else ({ MfpListItemIcon(DependentGlyphs.training, module = MfpModule.Saude) }), chevron = true, divided = true, compact = true, onClick = onTraining) }
    }
    if (controls.isNotEmpty()) MfpCard(Modifier.fillMaxWidth()) {
        MfpCardTitle(stringResource(R.string.dependent_control_title), display = true)
        MfpCardBody(stringResource(R.string.dependent_control_body, name))
        // mfp-list--divided, 12 above, compact rows with the module icon tile.
        MfpDividedList(Modifier.padding(top = 8.dp), items = controls)
    }
    val cancelLink = Confirm(stringResource(R.string.dependent_cancel_link_title), stringResource(R.string.pending_cancel), { link?.let { vm.revokeInvite(it, leaveScreen = false) } }, body = stringResource(R.string.dependent_cancel_link_body, name), danger = true)
    val unlink = Confirm(stringResource(R.string.dependent_unlink_title, name), stringResource(R.string.dependent_unlink), vm::unlink, body = stringResource(R.string.dependent_unlink_body, name))
    val convert = Confirm(stringResource(R.string.dependent_convert_title, name), stringResource(R.string.dependent_convert_confirm), vm::convertToAdult, items = listOf(stringResource(R.string.dependent_convert_item1, name), stringResource(R.string.dependent_convert_item2, name), stringResource(R.string.dependent_convert_item3)))
    val linkActions = @Composable {
        val full = actionWidth()
        when (linkState) {
            "none" -> MfpButton(stringResource(R.string.dependent_share_link), vm::inviteAccountLink, full)
            "pending" -> MfpButton(stringResource(R.string.dependent_share_again), { vm.shareAgain(link!!) }, full)
            "expired" -> MfpButton(stringResource(R.string.dependent_renew_link), vm::renewInvite, full)
            "linked" -> {
                MfpButton(stringResource(R.string.dependent_unlink), { confirm.value = unlink }, full, MfpButtonStyle.Outline)
                MfpButton(stringResource(R.string.dependent_convert), { confirm.value = convert }, full, MfpButtonStyle.Secondary)
            }
        }
        if (linkState == "pending" || linkState == "expired") MfpButton(stringResource(R.string.dependent_cancel_link), { confirm.value = cancelLink }, full, MfpButtonStyle.Outline)
    }
    val convertHelp = @Composable { modifier: Modifier -> Text(stringResource(R.string.dependent_convert_help), modifier, style = MaterialTheme.typography.bodySmall.copy(lineHeight = 18.sp), color = MfpTheme.colors.textSecondary) }
    if (!wide) MfpCard(Modifier.fillMaxWidth()) {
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
        // The linked account's e-mail (RF-IDF-MEMBRO-004 C03), as the service sends it to the guardian.
        if (linkState == "linked") c.profile.email?.let { Text(it, Modifier.padding(top = 2.dp), style = MaterialTheme.typography.bodyMedium) }
        // mfp-card__actions in a column: 16 above, 8 apart.
        MfpCardActions(stacked = true) { linkActions() }
        if (linkState != "linked") convertHelp(Modifier.padding(top = 8.dp))
    }
    val remove = Confirm(stringResource(R.string.dependent_remove_title, name), stringResource(R.string.dependent_remove_confirm), vm::remove, items = listOf(stringResource(R.string.dependent_remove_item1, name), stringResource(R.string.dependent_remove_item2), stringResource(R.string.dependent_remove_item3)))
    Actions {
        if (wide) linkActions()
        MfpButton(stringResource(R.string.adult_edit_name), onRename, actionWidth(), MfpButtonStyle.Outline)
        MfpButton(stringResource(R.string.adult_remove), { confirm.value = remove }, actionWidth(), MfpButtonStyle.Danger)
    }
    // Without a linked account the profile cannot become adult yet: the same help as on the phone, as the note.
    if (wide && linkState != "linked") convertHelp(Modifier)
}

@Composable
private fun PendingMember(c: MemberViewModel.Content, vm: MemberViewModel, confirm: MutableState<Confirm?>, onRename: () -> Unit) {
    val name = c.member.displayName
    val invite = FamilyRules.inviteOf(c.data.invites, c.member.memberId, InviteType.Join)
    val expired = invite?.state == InviteState.Expired
    val wide = LocalWideDetail.current
    val situation = invite?.let { stringResource(R.string.pending_situation) to stringResource(if (expired) R.string.pending_expired_on else R.string.pending_valid_until, formatDate(it.expiresAt)) }
    // List-detail (FamiliaAdaptativa): situation and link are facts of the profile card, without the Convite card.
    val headerFacts = if (!wide || situation == null) emptyList() else if (expired) listOf(situation) else listOf(situation, stringResource(R.string.pending_link) to stringResource(R.string.pending_link_hidden))
    Header(c, name, stringResource(if (expired) R.string.family_meta_pending_expired else R.string.family_meta_pending_open), headerFacts) {
        MfpBadge(stringResource(R.string.badge_pending), tone = MfpTone.Warning)
    }
    if (expired) MfpBanner(stringResource(R.string.pending_expired_body, name), tone = MfpTone.Warning, title = stringResource(R.string.pending_expired_title), icon = MfpGlyphs.Clock)
    if (invite != null && !wide) {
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
    // mfp-stack with margin-top 4: the help line and the buttons, 12 apart. In the list-detail, the cluster 16 below the card.
    Actions(if (wide) Modifier else Modifier.padding(top = 4.dp)) {
        if (!wide) Text(stringResource(if (expired) R.string.pending_renew_help else R.string.pending_share_again_help), style = MaterialTheme.typography.bodyMedium, color = MfpTheme.colors.textSecondary)
        // List-detail: the share/renew action leaves the dock (it holds "Adicionar membro") and leads the cluster.
        if (wide && invite != null) MfpButton(
            stringResource(if (expired) R.string.pending_renew else R.string.pending_share_again),
            onClick = { if (expired) vm.renewInvite() else vm.shareAgain(invite) },
            // FamiliaAdaptativa (r14): the same share icon as the dock of MembroPendente.
            icon = MfpGlyphs.Share,
        )
        MfpButton(stringResource(R.string.pending_fix_name), onRename, actionWidth(), MfpButtonStyle.Outline)
        if (cancel != null) MfpButton(stringResource(R.string.pending_cancel), { confirm.value = cancel }, actionWidth(), MfpButtonStyle.Danger)
    }
}
