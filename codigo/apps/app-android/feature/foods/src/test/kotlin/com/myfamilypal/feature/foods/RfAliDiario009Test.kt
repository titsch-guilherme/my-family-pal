package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.Meal
import java.time.LocalDateTime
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
