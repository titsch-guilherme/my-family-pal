package com.myfamilypal.feature.menu

import com.myfamilypal.feature.menu.domain.Coverage
import com.myfamilypal.feature.menu.domain.MenuRules
import com.myfamilypal.feature.menu.fake.FAKE_MENU_TODAY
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
        // The protein is met; the seal waits for every macro, even with the calories in the range (DEC-1954).
        assertEquals(listOf("coverage-marina"), s.coverageTags("marina"))
        val marina = s.textsUnder("coverage-marina")
        assertTrue("101% da meta" in marina, marina)
        assertTrue("Atendido Prot. 95% · Carb. 82% · Gord. 127%" in marina, marina)
        assertFalse("Meta atendida" in marina, marina)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-003) C01 Meta atendida só com as calorias e todos os macros da meta na faixa`() {
        val s = screens(MenuWorld().withTargetMet())
        s.week()
        assertEquals(listOf("coverage-marina-met"), s.coverageTags("marina"))
        val marina = s.textsUnder("coverage-marina-met")
        assertTrue("Meta atendida 101% da meta" in marina, marina)
        assertTrue("Atendido Prot. 95% · Atendido Carb. 98% · Atendido Gord. 104%" in marina, marina)
        assertEquals(listOf("coverage-guilherme"), s.coverageTags("guilherme"))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-003) C01 limites da faixa, só com os macros da meta`() {
        fun met(kcal: Double, protein: Double? = null, fat: Double? = null) = MenuRules.isTargetMet(Coverage("marina", FAKE_MENU_TODAY, kcal, protein, fat = fat))
        assertTrue(met(90.0, 110.0))
        assertTrue(met(100.0))
        assertFalse(met(89.9, 100.0))
        assertFalse(met(100.0, 110.1))
        assertFalse(met(100.0, 100.0, 111.0))
        // A target with only some of the macros has no calories to meet.
        assertTrue(met(0.0, 95.0))
        assertFalse(met(0.0, 62.0))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-003) C01 Meta sem calorias - mostra só os macros definidos, sem 0 por cento da meta (DIV-1309)`() {
        val world = MenuWorld()
        world.state.menus = world.state.menus.mapValues { (_, menu) ->
            menu.copy(coverage = menu.coverage.map { if (it.memberId == "marina") it.copy(kcal = 0.0, protein = 62.0, carbs = 117.0, fat = null) else it })
        }
        val s = screens(world)
        s.week()
        val marina = s.textsUnder("coverage-marina")
        assertTrue("Prot. 62% · Carb. 117%" in marina, marina)
        assertFalse("da meta" in marina, marina)
        assertFalse(s.hasLabel("Marina: ", substring = true))
        assertTrue(s.hasLabel("Você: 97% da meta"))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-003) C02 Valores da meta não aparecem - o adulto vê a cobertura percentual da outra adulta`() {
        val s = screens()
        s.week()
        assertTrue(s.hasLabel("Marina: 101% da meta"))
        assertTrue(s.hasLabel("Você: 97% da meta"))
        val texts = s.textsUnder("coverage-marina") + s.textsUnder("coverage-guilherme")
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
