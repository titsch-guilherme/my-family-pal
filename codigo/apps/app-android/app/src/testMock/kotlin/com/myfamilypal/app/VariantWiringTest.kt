package com.myfamilypal.app

import com.myfamilypal.app.di.MockModule
import com.myfamilypal.core.navigation.AvailableDestinations
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** Variante mock (ADR-0051): sem Cognito, todos os destinos dos protótipos, adaptadores em memória. */
class VariantWiringTest {
    @Test
    fun `mock não fala com o Cognito e mostra todos os destinos`() {
        assertTrue(BuildConfig.AUTH_DOMAIN.isEmpty())
        assertEquals(AvailableDestinations.All, MockModule.provideAvailableDestinations())
    }
}
