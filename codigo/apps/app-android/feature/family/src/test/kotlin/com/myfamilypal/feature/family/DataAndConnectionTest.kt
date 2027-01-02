package com.myfamilypal.feature.family

import android.provider.Settings
import androidx.compose.runtime.Composable
import androidx.test.core.app.ApplicationProvider
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.junit4.StateRestorationTester
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onChildren
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextReplacement
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.designsystem.components.SKELETON_SHINE_TAG
import com.myfamilypal.core.designsystem.components.SKELETON_STILL_TAG
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.feature.family.adapters.inbound.CreateFamilyViewModel
import com.myfamilypal.feature.family.adapters.inbound.DATA_PROGRESS_TAG
import com.myfamilypal.feature.family.adapters.inbound.FamilyRoute
import com.myfamilypal.feature.family.adapters.inbound.FamilyViewModel
import com.myfamilypal.feature.family.adapters.inbound.InviteViewModel
import com.myfamilypal.feature.family.adapters.inbound.MemberRoute
import com.myfamilypal.feature.family.adapters.inbound.MemberViewModel
import com.myfamilypal.feature.family.adapters.inbound.toSnapshot
import com.myfamilypal.feature.family.adapters.outbound.FamilySnapshotStore
import com.myfamilypal.feature.family.adapters.outbound.SnapshotStoredFamily
import com.myfamilypal.feature.family.application.FamilyUseCases
import com.myfamilypal.feature.family.adapters.inbound.loadFamily
import com.myfamilypal.feature.family.domain.ContextReading
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.family.domain.MemberItem
import com.myfamilypal.feature.family.fake.FakeFamilyGateway.FakeState.Companion.PEDRO_TOKEN
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

/**
 * Data and connection on the Family screen and on the profiles (00-compartilhado, RF-APP-DADOS-001 to -004; prototype
 * compartilhado/DadosEConexao), rendered on the JVM with Robolectric in pt-BR, compact.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class DataAndConnectionTest {
    @get:Rule val compose = createComposeRule()

    private val navigated = mutableListOf<MfpRoute>()
    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) {
            navigated += route
        }
        override fun back() = Unit
    }

    /** Gateway of the seed family that counts member fetches and can hold the next one or fail by network. */
    private class Controlled(g: FamilyGateway) : FamilyGateway by g {
        private val inner = g
        var calls = 0
        var hold: CompletableDeferred<Unit>? = null
        var networkDown = false
        override suspend fun listMembers(familyId: String): MfpResult<List<MemberItem>> {
            calls++
            hold?.await()
            return if (networkDown) MfpResult.Failure(MfpError.Network()) else inner.listMembers(familyId)
        }
    }

    private fun show(screen: @Composable () -> Unit) {
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides navigator) { MfpTheme { screen() } }
        }
        compose.waitForIdle()
    }

    private fun count(text: String) = compose.onAllNodesWithText(text, substring = true).fetchSemanticsNodes().size
    private val offlineBanner = Regex("^Sem conexão, mostrando dados de \\d{1,2}:\\d{2}")

    private fun bannerShown() = compose.onAllNodesWithText("Sem conexão, mostrando dados de", substring = true)
        .fetchSemanticsNodes().any { n -> n.config.getOrElseNullable(androidx.compose.ui.semantics.SemanticsProperties.Text) { null }?.any { offlineBanner.containsMatchIn(it.text) } == true }

    private fun family(w: World, gateway: FamilyGateway = w.gateway): FamilyViewModel =
        FamilyViewModel(FamilyUseCases(gateway), w.data).also { vm -> show { FamilyRoute(vm) } }

    // ---------------------------------------------------------------- RF-APP-DADOS-001

    @Test
    fun `(RF-APP-DADOS-001) C01 opens with what is stored and stores what arrived`() {
        val first = World()
        FamilyViewModel(FamilyUseCases(first.gateway), first.data)
        compose.waitForIdle()
        assertNotNull(first.snapshots.value, "a primeira abertura guarda o estado no aparelho")
        // Second launch, already without network: the list comes from the device, without a loading state.
        val again = World().also { it.snapshots.value = first.snapshots.value }
        val g = Controlled(again.gateway).apply { networkDown = true }
        family(again, g)
        assertTrue(count("Marina") > 0, "stored members on screen")
        assertEquals(0, count("Carregando"))
    }

    /** The skeleton waits 300 ms before it shows (RN-APP-DADOS-007). */
    private fun pastDelay() {
        compose.mainClock.advanceTimeBy(400)
        compose.waitForIdle()
    }

    private fun skeleton(tag: String) = compose.onAllNodes(hasTestTag(tag)).fetchSemanticsNodes()

    @Test
    fun `(RF-APP-DADOS-001) C02 Primeira vez no aparelho - the skeleton of the member list until the data arrives`() {
        val w = World()
        val g = Controlled(w.gateway).apply { hold = CompletableDeferred() }
        family(w, g)
        pastDelay()
        val shown = skeleton(SKELETON_SHINE_TAG)
        assertEquals(1, shown.size, "one skeleton, with the shine")
        // Announced once, as one node: the shapes are out of the accessibility tree.
        assertEquals("Carregando membros", shown.single().config[SemanticsProperties.ContentDescription].single())
        assertEquals(LiveRegionMode.Polite, shown.single().config[SemanticsProperties.LiveRegion])
        assertTrue(compose.onAllNodesWithText("Marina", substring = true).fetchSemanticsNodes().isEmpty())
        // The family is known before its members: its name and the action are already there (DadosEConexao · primeiraVez).
        assertTrue(compose.onAllNodesWithText("Família de Guilherme").fetchSemanticsNodes().isNotEmpty())
        assertTrue(compose.onAllNodesWithText("Adicionar membro").fetchSemanticsNodes().isNotEmpty())
        g.hold!!.complete(Unit)
        compose.waitForIdle()
        assertTrue(count("Marina") > 0)
        assertTrue(skeleton(SKELETON_SHINE_TAG).isEmpty(), "the skeleton leaves when the data arrives")
    }

    @Test
    fun `(RF-APP-DADOS-001) C02 Primeira vez no aparelho - the family can be renamed while its members load`() {
        val w = World()
        val g = Controlled(w.gateway).apply { hold = CompletableDeferred() }
        val vm = family(w, g)
        pastDelay()
        compose.onNodeWithContentDescription("Renomear a família").performClick()
        compose.waitForIdle()
        assertTrue(count("Nome da família") > 0, "the dialog opens at once")
        compose.runOnIdle { vm.rename("Os Silva") {} }
        compose.waitForIdle()
        assertEquals("Os Silva", runBlocking { w.family() }.name)
        g.hold!!.complete(Unit)
        compose.mainClock.advanceTimeBy(2_000)
        compose.waitForIdle()
        assertTrue(count("Os Silva") > 0)
    }

    @Test
    fun `(RF-APP-DADOS-001) C02 Primeira vez no aparelho - the rename dialog stays open, with what was typed, when the members fail`() {
        val w = World()
        val g = Controlled(w.gateway).apply { hold = CompletableDeferred() }
        family(w, g)
        pastDelay()
        compose.onNodeWithContentDescription("Renomear a família").performClick()
        compose.waitForIdle()
        compose.onNode(androidx.compose.ui.test.hasSetTextAction()).performTextReplacement("Os Silva")
        g.networkDown = true
        g.hold!!.complete(Unit)
        compose.waitForIdle()
        assertTrue(count("Tentar de novo") > 0, "the members failed")
        assertTrue(count("Nome da família") > 0, "the dialog is still there")
        assertTrue(count("Os Silva") > 0, "with what was typed")
    }

    @Test
    fun `the rename dialog stays open, with what was typed, when the phone turns or the font changes`() {
        val w = World()
        val vm = FamilyViewModel(w.useCases, w.data)
        val tester = StateRestorationTester(compose)
        tester.setContent { CompositionLocalProvider(LocalMfpNavigator provides navigator) { MfpTheme { FamilyRoute(vm) } } }
        compose.waitForIdle()
        compose.onNodeWithContentDescription("Renomear a família").performClick()
        compose.onNode(androidx.compose.ui.test.hasSetTextAction()).performTextReplacement("Os Silva")
        tester.emulateSavedInstanceStateRestore()
        compose.waitForIdle()
        assertTrue(count("Nome da família") > 0, "the dialog is still there")
        assertTrue(count("Os Silva") > 0, "with what was typed")
    }

    @Test
    fun `the rename dialog closes after saving, also when the phone turned meanwhile`() {
        val w = World()
        val saving = CompletableDeferred<Unit>()
        val slow = object : FamilyGateway by w.gateway {
            override suspend fun renameFamily(familyId: String, name: String): MfpResult<Unit> { saving.await(); return w.gateway.renameFamily(familyId, name) }
        }
        val vm = FamilyViewModel(FamilyUseCases(slow), w.data)
        val tester = StateRestorationTester(compose)
        tester.setContent { CompositionLocalProvider(LocalMfpNavigator provides navigator) { MfpTheme { FamilyRoute(vm) } } }
        compose.waitForIdle()
        compose.onNodeWithContentDescription("Renomear a família").performClick()
        compose.onNode(androidx.compose.ui.test.hasSetTextAction()).performTextReplacement("Os Silva")
        compose.onNodeWithText("Salvar").performClick()
        tester.emulateSavedInstanceStateRestore()
        assertTrue(count("Nome da família") > 0, "open while it saves")
        saving.complete(Unit)
        compose.mainClock.advanceTimeBy(2_000)
        compose.waitForIdle()
        assertEquals("Os Silva", runBlocking { w.family() }.name)
        assertEquals(0, count("Nome da família"))
    }

    @Test
    fun `(RF-APP-DADOS-001) C02 Primeira vez no aparelho - a failed first read leaves the skeleton for the error`() {
        val w = World()
        val g = Controlled(w.gateway).apply { hold = CompletableDeferred(); networkDown = true }
        family(w, g)
        pastDelay()
        assertEquals(1, skeleton(SKELETON_SHINE_TAG).size)
        g.hold!!.complete(Unit)
        compose.waitForIdle()
        assertTrue(skeleton(SKELETON_SHINE_TAG).isEmpty())
    }

    @Test
    fun `(RF-APP-DADOS-001) C03 Primeira vez com movimento reduzido - the skeleton stands still`() {
        val resolver = ApplicationProvider.getApplicationContext<android.content.Context>().contentResolver
        Settings.Global.putFloat(resolver, Settings.Global.ANIMATOR_DURATION_SCALE, 0f)
        try {
            val w = World()
            val g = Controlled(w.gateway).apply { hold = CompletableDeferred() }
            family(w, g)
            pastDelay()
            assertEquals(1, skeleton(SKELETON_STILL_TAG).size, "still, without the shine")
            assertTrue(skeleton(SKELETON_SHINE_TAG).isEmpty())
            g.hold!!.complete(Unit)
            compose.waitForIdle()
        } finally {
            Settings.Global.putFloat(resolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f)
        }
    }

    @Test
    fun `(RF-APP-DADOS-001) C04 Carga rapida nao pisca - data within 300 ms shows the list without the skeleton`() {
        val w = World()
        val g = Controlled(w.gateway).apply { hold = CompletableDeferred() }
        compose.mainClock.autoAdvance = false
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides navigator) { MfpTheme { FamilyRoute(FamilyViewModel(FamilyUseCases(g), w.data)) } }
        }
        compose.mainClock.advanceTimeBy(250)
        assertTrue(skeleton(SKELETON_SHINE_TAG).isEmpty())
        g.hold!!.complete(Unit)
        repeat(10) { compose.mainClock.advanceTimeBy(100) }
        assertTrue(skeleton(SKELETON_SHINE_TAG).isEmpty(), "never drawn")
        assertTrue(count("Marina") > 0)
    }

    @Test
    fun `(RF-APP-DADOS-001) C03 refreshing keeps the list and shows only the subtle indicator`() {
        val w = World()
        val g = Controlled(w.gateway)
        val vm = family(w, g)
        g.hold = CompletableDeferred()
        compose.runOnIdle { vm.userRefresh() }
        compose.waitForIdle()
        assertTrue(count("Marina") > 0, "the list stays on screen")
        compose.onNodeWithTag(DATA_PROGRESS_TAG).onChildren().fetchSemanticsNodes().let { assertTrue(it.isNotEmpty(), "subtle indicator visible") }
        assertTrue(!bannerShown(), "online there is no notice")
        g.hold!!.complete(Unit)
        compose.waitForIdle()
        assertEquals(false, vm.refreshing.value)
    }

    // ---------------------------------------------------------------- RF-APP-DADOS-002

    @Test
    fun `(RF-APP-DADOS-002) C01 and C03 refreshing (gesture or the "Atualizar" accessibility action) fetches again`() {
        val w = World()
        val g = Controlled(w.gateway)
        family(w, g)
        val before = g.calls
        // The "Atualizar" action for screen readers sits on the scrollable content (the gesture calls the same function).
        refreshByAccessibility()
        compose.waitForIdle()
        assertEquals(before + 1, g.calls)
    }

    @Test
    fun `(RF-APP-DADOS-002) C04 ao terminar anuncia "Atualizado"`() {
        val w = World()
        val vm = family(w)
        compose.mainClock.autoAdvance = false
        compose.runOnIdle { vm.userRefresh() }
        compose.mainClock.advanceTimeBy(100)
        compose.waitForIdle()
        assertTrue(count("Atualizado") > 0)
        compose.mainClock.autoAdvance = true
    }

    // cr01 CMP-003 (APP-P-10, DEC-415): online, a refresh that fails (server down, network without internet) keeps the
    // list with the notice and the time, and is announced as a failure, never as "Atualizado".
    @Test
    fun `(RF-APP-DADOS-002) C04 a refresh that fails keeps the list, shows the notice and is not announced as done`() {
        val w = World()
        val g = Controlled(w.gateway)
        val vm = family(w, g)
        g.networkDown = true
        compose.mainClock.autoAdvance = false
        compose.runOnIdle { vm.userRefresh() }
        compose.mainClock.advanceTimeBy(100)
        compose.waitForIdle()
        assertEquals(0, count("Atualizado"))
        assertTrue(count("Não foi possível atualizar, mostrando dados de") > 0, "the failure notice with the time")
        assertTrue(count("Marina") > 0, "the list stays on screen")
        compose.mainClock.autoAdvance = true
        g.networkDown = false
        compose.runOnIdle { vm.userRefresh() }
        compose.waitForIdle()
        assertEquals(0, count("Não foi possível atualizar"))
        assertEquals(false, vm.refreshFailed.value)
    }

    @Test
    fun `(RF-APP-DADOS-002) a refresh in progress does not start another one`() {
        val w = World()
        val g = Controlled(w.gateway)
        val vm = family(w, g)
        val before = g.calls
        g.hold = CompletableDeferred()
        compose.runOnIdle {
            vm.userRefresh()
            vm.userRefresh()
        }
        g.hold!!.complete(Unit)
        compose.waitForIdle()
        assertEquals(before + 1, g.calls)
    }

    @Test
    fun `(RF-APP-DADOS-002) C05 pulling offline warns with the data time and keeps the list`() {
        val w = World()
        val g = Controlled(w.gateway)
        val vm = family(w, g)
        val before = g.calls
        w.connectivity.set(false)
        compose.waitForIdle()
        compose.runOnIdle { vm.userRefresh() }
        compose.waitForIdle()
        assertTrue(compose.onAllNodesWithText("Sem conexão. Os dados são de", substring = true).fetchSemanticsNodes().isNotEmpty())
        assertEquals(before, g.calls)
        assertTrue(count("Marina") > 0)
    }

    // ---------------------------------------------------------------- RF-APP-DADOS-003

    @Test
    fun `(RF-APP-DADOS-003) C01 offline the screen stays readable, with the notice and the time`() {
        val w = World()
        family(w)
        w.connectivity.set(false)
        compose.waitForIdle()
        assertTrue(bannerShown(), "notice with the data time")
        assertTrue(count("Marina") > 0)
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 the connection comes back, refreshes on its own and the notice goes away`() {
        val w = World()
        val g = Controlled(w.gateway)
        family(w, g)
        w.connectivity.set(false)
        compose.waitForIdle()
        val before = g.calls
        w.connectivity.set(true)
        compose.waitForIdle()
        assertTrue(!bannerShown())
        assertTrue(g.calls > before, "fetched again on reconnect")
    }

    @Test
    fun `(RF-APP-DADOS-003) C03 online there is no stale data notice`() {
        family(World())
        assertTrue(!bannerShown())
        assertEquals(0, count("Sem conexão"))
    }

    @Test
    fun `(RF-APP-DADOS-003) the own profile opened before is offered and opens offline, with sign out (DIV-2166)`() {
        val w = World()
        val own = SnapshotStoredFamily(w.snapshots)
        fun stored() = runBlocking { own.ownProfileId() }
        assertNull(stored())
        var shown by mutableStateOf("m-lia1" to MemberViewModel(w.useCases, w.session, w.data))
        show { key(shown.second) { MemberRoute(shown.first, shown.second) } }
        assertNull(stored(), "someone else's profile is not the own one")
        assertTrue(runBlocking { own.exists() }, "the family is stored even without the own profile (DIV-2210)")
        shown = "m-guilherme" to MemberViewModel(w.useCases, w.session, w.data)
        compose.waitForIdle()
        assertEquals("m-guilherme", stored())

        w.connectivity.set(false)
        val offline = FamilyUseCases(object : FamilyGateway by w.gateway {
            override suspend fun getMyContext() = MfpResult.Failure(MfpError.Network())
        })
        shown = "m-guilherme" to MemberViewModel(offline, w.session, w.data)
        compose.waitForIdle()
        assertTrue(bannerShown())
        assertEquals(1, count("Sair da conta"))
    }

    @Test
    fun `(RF-APP-DADOS-003) who left the family or was removed has nothing of it stored (DIV-2166)`() {
        for (leave in listOf(true, false)) {
            val w = World("u-marina")
            val vm = MemberViewModel(w.useCases, w.session, w.data)
            vm.load("m-marina1")
            compose.waitForIdle()
            assertEquals("m-marina1", runBlocking { SnapshotStoredFamily(w.snapshots).ownProfileId() })
            if (leave) vm.leave() else {
                runBlocking { w.gateway.leaveFamily("f-1") }
                FamilyViewModel(w.useCases, w.data)
            }
            compose.waitForIdle()
            assertNull(w.snapshots.value, "leave=$leave")
            assertFalse(runBlocking { SnapshotStoredFamily(w.snapshots).exists() })
        }
    }

    @Test
    fun `(RF-IDF-AUTH-006) who creates a family or accepts an invite opens the app offline with it (DIV-2213)`() {
        for (create in listOf(true, false)) for (oldTerms in listOf(false, true)) {
            val w = World("u-casey")
            val gateway = object : FamilyGateway by w.gateway {
                override suspend fun getMyContext() = when (val r = w.gateway.getMyContext()) {
                    is MfpResult.Success -> MfpResult.Success(if (oldTerms) r.value?.copy(termsAcceptedVersion = "terms-0.0") else r.value)
                    is MfpResult.Failure -> r
                }

                override suspend fun readContext() = getMyContext().map { ContextReading(it) }
            }
            val useCases = FamilyUseCases(gateway)
            if (create) {
                CreateFamilyViewModel(useCases, w.session, w.snapshots).also { compose.waitForIdle() }.run { setName("Família de Casey"); create() }
            } else {
                InviteViewModel(useCases, w.session, testConfig, w.snapshots).also { it.load(PEDRO_TOKEN) }.also { compose.waitForIdle() }.accept()
            }
            compose.waitForIdle()
            assertNotNull(w.state.users.getValue("u-casey").familyId, "create=$create")
            assertEquals(!oldTerms, runBlocking { SnapshotStoredFamily(w.snapshots).exists() }, "create=$create, oldTerms=$oldTerms")
        }
    }

    @Test
    fun `(RF-IDF-AUTH-006) who changes family by an invite has nothing stored of the one before (DIV-2213)`() {
        for (accepted in listOf(true, false)) {
            val w = World("u-casey")
            val created = (runBlocking { w.useCases.createFamily("Família de Casey") } as MfpResult.Success).value
            val before = (runBlocking { w.useCases.loadFamily() } as MfpResult.Success).value
            runBlocking { w.snapshots.write(before.toSnapshot(emptyMap(), World.NOW.toEpochMilli())) }
            val vm = InviteViewModel(w.useCases, w.session, testConfig, w.snapshots).apply { load(PEDRO_TOKEN) }
            compose.waitForIdle()
            if (!accepted) w.state.families.values.flatMap { it.invites }.first { it.token == PEDRO_TOKEN }.status = "revoked"
            vm.switchAndAccept()
            compose.waitForIdle()
            assertEquals(if (accepted) "f-1" else created, w.state.users.getValue("u-casey").familyId)
            assertEquals(!accepted, w.snapshots.value != null, "accepted=$accepted")
            assertTrue(runBlocking { SnapshotStoredFamily(w.snapshots).exists() })
        }
    }

    @Test
    fun `(RF-APP-DADOS-003) the cleared store reads as nothing stored (DIV-2166)`() = runBlocking {
        val entries = mutableMapOf<String, String>()
        val store = FamilySnapshotStore(object : LocalCache {
            override suspend fun get(key: String) = entries[key]
            override suspend fun put(key: String, json: String) { entries[key] = json }
            override suspend fun clear() = entries.clear()
            override suspend fun clearExcept(keep: Set<String>) { entries.keys.retainAll(keep) }
        })
        val w = World()
        MemberViewModel(w.useCases, w.session, w.data).load("m-guilherme")
        compose.waitForIdle()
        store.write(assertNotNull(w.snapshots.value))
        assertEquals("m-guilherme", SnapshotStoredFamily(store).ownProfileId())
        store.clear()
        assertNull(store.read())
        assertFalse(store.hasFamily())
        // The mark alone is not a profile to open.
        store.markFamily(mayOpen = true)
        assertTrue(store.hasFamily())
        assertNull(SnapshotStoredFamily(store).ownProfileId())
        store.clear()
        assertFalse(store.hasFamily())
        // With new terms to accept only the mark leaves (DIV-2210).
        val read = assertNotNull(w.snapshots.value)
        store.write(read)
        assertTrue(store.hasFamily())
        store.markFamily(mayOpen = false)
        assertFalse(store.hasFamily())
        assertNotNull(store.read())
        store.markFamily(mayOpen = true)
        store.write(read.copy(context = read.context.copy(termsAcceptedVersion = "terms-0.1+privacy-0.1", currentTermsVersion = "terms-0.2+privacy-0.2")))
        assertFalse(store.hasFamily())
    }

    @Test
    fun `(RF-APP-DADOS-003) the stored profile stays readable offline`() {
        val w = World()
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        compose.setContent { CompositionLocalProvider(LocalMfpNavigator provides navigator) { MfpTheme { MemberRoute("m-lia1", vm) } } }
        compose.waitForIdle()
        w.connectivity.set(false)
        compose.waitForIdle()
        assertTrue(bannerShown())
        assertTrue(count("Lia") > 0)
    }

    // ---------------------------------------------------------------- RF-APP-DADOS-004

    @Test
    fun `(RF-APP-DADOS-004) C01 and C02 "Adicionar membro" unavailable offline, with the notice, and nothing happens`() {
        val w = World()
        family(w)
        w.connectivity.set(false)
        compose.waitForIdle()
        compose.onNodeWithText("Adicionar membro").performClick()
        compose.waitForIdle()
        assertTrue(navigated.isEmpty(), "did not open Add member")
        assertTrue(count("Sem conexão. Tente quando estiver online") > 0)
    }

    @Test
    fun `(RF-APP-DADOS-004) C02 a family action offline is neither sent nor queued`() = runBlocking {
        val w = World()
        val vm = family(w)
        w.connectivity.set(false)
        compose.waitForIdle()
        compose.runOnIdle { vm.rename("Família Nova") {} }
        compose.waitForIdle()
        assertEquals("Família de Guilherme", w.family().name)
        w.connectivity.set(true)
        compose.waitForIdle()
        assertEquals("Família de Guilherme", w.family().name, "nothing queued for when the connection comes back")
    }

    @Test
    fun `(RF-APP-DADOS-004) C03 the action comes back with the connection, without leaving the screen`() {
        val w = World()
        family(w)
        w.connectivity.set(false)
        compose.waitForIdle()
        w.connectivity.set(true)
        compose.waitForIdle()
        compose.onNodeWithText("Adicionar membro").performClick()
        compose.waitForIdle()
        assertEquals(listOf<MfpRoute>(MfpRoute.FamilyAdd), navigated)
        compose.onNodeWithContentDescription("Renomear a família").assertExists()
    }

    private fun refreshByAccessibility() {
        val nodes = compose.onAllNodes(androidx.compose.ui.test.SemanticsMatcher("has the Atualizar action") { n ->
            n.config.getOrElseNullable(SemanticsActions.CustomActions) { null }?.any { it.label == "Atualizar" } == true
        }).fetchSemanticsNodes()
        assertTrue(nodes.isNotEmpty(), "\"Atualizar\" accessibility action")
        val action = nodes.first().config[SemanticsActions.CustomActions].first { it.label == "Atualizar" }
        compose.runOnIdle { action.action() }
    }
}
