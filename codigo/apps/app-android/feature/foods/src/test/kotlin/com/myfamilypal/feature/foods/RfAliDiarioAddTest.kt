package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.Meal
import java.time.LocalDateTime
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** "Adicionar alimento": the entries logged by the screen, newest last. */
private fun FoodsScreens.logged(member: String = "guilherme") = world.state.diary.entries.filter { it.memberId == member }.map { it.entry }

private val FoodsScreens.before get() = world.state.diary.entries.size

/** Searches [text] and opens "Quanto?" of [name]. */
private fun FoodsScreens.openFood(text: String, name: String) {
    type("Buscar alimento ou receita", text)
    click(name)
    exists("Quanto?")
}

class RfAliDiario003Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-003) C01 Registro com a medida do alimento`() {
        s.world.now = LocalDateTime.of(2026, 12, 12, 8, 0)
        s.add()
        s.exists("Café da manhã")
        s.openFood("pão it", "Pão italiano")
        s.type("Quantidade", "2")
        s.exists("228")
        s.clickLast("Registrar")
        val entry = s.logged().last()
        assertEquals("Pão italiano", entry.name)
        assertEquals(Meal.Breakfast, entry.meal)
        assertEquals(2.0, entry.quantity)
        assertEquals("medida-fatia", entry.measureId)
        assertEquals(1, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-DIARIO-003) C02 Trocar a medida`() {
        s.add()
        s.openFood("pão it", "Pão italiano")
        s.click("Medida")
        s.clickLast("grama", substring = true)
        s.type("Quantidade", "80")
        s.exists("182")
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
    fun `(RF-ALI-DIARIO-003) C05 Quantidade inválida`() {
        s.add()
        s.openFood("banana", "Banana")
        val count = s.before
        s.type("Quantidade", "0")
        s.exists("Informe uma quantidade maior que 0.")
        s.clickLast("Registrar")
        s.type("Quantidade", "")
        s.clickLast("Registrar")
        assertEquals(count, s.before)
    }

    @Test
    fun `(RF-ALI-DIARIO-003) C06 Alimento com restrição do membro`() {
        s.add(member = "lia")
        s.openFood("paçoca", "Paçoca")
        s.exists("Contém amendoim, que está nas alergias de Lia")
        s.clickLast("Registrar")
        s.exists("está marcado com amendoim", substring = true)
        s.clickLast("Registrar")
        assertEquals("Paçoca", s.logged("lia").last().name)
    }
}

class RfAliDiario005Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-005) C01 Registrar porções de uma receita`() {
        s.add(meal = "lunch")
        s.openFood("frango", "Frango ao curry com arroz")
        s.type("Quantidade", "1,5")
        s.exists("930")
        s.clickLast("Registrar")
        // Guilherme avoids lactose: the recipe asks for confirmation first (RF-ALI-RESTRICAO-005).
        s.clickLast("Registrar")
        val entry = s.logged().last()
        assertEquals(EntryKind.Recipe, entry.kind)
        assertEquals(Meal.Lunch, entry.meal)
        assertEquals(1.5, entry.quantity)
    }

    /** "Registrar no diário" of a recipe (RF-ALI-RECEITA-002, DEC-108): "Quanto?" opens with 1 serving of it. */
    @Test
    fun `(RF-ALI-DIARIO-005) C01 Registrar porções de uma receita a partir do detalhe da receita`() {
        s.add(member = "", date = "", recipe = "receita-frango-ao-curry-com-arroz")
        s.exists("620")
        s.type("Quantidade", "2")
        s.exists("1.240")
        s.clickLast("Registrar")
        s.clickLast("Registrar")
        val entry = s.logged().last()
        assertEquals(EntryKind.Recipe, entry.kind)
        assertEquals(2.0, entry.quantity)
        assertEquals(Meal.AfternoonSnack, entry.meal)
    }

    @Test
    fun `(RF-ALI-DIARIO-005) C02 Receita na lista de busca, com adição rápida`() {
        s.add(meal = "lunch")
        s.type("Buscar alimento ou receita", "frango")
        s.exists("1 porção · 620 kcal")
        s.exists("Receita")
        s.tap("Escolher Frango ao curry com arroz")
        s.click("Registrar 1 itens")
        val entry = s.logged().last()
        assertEquals(EntryKind.Recipe, entry.kind)
        assertEquals(1.0, entry.quantity)
    }
}

class RfAliDiario007Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-007) C01 Calorias rápidas`() {
        s.add(meal = "afternoon_snack")
        s.click("Calorias rápidas")
        s.type("Descrição", "Café na padaria")
        s.type("Calorias", "250")
        s.clickLast("Registrar")
        val entry = s.logged().last()
        assertEquals("Café na padaria", entry.name)
        assertEquals(EntryKind.Quick, entry.kind)
        assertEquals(Meal.AfternoonSnack, entry.meal)
        assertEquals(250.0, entry.values.kcal)
        assertEquals(0.0, entry.values.proteinG)
    }

    @Test
    fun `(RF-ALI-DIARIO-007) C02 Com macros`() {
        s.add(meal = "afternoon_snack")
        s.click("Calorias rápidas")
        s.type("Calorias", "250")
        s.type("Proteína", "8")
        s.clickLast("Registrar")
        val values = s.logged().last().values
        assertEquals(250.0, values.kcal)
        assertEquals(8.0, values.proteinG)
        assertEquals(0.0, values.carbsG)
    }

    @Test
    fun `(RF-ALI-DIARIO-007) C03 Valor fora do limite`() {
        s.add()
        s.click("Calorias rápidas")
        val count = s.before
        for (value in listOf("0", "5001")) {
            s.type("Calorias", value)
            s.clickLast("Registrar")
            s.exists("Informe de 1 a 5.000 kcal.")
        }
        assertEquals(count, s.before)
    }
}

class RfAliDiario009Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-009) C01 Marcar favorito`() {
        s.add()
        s.openFood("banana", "Banana")
        s.tap("Marcar como favorito")
        assertTrue(s.world.state.diary.favorites["guilherme"].orEmpty().any { it.itemId == "alimento-banana" })
        s.tap("Fechar")
        s.type("Buscar alimento ou receita", "")
        s.click("Favoritos")
        s.exists("Banana")
    }

    @Test
    fun `(RF-ALI-DIARIO-009) C02 Recentes`() {
        s.add()
        s.exists("Recentes")
        s.exists("Banana")
        s.exists("1 média", substring = true)
    }

    @Test
    fun `(RF-ALI-DIARIO-009) C03 Favoritos são de cada membro`() {
        s.add(member = "marina")
        s.click("Favoritos")
        s.absent("Pão italiano")
    }
}

class RfAliDiario011AddTest : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-011) C01 Responsável registra para o dependente`() {
        s.add(member = "lia", meal = "lunch")
        s.click("Calorias rápidas")
        s.type("Calorias", "300")
        s.clickLast("Registrar")
        val entry = s.logged("lia").last()
        assertEquals("Calorias rápidas", entry.name)
        assertEquals(Meal.Lunch, entry.meal)
        assertEquals("guilherme", entry.recordedBy)
    }
}

class RfAliDiario014AddTest : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-014) C05 Resumo compacto ao adicionar`() {
        s.add()
        assertTrue(s.hasLabel("Resumo do dia"))
        s.exists("953", substring = true)
        s.exists("1.247 de 2.200 kcal")
        s.absent("172", substring = true)
        assertTrue(s.hasLabel("Carboidrato", substring = true))
    }
}

class RfAliDiario017Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-017) C01 Juntar e registrar`() {
        s.add(meal = "breakfast")
        val count = s.before
        s.tap("Escolher Pão italiano")
        s.tap("Escolher Banana")
        s.click("Escolhidos (2)")
        s.exists("Escolhidos: 2 itens", substring = true)
        s.click("Registrar 2 itens")
        val added = s.logged().takeLast(2)
        assertEquals(count + 2, s.before)
        assertEquals(listOf("Pão italiano", "Banana"), added.map { it.name })
        assertTrue(added.all { it.meal == Meal.Breakfast })
        assertEquals(1, s.world.navigator.backs)
        // Back in the diary, the snackbar says what was logged.
        s.diary()
        s.exists("2 itens registrados no café da manhã.")
    }

    @Test
    fun `(RF-ALI-DIARIO-017) C02 Desistir`() {
        s.add()
        val count = s.before
        s.tap("Escolher Pão italiano")
        s.tap("Escolher Banana")
        s.tap("Voltar")
        s.exists("Descartar 2 itens escolhidos?")
        s.click("Descartar")
        assertEquals(1, s.world.navigator.backs)
        assertEquals(count, s.before)
    }
}
