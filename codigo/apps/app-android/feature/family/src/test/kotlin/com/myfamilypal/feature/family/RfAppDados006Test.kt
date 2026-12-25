package com.myfamilypal.feature.family

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.family.adapters.inbound.AddMemberRoute
import com.myfamilypal.feature.family.adapters.inbound.AddMemberViewModel
import com.myfamilypal.feature.family.adapters.inbound.FamilyBaseViewModel
import com.myfamilypal.feature.family.adapters.inbound.FamilyData
import com.myfamilypal.feature.family.adapters.inbound.FamilyRoute
import com.myfamilypal.feature.family.adapters.inbound.FamilyViewModel
import com.myfamilypal.feature.family.adapters.inbound.Load
import com.myfamilypal.feature.family.adapters.inbound.loadFamily
import com.myfamilypal.feature.family.application.FamilyUseCases
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.family.domain.MemberItem
import com.myfamilypal.feature.family.domain.MemberKind
import com.myfamilypal.feature.family.domain.MemberStatus
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.shadows.ShadowLooper
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertTrue

/**
 * RF-APP-DADOS-006 C02 on Família (RN-APP-DADOS-008, FL-APP-DADOS-03): a member just added shows on the way back, in
 * its place after the others, even while the read model does not have it yet; the list stops reading once a read
 * brings it. Unit level on the list's data and the ViewModels; mockado with the Compose screen and the in-memory
 * gateway, in pt-BR, compact.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class RfAppDados006Test {
    @get:Rule val compose = createComposeRule()

    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) = Unit
        override fun back() = Unit
    }

    /** The in-memory service whose member list can lag behind the commands (the projection of the real service). */
    private class Lagging(private val inner: FamilyGateway, private val known: Set<String>) : FamilyGateway by inner {
        var lag = true
        override suspend fun listMembers(familyId: String): MfpResult<List<MemberItem>> =
            inner.listMembers(familyId).map { list -> if (lag) list.filter { it.memberId in known } else list }
    }

    private fun lagging(w: World) = Lagging(w.gateway, w.family().members.map { it.memberId }.toSet())

    private fun names(vm: FamilyViewModel) = assertIs<Load.Ready<FamilyData>>(vm.state.value).value.members.map { it.displayName }

    private fun count(text: String) = compose.onAllNodesWithText(text, substring = true).fetchSemanticsNodes().size

    /** Adds the dependent "Bia" through the Adicionar membro form, with the same service. */
    private fun addBia(useCases: FamilyUseCases) {
        val add = AddMemberViewModel(useCases, testConfig)
        add.setName("Bia")
        add.setDependent(true)
        add.submit()
    }

    @Test
    fun `(RF-APP-DADOS-006) C02 A lista ja tinha itens - Bia joins the list after the others while the read is behind`() {
        val w = World()
        val g = lagging(w)
        val useCases = FamilyUseCases(g)
        val list = FamilyViewModel(useCases, w.data)
        compose.waitForIdle()
        val before = names(list)
        addBia(useCases)
        compose.waitForIdle()
        list.refreshOnReturn()
        compose.waitForIdle()
        assertEquals(before + "Bia", names(list), "the others in their places, Bia after them")
        val bia = assertIs<Load.Ready<FamilyData>>(list.state.value).value.members.last()
        assertEquals(MemberKind.Dependent, bia.kind)
        assertEquals(MemberStatus.Active, bia.status)
        // The read catches up: Bia once, from the read, and nothing more to wait for.
        g.lag = false
        list.userRefresh()
        compose.waitForIdle()
        assertEquals(before + "Bia", names(list))
        assertFalse(FamilyBaseViewModel.isAddedPending(bia.memberId))
    }

    @Test
    fun `(RF-APP-DADOS-006) C02 A lista ja tinha itens - an invited adult shows as pending on the way back`() {
        val w = World()
        val g = lagging(w)
        val useCases = FamilyUseCases(g)
        val list = FamilyViewModel(useCases, w.data)
        compose.waitForIdle()
        val add = AddMemberViewModel(useCases, testConfig)
        add.setName("Rafa")
        add.submit()
        compose.waitForIdle()
        list.refreshOnReturn()
        compose.waitForIdle()
        val data = assertIs<Load.Ready<FamilyData>>(list.state.value).value
        val rafa = data.members.last()
        assertEquals("Rafa", rafa.displayName)
        assertEquals(MemberStatus.Pending, rafa.status)
        assertTrue(data.invites.any { it.targetMemberId == rafa.memberId }, "with its invite")
    }

    @Test
    fun `(RF-APP-DADOS-006) C02 A lista ja tinha itens - what was saved leaves after 60 s without the read`() {
        val w = World()
        val data = runBlocking { assertIs<MfpResult.Success<FamilyData>>(w.useCases.loadFamily()).value }
        FamilyBaseViewModel.rememberAdded(MemberItem("m-bia", "Bia", MemberKind.Dependent, null, MemberStatus.Active, isGuardianOf = true), null)
        assertEquals("Bia", FamilyBaseViewModel.withAdded(data, 0L).members.last().displayName)
        assertEquals("Bia", FamilyBaseViewModel.withAdded(data, FamilyBaseViewModel.SAVED_MEMBER_MS).members.last().displayName)
        assertEquals(data.members, FamilyBaseViewModel.withAdded(data, FamilyBaseViewModel.SAVED_MEMBER_MS + 1).members)
        assertFalse(FamilyBaseViewModel.isAddedPending("m-bia"))
    }

    @Test
    fun `(RF-APP-DADOS-006) C02 A lista ja tinha itens - the Familia screen shows Bia on the way back`() {
        val w = World()
        val g = lagging(w)
        val useCases = FamilyUseCases(g)
        val list = FamilyViewModel(useCases, w.data)
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides navigator) { MfpTheme { FamilyRoute(list) } }
        }
        compose.waitForIdle()
        val shownBefore = count("Marina")
        assertTrue(shownBefore > 0)
        assertEquals(0, count("Bia"))
        compose.runOnIdle { addBia(useCases) }
        compose.waitForIdle()
        compose.runOnIdle { list.refreshOnReturn() }
        compose.waitForIdle()
        assertTrue(count("Bia") > 0, "Bia on the list")
        assertEquals(shownBefore, count("Marina"), "the others stay")
    }

    /** DIV-1183: the notice stayed on the form, without the name, and held the way back until it went away. */
    @Test
    fun `(RF-APP-DADOS-006) C02 A lista ja tinha itens - the invite notice shows on Familia, with the name, and the form closes at once`() {
        val w = World()
        val list = FamilyViewModel(w.useCases, w.data)
        val add = AddMemberViewModel(w.useCases, testConfig)
        var adding by mutableStateOf(true)
        val leaves = object : MfpNavigator {
            override fun navigate(route: MfpRoute) = Unit
            override fun back() { adding = false }
        }
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides leaves) { MfpTheme { if (adding) AddMemberRoute(add) else FamilyRoute(list) } }
        }
        compose.waitForIdle()
        compose.mainClock.autoAdvance = false
        compose.runOnUiThread { add.setName("Rafa"); add.submit() }
        // Under a second: the notice itself stays for 4 s.
        repeat(10) { compose.mainClock.advanceTimeBy(50); ShadowLooper.idleMainLooper() }
        assertFalse(adding, "the form closed")
        assertEquals(1, count("Convite pronto para Rafa."))
        assertTrue(count("Marina") > 0, "over the list")
    }
}
