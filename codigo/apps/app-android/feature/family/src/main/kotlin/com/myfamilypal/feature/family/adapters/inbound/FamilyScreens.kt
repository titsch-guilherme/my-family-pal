package com.myfamilypal.feature.family.adapters.inbound

import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpAvatar
import com.myfamilypal.core.designsystem.components.MfpBadge
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCheckboxCard
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpIconButton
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
import com.myfamilypal.feature.family.domain.MemberItem
import com.myfamilypal.feature.family.domain.MemberKind
import com.myfamilypal.feature.family.domain.MemberRole
import com.myfamilypal.feature.family.domain.MemberStatus
import com.myfamilypal.feature.family.domain.NAME_MAX_LENGTH
import com.myfamilypal.feature.family.domain.PendingInvite
import com.myfamilypal.feature.family.domain.Viewer

// Tela Família, Adicionar membro e Criar sua família.

@Composable
internal fun memberMeta(member: MemberItem, viewer: Viewer, invites: List<PendingInvite>): String = when {
    member.status == MemberStatus.Pending ->
        if (FamilyRules.inviteOf(invites, member.memberId, InviteType.Join)?.state == InviteState.Expired) stringResource(R.string.family_meta_pending_expired)
        else stringResource(R.string.family_meta_pending_open)
    member.kind == MemberKind.Dependent ->
        if (member.isGuardianOf || viewer.isAdmin) stringResource(R.string.family_meta_dependent_guardian) else stringResource(R.string.family_meta_dependent)
    else -> stringResource(R.string.family_meta_adult, stringResource(if (member.role == MemberRole.Admin) R.string.role_admin else R.string.role_member))
}

@Composable
internal fun StatusBadge(member: MemberItem) = when {
    member.status == MemberStatus.Pending -> MfpBadge(stringResource(R.string.badge_pending), tone = MfpTone.Warning)
    member.kind == MemberKind.Dependent -> MfpBadge(stringResource(R.string.badge_dependent), tone = MfpTone.Info)
    else -> MfpBadge(stringResource(R.string.badge_active), tone = MfpTone.Success)
}

/** Tela Família (RF-IDF-FAMILIA-002/-003, RF-IDF-CONVITE-003, RF-IDF-MEMBRO-010). */
@Composable
fun FamilyRoute(viewModel: FamilyViewModel = hiltViewModel()) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val actionError by viewModel.actionError.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    val navigator = LocalMfpNavigator.current
    var renaming by remember { mutableStateOf(false) }
    CollectEffects(viewModel.effect, snackbar)
    LaunchedEffect(Unit) { viewModel.refresh() }

    val ready = (state as? Load.Ready)?.value
    FamilyFrame(
        title = stringResource(R.string.family_title),
        overline = ready?.family?.name,
        large = true,
        back = false,
        snackbar = snackbar,
        actions = if (ready?.viewer?.isAdmin == true) ({ MfpIconButton(MfpGlyphs.Edit, stringResource(R.string.family_rename), onClick = { renaming = true }) }) else null,
        gap = 12.dp,
        maxWidth = 560.dp,
        dock = if (ready?.viewer?.isAdmin == true) ({
            MfpActionDock(withTabBar = true) {
                MfpButton(stringResource(R.string.family_add), onClick = { navigator.navigate(MfpRoute.FamilyAdd) }, icon = MfpGlyphs.Add, large = true)
            }
        }) else null,
    ) {
        when (val s = state) {
            Load.Loading -> MfpProgressBar(stringResource(R.string.family_loading))
            is Load.Failed -> MfpEmptyState(
                title = stringResource(if (s.error is MfpError.Forbidden) R.string.family_no_access else R.string.family_load_error),
                tone = MfpTone.Danger,
                actions = if (s.error is MfpError.Forbidden) null else ({ MfpButton(stringResource(R.string.common_retry), onClick = viewModel::refresh) }),
            )
            is Load.Ready -> {
                val data = s.value
                if (data.viewer.isAdmin) Text(stringResource(R.string.family_admin_help), style = MaterialTheme.typography.bodyMedium, color = MfpTheme.colors.textSecondary)
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    data.members.forEach { member ->
                        val self = member.memberId == data.viewer.memberId
                        MfpListItem(
                            title = if (self) stringResource(R.string.common_you, member.displayName) else member.displayName,
                            meta = memberMeta(member, data.viewer, data.invites),
                            leading = { MfpAvatar(member.displayName, tone = avatarToneFor(member.memberId)) },
                            trailing = { StatusBadge(member) },
                            onClick = if (FamilyRules.canOpen(data.viewer, member)) ({ navigator.navigate(MfpRoute.FamilyMember(member.memberId)) }) else null,
                        )
                    }
                }
            }
        }
    }
    if (renaming && ready != null) {
        NameDialog(
            title = stringResource(R.string.family_rename_title),
            label = stringResource(R.string.family_rename_title),
            initial = ready.family.name,
            help = { "" },
            busy = busy,
            error = actionError,
            onSave = { viewModel.rename(it) { renaming = false } },
            onDismiss = {
                viewModel.clearError()
                renaming = false
            },
        )
    }
}

/** Adicionar membro (RF-IDF-CONVITE-001/-002, RF-IDF-MEMBRO-001). */
@Composable
fun AddMemberRoute(viewModel: AddMemberViewModel = hiltViewModel()) {
    val form by viewModel.form.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.actionError.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(viewModel.effect, snackbar, messageArg = { FamilyRules.normalizeName(form.name) })
    FamilyFrame(
        title = stringResource(R.string.add_title),
        snackbar = snackbar,
        gap = 20.dp,
        maxWidth = 560.dp,
        dock = {
            MfpActionDock {
                MfpButton(
                    text = when {
                        busy -> stringResource(R.string.add_submitting)
                        form.dependent -> stringResource(R.string.add_submit_dependent)
                        else -> stringResource(R.string.add_submit_adult)
                    },
                    onClick = viewModel::submit,
                    enabled = form.valid,
                    busy = busy,
                    icon = if (form.dependent) null else Icons.Filled.Share,
                    large = true,
                )
            }
        },
    ) {
        if (error != null) MfpBanner(stringResource(if (form.dependent) R.string.add_error_dependent else R.string.add_error_adult), tone = MfpTone.Danger)
        MfpField(
            label = stringResource(R.string.common_name),
            value = form.name,
            onValueChange = viewModel::setName,
            placeholder = stringResource(R.string.add_placeholder),
            help = stringResource(R.string.common_name_help),
            maxLength = NAME_MAX_LENGTH,
            onSubmit = { if (form.valid && !busy) viewModel.submit() },
        )
        MfpCheckboxCard(stringResource(R.string.add_dependent), form.dependent, viewModel::setDependent, description = stringResource(R.string.add_dependent_help))
        if (form.dependent) {
            MfpBanner(stringResource(R.string.add_dependent_note_body), title = stringResource(R.string.add_dependent_note_title))
            MfpBanner(stringResource(R.string.add_dependent_warning_body), tone = MfpTone.Warning, title = stringResource(R.string.add_dependent_warning_title))
            val uriHandler = LocalUriHandler.current
            MfpButton(stringResource(R.string.add_privacy_policy), { uriHandler.openUri(viewModel.dependentsPolicyUrl) }, style = MfpButtonStyle.Text)
        } else {
            MfpBanner(stringResource(R.string.add_adult_note_body), title = stringResource(R.string.add_adult_note_title))
        }
    }
}

/** Criar sua família (RF-IDF-FAMILIA-001, RF-IDF-AUTH-005/-008). */
@Composable
fun CreateFamilyRoute(viewModel: CreateFamilyViewModel = hiltViewModel()) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val name by viewModel.name.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.actionError.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    var signingOut by remember { mutableStateOf(false) }
    CollectEffects(viewModel.effect, snackbar)
    val content = (state as? Load.Ready)?.value
    val first = FamilyRules.firstName(content?.displayName.orEmpty())
    val suggestion = stringResource(R.string.create_default_name, first)
    LaunchedEffect(content) { if (content != null) viewModel.suggest(suggestion) }

    FamilyFrame(title = stringResource(R.string.create_title), overline = stringResource(R.string.create_hello, first), large = true, back = false, snackbar = snackbar) {
        when (val s = state) {
            Load.Loading -> MfpProgressBar(stringResource(R.string.common_loading))
            is Load.Failed -> MfpEmptyState(stringResource(R.string.create_error), tone = MfpTone.Danger, actions = { MfpButton(stringResource(R.string.common_retry), onClick = viewModel::refresh) })
            is Load.Ready -> {
                s.value.leftFamily?.let { MfpBanner(stringResource(R.string.create_left, it), tone = MfpTone.Warning) }
                Text(stringResource(R.string.create_lead), style = MaterialTheme.typography.bodyLarge, color = MfpTheme.colors.textSecondary)
                MfpField(
                    label = stringResource(R.string.create_name_label),
                    value = name.orEmpty(),
                    onValueChange = viewModel::setName,
                    help = stringResource(R.string.create_name_help),
                    maxLength = NAME_MAX_LENGTH,
                    onSubmit = { if (!busy && FamilyRules.isValidName(name.orEmpty())) viewModel.create() },
                )
                MfpBanner(stringResource(R.string.create_invite_body), title = stringResource(R.string.create_invite_title))
                if (error != null) MfpBanner(errorText(error) ?: stringResource(R.string.create_error), tone = MfpTone.Danger)
                MfpButton(
                    if (busy) stringResource(R.string.create_submitting) else stringResource(R.string.create_submit),
                    onClick = viewModel::create,
                    modifier = Modifier.fillMaxWidth(),
                    enabled = FamilyRules.isValidName(name.orEmpty()),
                    busy = busy,
                    large = true,
                )
                MfpButton(stringResource(R.string.common_sign_out), onClick = { signingOut = true }, modifier = Modifier.fillMaxWidth(), style = MfpButtonStyle.Text)
            }
        }
    }
    if (signingOut) {
        com.myfamilypal.core.designsystem.components.MfpDialog(
            title = stringResource(R.string.create_sign_out_title),
            body = stringResource(R.string.create_sign_out_body),
            confirm = stringResource(R.string.common_sign_out),
            dismiss = stringResource(R.string.common_cancel),
            onConfirm = {
                signingOut = false
                viewModel.signOut()
            },
            onDismiss = { signingOut = false },
        )
    }
}

/** Estado vazio do painel de detalhe em telas largas. */
@Composable
internal fun ChooseMember() = MfpEmptyState(stringResource(R.string.family_choose_member), body = stringResource(R.string.family_choose_member_body), icon = MfpGlyphs.Person)
