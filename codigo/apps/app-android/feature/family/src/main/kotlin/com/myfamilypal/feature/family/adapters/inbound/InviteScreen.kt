package com.myfamilypal.feature.family.adapters.inbound

import androidx.compose.ui.layout.layout
import com.myfamilypal.core.designsystem.theme.cssLineBox
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpAvatar
import com.myfamilypal.core.designsystem.components.MfpAvatarSize
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpBrandLogo
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpEntryScreen
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpLinkedCaption
import com.myfamilypal.core.designsystem.components.MfpSnackbarHost
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.family.R
import com.myfamilypal.feature.family.domain.InvitePreview
import com.myfamilypal.feature.family.domain.InviteType

/**
 * Accept invite from the link (RF-IDF-CONVITE-004 and -009 to -014), entry screen like the AceitarConvite prototype:
 * logo on top, the invite in the middle (avatars, overline, title and text centered) and the actions at the bottom.
 * Expired, used, cancelled and unknown look the same; whoever is already in another family must leave first.
 */
@Composable
fun InviteRoute(token: String, accepts: Boolean = false, viewModel: InviteViewModel = hiltViewModel()) {
    LaunchedEffect(token) { viewModel.load(token, accepts) }
    val withPassword by viewModel.passwordAvailable.collectAsStateWithLifecycle()
    val state by viewModel.state.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val error by viewModel.actionError.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    val confirm = rememberConfirm()
    val navigator = LocalMfpNavigator.current
    CollectEffects(viewModel.effect, snackbar)
    // The question names the family of who was signed in: it goes with the notice that asked it.
    LaunchedEffect(state) { if (state !is InviteViewModel.State.OtherFamily) confirm.value = null }
    val full = Modifier.fillMaxWidth()
    val goHome = { navigator.reset(MfpRoute.Home) }

    @Composable
    fun Frame(loading: Boolean = false, middle: @Composable ColumnScope.() -> Unit, actions: (@Composable ColumnScope.() -> Unit)?) = MfpEntryScreen(
        top = { MfpBrandLogo() },
        middle = middle,
        bottom = actions,
        overlay = {
            if (loading) {
                LinearProgressIndicator(
                    Modifier.fillMaxWidth().height(4.dp).align(Alignment.TopCenter),
                    color = MfpTheme.colors.progressFill,
                    trackColor = MfpTheme.colors.progressTrack,
                    strokeCap = StrokeCap.Butt,
                    gapSize = 0.dp,
                )
            }
            MfpSnackbarHost(snackbar, Modifier.align(Alignment.BottomCenter))
        },
    )

    @Composable
    fun Outcome(icon: ImageVector, title: String, body: String, tone: MfpTone = MfpTone.Neutral, actions: @Composable ColumnScope.() -> Unit) =
        Frame(middle = { MfpEmptyState(title, body = body, icon = icon, tone = tone, contentPadding = PaddingValues(vertical = 24.dp)) }, actions = actions)

    when (val s = state) {
        InviteViewModel.State.Loading -> Frame(loading = true, middle = {}, actions = null)
        InviteViewModel.State.NetworkError -> Outcome(MfpGlyphs.WifiOff, stringResource(R.string.accept_network_title), stringResource(R.string.accept_network_body)) {
            MfpButton(stringResource(R.string.common_retry), viewModel::refresh, full, large = true)
        }
        InviteViewModel.State.Unavailable -> Outcome(MfpGlyphs.LinkOff, stringResource(R.string.accept_unavailable_title), stringResource(R.string.accept_unavailable_body), MfpTone.Danger) {
            MfpButton(stringResource(R.string.accept_go_to_app), goHome, full, MfpButtonStyle.Outline, large = true)
        }
        InviteViewModel.State.AlreadyMember -> Outcome(MfpGlyphs.Check, stringResource(R.string.accept_already_title), stringResource(R.string.accept_already_body), MfpTone.Success) {
            MfpButton(stringResource(R.string.accept_go_home), goHome, full, large = true)
        }
        is InviteViewModel.State.LinkInFamily -> Outcome(MfpGlyphs.PersonOff, stringResource(R.string.accept_link_in_family_title), stringResource(R.string.accept_link_in_family_body, s.preview.invitedName)) {
            MfpButton(stringResource(R.string.accept_other_account), viewModel::signInWithOtherAccount, full, MfpButtonStyle.Google, large = true)
            MfpButton(stringResource(R.string.accept_go_to_app), goHome, full, MfpButtonStyle.Text)
        }
        is InviteViewModel.State.SignedOut -> Frame(
            middle = { Intro(s.preview) },
            actions = {
                MfpButton(stringResource(if (s.preview.type == InviteType.Link) R.string.accept_sign_in_and_link else R.string.accept_sign_in_and_accept), viewModel::signInAndAccept, full, MfpButtonStyle.Google, large = true)
                if (withPassword) {
                    MfpButton(
                        stringResource(R.string.password_invite_accept),
                        { navigator.navigate(MfpRoute.InviteSignIn(token, s.preview.inviterFirstName)) },
                        full,
                        MfpButtonStyle.Outline,
                        large = true,
                    )
                }
                Legal(viewModel)
            },
        )
        is InviteViewModel.State.Ready -> Frame(
            middle = {
                Intro(s.preview)
                ErrorBanner(error)
            },
            actions = {
                MfpButton(stringResource(if (s.preview.type == InviteType.Link) R.string.accept_link else R.string.accept_accept), viewModel::accept, full, busy = busy, large = true)
                if (!s.registered) Legal(viewModel)
            },
        )
        is InviteViewModel.State.OtherFamily -> {
            val current = s.data.family.name
            val inviter = s.preview.inviterFirstName
            if (s.blocked) {
                Frame(
                    middle = {
                        Intro(s.preview)
                        MfpBanner(stringResource(R.string.accept_blocked_body, current), tone = MfpTone.Warning, title = stringResource(R.string.accept_blocked_title))
                    },
                    actions = {
                        MfpButton(stringResource(R.string.accept_open_members), { navigator.reset(MfpRoute.Family) }, full, MfpButtonStyle.Secondary, large = true)
                        MfpButton(stringResource(R.string.accept_keep), goHome, full, MfpButtonStyle.Outline, large = true)
                    },
                )
            } else {
                val spec = if (s.onlyAdult) {
                    Confirm(
                        stringResource(R.string.accept_switch_only_title, current), stringResource(R.string.accept_switch_only_confirm, current), viewModel::switchAndAccept,
                        items = listOf(stringResource(R.string.accept_switch_only_item1, current), stringResource(R.string.accept_switch_only_item2), stringResource(R.string.accept_switch_item3, inviter, s.preview.invitedName)),
                        dismiss = stringResource(R.string.common_back), icon = MfpGlyphs.Leave,
                    )
                } else {
                    Confirm(
                        stringResource(R.string.accept_switch_title, current, inviter), stringResource(R.string.accept_switch_confirm), viewModel::switchAndAccept,
                        items = listOf(stringResource(R.string.accept_switch_item1, current), stringResource(R.string.accept_switch_item2, current), stringResource(R.string.accept_switch_item3, inviter, s.preview.invitedName)),
                        dismiss = stringResource(R.string.common_back), icon = MfpGlyphs.Leave,
                    )
                }
                Frame(
                    middle = {
                        Intro(s.preview)
                        MfpBanner(stringResource(R.string.accept_other_body), tone = MfpTone.Warning, title = stringResource(R.string.accept_other_title, current))
                        ErrorBanner(error)
                    },
                    actions = {
                        MfpButton(stringResource(R.string.accept_switch), { confirm.value = spec }, full, MfpButtonStyle.Danger, busy = busy, large = true)
                        MfpButton(stringResource(R.string.accept_keep), goHome, full, MfpButtonStyle.Outline, large = true)
                    },
                )
            }
        }
    }
    ConfirmHost(confirm, busy)
}

/** accept-hero: avatars (xl, 22 % overlapped, 3 dp ring in `bg-app`), overline, title (Fraunces 30) and text, centered. */
@Composable
private fun Intro(preview: InvitePreview.Valid) {
    val link = preview.type == InviteType.Link
    val c = MfpTheme.colors
    Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(20.dp)) {
        // The 3 dp ring is a box-shadow in the prototype (mfp-avatar-stack, 72 tall): it takes no room in the column.
        Row(
            Modifier.clearAndSetSemantics {}.layout { measurable, constraints ->
                val ring = 3.dp.roundToPx()
                val p = measurable.measure(constraints)
                layout(p.width, (p.height - 2 * ring).coerceAtLeast(0)) { p.place(0, -ring) }
            },
            horizontalArrangement = Arrangement.spacedBy((-(72 * 0.22f) - 6).dp),
        ) {
            Box(Modifier.background(c.bgApp, CircleShape).padding(3.dp)) { MfpAvatar(preview.inviterFirstName, size = MfpAvatarSize.XLarge) }
            Box(Modifier.background(c.bgApp, CircleShape).padding(3.dp)) {
                MfpAvatar(preview.invitedName, size = MfpAvatarSize.XLarge, tone = if (link) 4 else 1, placeholder = !link)
            }
        }
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                stringResource(if (link) R.string.accept_link_overline else R.string.accept_overline, preview.inviterFirstName),
                style = MaterialTheme.typography.labelLarge,
                color = c.textSecondary,
                textAlign = TextAlign.Center,
            )
            Text(
                stringResource(if (link) R.string.accept_link_title else R.string.accept_title, if (link) preview.invitedName else preview.inviterFirstName),
                Modifier.padding(top = 6.dp).semantics { heading() }.cssLineBox(34.5.sp),
                style = MaterialTheme.typography.headlineLarge.copy(fontSize = 30.sp, lineHeight = 34.5.sp),
                textAlign = TextAlign.Center,
            )
            val lead = if (link) stringResource(R.string.accept_link_lead, preview.inviterFirstName, preview.invitedName) else stringResource(R.string.accept_lead, preview.invitedName)
            Text(
                boldName(lead, preview.invitedName, c.textPrimary),
                Modifier.padding(top = 12.dp),
                style = MaterialTheme.typography.bodyLarge,
                color = c.textSecondary,
                textAlign = TextAlign.Center,
            )
        }
    }
}

/** The invitee's name in bold and `text-primary` inside the text (like the prototype's `<strong>`). */
private fun boldName(text: String, name: String, color: Color): AnnotatedString = buildAnnotatedString {
    append(text)
    val start = text.indexOf(name)
    if (name.isNotEmpty() && start >= 0) addStyle(SpanStyle(fontWeight = FontWeight.Bold, color = color), start, start + name.length)
}

@Composable
private fun Legal(viewModel: InviteViewModel) {
    val uriHandler = LocalUriHandler.current
    MfpLinkedCaption(
        stringResource(R.string.accept_legal),
        listOf(
            stringResource(R.string.accept_terms_link) to { uriHandler.openUri(viewModel.termsUrl) },
            stringResource(R.string.accept_policy_link) to { uriHandler.openUri(viewModel.policyUrl) },
        ),
    )
}
