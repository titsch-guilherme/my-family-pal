package com.myfamilypal.feature.goals

import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.goals.adapters.inbound.formatValue
import com.myfamilypal.feature.goals.adapters.inbound.shownSymbol
import com.myfamilypal.feature.goals.adapters.inbound.toShown
import com.myfamilypal.feature.goals.adapters.inbound.toStored
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.PerformanceMetric
import java.util.Locale
import kotlin.test.assertEquals
import org.junit.After
import org.junit.Before
import org.junit.Test

/**
 * RF-SAU-PROGRESSO-009 Peso e medidas na unidade do usuário, unit layer: kg and cm kept with two decimals, lb and in shown
 * with up to one (RN-SAU-PROGRESSO-012, DEC-647). The drawn screens are in RfSauProgresso009ScreenTest.
 */
class RfSauProgresso009Test {
    private val pt = Locale.forLanguageTag("pt-BR")
    private val weight = CatalogMetric("body-weight")

    @Before fun imperial() = UnitsInUse.set(UnitChoice.Imperial)

    @After fun back() = UnitsInUse.set(UnitChoice.International)

    @Test
    fun `(RF-SAU-PROGRESSO-009) C01 Objetivo de peso em libras`() {
        assertEquals("181,7 lb", formatValue(weight, 82.4, pt))
        assertEquals("172 lb", formatValue(weight, 78.0, pt, measured = false))
    }

    @Test
    fun `(RF-SAU-PROGRESSO-009) C02 Registrar peso em libras`() {
        assertEquals(81.65, weight.toStored(180.0))
        assertEquals("180,0 lb", formatValue(weight, 81.65, pt))
    }

    @Test
    fun `(RF-SAU-PROGRESSO-009) C03 Medidas em polegadas`() {
        assertEquals("33,1 in", formatValue(CatalogMetric("circumference-waist"), 84.0, pt))
    }

    @Test
    fun `(RF-SAU-PROGRESSO-009) C04 Gordura, dobras e desempenho não mudam`() {
        assertEquals("%", CatalogMetric("body-fat-percentage").shownSymbol)
        assertEquals("mm", CatalogMetric("skinfold-chest").shownSymbol)
        assertEquals(12.0, CatalogMetric("skinfold-chest").toShown(12.0))
        assertEquals("min", PerformanceMetric("Corrida 5 km", "min").shownSymbol)
        assertEquals(25.0, PerformanceMetric("Corrida 5 km", "min").toStored(25.0))
    }

    @Test
    fun `(RF-SAU-PROGRESSO-009) C05 Criar objetivo em libras`() {
        assertEquals(77.11, weight.toStored(170.0))
    }
}
