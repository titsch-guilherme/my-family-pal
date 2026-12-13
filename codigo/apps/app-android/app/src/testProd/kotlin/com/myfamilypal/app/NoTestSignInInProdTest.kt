package com.myfamilypal.app

import com.myfamilypal.app.di.VariantTestSignIn
import com.myfamilypal.core.auth.CognitoConfig
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** prod nunca tem login por e-mail e senha (ADR-0066, RN-IDF-TESTE-006). */
class NoTestSignInInProdTest {
    @Test
    fun `(RF-IDF-TESTE-002) C07 a build de prod não tem o fluxo de senha nem lê o Remote Config`() {
        assertNull(VariantTestSignIn.passwordApi(CognitoConfig("https://auth.example.com", "client", "com.myfamilypal.app:/oauth2redirect")))
        assertTrue(runCatching { Class.forName("com.google.firebase.remoteconfig.FirebaseRemoteConfig") }.isFailure)
    }
}
