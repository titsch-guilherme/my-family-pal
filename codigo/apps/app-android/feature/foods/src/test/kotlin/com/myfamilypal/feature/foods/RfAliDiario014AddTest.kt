package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.Meal
import java.time.LocalDateTime
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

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
