package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.adapters.inbound.DiaryFormat
import com.myfamilypal.feature.foods.adapters.inbound.FoodsFormat
import com.myfamilypal.feature.foods.domain.Measure
import org.robolectric.RuntimeEnvironment
import kotlin.test.Test
import kotlin.test.assertEquals

class RfAliAlimento010Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-ALIMENTO-010) C01 Escolher a medida`() {
        // "Quanto?" opens on the food's own measure (fatia); two slices are computed from its grams.
        s.add()
        s.openFood("pão it", "Pão italiano")
        s.type("Quanto?", "2")
        s.exists("228")
        s.click("Medida")
        s.exists("grama", substring = true)
        s.clickLast("fatia", substring = true)
        s.clickLast("Registrar")
        val entry = s.logged().last()
        assertEquals("medida-fatia", entry.measureId)
        assertEquals(2.0, entry.quantity)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-010) C02 Medida de volume do catálogo`() {
        // A liquid offers the catalog's volume measures: 2 × "colher de sopa (15 mL)" is 30 mL.
        s.add()
        s.openFood("suco", "Suco de laranja")
        s.click("Medida")
        s.clickLast("colher de sopa (15 mL)", substring = true)
        s.type("Quanto?", "2")
        // The line reads the measure in the language of the app, in the plural (DIV-2033).
        s.exists("2 colheres de sopa · 30 mL", substring = true)
        s.clickLast("Registrar")
        val entry = s.logged().last()
        assertEquals("tablespoon", entry.measureName)
        assertEquals(2.0, entry.quantity)
        assertEquals(30.0, entry.baseAmount)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-010) C03 Adicionar uma medida a um alimento da família`() {
        s.measures("alimento-granola-caseira")
        s.exists("Medidas do Granola caseira. Gramas sempre existem.")
        s.click("Adicionar medida")
        s.exists("Use um valor maior que 0.")
        s.fill(compose, "Equivale a, g", "45")
        s.fill(compose, "Nome", "pote pequeno")
        s.click("Adicionar medida")
        val added = s.world.food("alimento-granola-caseira")!!.measures.last()
        assertEquals("pote pequeno", added.name)
        assertEquals(45.0, added.baseAmount)
        s.exists("1 pote pequeno")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-010) a medida sem nome é porção no alimento e em Quanto (DIV-2224)`() {
        val res = RuntimeEnvironment.getApplication().resources
        val portion = Measure("medida-1", "serving", baseAmount = 50.0)
        assertEquals("porção", FoodsFormat.measureName(res, portion))
        assertEquals("porção", FoodsFormat.defaultMeasureName(res, "serving"))
        assertEquals("porção (50 g)", DiaryFormat.measureOption(res, portion, liquid = false))
        s.measures("alimento-granola-caseira")
        s.click("Medida")
        s.absent("porção padrão", substring = true)
    }
}
