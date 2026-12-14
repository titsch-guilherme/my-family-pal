package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import java.time.LocalDateTime
import kotlin.test.Test
import kotlin.test.assertEquals

class RfAliDiario015Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-015) C01 Escolher a refeição`() {
        s.world.now = LocalDateTime.of(2026, 12, 12, 15, 30)
        s.diary()
        s.clickLast("Adicionar")
        s.exists("Adicionar em")
        s.exists("Agora · 15:30")
        s.clickLast("Lanche da tarde")
        assertEquals(MfpRoute.DiaryAdd("guilherme", "2026-12-12", "afternoon_snack"), s.world.navigator.routes.last())
    }

    @Test
    fun `(RF-ALI-DIARIO-015) C02 Lanche da noite desligado`() {
        s.world.now = LocalDateTime.of(2026, 12, 12, 23, 0)
        s.diary()
        s.clickLast("Adicionar")
        // The meal is still offered (records are never blocked); the window of the hour picks it.
        s.exists("Agora · 23:00")
        s.clickLast("Lanche da noite")
        assertEquals("late_snack", (s.world.navigator.routes.last() as MfpRoute.DiaryAdd).meal)
    }

    @Test
    fun `(RF-ALI-DIARIO-015) C03 Exercício`() {
        s.diary()
        s.clickLast("Adicionar")
        s.exists("Registro rápido de treino, na área de saúde")
        s.click("Exercício")
        assertEquals(MfpRoute.Workouts, s.world.navigator.routes.last())
    }
}
