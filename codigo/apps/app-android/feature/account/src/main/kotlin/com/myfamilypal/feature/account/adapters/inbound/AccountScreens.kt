package com.myfamilypal.feature.account.adapters.inbound

import com.myfamilypal.core.designsystem.components.MfpDangerZone
import com.myfamilypal.core.designsystem.components.MfpDangerAction
import com.myfamilypal.core.designsystem.theme.cssLineBox
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Row
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import com.myfamilypal.core.designsystem.components.MfpBrandLogo
import com.myfamilypal.core.designsystem.components.MfpBrandSymbol
import com.myfamilypal.core.designsystem.components.MfpBrandWordmark
import com.myfamilypal.core.designsystem.components.MfpDividedList
import com.myfamilypal.core.designsystem.components.MfpEntryNote
import com.myfamilypal.core.designsystem.components.MfpEntryScreen
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpIcons
import com.myfamilypal.core.designsystem.components.MfpLinkedCaption
import com.myfamilypal.core.designsystem.components.MfpListItemIcon
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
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
import com.myfamilypal.core.auth.PasswordConfirmation
import com.myfamilypal.core.auth.SignInOutcome
import com.myfamilypal.core.designsystem.components.MfpAvatar
import com.myfamilypal.core.designsystem.components.MfpAvatarSize
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCard
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpProgressBar
import com.myfamilypal.core.designsystem.components.MfpPasswordDialog
import com.myfamilypal.core.designsystem.components.MfpPasswordDialogTexts
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.MfpTopBar
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.account.R
import com.myfamilypal.feature.account.application.PasswordNotice
import com.myfamilypal.feature.account.domain.AccountRules
import kotlinx.coroutines.flow.Flow

@Composable
internal fun CollectNavigation(flow: Flow<AccountNav>) {
    val navigator = LocalMfpNavigator.current
    LaunchedEffect(flow) {
        flow.collect {
            it.over?.let(navigator::reset)
            when {
                it.reset -> navigator.reset(it.route)
                it.push -> navigator.navigate(it.route)
                else -> navigator.replace(it.route)
            }
        }
    }
}

/** proto-facts: key (`text-secondary`) and value in two columns, 14/1.45, 6 between rows and 16 between columns. */
@Composable
private fun ProfileFacts(rows: List<Pair<String, String>>, modifier: Modifier = Modifier) {
    Column(modifier, verticalArrangement = Arrangement.spacedBy(6.dp)) {
        rows.forEach { (key, value) ->
            Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                Text(key, style = MaterialTheme.typography.bodyMedium, color = MfpTheme.colors.textSecondary)
                Text(value, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.weight(1f))
            }
        }
    }
}

/** Entry column (form width, centered). */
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

/** Intro and Google login (TELA-IDF-LOGIN): illustration, logo and name on top; notice, button and notes at the bottom.
 * `inviter`: who invited the person that comes from an invite (RF-IDF-SENHA-003 C07). */
@Composable
fun IntroRoute(viewModel: IntroViewModel = hiltViewModel(), inviter: String? = null) {
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val outcome by viewModel.outcome.collectAsStateWithLifecycle()
    val withPassword by viewModel.passwordAvailable.collectAsStateWithLifecycle()
    val refusal by viewModel.passwordRefusal.collectAsStateWithLifecycle()
    val typed by viewModel.flow.state.collectAsStateWithLifecycle()
    CollectNavigation(viewModel.navigation)
    MfpEntryScreen(
        inlineArt = true,
        top = {
            // login-lockup: 12 apart and 44 sp; from expanded (840 dp), 16 apart and 56 sp.
            val wide = LocalConfiguration.current.screenWidthDp >= 840
            Column(verticalArrangement = Arrangement.spacedBy(if (wide) 16.dp else 12.dp)) {
                MfpBrandSymbol(size = 44.dp)
                MfpBrandWordmark(stringResource(R.string.brand), Modifier.semantics { heading() }, large = wide)
            }
        },
        bottom = {
            if (inviter != null) MfpBanner(stringResource(R.string.password_invite_sign_in, inviter), icon = MfpGlyphs.Mail)
            when (outcome) {
                SignInOutcome.Failed -> MfpBanner(stringResource(R.string.intro_failed), tone = MfpTone.Danger)
                SignInOutcome.Restricted -> MfpBanner(stringResource(R.string.intro_restricted_body), tone = MfpTone.Warning, title = stringResource(R.string.intro_restricted_title), icon = MfpGlyphs.Lock)
                else -> if (withPassword) PasswordSignInNotice(refusal, typed.notice == PasswordNotice.PasswordCreated)
            }
            MfpButton(
                stringResource(if (busy) R.string.intro_signing_in else R.string.intro_continue),
                viewModel::signIn,
                Modifier.fillMaxWidth(),
                MfpButtonStyle.Google,
                busy = busy,
                large = true,
            )
            if (withPassword) PasswordSignInForm(viewModel)
            if (inviter == null) {
                Text(
                    stringResource(R.string.intro_invite_hint),
                    Modifier.fillMaxWidth(),
                    style = MaterialTheme.typography.bodyMedium.copy(textAlign = TextAlign.Center),
                    color = MfpTheme.colors.textSecondary,
                )
            }
            val uriHandler = LocalUriHandler.current
            MfpLinkedCaption(
                stringResource(R.string.intro_legal),
                listOf(
                    stringResource(R.string.terms_terms) to { uriHandler.openUri(viewModel.termsUrl) },
                    stringResource(R.string.terms_policy) to { uriHandler.openUri(viewModel.policyUrl) },
                ),
            )
        },
    )
}

/** No screen of its own: decides the destination after login (RF-IDF-AUTH-005). */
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

/** Terms on first access (TELA-IDF-TERMOS, RF-IDF-AUTH-011): logo, text and documents on top; actions at the bottom. */
@Composable
fun TermsRoute(viewModel: TermsViewModel = hiltViewModel()) {
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val newer by viewModel.newerVersion.collectAsStateWithLifecycle()
    val refused by viewModel.refused.collectAsStateWithLifecycle()
    val newVersion by viewModel.newVersion.collectAsStateWithLifecycle()
    val versions by viewModel.versions.collectAsStateWithLifecycle()
    CollectNavigation(viewModel.navigation)
    val full = Modifier.fillMaxWidth()
    if (refused) {
        MfpEntryScreen(
            top = {
                MfpBrandLogo(name = stringResource(R.string.brand))
                MfpBanner(stringResource(R.string.terms_refused_body), tone = MfpTone.Warning, title = stringResource(R.string.terms_refused_title))
            },
            bottom = { MfpButton(stringResource(R.string.terms_back_to_start), viewModel::backToStart, full, large = true) },
        )
        return
    }
    val changed = newVersion
    if (changed == null) {
        MfpEntryScreen(
            top = {
                MfpBrandLogo(name = stringResource(R.string.brand))
                MfpProgressBar(stringResource(R.string.start_loading))
            },
            bottom = {},
        )
        return
    }
    val uriHandler = LocalUriHandler.current
    val meta = if (changed) R.string.terms_new_version else R.string.terms_version
    MfpEntryScreen(
        top = {
            MfpBrandLogo(name = stringResource(R.string.brand))
            EntryHeading(
                overline = viewModel.firstName.takeIf { it.isNotEmpty() }?.let { stringResource(if (changed) R.string.terms_new_hello else R.string.terms_hello, it) },
                title = stringResource(if (changed) R.string.terms_new_title else R.string.terms_title),
                lead = stringResource(if (changed) R.string.terms_new_lead else R.string.terms_lead),
            )
            MfpDividedList(
                items = listOf(
                    { MfpListItem(stringResource(R.string.terms_terms), meta = versions?.let { stringResource(meta, it.terms) }, leading = { MfpListItemIcon(MfpIcons.Document) }, chevron = true, divided = true, onClick = { uriHandler.openUri(viewModel.termsUrl) }) },
                    { MfpListItem(stringResource(R.string.terms_policy), meta = versions?.let { stringResource(meta, it.privacy) }, leading = { MfpListItemIcon(MfpIcons.Document) }, chevron = true, divided = true, onClick = { uriHandler.openUri(viewModel.policyUrl) }) },
                ),
            )
            // The note is a <p> in the prototype: its 14 dp margins add to the 16 dp gap above and the gap below.
            MfpEntryNote(stringResource(R.string.terms_pending), Modifier.padding(vertical = 14.dp))
        },
        bottom = {
            if (newer) MfpBanner(stringResource(R.string.terms_newer_version), tone = MfpTone.Warning)
            if (error) MfpBanner(stringResource(if (changed) R.string.profile_error else R.string.terms_error), tone = MfpTone.Danger)
            val accept = when {
                changed -> R.string.terms_new_accept
                busy -> R.string.terms_accepting
                else -> R.string.terms_accept
            }
            MfpButton(stringResource(accept), viewModel::accept, full, busy = busy, large = true)
            MfpButton(stringResource(if (changed) R.string.terms_new_refuse else R.string.terms_refuse), viewModel::refuse, full, MfpButtonStyle.Text, enabled = !busy)
        },
    )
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

/**
 * Profile of the account without family (PerfilAdulto, semFamilia state): TopBar "Seu perfil" with back, card with avatar, name,
 * "Conta Google" and the data (e-mail, family: none yet), and the actions Sign out (outlined) and Delete account
 * (danger). With a family, the profile is the member one.
 */
@Composable
fun ProfileRoute(viewModel: ProfileViewModel = hiltViewModel()) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val refused by viewModel.refused.collectAsStateWithLifecycle()
    val reauth by viewModel.needsReauth.collectAsStateWithLifecycle()
    val passwordPrompt by viewModel.passwordPrompt.collectAsStateWithLifecycle()
    val passwordChanged by viewModel.passwordChange.changed.collectAsStateWithLifecycle()
    val passwordSignIn by viewModel.passwordChange.signInOn.collectAsStateWithLifecycle()
    val navigator = LocalMfpNavigator.current
    var dialog by remember { mutableStateOf<String?>(null) }
    CollectNavigation(viewModel.navigation)
    val c = MfpTheme.colors
    Column(Modifier.fillMaxSize().background(c.bgApp)) {
        MfpTopBar(title = stringResource(R.string.profile_title), onBack = navigator::back)
        BoxWithConstraints(Modifier.fillMaxSize()) {
            val margin = if (mfpCompactWindow()) 16.dp else 24.dp
            Column(
                Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(start = margin, end = margin, top = 8.dp, bottom = 24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Column(Modifier.widthIn(max = 720.dp).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    when (val s = state) {
                        ProfileViewModel.State.Loading -> MfpProgressBar(stringResource(R.string.start_loading))
                        // Signing out needs no read, so it stays when the account could not be read (RF-IDF-AUTH-008, DIV-2165).
                        ProfileViewModel.State.Failed -> {
                            MfpEmptyState(stringResource(R.string.start_error), tone = MfpTone.Danger, icon = MfpGlyphs.WifiOff) {
                                MfpButton(stringResource(R.string.common_retry), viewModel::refresh, Modifier.fillMaxWidth())
                            }
                            MfpButton(stringResource(R.string.profile_sign_out), { dialog = "signOut" }, Modifier.fillMaxWidth(), MfpButtonStyle.Outline)
                        }
                        is ProfileViewModel.State.Ready -> {
                            val name = s.context.displayName
                            MfpCard(Modifier.fillMaxWidth()) {
                                Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                                    MfpAvatar(AccountRules.firstName(name), size = MfpAvatarSize.Large)
                                    Column(Modifier.weight(1f)) {
                                        Text(stringResource(R.string.common_you, name), style = MaterialTheme.typography.titleMedium)
                                        Text(stringResource(if (viewModel.hasPassword) R.string.profile_password_account else R.string.profile_google_account), style = MaterialTheme.typography.bodyMedium, color = c.textSecondary)
                                    }
                                }
                                ProfileFacts(
                                    buildList {
                                        viewModel.email?.let { add(stringResource(R.string.profile_email) to it) }
                                        add(stringResource(R.string.profile_family) to stringResource(R.string.profile_family_none))
                                    },
                                    // 16 above the facts (the card already stacks its children 4 apart).
                                    Modifier.padding(top = 12.dp),
                                )
                            }
                            if (passwordChanged) MfpBanner(stringResource(R.string.password_changed), tone = MfpTone.Success)
                            if (error) MfpBanner(stringResource(R.string.profile_error), tone = MfpTone.Danger)
                            if (refused) MfpBanner(stringResource(R.string.profile_reauth_refused), tone = MfpTone.Danger)
                            MfpButton(stringResource(R.string.profile_sign_out), { dialog = "signOut" }, Modifier.fillMaxWidth(), MfpButtonStyle.Outline)
                            // Preferências without a family: only Idioma and Unidades (Preferencias, IDF-P-25).
                            MfpListItem(stringResource(R.string.preferences_title), meta = stringResource(R.string.preferences_entry_meta_no_family), chevron = true, onClick = { navigator.navigate(MfpRoute.FamilyPreferences) })
                            if (viewModel.hasPassword && passwordSignIn) {
                                MfpListItem(
                                    stringResource(R.string.password_profile_item),
                                    chevron = true,
                                    onClick = {
                                        viewModel.passwordChange.seen()
                                        navigator.navigate(MfpRoute.AccountPassword)
                                    },
                                )
                            }
                            // Zona de perigo (RN-IDF-MEMBRO-014): the last section, with what the deletion takes.
                            MfpDangerZone(stringResource(R.string.adult_danger_zone), listOf(MfpDangerAction("delete", stringResource(R.string.profile_delete), stringResource(R.string.adult_delete_note), busy = busy) { dialog = "delete" }))
                        }
                    }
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
            dismiss = stringResource(R.string.common_cancel),
            onConfirm = viewModel::reauthenticate,
            onDismiss = viewModel::dismissReauth,
        )
    }
    passwordPrompt?.let { prompt ->
        MfpPasswordDialog(
            MfpPasswordDialogTexts(
                title = stringResource(R.string.profile_reauth_title),
                body = stringResource(R.string.profile_reauth_password_body),
                label = stringResource(R.string.password_current_password),
                show = stringResource(R.string.password_show_password),
                hide = stringResource(R.string.password_hide_password),
                forgot = stringResource(R.string.password_forgot),
                google = if (prompt.withGoogleToo) stringResource(R.string.profile_reauth_with_google) else null,
                cancel = stringResource(R.string.common_cancel),
                confirm = stringResource(R.string.profile_delete_confirm),
                busy = stringResource(R.string.profile_reauth_deleting),
            ),
            error = if (prompt.problem == PasswordConfirmation.Wrong) stringResource(R.string.password_current_wrong) else null,
            locked = if (prompt.problem == PasswordConfirmation.TooManyAttempts) stringResource(R.string.password_too_many) else null,
            busy = prompt.busy,
            onEdit = viewModel::editPassword,
            onSubmit = viewModel::deleteWithPassword,
            onForgot = {
                viewModel.dismissPassword()
                navigator.navigate(MfpRoute.PasswordForgot)
            },
            onGoogle = viewModel::confirmWithGoogle,
            onDismiss = viewModel::dismissPassword,
        )
    }
}
