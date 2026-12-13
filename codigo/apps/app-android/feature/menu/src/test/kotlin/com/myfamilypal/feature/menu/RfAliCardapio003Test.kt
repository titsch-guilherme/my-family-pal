package com.myfamilypal.feature.menu

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

/** RF-ALI-CARDAPIO-003: coverage of the targets by member and day (prototype Cardapio, `semana`). */
class RfAliCardapio003Test : MenuScreenTest() {
    @Test
    fun `(RF-ALI-CARDAPIO-003) C01 Cobertura do dia - percentual por macro e atendido entre 90 e 110 por cento`() {
        val s = screens()
        s.week()
        s.exists("Cobertura das metas hoje")
        assertEquals(listOf("coverage-marina-met"), s.coverageTags("marina"))
        val marina = s.textsUnder("coverage-marina-met")
        assertTrue("101% da meta" in marina, marina)
        assertTrue("Prot. 95% · Carb. 82% · Gord. 127%" in marina, marina)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-003) C02 Valores da meta não aparecem - o adulto vê a cobertura percentual da outra adulta`() {
        val s = screens()
        s.week()
        assertTrue(s.hasLabel("Marina: 101% da meta"))
        assertTrue(s.hasLabel("Você: 97% da meta"))
        val texts = s.textsUnder("coverage-marina-met") + s.textsUnder("coverage-guilherme-met")
        assertFalse(Regex("\\d+ g\\b").containsMatchIn(texts), texts)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-003) C03 Membro sem meta - aparece como sem meta e sem cobertura`() {
        val s = screens()
        s.week()
        val lia = s.textsUnder("coverage-lia")
        assertTrue("sem meta" in lia, lia)
        s.exists("Lia: sem meta, sem cobertura. Cada adulto vê a cobertura de todos os membros.")
        assertFalse(s.hasLabel("Lia: ", substring = true))
    }
}
