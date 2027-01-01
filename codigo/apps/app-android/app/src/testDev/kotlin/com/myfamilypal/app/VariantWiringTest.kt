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
    fun `o assistente de dev tem origem própria, e acompanha a API quando ela é trocada`() {
        val expected = if (BuildConfig.API_BASE_URL == "https://dev.my-family-pal.com") "https://186k4xd9p6.execute-api.us-east-1.amazonaws.com" else BuildConfig.API_BASE_URL
        assertEquals(expected, BuildConfig.AGENT_BASE_URL)
        assertEquals(BuildConfig.AGENT_BASE_URL, com.myfamilypal.app.di.AppModule.provideAppConfig().agentBaseUrl)
    }

    @Test
    fun `dev mostra os cinco módulos lançados, o Assistente incluído (DEC-2671), e nada além deles`() {
        val shown = setOf(MfpDestination.Home, MfpDestination.Nutrition, MfpDestination.Assistant, MfpDestination.Health, MfpDestination.Family)
        assertEquals(shown, LiveModule.provideAvailableDestinations().destinations)
    }

    @Test
    fun `nenhuma classe simulada no classpath de dev`() {
        val fakes = listOf(
            "com.myfamilypal.core.auth.fake.InMemorySessionProvider",
            "com.myfamilypal.feature.assistant.fake.PrototypeConversations",
            "com.myfamilypal.feature.account.fake.FakeAccountGateway",
            "com.myfamilypal.feature.family.fake.FakeFamilyGateway",
            "com.myfamilypal.feature.home.fake.FakeHomeGateway",
            "com.myfamilypal.feature.home.fake.InMemoryHomeStore",
        )
        fakes.forEach { name -> assertTrue("$name está no classpath de dev", runCatching { Class.forName(name) }.isFailure) }
    }

    @Test
    fun `(RF-IDF-SENHA-009) C03 dev lê o toggle do login por senha no Remote Config`() {
        assertEquals("auth_password_sign_in_ui_enabled", com.myfamilypal.app.di.LivePasswordLogin.TOGGLE)
        assertTrue(runCatching { Class.forName("com.google.firebase.remoteconfig.FirebaseRemoteConfig") }.isSuccess)
    }
}
