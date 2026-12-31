package com.myfamilypal.feature.family.adapters.inbound

import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.withLink
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLinkStyles
import androidx.compose.ui.text.LinkAnnotation
import com.myfamilypal.core.designsystem.theme.cssLineBox
import androidx.compose.material3.VerticalDivider
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.ui.Alignment
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import com.myfamilypal.core.designsystem.components.MfpAvatarSize
import com.myfamilypal.core.designsystem.components.MfpBrandLogo
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpEntryScreen
import com.myfamilypal.core.designsystem.components.MfpSnackbarHost
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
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
import com.myfamilypal.core.designsystem.components.MfpFirstLoad
import com.myfamilypal.core.designsystem.components.MfpProgressBar
import com.myfamilypal.core.designsystem.components.MfpSkeletonList
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.avatarToneFor
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.DestinationBadge
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.navigation.MfpDestinationBadges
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

// Family screen, Add member and Create your family.

@Composable
internal fun memberMeta(member: MemberItem, viewer: Viewer, invites: List<PendingInvite>): String = when {
    // Dependent with a linked account (InicioDependente, `familia` state).
    viewer.isDependent && member.memberId == viewer.memberId -> stringResource(R.string.family_meta_dependent_linked_self)
    viewer.isDependent && member.kind == MemberKind.Dependent -> stringResource(R.string.family_meta_dependent)
    // Every active adult is a guardian of the dependent (RN-IDF-MEMBRO-004, DIV-015).
    viewer.isDependent -> stringResource(if (member.role == MemberRole.Admin) R.string.family_meta_your_guardian else R.string.family_meta_member_guardian)
    member.status == MemberStatus.Pending ->
        if (FamilyRules.inviteOf(invites, member.memberId, InviteType.Join)?.state == InviteState.Expired) stringResource(R.string.family_meta_pending_expired)
        else stringResource(R.string.family_meta_pending_open)
    member.kind == MemberKind.Dependent ->
        if (member.isGuardianOf || viewer.isGuardian) stringResource(R.string.family_meta_dependent_guardian) else stringResource(R.string.family_meta_dependent)
    else -> stringResource(R.string.family_meta_adult, stringResource(if (member.role == MemberRole.Admin) R.string.role_admin else R.string.role_member))
}

@Composable
internal fun StatusBadge(member: MemberItem) = when {
    member.status == MemberStatus.Pending -> MfpBadge(stringResource(R.string.badge_pending), tone = MfpTone.Warning)
    member.kind == MemberKind.Dependent -> MfpBadge(stringResource(R.string.badge_dependent), tone = MfpTone.Info)
    else -> MfpBadge(stringResource(R.string.badge_active), tone = MfpTone.Success)
}

/** Supporting text of the list: the admin one, the member one (manages the dependents) or the dependent one. */
@Composable
internal fun FamilyHelp(viewer: Viewer) {
    val help = when {
        viewer.isAdmin -> R.string.family_admin_help
        viewer.isDependent -> R.string.family_dependent_view_intro
        else -> R.string.family_member_help
    }
    Text(stringResource(help), style = MaterialTheme.typography.bodyMedium, color = MfpTheme.colors.textSecondary)
}

/** Family badge in the navigation (RF-APP-NAV-006): invites that failed; goes away when resolved. */
@Composable
internal fun FamilyBadge(data: FamilyData?) {
    if (data == null) return
    val count = FamilyRules.failedInviteCount(data.invites, data.viewer.isAdmin)
    val label = if (count == 1) stringResource(R.string.family_badge_invite_failed_one)
    else stringResource(R.string.family_badge_invite_failed_many, count.toString())
    LaunchedEffect(count, label) {
        MfpDestinationBadges.publish(MfpDestination.Family, if (count > 0) DestinationBadge(count, label) else null)
    }
}

/** Family screen (RF-IDF-FAMILIA-002/-003, RF-IDF-CONVITE-003, RF-IDF-MEMBRO-010). */
@Composable
fun FamilyRoute(viewModel: FamilyViewModel = hiltViewModel()) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val actionError by viewModel.actionError.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    val navigator = LocalMfpNavigator.current
    val renaming by viewModel.renaming.collectAsStateWithLifecycle()
    CollectEffects(viewModel.effect, snackbar)
    ShowLeftNotice(snackbar)
    LaunchedEffect(Unit) { viewModel.refreshOnReturn() }

    val ready = (state as? Load.Ready)?.value
    val opening by viewModel.opening.collectAsStateWithLifecycle()
    // The name, the pencil and the action do not wait for the members (DadosEConexao · primeiraVez).
    val header = ready?.let { FamilyOpening(it.viewer, it.family) } ?: opening.takeIf { state is Load.Loading }
    val wide = familyListDetail() && ready != null
    val online by viewModel.online.collectAsStateWithLifecycle()
    FamilyBadge(ready)
    FamilyFrame(
        data = rememberFamilyDataUi(viewModel, hasData = ready != null),
        side = if (wide) ({ FamilyListPane(ready!!, selected = null) }) else null,
        title = stringResource(R.string.family_title),
        overline = header?.family?.name,
        large = true,
        back = false,
        // Familia.dc.html (aposCompartilhar) puts the snackbar at bottom: 156px (DEC-751). On the phone the dock and the
        // tab bar already leave it at 148.
        wideBottom = 156.dp,
        snackbarBottom = if (mfpCompactWindow() && ready?.viewer?.isGuardian == true) 8.dp else 0.dp,
        snackbar = snackbar,
        actions = if (header?.viewer?.isAdmin == true) ({
            OfflineGuard(online, viewModel::requireOnline) { enabled ->
                MfpIconButton(MfpGlyphs.Edit, stringResource(R.string.family_rename), onClick = { viewModel.renaming.value = true }, enabled = enabled)
            }
        }) else null,
        gap = 12.dp,
        maxWidth = 560.dp,
        // A member without the admin role adds only dependents: "Adicionar dependente" (Familia `membro`, DIV-015).
        dock = if (header?.viewer?.isGuardian == true) ({
            MfpActionDock(withTabBar = true) {
                OfflineGuard(online, viewModel::requireOnline) { enabled ->
                    MfpButton(stringResource(if (header.viewer.isAdmin) R.string.family_add else R.string.family_add_dependent), onClick = { navigator.navigate(MfpRoute.FamilyAdd) }, icon = MfpGlyphs.Add, large = true, enabled = enabled)
                }
            }
        }) else null,
    ) {
        when (val s = state) {
            // First load: nothing for 300 ms, then the skeleton of the member list (RF-APP-DADOS-001 C02 to C04, RN-APP-DADOS-007).
            Load.Loading -> MfpFirstLoad(loading = true) { MfpSkeletonList(stringResource(R.string.family_loading)) }
            is Load.Failed -> MfpEmptyState(
                title = stringResource(if (s.error is MfpError.Forbidden) R.string.family_no_access else R.string.family_load_error),
                tone = MfpTone.Danger,
                actions = if (s.error is MfpError.Forbidden) null else ({ MfpButton(stringResource(R.string.common_retry), onClick = viewModel::refresh) }),
            )
            is Load.Ready -> if (wide) ChooseMemberWide() else {
                val data = s.value
                FamilyHelp(data.viewer)
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    FamilyRules.visibleMembers(data.viewer, data.members).forEach { member ->
                        val self = member.memberId == data.viewer.memberId
                        MfpListItem(
                            title = if (self) stringResource(R.string.common_you, member.displayName) else member.displayName,
                            meta = memberMeta(member, data.viewer, data.invites),
                            leading = { MfpAvatar(member.displayName, tone = avatarToneFor(member.memberId)) },
                            trailing = if (FamilyRules.showsStatusBadge(data.viewer, member)) ({ StatusBadge(member) }) else null,
                            onClick = if (FamilyRules.canOpen(data.viewer, member)) ({ navigator.navigate(MfpRoute.FamilyMember(member.memberId)) }) else null,
                        )
                    }
                }
            }
        }
        // Sobre o app after the list for everyone who sees the screen, also while loading or offline (RF-IDF-SOBRE-001).
        // margin-top 12 on top of the 12 of the stack: 24 below the last member (Familia).
        // The dependent with a linked account opens Preferências here, right after the list (the 12 of the stack) and
        // before "Sobre o app", which keeps its 24 (IDF-P-28, NavegacaoPrincipal · dependente).
        if (!wide) {
            if (ready?.viewer?.isDependent == true) PreferencesEntry()
            Box(Modifier.padding(top = 12.dp)) { AboutEntry() }
        }
    }
    // The dialog opens before the members arrive, so it does not leave, with what was typed, when their read fails.
    val named = header ?: opening
    if (renaming && named != null) {
        val renameHelp = stringResource(R.string.family_rename_help)
        NameDialog(
            title = stringResource(R.string.family_rename_title),
            initial = named.family.name,
            help = { renameHelp },
            busy = busy,
            error = actionError,
            onSave = { viewModel.rename(it) },
            onDismiss = {
                viewModel.clearError()
                viewModel.renaming.value = false
            },
        )
    }
}

/** Add member (RF-IDF-CONVITE-001/-002, RF-IDF-MEMBRO-001). */
@Composable
fun AddMemberRoute(viewModel: AddMemberViewModel = hiltViewModel()) {
    val form by viewModel.form.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.actionError.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    val family by viewModel.family.collectAsStateWithLifecycle()
    CollectEffects(viewModel.effect, snackbar, messageArg = { FamilyRules.normalizeName(form.name) })
    // Expanded (≥ 840 dp): list-detail, the family on the left and the form on the right, without "back" (Convite).
    val listDetail = LocalConfiguration.current.screenWidthDp >= 840
    Row(Modifier.fillMaxSize()) {
        if (listDetail) AddMemberListPane(family)
        // A member without the admin role sees "Adicionar dependente": only the name, no checkbox (Convite `membro`, DIV-015).
        val onlyDependent = family?.viewer?.isAdmin == false
        AddMemberForm(viewModel, form, busy, error, snackbar, back = !listDetail, onlyDependent = onlyDependent, modifier = Modifier.weight(1f))
    }
}

/**
 * List pane of the add-member list-detail (Convite, expanded): 360 dp with a line on the right, padding 8/16, the family
 * name, its members (badge only when not active) and the selected "Novo membro" row with the dashed avatar.
 */
@Composable
private fun AddMemberListPane(data: FamilyData?) {
    val c = MfpTheme.colors
    val label = stringResource(R.string.family_list_label)
    Row(Modifier.fillMaxHeight()) {
        Column(
            Modifier
                .width(359.dp)
                .fillMaxHeight()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 8.dp)
                .semantics { contentDescription = label },
        ) {
            if (data != null) {
                Text(data.family.name, Modifier.padding(vertical = 8.dp), style = MaterialTheme.typography.labelLarge, color = c.textSecondary)
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    FamilyRules.visibleMembers(data.viewer, data.members).forEach { member ->
                        val self = member.memberId == data.viewer.memberId
                        MfpListItem(
                            title = if (self) stringResource(R.string.common_you, member.displayName) else member.displayName,
                            meta = memberMeta(member, data.viewer, data.invites),
                            leading = { MfpAvatar(member.displayName, tone = avatarToneFor(member.memberId)) },
                            trailing = if (FamilyRules.showsStatusBadge(data.viewer, member)) ({ StatusBadge(member) }) else null,
                        )
                    }
                    MfpListItem(
                        title = stringResource(R.string.add_list_new_title),
                        meta = stringResource(R.string.add_list_new_meta),
                        leading = { MfpAvatar("", placeholder = true, placeholderText = "+") },
                        selected = true,
                    )
                }
            }
        }
        VerticalDivider(color = c.borderDefault)
    }
}

@Composable
private fun AddMemberForm(
    viewModel: AddMemberViewModel,
    form: AddMemberViewModel.Form,
    busy: Boolean,
    error: MfpError?,
    snackbar: SnackbarHostState,
    back: Boolean,
    onlyDependent: Boolean,
    modifier: Modifier,
) {
    val dependent = onlyDependent || form.dependent
    FamilyFrame(
        title = stringResource(if (onlyDependent) R.string.add_dependent_title else R.string.add_title),
        modifier = modifier,
        back = back,
        snackbar = snackbar,
        gap = 20.dp,
        // mfp-screen__body--form: 560 including its 24 dp padding, so a 512 dp column.
        maxWidth = 512.dp,
        dock = {
            MfpActionDock {
                MfpButton(
                    text = when {
                        busy -> stringResource(R.string.add_submitting)
                        dependent -> stringResource(R.string.add_submit_dependent)
                        else -> stringResource(R.string.add_submit_adult)
                    },
                    onClick = viewModel::submit,
                    enabled = form.valid,
                    busy = busy,
                    icon = if (dependent) null else MfpGlyphs.Share,
                    large = true,
                )
            }
        },
    ) {
        if (error != null) MfpBanner(stringResource(if (dependent) R.string.add_error_dependent else R.string.add_error_adult), tone = MfpTone.Danger)
        MfpField(
            label = stringResource(R.string.common_name),
            value = form.name,
            onValueChange = viewModel::setName,
            placeholder = stringResource(R.string.add_placeholder),
            help = stringResource(R.string.common_name_help),
            maxLength = NAME_MAX_LENGTH,
            onSubmit = { if (form.valid && !busy) viewModel.submit() },
        )
        if (onlyDependent) {
            Text(stringResource(R.string.add_adults_by_admin), style = MaterialTheme.typography.bodyMedium, color = MfpTheme.colors.textSecondary)
        } else {
            MfpCheckboxCard(stringResource(R.string.add_dependent), form.dependent, viewModel::setDependent, description = stringResource(R.string.add_dependent_help))
        }
        if (dependent) {
            MfpBanner(stringResource(R.string.add_dependent_note_body), title = stringResource(R.string.add_dependent_note_title), icon = MfpGlyphs.Shield)
            // "Saiba mais na Política de privacidade." with the policy as an inline link (Convite · dependente).
            val warning = stringResource(R.string.add_dependent_warning_body)
            val policy = stringResource(R.string.add_privacy_policy)
            val linkColor = MfpTheme.colors.textLink
            val body = remember(warning, policy, linkColor) {
                buildAnnotatedString {
                    val at = warning.indexOf(policy)
                    if (at < 0) {
                        append(warning)
                    } else {
                        append(warning.substring(0, at))
                        withLink(LinkAnnotation.Url(viewModel.dependentsPolicyUrl, TextLinkStyles(SpanStyle(color = linkColor, textDecoration = TextDecoration.Underline)))) { append(policy) }
                        append(warning.substring(at + policy.length))
                    }
                }
            }
            MfpBanner(warning, tone = MfpTone.Warning, title = stringResource(R.string.add_dependent_warning_title), icon = MfpGlyphs.Warning, body = body)
        } else {
            MfpBanner(stringResource(R.string.add_adult_note_body), title = stringResource(R.string.add_adult_note_title), icon = MfpGlyphs.Share)
        }
    }
}

/**
 * Create your family (RF-IDF-FAMILIA-001, RF-IDF-AUTH-005/-008), entry screen: logo and profile on top, text,
 * field and invite notice in the middle, create and sign out anchored at the bottom.
 */
@Composable
fun CreateFamilyRoute(viewModel: CreateFamilyViewModel = hiltViewModel()) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val name by viewModel.name.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.actionError.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    val navigator = LocalMfpNavigator.current
    var signingOut by rememberSaveable { mutableStateOf(false) }
    CollectEffects(viewModel.effect, snackbar)
    val content = (state as? Load.Ready)?.value
    val first = FamilyRules.firstName(content?.displayName.orEmpty())
    val suggestion = stringResource(R.string.create_default_name, first)
    LaunchedEffect(content) { if (content != null) viewModel.suggest(suggestion) }
    val full = Modifier.fillMaxWidth()
    val valid = FamilyRules.isValidName(name.orEmpty())

    when (val s = state) {
        Load.Loading -> MfpEntryScreen(top = { MfpBrandLogo() }, middle = { MfpProgressBar(stringResource(R.string.common_loading)) })
        is Load.Failed -> MfpEntryScreen(
            top = { MfpBrandLogo() },
            middle = { MfpEmptyState(stringResource(R.string.create_error), tone = MfpTone.Danger, icon = MfpGlyphs.WifiOff, contentPadding = PaddingValues(vertical = 24.dp)) },
            bottom = { MfpButton(stringResource(R.string.common_retry), viewModel::refresh, full, large = true) },
        )
        is Load.Ready -> MfpEntryScreen(
            top = {
                Row(full, verticalAlignment = Alignment.CenterVertically) {
                    MfpBrandLogo(Modifier.weight(1f))
                    // mfp-icon-button with the small avatar: opens the own profile (sair, excluir conta).
                    val profileLabel = stringResource(R.string.create_profile, first)
                    // 44 dp (size-touch-min), the height of the logo row.
                    Box(
                        Modifier
                            .size(44.dp)
                            .clip(CircleShape)
                            .clickable(role = Role.Button) { navigator.navigate(MfpRoute.Account) }
                            .semantics { contentDescription = profileLabel },
                        contentAlignment = Alignment.Center,
                    ) {
                        MfpAvatar(first, size = MfpAvatarSize.Small)
                    }
                }
            },
            middle = {
                s.value.leftFamily?.let { MfpBanner(stringResource(R.string.create_left, it), tone = MfpTone.Warning) }
                EntryHeading(stringResource(R.string.create_hello, first), stringResource(R.string.create_title), stringResource(R.string.create_lead))
                MfpField(
                    label = stringResource(R.string.create_name_label),
                    value = name.orEmpty(),
                    onValueChange = viewModel::setName,
                    help = stringResource(R.string.create_name_help),
                    maxLength = NAME_MAX_LENGTH,
                    onSubmit = { if (!busy && valid) viewModel.create() },
                )
                MfpBanner(stringResource(R.string.create_invite_body), title = stringResource(R.string.create_invite_title), icon = MfpGlyphs.Link)
            },
            bottom = {
                if (error != null) MfpBanner(errorText(error) ?: stringResource(R.string.create_error), tone = MfpTone.Danger)
                MfpButton(
                    if (busy) stringResource(R.string.create_submitting) else stringResource(R.string.create_submit),
                    onClick = viewModel::create,
                    modifier = full,
                    enabled = valid,
                    busy = busy,
                    large = true,
                )
                MfpButton(stringResource(R.string.common_sign_out), onClick = { signingOut = true }, modifier = full, style = MfpButtonStyle.Text)
            },
            overlay = { MfpSnackbarHost(snackbar, Modifier.align(Alignment.BottomCenter)) },
        )
    }
    if (signingOut) {
        MfpDialog(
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

/** Overline (label 13/700 secondary), h1 title (Fraunces 28, 6 below) and lead text (16/1.5, 10 below). */
@Composable
internal fun EntryHeading(overline: String?, title: String, lead: String) {
    Column {
        if (overline != null) Text(overline, style = MaterialTheme.typography.labelLarge, color = MfpTheme.colors.textSecondary)
        Text(title, Modifier.padding(top = if (overline != null) 6.dp else 0.dp).semantics { heading() }.cssLineBox(MaterialTheme.typography.headlineLarge.lineHeight), style = MaterialTheme.typography.headlineLarge)
        Text(lead, Modifier.padding(top = 10.dp), style = MaterialTheme.typography.bodyLarge, color = MfpTheme.colors.textSecondary)
    }
}

/** Empty state of the detail pane on wide screens. */
@Composable
internal fun ChooseMember() = MfpEmptyState(stringResource(R.string.family_choose_member), body = stringResource(R.string.family_choose_member_body), icon = MfpGlyphs.Person)

/** Two people (Família), the illustration of the empty detail in FamiliaAdaptativa. */
private val FamilyGlyph by lazy { mfpStrokeIcon("FamilyPeople", MfpNavGlyphs.FAMILY) }

/** Empty detail of the list-detail (FamiliaAdaptativa · nenhum): "Escolha um membro", next to the list. */
@Composable
internal fun ChooseMemberWide(modifier: Modifier = Modifier) = Box(modifier.fillMaxWidth(), contentAlignment = Alignment.TopCenter) {
    MfpEmptyState(stringResource(R.string.family_choose_member), body = stringResource(R.string.family_choose_member_body_wide), icon = FamilyGlyph)
}

/** Family list of the list-detail (≥ 840 dp): admin help, then every member; [selected] is the open profile. */
@Composable
internal fun FamilyListPane(data: FamilyData, selected: String?, aboutSelected: Boolean = false) {
    val navigator = LocalMfpNavigator.current
    FamilyHelp(data.viewer)
    Column(Modifier.padding(top = 12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        FamilyRules.visibleMembers(data.viewer, data.members).forEach { member ->
            val self = member.memberId == data.viewer.memberId
            MfpListItem(
                title = if (self) stringResource(R.string.common_you, member.displayName) else member.displayName,
                meta = memberMeta(member, data.viewer, data.invites),
                leading = { MfpAvatar(member.displayName, tone = avatarToneFor(member.memberId)) },
                trailing = if (FamilyRules.showsStatusBadge(data.viewer, member)) ({ StatusBadge(member) }) else null,
                selected = member.memberId == selected,
                onClick = if (FamilyRules.canOpen(data.viewer, member)) ({ navigator.navigate(MfpRoute.FamilyMember(member.memberId)) }) else null,
            )
        }
    }
    // The dependent's Preferências follows the members like one more row (IDF-P-28); Sobre o app comes 12 dp below
    // (FamiliaAdaptativa, RF-IDF-SOBRE-001 C03).
    if (data.viewer.isDependent) Box(Modifier.padding(top = 8.dp)) { PreferencesEntry() }
    Box(Modifier.padding(top = 12.dp)) { AboutEntry(selected = aboutSelected) }
}

/** Expanded window (≥ 840 dp): Família and the profiles are a list-detail (FamiliaAdaptativa). */
@Composable
internal fun familyListDetail(): Boolean = LocalConfiguration.current.screenWidthDp >= 840
