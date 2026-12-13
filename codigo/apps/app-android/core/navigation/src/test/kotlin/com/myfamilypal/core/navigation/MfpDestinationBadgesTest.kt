package com.myfamilypal.core.navigation

import org.junit.After
import org.junit.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

/** Attention badge (RF-APP-NAV-006, RN-APP-NAV-007): the owning module publishes; the app only draws what is published. */
class MfpDestinationBadgesTest {
    @After fun clear() = MfpDestinationBadges.publish(MfpDestination.Family, null)

    @Test
    fun `RF-APP-NAV-006 C01 falha que exige ação publica o selo com número e texto`() {
        MfpDestinationBadges.publish(MfpDestination.Family, DestinationBadge(1, "1 convite falhou"))
        assertEquals(DestinationBadge(1, "1 convite falhou"), MfpDestinationBadges.badges.value[MfpDestination.Family])
    }

    @Test
    fun `RF-APP-NAV-006 C02 a common update (zero count) gets no badge`() {
        MfpDestinationBadges.publish(MfpDestination.Family, DestinationBadge(0, "nada"))
        assertNull(MfpDestinationBadges.badges.value[MfpDestination.Family])
    }

    @Test
    fun `RF-APP-NAV-006 C03 selo some quando resolvido`() {
        MfpDestinationBadges.publish(MfpDestination.Family, DestinationBadge(1, "1 convite falhou"))
        MfpDestinationBadges.publish(MfpDestination.Family, null)
        assertNull(MfpDestinationBadges.badges.value[MfpDestination.Family])
    }
}
