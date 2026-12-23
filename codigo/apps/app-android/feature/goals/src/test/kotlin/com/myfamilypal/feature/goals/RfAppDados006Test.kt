package com.myfamilypal.feature.goals

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpDestinationMember
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.goals.adapters.inbound.GoalsRoute
import com.myfamilypal.feature.goals.adapters.inbound.GoalsViewModel
import com.myfamilypal.feature.goals.application.HealthUseCases
import com.myfamilypal.feature.goals.domain.CreateGoalCommand
import com.myfamilypal.feature.goals.domain.GoalType
import com.myfamilypal.feature.goals.domain.HealthGateway
import com.myfamilypal.feature.goals.domain.HealthSnapshot
import com.myfamilypal.feature.goals.domain.PerformanceMetric
import com.myfamilypal.feature.goals.fake.FakeHealthGateway
import com.myfamilypal.feature.goals.fake.FakeHealthGateway.FakeState
import kotlinx.coroutines.runBlocking
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import java.util.Locale
import kotlin.test.assertEquals
import kotlin.test.assertNull
import kotlin.test.assertTrue

/**
 * RF-APP-DADOS-006 on the Objetivos list (RN-APP-DADOS-008, FL-APP-DADOS-03): the goal just created shows on the way
 * back even while the read model does not have it yet, and the list settles by itself when the read catches up.
 * Unit level on [HealthUseCases] and [GoalsViewModel]; mockado with the Compose screen and the in-memory gateway, in
 * pt-BR, compact.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class RfAppDados006Test {
    @get:Rule val compose = createComposeRule()

    /** The in-memory service whose read can lag behind the commands (the projection of the real service). */
    private class Lagging(val inner: FakeHealthGateway) : HealthGateway by inner {
        var lag = false
        val hidden = mutableSetOf<String>()
        var reads = 0
        override suspend fun snapshot(): MfpResult<HealthSnapshot> {
            reads++
            return inner.snapshot().map { s -> if (lag) s.copy(goals = s.goals.filter { it.id !in hidden }) else s }
        }
        override suspend fun createGoal(command: CreateGoalCommand) = inner.createGoal(command).also { r ->
            if (lag && r is MfpResult.Success) hidden += r.value
        }
    }

    private var now = 1_000_000L
    private val state = FakeState.seed().apply { goals.removeAll { it.memberId == "m-guilherme" } }
    private val gateway = Lagging(FakeHealthGateway(state))
    private val useCases = HealthUseCases(gateway, clock = { now }) { state.today }

    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) = Unit
        override fun back() = Unit
    }

    @Before
    fun setUp() {
        Locale.setDefault(Locale.forLanguageTag("pt-BR"))
        MfpDestinationMember.select(null)
    }

    private val command = CreateGoalCommand("m-guilherme", GoalType.Performance, PerformanceMetric("Corrida", "km"), "Correr 5 km", 2.0, 5.0, null)

    /** Fills the three steps of "Novo objetivo" and creates "Correr 5 km". */
    private fun GoalsViewModel.createRun() {
        startCreate()
        updateCreate { it.copy(type = GoalType.Performance) }
        next()
        updateCreate { it.copy(performanceName = "Corrida", performanceUnit = "km") }
        next()
        updateCreate { it.copy(initial = "2", target = "5") }
        submitCreate("Correr 5 km")
    }

    private fun screen(): GoalsViewModel {
        val vm = GoalsViewModel(useCases)
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides navigator) { MfpTheme { GoalsRoute(memberId = null, viewModel = vm) } }
        }
        compose.waitForIdle()
        return vm
    }

    private fun count(text: String) = compose.onAllNodesWithText(text, substring = true).fetchSemanticsNodes().size

    /** Cards titled exactly [title] (the Snackbar "… criado" also quotes it). */
    private fun cards(title: String) = compose.onAllNodesWithText(title).fetchSemanticsNodes().size

    // ------------------------------------------------------------------------------------------------ C01

    @Test
    fun `(RF-APP-DADOS-006) C01 Criar e voltar - the list read after the creation brings the goal`() = runBlocking {
        gateway.lag = true
        assertTrue(useCases.snapshot().ok().goalsOf("m-guilherme").isEmpty())
        val id = useCases.createGoal(command).ok()
        val goals = useCases.snapshot().ok().goalsOf("m-guilherme")
        assertEquals(listOf(id), goals.map { it.id })
        assertEquals("Correr 5 km", goals.single().title)
        assertEquals(2.0, goals.single().initialValue)
        assertEquals(5.0, goals.single().target)
        assertEquals(state.today, goals.single().initialDate)
    }

    @Test
    fun `(RF-APP-DADOS-006) C01 Criar e voltar - back on the list the goal shows without pulling to refresh and no empty state`() {
        gateway.lag = true
        val vm = screen()
        assertEquals(1, count("Nenhum objetivo ainda"))
        compose.runOnIdle { vm.createRun() }
        compose.waitForIdle()
        assertNull(vm.create.value, "back on the list")
        assertEquals(1, cards("Correr 5 km"))
        assertEquals(0, count("Nenhum objetivo ainda"))
    }

    // ------------------------------------------------------------------------------------------------ C03

    @Test
    fun `(RF-APP-DADOS-006) C03 Voltar sem criar - cancelling keeps the list as it was without reading again`() {
        val vm = GoalsViewModel(useCases)
        vm.start(null)
        compose.waitForIdle()
        runBlocking { kotlinx.coroutines.delay(50) }
        val readsBefore = gateway.reads
        val before = vm.snapshot.value
        vm.startCreate()
        vm.updateCreate { it.copy(type = GoalType.Performance) }
        vm.next()
        vm.back()
        vm.cancelCreate()
        assertNull(vm.create.value)
        assertEquals(readsBefore, gateway.reads, "no new read")
        assertEquals(before, vm.snapshot.value)
    }

    // ------------------------------------------------------------------------------------------------ C04

    @Test
    fun `(RF-APP-DADOS-006) C04 O servico ainda nao mostra o item novo - the saved goal until the read brings it, then once`() = runBlocking {
        gateway.lag = true
        val id = useCases.createGoal(command).ok()
        assertEquals(listOf(id), useCases.snapshot().ok().goalsOf("m-guilherme").map { it.id }, "shown from what was saved")
        gateway.lag = false
        val caughtUp = useCases.snapshot().ok().goalsOf("m-guilherme")
        assertEquals(listOf(id), caughtUp.map { it.id }, "the read's own goal, not twice")
        // The read brought it: what was saved is forgotten, and a later read that loses it (deleted elsewhere) shows none.
        gateway.lag = true
        gateway.hidden += id
        assertTrue(useCases.snapshot().ok().goalsOf("m-guilherme").isEmpty())
    }

    @Test
    fun `(RF-APP-DADOS-006) C04 O servico ainda nao mostra o item novo - a goal the read never brings leaves after 60 s`() = runBlocking {
        gateway.lag = true
        useCases.createGoal(command).ok()
        now += HealthUseCases.SAVED_GOAL_MS - 1
        assertEquals(1, useCases.snapshot().ok().goalsOf("m-guilherme").size)
        now += 2
        assertTrue(useCases.snapshot().ok().goalsOf("m-guilherme").isEmpty())
    }

    @Test
    fun `(RF-APP-DADOS-006) C04 O servico ainda nao mostra o item novo - the end of the session forgets the saved goal`() = runBlocking {
        gateway.lag = true
        useCases.createGoal(command).ok()
        useCases.forgetSaved()
        assertTrue(useCases.snapshot().ok().goalsOf("m-guilherme").isEmpty(), "whoever signs in next sees none")
    }

    @Test
    fun `(RF-APP-DADOS-006) C04 O servico ainda nao mostra o item novo - the screen shows the saved goal and settles when the read catches up`() {
        gateway.lag = true
        val vm = screen()
        compose.runOnIdle { vm.createRun() }
        compose.waitForIdle()
        assertEquals(1, cards("Correr 5 km"), "with the data just saved")
        gateway.lag = false
        compose.runOnIdle { vm.refresh() }
        compose.waitForIdle()
        assertEquals(1, cards("Correr 5 km"), "once, from the read")
        assertEquals(0, count("Nenhum objetivo ainda"))
    }
}
