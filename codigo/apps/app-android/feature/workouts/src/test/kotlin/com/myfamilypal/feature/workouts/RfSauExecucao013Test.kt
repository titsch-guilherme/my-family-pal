package com.myfamilypal.feature.workouts

import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.core.testing.EN_US
import com.myfamilypal.core.testing.PT_BR
import com.myfamilypal.core.testing.withLocale
import com.myfamilypal.feature.workouts.adapters.inbound.session.WorkoutSessionViewModel
import com.myfamilypal.feature.workouts.adapters.inbound.shownLoad
import com.myfamilypal.feature.workouts.adapters.inbound.storedLoad
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.LoggedSet
import com.myfamilypal.feature.workouts.domain.SetTarget
import com.myfamilypal.feature.workouts.domain.session.LoadChange
import com.myfamilypal.feature.workouts.domain.session.LoadSuggestion
import java.time.LocalDate
import kotlin.test.assertEquals
import org.junit.After
import org.junit.Before
import org.junit.Test

/**
 * RF-SAU-EXECUCAO-013 Carga na unidade do usuário, unit layer: the service keeps kg with two decimals, the screen shows
 * and takes lb with up to one decimal (RN-SAU-EXECUCAO-016, DEC-647). The drawn screens are in RfSauExecucao013ScreenTest.
 */
class RfSauExecucao013Test {
    @Before fun pounds() = UnitsInUse.set(UnitChoice.Imperial)

    @After fun back() = UnitsInUse.set(UnitChoice.International)

    @Test
    fun `(RF-SAU-EXECUCAO-013) C01 Carga sugerida em libras`() {
        assertEquals(30.9, shownLoad(14.0))
        // The field has the decimal mark of the language (DIV-2637), whatever the language of the machine that runs the test.
        withLocale(PT_BR) { assertEquals("30,9", WorkoutSessionViewModel.plain(14.0)) }
        withLocale(EN_US) { assertEquals("30.9", WorkoutSessionViewModel.plain(14.0)) }
    }

    @Test
    fun `(RF-SAU-EXECUCAO-013) C02 Registrar em libras`() {
        assertEquals(61.23, WorkoutSessionViewModel.parse("135"))
        assertEquals("135", WorkoutSessionViewModel.plain(61.23))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-013) C03 Botões de passo em libras`() {
        assertEquals(63.5, LoadSuggestion.stepLoad(61.23, "barbell", 1, inPounds = true))
        assertEquals(140.0, shownLoad(63.5))
        assertEquals(58.97, LoadSuggestion.stepLoad(61.23, "machine", -1, inPounds = true))
        assertEquals(14.92, LoadSuggestion.stepLoad(14.0, "dumbbell_pair", 1, inPounds = true))
        assertEquals(15.0, LoadSuggestion.stepLoad(14.0, "dumbbell_pair", 1))
        val history = (1..3).map { ExerciseSession("s$it", LocalDate.of(2026, 12, it), "Puxar 1", List(3) { LoggedSet(12, 14.0) }) }
        val raise = LoadSuggestion.of(history, listOf(12, 12, 12), "dumbbell_pair", inPounds = true)!!
        assertEquals(LoadChange.Raise to 14.92, raise.change to raise.loadKg)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-013) C04 Alvo do treino em libras`() {
        assertEquals(220.5, shownLoad(100.0))
        assertEquals(102.06, storedLoad(225.0))
        // Two decimals in kg are a valid target (the contract takes multipleOf 0.01).
        assertEquals(102.06, SetTarget(reps = 12, loadKg = storedLoad(225.0)).loadKg)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-013) C05 Volume e recordes em libras`() {
        assertEquals(14876.8, shownLoad(6748.0))
        assertEquals(43.0, shownLoad(19.5))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-013) C06 Treino de outro membro na unidade de quem vê`() {
        // The unit is the viewer's (UnitsInUse), never the owner's of the workout: the same kg shows the same lb.
        assertEquals(shownLoad(45.0), shownLoad(45.0, UnitChoice.Mass.Lb))
        assertEquals(45.0, shownLoad(45.0, UnitChoice.Mass.Kg))
    }
}
