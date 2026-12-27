package com.myfamilypal.feature.account.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.background
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.autofill.ContentType
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.auth.PasswordRefusal
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCheckbox
import com.myfamilypal.core.designsystem.components.MfpEntryScreen
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpIconButtonStyle
import com.myfamilypal.core.designsystem.components.MfpIcons
import com.myfamilypal.core.designsystem.components.MfpLink
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpLinkedText
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.AppLanguage
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.account.R
import com.myfamilypal.feature.account.application.PasswordNotice
import com.myfamilypal.feature.account.domain.PasswordProblem
import com.myfamilypal.feature.account.domain.PasswordRules
import kotlinx.coroutines.delay

// E-mail and password (LoginComSenha, CriarConta, CodigoEmail and EsqueciSenha of the approved design; RF-IDF-SENHA-001 to -006).

/** The e-mail is what the password manager keeps as the user name. */
internal val EmailAutofill = ContentType.Username + ContentType.EmailAddress

/** Back button, title and introduction on top, the form below and the actions at the bottom. */
@Composable
private fun PasswordFrame(title: String, intro: String, actions: @Composable ColumnScope.() -> Unit, form: @Composable ColumnScope.() -> Unit) {
    val navigator = LocalMfpNavigator.current
    MfpEntryScreen(
        top = {
            MfpIconButton(MfpIcons.ChevronLeft, stringResource(R.string.common_back), navigator::back, style = MfpIconButtonStyle.Outline)
            EntryHeading(overline = null, title = title, lead = intro)
            // The form is 20 dp further from the introduction than the gap of the column.
            Column(Modifier.padding(top = 20.dp), verticalArrangement = Arrangement.spacedBy(16.dp), content = form)
        },
        bottom = actions,
    )
}

/** Too many attempts (RF-IDF-SENHA-006 C05), dev only for guests, or `failed` for what the person cannot fix on the form. */
@Composable
private fun ProblemBanner(problem: PasswordProblem, failed: String) = when (problem) {
    PasswordProblem.TooManyAttempts -> MfpBanner(stringResource(R.string.password_too_many), tone = MfpTone.Warning, icon = MfpGlyphs.Lock)
    PasswordProblem.NotInvited -> MfpBanner(stringResource(R.string.password_dev_restricted), tone = MfpTone.Warning, title = stringResource(R.string.intro_restricted_title), icon = MfpGlyphs.Lock)
    else -> MfpBanner(failed, tone = MfpTone.Danger)
}

@Composable
private fun passwordError(problem: PasswordProblem?): String? = when (problem) {
    PasswordProblem.PasswordLength -> stringResource(R.string.password_password_length)
    PasswordProblem.PasswordEqualsEmail -> stringResource(R.string.password_password_equals_email)
    PasswordProblem.PasswordCommon -> stringResource(R.string.password_password_common)
    else -> null
}

/** Whether the size is right while the person types, without a strength meter (RF-IDF-SENHA-005 C05). */
@Composable
private fun passwordHint(password: String): String {
    val length = PasswordRules.length(password)
    return when {
        length == 0 -> stringResource(R.string.password_password_help)
        length < PasswordRules.MIN -> stringResource(R.string.password_length_missing, (PasswordRules.MIN - length).toString())
        length > PasswordRules.MAX -> stringResource(R.string.password_password_length)
        else -> stringResource(R.string.password_length_ok)
    }
}

@Composable
private fun EmailField(value: String, onValue: (String) -> Unit, error: String? = null, enabled: Boolean = true, onSubmit: (() -> Unit)? = null) = MfpField(
    stringResource(R.string.password_email),
    value,
    onValue,
    kind = MfpFieldKind.Email,
    error = error,
    enabled = enabled,
    imeAction = if (onSubmit != null) ImeAction.Done else ImeAction.Next,
    onSubmit = onSubmit,
    autofill = EmailAutofill,
)

@Composable
private fun PasswordField(
    label: String,
    value: String,
    onValue: (String) -> Unit,
    autofill: ContentType,
    help: String? = null,
    error: String? = null,
    enabled: Boolean = true,
    onSubmit: (() -> Unit)? = null,
) = MfpField(
    label,
    value,
    onValue,
    kind = MfpFieldKind.Password,
    help = help,
    error = error,
    enabled = enabled,
    reveal = stringResource(R.string.password_show_password) to stringResource(R.string.password_hide_password),
    onSubmit = onSubmit,
    autofill = autofill,
)

/** Centered hint with a link at its end ("Ainda não tem conta? Criar conta com e-mail"). */
@Composable
private fun LinkedHint(text: String, link: String, onClick: () -> Unit) = Text(
    mfpLinkedText("$text $link", listOf(link to onClick)),
    Modifier.fillMaxWidth(),
    style = MaterialTheme.typography.bodyMedium.copy(textAlign = TextAlign.Center),
    color = MfpTheme.colors.textSecondary,
)

// ------------------------------------------------------------------------------------------------ Entry screen

/** Answer of the last try with e-mail and password: one message for a wrong password and an unknown e-mail (RF-IDF-SENHA-003 C03). */
@Composable
internal fun PasswordSignInNotice(refusal: PasswordRefusal?, passwordCreated: Boolean) = when {
    refusal == PasswordRefusal.WrongCredentials -> MfpBanner(stringResource(R.string.password_wrong_credentials), tone = MfpTone.Danger)
    refusal == PasswordRefusal.TooManyAttempts -> MfpBanner(stringResource(R.string.password_locked), tone = MfpTone.Warning, icon = MfpGlyphs.Lock)
    passwordCreated -> MfpBanner(stringResource(R.string.password_password_created), tone = MfpTone.Success)
    else -> Unit
}

/** "ou", e-mail and password, and the ways to a new account and to a new password (RF-IDF-SENHA-003). */
@Composable
internal fun PasswordSignInForm(viewModel: IntroViewModel) {
    val busy by viewModel.passwordBusy.collectAsStateWithLifecycle()
    val typed by viewModel.flow.state.collectAsStateWithLifecycle()
    val password by viewModel.password.collectAsStateWithLifecycle()
    val navigator = LocalMfpNavigator.current
    val line = MfpTheme.colors.borderDefault
    // The word between the two ways to sign in says nothing on its own to a screen reader.
    Row(Modifier.fillMaxWidth().clearAndSetSemantics { }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Box(Modifier.weight(1f).height(1.dp).background(line))
        Text(stringResource(R.string.password_or), style = MaterialTheme.typography.bodyMedium, color = MfpTheme.colors.textSecondary)
        Box(Modifier.weight(1f).height(1.dp).background(line))
    }
    EmailField(typed.email, viewModel::setEmail, enabled = !busy)
    PasswordField(
        stringResource(R.string.password_password),
        password,
        viewModel::setPassword,
        ContentType.Password,
        enabled = !busy,
        onSubmit = viewModel::signInWithPassword,
    )
    MfpLink(stringResource(R.string.password_forgot), { viewModel.leaveForm(); navigator.navigate(MfpRoute.PasswordForgot) })
    MfpButton(
        stringResource(if (busy) R.string.password_signing_in else R.string.password_sign_in_with_email),
        viewModel::signInWithPassword,
        Modifier.fillMaxWidth(),
        MfpButtonStyle.Outline,
        enabled = typed.email.isNotBlank() && password.isNotEmpty(),
        busy = busy,
        large = true,
    )
    LinkedHint(stringResource(R.string.password_no_account), stringResource(R.string.password_create_with_email)) {
        viewModel.leaveForm()
        navigator.navigate(MfpRoute.PasswordCreateAccount)
    }
}

// ------------------------------------------------------------------------------------------------ Criar conta

@Composable
fun CreateAccountRoute(viewModel: CreateAccountViewModel = hiltViewModel()) {
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val problem by viewModel.problem.collectAsStateWithLifecycle()
    val typed by viewModel.flow.state.collectAsStateWithLifecycle()
    val form by viewModel.form.collectAsStateWithLifecycle()
    val navigator = LocalMfpNavigator.current
    val uriHandler = LocalUriHandler.current
    val locale = AppLanguage.ofSystem(LocalConfiguration.current.locales[0].toLanguageTag()).tag
    CollectNavigation(viewModel.navigation)
    PasswordFrame(
        title = stringResource(R.string.password_create_title),
        intro = stringResource(R.string.password_create_intro),
        actions = {
            MfpButton(
                stringResource(if (busy) R.string.password_creating else R.string.password_create_account),
                { viewModel.submit(locale) },
                Modifier.fillMaxWidth(),
                enabled = form.accepted,
                busy = busy,
                large = true,
            )
            LinkedHint(stringResource(R.string.password_have_account), stringResource(R.string.password_sign_in), navigator::back)
        },
    ) {
        problem?.takeUnless { it.onField }?.let { ProblemBanner(it, stringResource(R.string.password_create_failed)) }
        MfpField(
            stringResource(R.string.password_name),
            typed.name,
            viewModel::setName,
            error = if (form.missingName) stringResource(R.string.password_name_required) else null,
            maxLength = 60,
            enabled = !busy,
            imeAction = ImeAction.Next,
            autofill = ContentType.PersonFullName,
        )
        EmailField(
            typed.email,
            viewModel::setEmail,
            error = form.emailError?.let { stringResource(if (it == CreateAccountViewModel.EmailError.Missing) R.string.password_email_required else R.string.password_email_invalid) },
            enabled = !busy,
        )
        PasswordField(
            stringResource(R.string.password_password),
            form.password,
            viewModel::setPassword,
            ContentType.NewPassword,
            help = passwordHint(form.password),
            error = passwordError(problem),
            enabled = !busy,
        )
        val terms = stringResource(R.string.terms_terms)
        val policy = stringResource(R.string.terms_policy)
        MfpCheckbox(
            stringResource(R.string.password_accept_terms, terms, policy),
            form.accepted,
            viewModel::setAccepted,
            enabled = !busy,
            links = listOf(terms to { uriHandler.openUri(viewModel.termsUrl) }, policy to { uriHandler.openUri(viewModel.policyUrl) }),
        )
    }
}

// ------------------------------------------------------------------------------------------------ Código

/** The problem of the last answer or, without one, "Enviamos um novo código." */
@Composable
private fun CodeBanner(problem: PasswordProblem?, resent: Boolean, resendRefused: Boolean) {
    when {
        problem?.onField == true -> Unit
        problem != null -> ProblemBanner(problem, stringResource(if (resendRefused) R.string.password_send_failed else R.string.intro_failed))
        resent -> MfpBanner(stringResource(R.string.password_resent), tone = MfpTone.Success, icon = MfpGlyphs.Mail)
    }
}

@Composable
private fun CodeField(viewModel: CodeViewModel, onSubmit: (() -> Unit)? = null) {
    val code by viewModel.code.collectAsStateWithLifecycle()
    val problem by viewModel.problem.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    MfpField(
        stringResource(R.string.password_code),
        code,
        viewModel::setCode,
        kind = MfpFieldKind.Integer,
        help = stringResource(R.string.password_code_help),
        error = when (problem) {
            PasswordProblem.CodeMismatch -> stringResource(R.string.password_code_wrong)
            PasswordProblem.CodeExpired -> stringResource(R.string.password_code_expired)
            else -> null
        },
        enabled = !busy,
        imeAction = if (onSubmit != null) ImeAction.Done else ImeAction.Next,
        onSubmit = onSubmit,
    )
}

/** "Reenviar código", with the time left until it may be used again. */
@Composable
private fun ResendButton(viewModel: CodeViewModel) {
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val resending by viewModel.resending.collectAsStateWithLifecycle()
    val sentAt = viewModel.flow.state.collectAsStateWithLifecycle().value.codeSentAt
    var left by remember(sentAt) { mutableIntStateOf(PasswordRules.resendWait(sentAt, viewModel.flow.now())) }
    LaunchedEffect(sentAt) {
        while (left > 0) {
            delay(1_000)
            left = PasswordRules.resendWait(sentAt, viewModel.flow.now())
        }
    }
    MfpButton(
        if (left > 0) stringResource(R.string.password_resend_in, "${left / 60}:${(left % 60).toString().padStart(2, '0')}") else stringResource(R.string.password_resend),
        viewModel::resend,
        Modifier.fillMaxWidth(),
        MfpButtonStyle.Text,
        enabled = left == 0 && !busy && !resending,
    )
}

@Composable
fun ConfirmEmailRoute(viewModel: ConfirmEmailViewModel = hiltViewModel()) {
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val problem by viewModel.problem.collectAsStateWithLifecycle()
    val resendRefused by viewModel.resendRefused.collectAsStateWithLifecycle()
    val typed by viewModel.flow.state.collectAsStateWithLifecycle()
    CollectNavigation(viewModel.navigation)
    PasswordFrame(
        title = stringResource(R.string.password_confirm_title),
        intro = stringResource(R.string.password_code_sent, typed.email),
        actions = {
            MfpButton(stringResource(if (busy) R.string.password_confirming else R.string.password_confirm), viewModel::submit, Modifier.fillMaxWidth(), busy = busy, large = true)
            ResendButton(viewModel)
        },
    ) {
        CodeBanner(problem, typed.codeResent, resendRefused)
        CodeField(viewModel, onSubmit = viewModel::submit)
    }
}

// ------------------------------------------------------------------------------------------------ Esqueci minha senha

@Composable
fun ForgotPasswordRoute(viewModel: ForgotPasswordViewModel = hiltViewModel()) {
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val problem by viewModel.problem.collectAsStateWithLifecycle()
    val typed by viewModel.flow.state.collectAsStateWithLifecycle()
    val finished by viewModel.finished.collectAsStateWithLifecycle()
    val navigator = LocalMfpNavigator.current
    LaunchedEffect(finished) { if (finished) navigator.back() }
    CollectNavigation(viewModel.navigation)
    PasswordFrame(
        title = stringResource(R.string.password_forgot_title),
        intro = stringResource(R.string.password_forgot_intro),
        actions = {
            MfpButton(stringResource(if (busy) R.string.password_sending else R.string.password_send_code), viewModel::submit, Modifier.fillMaxWidth(), busy = busy, large = true)
        },
    ) {
        val refused = problem
        when {
            refused != null -> if (!refused.onField) ProblemBanner(refused, stringResource(R.string.password_send_failed))
            typed.notice == PasswordNotice.ConfirmedNoMatch -> MfpBanner(stringResource(R.string.password_confirmed_no_match), tone = MfpTone.Info, icon = MfpGlyphs.Lock)
        }
        EmailField(
            typed.email,
            viewModel::setEmail,
            error = if (problem == PasswordProblem.EmailInvalid) stringResource(R.string.password_email_invalid) else null,
            enabled = !busy,
            onSubmit = viewModel::submit,
        )
    }
}

@Composable
fun NewPasswordRoute(viewModel: NewPasswordViewModel = hiltViewModel()) {
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val problem by viewModel.problem.collectAsStateWithLifecycle()
    val resendRefused by viewModel.resendRefused.collectAsStateWithLifecycle()
    val typed by viewModel.flow.state.collectAsStateWithLifecycle()
    val password by viewModel.password.collectAsStateWithLifecycle()
    val finished by viewModel.finished.collectAsStateWithLifecycle()
    val navigator = LocalMfpNavigator.current
    LaunchedEffect(finished) {
        if (finished) {
            // "Esqueci minha senha" is right below this screen.
            navigator.back()
            navigator.back()
        }
    }
    CollectNavigation(viewModel.navigation)
    PasswordFrame(
        title = stringResource(R.string.password_new_password_title),
        intro = stringResource(R.string.password_forgot_sent),
        actions = {
            MfpButton(stringResource(if (busy) R.string.password_saving else R.string.password_save_new_password), viewModel::submit, Modifier.fillMaxWidth(), busy = busy, large = true)
            ResendButton(viewModel)
        },
    ) {
        CodeBanner(problem, typed.codeResent, resendRefused)
        CodeField(viewModel)
        PasswordField(
            stringResource(R.string.password_new_password),
            password,
            viewModel::setPassword,
            ContentType.NewPassword,
            help = passwordHint(password),
            error = passwordError(problem),
            enabled = !busy,
            onSubmit = viewModel::submit,
        )
    }
}

/** Over the own profile, which says that the password changed (RF-IDF-SENHA-007 C03). */
@Composable
fun ChangePasswordRoute(viewModel: ChangePasswordViewModel = hiltViewModel()) {
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val problem by viewModel.problem.collectAsStateWithLifecycle()
    val form by viewModel.form.collectAsStateWithLifecycle()
    val finished by viewModel.finished.collectAsStateWithLifecycle()
    val navigator = LocalMfpNavigator.current
    LaunchedEffect(finished) { if (finished) navigator.back() }
    PasswordFrame(
        title = stringResource(R.string.password_change_title),
        intro = stringResource(R.string.password_change_intro),
        actions = {
            MfpButton(stringResource(if (busy) R.string.password_saving else R.string.password_save), viewModel::submit, Modifier.fillMaxWidth(), busy = busy, large = true)
        },
    ) {
        problem?.takeUnless { it.onField }?.let { ProblemBanner(it, stringResource(R.string.profile_error)) }
        PasswordField(
            stringResource(R.string.password_current_password),
            form.current,
            viewModel::setCurrent,
            ContentType.Password,
            error = stringResource(R.string.password_current_wrong).takeIf { problem == PasswordProblem.CurrentWrong },
            enabled = !busy,
        )
        PasswordField(
            stringResource(R.string.password_new_password),
            form.password,
            viewModel::setPassword,
            ContentType.NewPassword,
            help = passwordHint(form.password),
            error = passwordError(problem),
            enabled = !busy,
            onSubmit = viewModel::submit,
        )
    }
}
