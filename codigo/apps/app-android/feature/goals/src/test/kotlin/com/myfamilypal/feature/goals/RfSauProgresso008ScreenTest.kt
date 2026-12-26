package com.myfamilypal.feature.goals

import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.navigation.MfpNavState
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.goals.domain.EntrySource
import com.myfamilypal.feature.goals.domain.Sex
import java.time.LocalDate
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNotEquals
import kotlin.test.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * RF-SAU-PROGRESSO-008, mocked layer (DEC-261): the body fat estimated from the skinfolds, drawn over the in-memory service in Portuguese on a phone. The rules alone
 * are in [RfSauProgresso008Test].
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauProgresso008ScreenTest {
    @get:Rule val compose = createComposeRule()

    private val banner = "Para estimar a gordura, a conta usa o sexo e a data de nascimento do seu perfil de saúde."

    /** The three skinfolds of a man, up to the confirmation. */
    private fun assess(member: String? = null, choose: Boolean = false) = HealthScreens(compose).apply {
        assessment(member)
        fillAndSave(choose)
    }

    private fun HealthScreens.fillAndSave(choose: Boolean = false) {
        if (choose) tap("3 dobras (Jackson e Pollock)")
        tap("Continuar")
        type("Peitoral", "12,0")
        type("Abdominal", "22,5")
        type("Coxa", "15,0")
        tap("Salvar avaliação")
        tap("Salvar")
    }

    private fun HealthScreens.estimates(member: String) = state.entries.filter { it.memberId == member && it.source == EntrySource.EstimatedFromSkinfolds }

    @Test
    fun `(RF-SAU-PROGRESSO-008) C01 Estimativa a partir de 3 dobras - 14,9 percent, marked as estimated`() {
        val app = assess()
        app.tap("Calcular e salvar")
        app.sees("GORDURA CORPORAL · ESTIMADO", "14,9%", "estimado pelas dobras")
        assertEquals(listOf(14.9, 14.9), app.estimates("guilherme").map { it.value })
    }

    @Test
    fun `(RF-SAU-PROGRESSO-008) C02 Falta sexo ou data de nascimento - asks, says what for and keeps them in the profile`() {
        val app = assess("marina")
        app.seesPart(banner)
        app.tap("Masculino")
        app.date("Data de nascimento", LocalDate.of(1990, 5, 2))
        app.tap("Calcular e salvar")
        app.sees("GORDURA CORPORAL · ESTIMADO")
        assertEquals(Sex.Male to LocalDate.of(1990, 5, 2), app.state.profiles.getValue("marina").let { it.sex to it.birthDate })
    }

    @Test
    fun `(RF-SAU-PROGRESSO-008) C03 Perfil de saúde já preenchido - both filled in, and a change is kept`() {
        val app = assess()
        app.seesPart(banner)
        app.seesLabel("Data de nascimento, 14 mar 1996")
        app.control("Masculino").assertIsSelected()
        app.date("Data de nascimento", LocalDate.of(1996, 4, 20))
        app.tap("Calcular e salvar")
        app.sees("GORDURA CORPORAL · ESTIMADO")
        assertEquals(LocalDate.of(1996, 4, 20), app.state.profiles.getValue("guilherme").birthDate)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-008) C04 Dependente - the skinfolds are recorded and nothing is estimated`() {
        val app = assess("theo", choose = true)
        app.doesNotSee(banner, "ESTIMADO", "estimado")
        assertEquals(3, app.state.entries.count { it.memberId == "theo" && it.metric.key.startsWith("skinfold") })
        assertTrue(app.estimates("theo").isEmpty())
        app.tap("Ver medidas")
        app.follow()
        app.sees("Medidas", "Saúde · Theo", "12,0 mm")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) C06 Conta para os objetivos - Ver medidas takes the saved assessment out of the stack (DIV-1627)`() {
        val app = assess()
        app.tap("Calcular e salvar")
        app.tap("Ver medidas")
        assertEquals(listOf<MfpRoute>(MfpRoute.Measurements), app.replaced)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) C06 Conta para os objetivos - after Ver medidas no assessment is left in the app's stack (DIV-1627)`() {
        val nav = MfpNavState(MfpRoute.AccountStart).apply { reset(MfpRoute.Home) }
        nav.select(MfpDestination.Health)
        nav.navigate(MfpRoute.Measurements)
        nav.navigate(MfpRoute.BodyAssessment())
        nav.replace(MfpRoute.Measurements)
        assertEquals(MfpRoute.Measurements, nav.top)
        assertFalse(nav.backStack.any { it is MfpRoute.BodyAssessment })
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) C06 Conta para os objetivos - Registrar medida is a new assessment with the saved one still open in Saude (DIV-1974)`() {
        val app = HealthScreens(compose)
        val nav = MfpNavState(MfpRoute.AccountStart).apply { reset(MfpRoute.Home) }
        nav.navigate(MfpRoute.Measurements)
        app.measures()
        app.tap("Registrar medida")
        val saved = app.navigated.last()
        nav.navigate(saved)
        app.follow()
        app.fillAndSave()
        app.tap("Calcular e salvar")

        // The side rail goes to Início, and its shortcut comes back to Medidas: the result stays below.
        nav.select(MfpDestination.Home)
        nav.navigate(MfpRoute.Measurements)
        app.measures()
        app.tap("Registrar medida")
        nav.navigate(app.navigated.last())
        assertTrue(nav.top is MfpRoute.BodyAssessment)
        assertNotEquals<Any?>(saved, nav.top)
        assertTrue(saved in nav.stackOf(MfpDestination.Health))
    }

    @Test
    fun `(RF-SAU-PROGRESSO-007) C06 Conta para os objetivos - Registrar medida goes back to the assessment not saved yet (DIV-1974)`() {
        val app = HealthScreens(compose)
        app.measures()
        app.tap("Registrar medida")
        app.tap("Registrar medida")
        assertEquals(1, app.navigated.toSet().size)
    }

    @Test
    fun `(RF-SAU-PROGRESSO-008) C05 Sempre estimado - in the measures and in the result, without a health reading`() {
        val app = assess()
        app.tap("Calcular e salvar")
        app.seesPart("É uma estimativa, não um diagnóstico.")
        app.sees("estimado pelas dobras")
        app.measures()
        app.sees("14,9% estimado", "8 dez · pelas dobras")
    }
}
