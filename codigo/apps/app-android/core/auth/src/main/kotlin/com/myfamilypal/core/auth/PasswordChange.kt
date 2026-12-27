package com.myfamilypal.core.auth

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/** "Trocar senha" (RF-IDF-SENHA-007), between its screen and the own profile, which are of different modules. */
class PasswordChange(private val session: SessionProvider, private val passwords: PasswordLogin = NoPasswordLogin) {
    /** Only an account with a password may change it (C01 and C02), and only while [signInOn]. */
    val hasPassword: Boolean get() = session.session.value?.hasPassword == true
    val signInOn: StateFlow<Boolean> get() = passwords.available

    private val _changed = MutableStateFlow(false)

    /** Back from the screen with a new password: the profile says so, until it is left (C03). */
    val changed: StateFlow<Boolean> = _changed.asStateFlow()

    fun done() {
        _changed.value = true
    }

    fun seen() {
        _changed.value = false
    }
}
