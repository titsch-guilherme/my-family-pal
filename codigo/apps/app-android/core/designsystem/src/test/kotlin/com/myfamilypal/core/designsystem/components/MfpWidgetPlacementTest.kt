package com.myfamilypal.core.designsystem.components

import org.junit.Test
import kotlin.test.assertEquals

/** Grid of the Home panel (RN-INI-PAINEL-001): columns by the area and dense placement. */
class MfpWidgetPlacementTest {
    private fun cells(columns: Int, vararg spans: Int) = placeWidgets(spans.toList(), columns).map { Triple(it.row, it.column, it.span) }

    @Test fun `RF-INI-PAINEL-001 C03 colunas pela largura da área`() {
        assertEquals(listOf(2, 2, 4, 4, 6), listOf(358f, 599.9f, 600f, 899.9f, 900f).map(::widgetColumns))
    }

    @Test fun `RF-INI-PAINEL-001 C02 dois circulares ficam lado a lado no celular`() {
        assertEquals(listOf(Triple(0, 0, 2), Triple(1, 0, 1), Triple(1, 1, 1), Triple(2, 0, 2)), cells(2, 2, 1, 1, 2))
    }

    @Test fun `o lugar que sobrou antes de um retangular é do próximo que cabe`() {
        assertEquals(listOf(Triple(0, 0, 1), Triple(1, 0, 2), Triple(0, 1, 1)), cells(2, 1, 2, 1))
    }

    @Test fun `na grade maior os vizinhos entram na mesma linha e a linha inteira fica sozinha`() {
        assertEquals(listOf(Triple(0, 0, 2), Triple(0, 2, 2), Triple(1, 0, 4), Triple(2, 0, 2), Triple(2, 2, 1), Triple(2, 3, 1)), cells(4, 2, 2, 4, 2, 1, 1))
        assertEquals(listOf(Triple(0, 0, 2)), cells(2, 6))
    }

    @Test fun `grade vazia`() {
        assertEquals(emptyList(), cells(2))
    }
}
