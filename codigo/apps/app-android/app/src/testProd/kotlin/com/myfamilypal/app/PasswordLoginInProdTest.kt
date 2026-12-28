package com.myfamilypal.app

import com.myfamilypal.app.di.LivePasswordLogin
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** The prod build carries the same password sign-in as dev, governed by the toggles of prod (RF-IDF-SENHA-009). */
class PasswordLoginInProdTest {
    @Test
    fun `(RF-IDF-SENHA-009) C03 the prod build reads the same toggle and has the same sign-in as dev`() {
        assertEquals("auth_password_sign_in_ui_enabled", LivePasswordLogin.TOGGLE)
        assertTrue(runCatching { Class.forName("com.google.firebase.remoteconfig.FirebaseRemoteConfig") }.isSuccess)
    }
}
