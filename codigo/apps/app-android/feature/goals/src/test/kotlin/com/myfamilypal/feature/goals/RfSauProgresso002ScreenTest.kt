package com.myfamilypal.feature.goals

import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.feature.goals.fake.FakeHealthGateway.FakeState
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * RF-SAU-PROGRESSO-002, mocked layer (DEC-261): the chart and the history, drawn over the in-memory service in Portuguese on a phone. The rules alone
 * are in [RfSauProgresso002Test].
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class RfSauProgresso002ScreenTest {
    @get:Rule val compose = createComposeRule()

    @Test
    fun `(RF-SAU-PROGRESSO-002) C01 Gráfico - the points in date order up to the latest, with the target`() {
        val app = HealthScreens(compose)
        app.goal("g-weight")
        app.tap("Tudo")
        app.seesLabel("Peso: de 86,0 kg em 6 out a 81,4 kg em 8 dez; alvo 78,0 kg", "6 out: 86,0 kg", "8 dez: 81,4 kg")
        app.sees("Desde 6 out")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-002) C02 Lista - each entry with date, value, note and who recorded it`() {
        val app = HealthScreens(compose)
        app.goal("g-weight")
        app.tap("Ver os 10 registros")
        app.sees("1 dez · registrado por Marina", "17 nov · nota: depois do feriado", "8 dez", "82,9 kg", "6 out · partida do objetivo")
        app.doesNotSee("Ver os 10 registros")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-002) C02 Lista - the team of the product as the author`() {
        val app = HealthScreens(compose, World { entries.replaceAll { if (it.authorId == "marina") it.copy(authorId = "Equipe My Family Pal") else it } })
        app.goal("g-weight")
        app.tap("Ver os 10 registros")
        app.sees("1 dez · registrado por Equipe My Family Pal")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-002) C02 Lista - no author when who recorded is no longer in the family`() {
        val app = HealthScreens(compose, World { entries.replaceAll { if (it.authorId == "marina") it.copy(authorId = "01JEYQ8Z3N4T5V6W7X8Y9ZABCD") else it } })
        app.goal("g-weight")
        app.tap("Ver os 10 registros")
        app.sees("1 dez")
        app.doesNotSee("1 dez · registrado por ", "01JEYQ8Z3N4T5V6W7X8Y9ZABCD")
    }

    @Test
    fun `(RF-SAU-PROGRESSO-002) C03 Poucos dados - one point and the hint`() {
        val app = HealthScreens(compose, World { entries.removeAll { it.metric == FakeState.WEIGHT && it.id != "e-weight-start" } })
        app.goal("g-weight")
        app.sees("Registre mais valores para ver a evolução")
        app.seesLabel("Peso: um registro, 86,0 kg em 6 out")
    }
}
