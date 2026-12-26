package com.myfamilypal.feature.account.domain

/** What the service or Cognito said about an account with e-mail and password, for the screen to explain. */
enum class PasswordProblem {
    EmailInvalid,
    PasswordLength,
    PasswordEqualsEmail,
    PasswordCommon,
    CodeMismatch,
    CodeExpired,
    CurrentWrong,
    TooManyAttempts,
    NotInvited,
    Failed;

    /** Told beside the field it is about; the others go in the banner. */
    val onField: Boolean get() = this != TooManyAttempts && this != NotInvited && this != Failed
}

/** Rules of a new password checked before sending (RN-IDF-SENHA-004). The service checks them again, and only it knows the common ones. */
object PasswordRules {
    const val MIN = 10
    const val MAX = 64
    const val CODE_LENGTH = 6

    /** "Reenviar código" waits this long after each code (RN-IDF-SENHA-006). */
    const val RESEND_AFTER_SECONDS = 60

    private val EMAIL = Regex("""^[^\s@]+@[^\s@]+\.[^\s@]+$""")

    /** Characters as the person counts them: an emoji is one, as in the service. */
    fun length(password: String): Int = password.codePointCount(0, password.length)

    fun refusal(password: String, email: String): PasswordProblem? {
        if (length(password) !in MIN..MAX) return PasswordProblem.PasswordLength
        val address = email.trim()
        val same = password.equals(address, ignoreCase = true) || password.equals(address.substringBefore('@'), ignoreCase = true)
        return if (same) PasswordProblem.PasswordEqualsEmail else null
    }

    fun isEmail(value: String): Boolean = EMAIL.matches(value.trim())

    fun isCode(value: String): Boolean = value.length == CODE_LENGTH && value.all { it in '0'..'9' }

    /** Digits only, up to the length of a code: what the field keeps of what was typed or pasted. */
    fun codeOf(typed: String): String = typed.filter { it in '0'..'9' }.take(CODE_LENGTH)

    /** Seconds until another code may be asked for; 0 when it may. */
    fun resendWait(sentAt: Long, now: Long): Int {
        val left = RESEND_AFTER_SECONDS - (now - sentAt) / 1000
        return left.coerceIn(0, RESEND_AFTER_SECONDS.toLong()).toInt()
    }
}

/** Port to the commands of an account with e-mail and password. Each one answers `null` when it was accepted. */
interface PasswordGateway {
    /** Answers the same whether or not there is an account with the e-mail (RN-IDF-SENHA-007). */
    suspend fun signUp(name: String, email: String, password: String, locale: String): PasswordProblem?
    suspend fun resendSignUpCode(email: String): PasswordProblem?
    suspend fun requestPasswordCode(email: String): PasswordProblem?
    suspend fun confirmPasswordReset(email: String, code: String, password: String): PasswordProblem?

    /** Of who is signed in. Ends every session of the account, this one too (RF-IDF-SENHA-007). */
    suspend fun changePassword(current: String, new: String): PasswordProblem?
}

/** Where there is no password sign-in: the mock variant and tests that do not use it. */
object NoPasswordGateway : PasswordGateway {
    override suspend fun signUp(name: String, email: String, password: String, locale: String) = PasswordProblem.Failed
    override suspend fun resendSignUpCode(email: String) = PasswordProblem.Failed
    override suspend fun requestPasswordCode(email: String) = PasswordProblem.Failed
    override suspend fun confirmPasswordReset(email: String, code: String, password: String) = PasswordProblem.Failed
    override suspend fun changePassword(current: String, new: String) = PasswordProblem.Failed
}
