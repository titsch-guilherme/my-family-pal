package com.myfamilypal.feature.family

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.DestinationBadge
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.navigation.MfpDestinationBadges
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.family.adapters.inbound.FamilyRoute
import com.myfamilypal.feature.family.adapters.inbound.FamilyViewModel
import com.myfamilypal.feature.family.application.FamilyUseCases
import com.myfamilypal.feature.family.domain.FamilyRules
import com.myfamilypal.feature.family.domain.InviteState
import com.myfamilypal.feature.family.domain.InviteType
import com.myfamilypal.feature.family.domain.PendingInvite
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals
import kotlin.test.assertNull

/** O módulo Família publica o selo de convites que falharam (00-compartilhado, RF-APP-NAV-006; o `:app` desenha). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class DestinationBadgeTest {
    @get:Rule val compose = createComposeRule()

    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) = Unit
        override fun back() = Unit
    }

    @Before fun clear() = MfpDestinationBadges.publish(MfpDestination.Family, null)

    private fun open(w: World): FamilyViewModel = FamilyViewModel(FamilyUseCases(w.gateway), w.data).also { vm ->
        compose.setContent { CompositionLocalProvider(LocalMfpNavigator provides navigator) { MfpTheme { FamilyRoute(vm) } } }
        compose.waitForIdle()
    }

    private fun invite(state: InviteState) = PendingInvite("i", InviteType.Join, "m", "A", state, "")

    @Test
    fun `(RF-APP-NAV-006) C01 convite expirado acende o selo de Família com o número e o texto do leitor de tela`() {
        open(World())
        assertEquals(DestinationBadge(1, "1 convite falhou"), MfpDestinationBadges.badges.value[MfpDestination.Family])
        assertEquals(2, FamilyRules.failedInviteCount(listOf(invite(InviteState.Expired), invite(InviteState.Expired), invite(InviteState.Open)), isAdmin = true))
    }

    @Test
    fun `(RF-APP-NAV-006) C02 convite em aberto e quem não é administrador não levam selo`() {
        assertEquals(0, FamilyRules.failedInviteCount(listOf(invite(InviteState.Open)), isAdmin = true))
        open(World("u-marina"))
        assertNull(MfpDestinationBadges.badges.value[MfpDestination.Family])
    }

    @Test
    fun `(RF-APP-NAV-006) C03 o selo some quando o convite é resolvido`() {
        val w = World()
        val vm = open(w)
        assertEquals(1, MfpDestinationBadges.badges.value[MfpDestination.Family]?.count)
        w.family().invites.removeAll { it.inviteId == "i-ana" }
        compose.runOnIdle { vm.userRefresh() }
        compose.waitForIdle()
        assertNull(MfpDestinationBadges.badges.value[MfpDestination.Family])
    }
}
