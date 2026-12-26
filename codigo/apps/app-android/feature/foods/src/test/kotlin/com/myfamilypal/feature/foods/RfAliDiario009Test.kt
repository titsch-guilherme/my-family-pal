package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.Meal
import java.time.LocalDateTime
import com.myfamilypal.feature.foods.adapters.inbound.Load
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class RfAliDiario009Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-009) C01 Marcar favorito`() {
        s.add()
        s.openFood("banana", "Banana")
        s.tap("Marcar como favorito")
        assertTrue(s.world.state.diary.favorites["guilherme"].orEmpty().any { it.itemId == "alimento-banana" })
        s.tap("Voltar")
        s.type("Buscar alimento ou receita", "")
        s.click("Favoritos")
        s.exists("Banana")
    }

    @Test
    fun `(RF-ALI-DIARIO-009) C01 Desmarcar tira dos favoritos na hora`() {
        s.add()
        s.click("Favoritos")
        s.click("Pão italiano")
        s.tap("Tirar dos favoritos")
        // The heart of the open item follows the read made after the command (DIV-1625).
        assertTrue(s.hasLabel("Marcar como favorito"))
        s.tap("Voltar")
        s.click("Favoritos")
        s.absent("Pão italiano")
    }

    @Test
    fun `(RF-ALI-DIARIO-009) C02 Recentes`() {
        s.add()
        s.exists("Recentes")
        s.exists("Banana")
        s.exists("1 média", substring = true)
    }

    @Test
    fun `(RF-ALI-DIARIO-009) C03 Favoritos são da família`() {
        s.add(member = "marina")
        s.click("Favoritos")
        // Guilherme marcou o pão italiano; ele aparece também no diário da Marina.
        s.exists("Pão italiano")
    }

    @Test
    fun `(RF-ALI-DIARIO-009) C01 O coração marcado em Quanto chega à lista de alimentos já aberta`() {
        val list = s.list()
        fun favorites() = (list.state.value as Load.Ready).value.favorites
        assertTrue("alimento-banana" !in favorites())
        s.add()
        s.openFood("banana", "Banana")
        s.tap("Marcar como favorito")
        s.idle(2_000)
        assertTrue("alimento-banana" in favorites())
        s.tap("Tirar dos favoritos")
        s.idle(2_000)
        assertTrue("alimento-banana" !in favorites())
    }
}
