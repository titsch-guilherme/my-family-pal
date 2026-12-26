package com.myfamilypal.feature.family

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.DestinationBadge
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.navigation.MfpDestinationBadges
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.family.adapters.inbound.FamilyBadgePublisher
import com.myfamilypal.feature.family.adapters.inbound.FamilyRoute
import com.myfamilypal.feature.family.adapters.inbound.FamilyViewModel
import com.myfamilypal.feature.family.adapters.inbound.loadFamily
import com.myfamilypal.feature.family.adapters.inbound.toSnapshot
import com.myfamilypal.feature.family.application.FamilyUseCases
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.family.domain.FamilyRules
import com.myfamilypal.feature.family.domain.InviteState
import com.myfamilypal.feature.family.domain.InviteType
import com.myfamilypal.feature.family.domain.PendingInvite
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.runBlocking
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config

/** The Family module publishes the badge of failed invites (00-compartilhado, RF-APP-NAV-006; `:app` draws it). */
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
    fun `(RF-APP-NAV-006) C01 an expired invite lights up the Family badge with the number and the screen reader text`() {
        open(World())
        assertEquals(DestinationBadge(1, "1 convite falhou"), MfpDestinationBadges.badges.value[MfpDestination.Family])
        assertEquals(2, FamilyRules.failedInviteCount(listOf(invite(InviteState.Expired), invite(InviteState.Expired), invite(InviteState.Open)), isAdmin = true))
    }

    // cr01 CMP-007: the badge must not wait for the visit to Family that it is there to save.
    @Test
    fun `(RF-APP-NAV-006) C01 entering the app lights the Family badge without opening Family, and signing out clears it`() {
        val scope = CoroutineScope(Dispatchers.Unconfined)
        val w = World()
        val publisher = FamilyBadgePublisher(w.gateway, RuntimeEnvironment.getApplication(), w.snapshots, scope)
        publisher.onSession(signedIn = true)
        assertEquals(DestinationBadge(1, "1 convite falhou"), MfpDestinationBadges.badges.value[MfpDestination.Family])
        publisher.onSession(signedIn = false)
        assertNull(MfpDestinationBadges.badges.value[MfpDestination.Family])
        // A member without the admin role gets no badge.
        FamilyBadgePublisher(World("u-marina").gateway, RuntimeEnvironment.getApplication(), MemorySnapshots(), scope).onSession(signedIn = true)
        assertNull(MfpDestinationBadges.badges.value[MfpDestination.Family])
    }

    @Test
    fun `(RF-IDF-AUTH-006) entering the app keeps that the person is in a family, unless they left it or have new terms (DIV-2210)`() {
        val scope = CoroutineScope(Dispatchers.Unconfined)
        val w = World()
        val me = runBlocking { assertNotNull((w.gateway.getMyContext() as MfpResult.Success).value) }
        val outdated = me.copy(termsAcceptedVersion = "terms-0.1+privacy-0.1", currentTermsVersion = "terms-0.2+privacy-0.2")
        for ((context, kept) in listOf(me to true, null to false, me.copy(family = null) to false, outdated to false)) {
            val gateway = object : FamilyGateway by w.gateway {
                override suspend fun getMyContext() = MfpResult.Success(context)
            }
            val family = runBlocking { (w.useCases.loadFamily() as MfpResult.Success).value }.toSnapshot(emptyMap(), World.NOW.toEpochMilli())
            val snapshots = MemorySnapshots(family).apply { marked = !kept }
            FamilyBadgePublisher(gateway, RuntimeEnvironment.getApplication(), snapshots, scope).onSession(signedIn = true)
            assertEquals(kept, snapshots.marked, "$context")
            // New terms take only the mark: the family stays stored, as on the iPhone.
            assertEquals(context?.family != null, snapshots.value != null, "$context")
        }
        // Without an answer, what was known stays.
        val offline = object : FamilyGateway by w.gateway {
            override suspend fun getMyContext() = MfpResult.Failure(MfpError.Network())
        }
        val snapshots = MemorySnapshots().apply { marked = true }
        FamilyBadgePublisher(offline, RuntimeEnvironment.getApplication(), snapshots, scope).onSession(signedIn = true)
        assertTrue(snapshots.marked)
    }

    @Test
    fun `(RF-APP-NAV-006) C02 an open invite and a non-admin get no badge`() {
        assertEquals(0, FamilyRules.failedInviteCount(listOf(invite(InviteState.Open)), isAdmin = true))
        open(World("u-marina"))
        assertNull(MfpDestinationBadges.badges.value[MfpDestination.Family])
    }

    @Test
    fun `(RF-APP-NAV-006) C03 the badge goes away when the invite is resolved`() {
        val w = World()
        val vm = open(w)
        assertEquals(1, MfpDestinationBadges.badges.value[MfpDestination.Family]?.count)
        w.family().invites.removeAll { it.inviteId == "i-ana" }
        compose.runOnIdle { vm.userRefresh() }
        compose.waitForIdle()
        assertNull(MfpDestinationBadges.badges.value[MfpDestination.Family])
    }
}
