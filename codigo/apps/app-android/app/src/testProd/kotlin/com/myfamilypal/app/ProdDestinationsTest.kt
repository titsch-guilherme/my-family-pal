package com.myfamilypal.app

import com.myfamilypal.app.di.LiveModule
import com.myfamilypal.core.navigation.MfpDestination
import org.junit.Assert.assertEquals
import org.junit.Test

class ProdDestinationsTest {
    @Test
    fun `prod esconde a Alimentação e o Assistente até o G0 de cada módulo`() {
        assertEquals(setOf(MfpDestination.Home, MfpDestination.Health, MfpDestination.Family), LiveModule.provideAvailableDestinations().destinations)
    }
}
