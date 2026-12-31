package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.adapters.inbound.AddFoodRoute
import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.Meal
import java.time.LocalDateTime
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class RfAliDiario003Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-003) C01 Registro com a medida do alimento`() {
        s.world.now = LocalDateTime.of(2026, 12, 12, 8, 0)
        s.add()
        s.exists("Café da manhã")
        s.openFood("pão it", "Pão italiano")
        s.type("Quanto?", "2")
        s.exists("228")
        s.clickLast("Registrar")
        val entry = s.logged().last()
        assertEquals("Pão italiano", entry.name)
        assertEquals(Meal.Breakfast, entry.meal)
        assertEquals(2.0, entry.quantity)
        assertEquals("medida-fatia", entry.measureId)
        assertEquals(0, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-DIARIO-003) C02 Trocar a medida`() {
        s.add()
        s.openFood("pão it", "Pão italiano")
        s.click("Medida")
        s.clickLast("grama", substring = true)
        s.type("Quanto?", "80")
        s.exists("182")
    }

    @Test
    fun `(RF-ALI-DIARIO-003) C02 Trocar a medida - o ponto do milhar digitado em português é lido como milhar`() {
        s.add()
        s.openFood("pão it", "Pão italiano")
        s.click("Medida")
        s.clickLast("grama", substring = true)
        s.type("Quanto?", "1.500")
        s.clickLast("Registrar")
        assertEquals(1500.0, s.logged().last().quantity) // never 1.5 g (DEC-2011)
    }

    @Test
    fun `(RF-ALI-DIARIO-003) C03 Escolher outra refeição`() {
        s.world.now = LocalDateTime.of(2026, 12, 12, 8, 0)
        s.add()
        s.click("Refeição")
        s.clickLast("Lanche da tarde")
        s.openFood("banana", "Banana")
        s.clickLast("Registrar")
        assertEquals(Meal.AfternoonSnack, s.logged().last().meal)
    }

    @Test
    fun `(RF-ALI-DIARIO-003) C04 Cadastrar a partir da busca`() {
        s.add()
        s.click("Cadastrar")
        s.exists("Cadastrar o quê?")
        s.exists("Novo alimento")
        s.exists("Nova receita")
    }

    @Test
    fun `(RF-ALI-DIARIO-003) C04 Cadastrar a partir da busca - volta com o item novo na lista (DIV-1311)`() {
        val vm = s.add(meal = "dinner")
        s.type("Buscar alimento ou receita", "biscoito de polvilho")
        s.exists("Nada encontrado para “biscoito de polvilho”")
        s.form()
        s.fill(compose, "Nome", "Biscoito de polvilho")
        s.fill(compose, "Carboidrato, g", "80")
        s.fill(compose, "Proteína, g", "2")
        s.fill(compose, "Gordura, g", "15")
        s.click("Salvar")
        s.show { AddFoodRoute("guilherme", "2026-12-12", "dinner", null, vm) }
        s.idle(1_500)
        s.absent("Nada encontrado para “biscoito de polvilho”")
        assertTrue(s.hasLabel("Escolher Biscoito de polvilho"))
        s.exists("Alimento salvo.")
    }

    @Test
    fun `(RF-ALI-DIARIO-003) C05 Quantidade inválida`() {
        s.add()
        s.openFood("banana", "Banana")
        val count = s.before
        s.type("Quanto?", "0")
        s.exists("Informe uma quantidade maior que 0.")
        s.clickLast("Registrar")
        s.type("Quanto?", "")
        s.clickLast("Registrar")
        assertEquals(count, s.before)
        s.type("Quanto?", "10001")
        s.exists("Informe uma quantidade menor.")
        s.absent("Informe uma quantidade maior que 0.")
        assertFalse(s.enabled("Registrar"))
    }

    @Test
    fun `(RF-ALI-DIARIO-003) C06 Alimento com restrição do membro`() {
        s.add(member = "lia")
        s.openFood("paçoca", "Paçoca")
        // DEC-740: the same warning as the food detail and the web; the scenario's text went to the 02 round (DIV-310).
        s.exists("Contém amendoim: atenção à alergia a amendoim de Lia")
        s.clickLast("Registrar")
        s.exists("está marcado com amendoim", substring = true)
        s.clickLast("Registrar")
        assertEquals("Paçoca", s.logged("lia").last().name)
    }
}
