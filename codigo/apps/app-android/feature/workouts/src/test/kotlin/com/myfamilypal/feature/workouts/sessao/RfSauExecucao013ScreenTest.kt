package com.myfamilypal.feature.workouts.sessao

import androidx.activity.ComponentActivity
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.workouts.HealthWorld
import com.myfamilypal.feature.workouts.LibraryScreens
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.LoggedSet
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.MARINA
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULLOVER
import java.time.LocalDate
import kotlin.test.assertEquals
import org.junit.After
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * RF-SAU-EXECUCAO-013 Carga na unidade do usuário, mocked layer (DEC-261): the guided session, its summary and the plan
 * drawn in lb over the in-memory store, on a phone. The rules alone are in RfSauExecucao013Test.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h3000dp")
class RfSauExecucao013ScreenTest {
    @get:Rule val compose = createAndroidComposeRule<ComponentActivity>()
    private val x by lazy { SessionScreens(compose) }
    private val pullover = 3

    @Before fun pounds() = UnitsInUse.set(UnitChoice.Imperial)

    @After fun back() = UnitsInUse.set(UnitChoice.International)

    private fun openedPullover() = x.session(x.prepare { sessions.goTo(start(PULL1), pullover) })

    @Test
    fun `(RF-SAU-EXECUCAO-013) C01 Carga sugerida em libras`() {
        openedPullover()
        x.label("Carga da série 1").assertTextEquals("30.9")
        x.sees("lb")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-013) C01 Registrar a carga sugerida em libras não a muda`() {
        openedPullover()
        // 30.9 lb read back would be 14,02 kg.
        x.tap("Registrar série")
        assertEquals(14.0, x.current.exercises[pullover].sets[0].loadKg)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-013) C02 Registrar em libras`() {
        openedPullover()
        x.type("Carga da série 1", "135")
        x.tap("Registrar série")
        assertEquals(61.23, x.current.exercises[pullover].sets[0].loadKg)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-013) C02 Registrar em libras - correcting a set in the summary says and takes lb (DIV-520)`() {
        x.summary(
            x.prepare {
                val s = sessions.goTo(start(PULL1), pullover)
                logAll(sessions.edit(s, pullover, 0, 12, 14.0), pullover)
            },
        )
        compose.runOnIdle { x.summary.editSet(pullover, 0) }
        x.type("Série 1 · lb", "135")
        x.tap("Pronto")
        assertEquals(61.23, x.summary.ui!!.session.exercises[pullover].sets[0].loadKg)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-013) C03 Botões de passo em libras`() {
        x.w.store.history[GUILHERME to PULLOVER] = (0..2).map { i ->
            ExerciseSession("s-h$i", LocalDate.of(2026, 12, 1 + i), "Puxar 1", List(3) { LoggedSet(12, 14.0) })
        }.toMutableList()
        openedPullover()
        x.sees("Sugestão: aumentar para 32,9 lb")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-013) C05 Volume e recordes em libras`() {
        val s: WorkoutSession = x.prepare {
            var s = sessions.goTo(start(PULL1), pullover)
            repeat(3) { i -> s = sessions.edit(s, pullover, i, 12, 14.0) }
            logAll(s, pullover)
        }
        x.summary(s)
        // 1.008 kg: 3 × 12 × 14 kg por halter, no par.
        x.sees("2.222,3 lb")
    }
}

/** RF-SAU-EXECUCAO-013 on the plan (TreinosPlano): targets in the unit of whoever sees them, also another member's. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauExecucao013PlanScreenTest {
    @get:Rule val compose = androidx.compose.ui.test.junit4.createComposeRule()
    private val world = HealthWorld()
    private val x by lazy { LibraryScreens(compose, world) }

    @Before fun pounds() = UnitsInUse.set(UnitChoice.Imperial)

    @After fun back() = UnitsInUse.set(UnitChoice.International)

    @Test
    fun `(RF-SAU-EXECUCAO-013) C04 Alvo do treino em libras`() {
        x.plan()
        x.tap("Puxar 1")
        // 3 × 12 · 14 kg
        x.sees("3 × 12 · 30,9 lb")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-013) C06 Treino de outro membro na unidade de quem vê`() {
        world.signInAs(MARINA)
        x.plan("Guilherme")
        x.tap("Puxar 1")
        x.sees("3 × 12 · 30,9 lb")
    }
}
