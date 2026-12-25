package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.adapters.inbound.DiaryFormat
import com.myfamilypal.feature.foods.fake.FakePersona
import java.time.ZoneId
import kotlin.test.Test
import kotlin.test.assertEquals

class RfAliDiario011Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-011) C01 Registrar para o dependente - a hora do registro sai no relógio de quem lê, não em UTC (DIV-1177)`() {
        assertEquals("20:54", DiaryFormat.timeOf("2026-12-24T01:54:00.000Z", ZoneId.of("America/Bogota")))
    }

    @Test
    fun `(RF-ALI-DIARIO-011) C02 Adulto vê o diário de outro adulto`() {
        s.diary()
        s.click("Marina")
        s.exists("Diário da Marina.", substring = true)
        s.exists("Iogurte natural integral", substring = true)
        s.exists("Adicionar")
    }

    @Test
    fun `(RF-ALI-DIARIO-011) C04 Outro adulto da família`() {
        s.diary()
        s.click("Lia")
        s.exists("Diário da Lia. Todo adulto da família é responsável por ela", substring = true)
        s.exists("Paçoca", substring = true)
        // What another adult logged says who; the viewer's own records and Lia's do not.
        assertEquals(1, s.count("registrou", substring = true))
        s.exists("Marina registrou", substring = true)
    }
}
