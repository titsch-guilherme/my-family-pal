package com.myfamilypal.core.auth

/** What the current password said about who the person is. */
enum class PasswordConfirmation {
    /** The session is as recent as the service asks for. */
    Confirmed,
    Wrong,
    TooManyAttempts,

    /** The account cannot sign in, or the password is of another one: the session goes on and nothing is deleted. */
    Refused,

    /** No network, or no answer about the password. */
    Failed,
}

/** The current password being asked before a destructive action; [problem] is about the last one sent. */
data class PasswordPrompt(val withGoogleToo: Boolean, val problem: PasswordConfirmation? = null, val busy: Boolean = false)

/**
 * How the own account confirms who it is before "Excluir conta" (RN-IDF-SENHA-014, DIV-2194): with the current password,
 * with Google, or with either one. While the password sign-in is off, only Google is left.
 */
class Reauthentication(
    private val session: SessionProvider,
    private val passwords: PasswordLogin = NoPasswordLogin,
    /** Where "Esqueci minha senha" goes: the page of the web app, while this app has no screen for it (RF-IDF-SENHA-004). */
    val forgotPasswordUrl: String = "",
) {
    /** What to ask of an account with a password; `null` when it is Google that confirms. */
    fun passwordPrompt(): PasswordPrompt? {
        val account = session.session.value ?: return null
        return if (account.hasPassword && passwords.available.value) PasswordPrompt(withGoogleToo = account.hasGoogle) else null
    }

    suspend fun confirm(password: String): PasswordConfirmation = passwords.confirmPassword(password)

    suspend fun withGoogle(): SignInOutcome = session.reauthenticate()
}
