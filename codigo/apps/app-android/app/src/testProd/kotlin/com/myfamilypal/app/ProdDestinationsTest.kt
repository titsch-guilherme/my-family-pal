package com.myfamilypal.app

import com.myfamilypal.app.di.LiveModule
import com.myfamilypal.core.navigation.MfpDestination
import org.junit.Assert.assertEquals
import org.junit.Test

class ProdDestinationsTest {
    @Test
    fun `prod mostra os cinco módulos lançados, a Alimentação e o Assistente incluídos (DEC-2010, DEC-2790)`() {
        val shown = setOf(MfpDestination.Home, MfpDestination.Nutrition, MfpDestination.Assistant, MfpDestination.Health, MfpDestination.Family)
        assertEquals(shown, LiveModule.provideAvailableDestinations().destinations)
    }

    @Test
    fun `em prod a API e o assistente respondem no mesmo endereço`() {
        val config = com.myfamilypal.app.di.AppModule.provideAppConfig()
        assertEquals("https://my-family-pal.com", config.baseUrl)
        assertEquals(config.baseUrl, config.agentBaseUrl)
    }
}
