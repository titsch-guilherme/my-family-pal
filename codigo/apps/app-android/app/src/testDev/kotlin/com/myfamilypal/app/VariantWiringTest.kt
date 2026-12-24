package com.myfamilypal.app

import com.myfamilypal.app.di.LiveModule
import com.myfamilypal.core.navigation.MfpDestination
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** Variante dev (ADR-0051): login real no Cognito de dev, API de dev e só o que está implementado na navegação. */
class VariantWiringTest {
    @Test
    fun `dev aponta para o Cognito e a API de dev`() {
        assertEquals("https://mfp-dev-auth.auth.us-east-1.amazoncognito.com", BuildConfig.AUTH_DOMAIN)
        assertTrue(BuildConfig.AUTH_CLIENT_ID.isNotEmpty())
        assertEquals("com.myfamilypal.app.dev:/oauth2redirect", BuildConfig.AUTH_REDIRECT_URI)
        assertTrue(BuildConfig.API_BASE_URL.startsWith("https://dev.my-family-pal.com") || BuildConfig.API_BASE_URL.startsWith("http://"))
    }

    @Test
    fun `dev esconde o que ainda não tem serviço`() {
        assertEquals(setOf(MfpDestination.Home, MfpDestination.Nutrition, MfpDestination.Health, MfpDestination.Family), LiveModule.provideAvailableDestinations().destinations)
    }

    @Test
    fun `nenhuma classe simulada no classpath de dev`() {
        val fakes = listOf(
            "com.myfamilypal.core.auth.fake.InMemorySessionProvider",
            "com.myfamilypal.feature.account.fake.FakeAccountGateway",
            "com.myfamilypal.feature.family.fake.FakeFamilyGateway",
            "com.myfamilypal.feature.home.fake.FakeHomeGateway",
            "com.myfamilypal.feature.home.fake.InMemoryHomeStore",
        )
        fakes.forEach { name -> assertTrue("$name está no classpath de dev", runCatching { Class.forName(name) }.isFailure) }
    }

    @Test
    fun `(RF-IDF-TESTE-002) dev tem o fluxo de senha de conta de teste e o toggle do Remote Config`() {
        val config = com.myfamilypal.core.auth.CognitoConfig(BuildConfig.AUTH_DOMAIN, "client", BuildConfig.AUTH_REDIRECT_URI)
        assertTrue(com.myfamilypal.app.di.VariantTestSignIn.passwordApi(config) != null)
        assertEquals("auth_password_sign_in_ui_enabled", com.myfamilypal.app.di.VariantTestSignIn.TOGGLE)
        assertTrue(runCatching { Class.forName("com.google.firebase.remoteconfig.FirebaseRemoteConfig") }.isSuccess)
    }
}
