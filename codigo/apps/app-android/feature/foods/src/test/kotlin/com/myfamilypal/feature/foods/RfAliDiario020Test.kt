package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.adapters.inbound.QuickTexts
import com.myfamilypal.feature.foods.domain.DiaryEntry
import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.QuickChanges
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull
import kotlinx.coroutines.runBlocking

/** "Alterar registro" of quick calories: each value on its own (RN-ALI-DIARIO-023). */
class RfAliDiario020Test : FoodsScreenTest() {
    private val today = LocalDate.parse("2026-12-12")

    /** "Café na padaria": 250 kcal, 8 g of protein and 30 g of carbs, in the afternoon snack. */
    private fun bakery(): DiaryEntry {
        runBlocking { s.world.gateway.logFood("familia-silva", "guilherme", today, Meal.AfternoonSnack, listOf(LogItem.Quick(Macros(250.0, 8.0, 30.0, 0.0), "Café na padaria"))) }
        return s.logged().last().also { s.editEntry(it.entryId) }
    }

    private fun DiaryEntry.now() = s.world.state.diary.entries.first { it.entry.entryId == entryId }.entry

    @Test
    fun `(RF-ALI-DIARIO-020) C01 Mudar só as calorias`() {
        val entry = bakery()
        assertEquals(listOf("250", "Café na padaria", "30", "8", ""), listOf("Calorias", "Descrição", "Carboidrato", "Proteína", "Gordura").map(s::valueOf))
        s.type("Calorias", "300")
        s.click("Salvar")
        assertEquals(Macros(300.0, 8.0, 30.0, 0.0), entry.now().values)
        assertEquals("Café na padaria", entry.now().name)
        assertEquals(1, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-DIARIO-020) C02 Mudar só um macro`() {
        val entry = bakery()
        s.type("Proteína", "12")
        s.click("Salvar")
        assertEquals(Macros(250.0, 12.0, 30.0, 0.0), entry.now().values)
    }

    @Test
    fun `(RF-ALI-DIARIO-020) C03 Preencher ou apagar um macro`() {
        fun party() = s.logged("lia").first { it.name == "Festa na escola" }
        s.editEntry(party().entryId, member = "lia")
        s.type("Gordura", "10")
        s.click("Salvar")
        assertEquals(Macros(200.0, 0.0, 0.0, 10.0), party().values)
        s.editEntry(party().entryId, member = "lia")
        assertEquals("10", s.valueOf("Gordura"))
        s.type("Gordura", "")
        s.click("Salvar")
        assertEquals(Macros(200.0, 0.0, 0.0, 0.0), party().values)
    }

    @Test
    fun `(RF-ALI-DIARIO-020) C04 Mudar a descrição`() {
        val entry = bakery()
        s.type("Descrição", " Lanche na padaria ")
        s.click("Salvar")
        assertEquals("Lanche na padaria", entry.now().name)
        s.editEntry(entry.entryId)
        s.type("Descrição", "")
        s.click("Salvar")
        assertEquals("Calorias rápidas", entry.now().name)
        assertEquals(entry.values, entry.now().values)
    }

    @Test
    fun `(RF-ALI-DIARIO-020) C05 Macros acima das calorias`() {
        val entry = bakery()
        s.absent("Pelos macros", substring = true)
        s.type("Proteína", "12")
        s.type("Gordura", "20")
        s.exists("Pelos macros, seriam cerca de 350 kcal. Vale o que você informou.")
        s.click("Salvar")
        assertEquals(Macros(250.0, 12.0, 30.0, 20.0), entry.now().values)
    }

    @Test
    fun `(RF-ALI-DIARIO-020) C06 Valor fora do limite ao alterar`() {
        val entry = bakery()
        for (value in listOf("", "0", "5001")) {
            s.type("Calorias", value)
            s.exists("Informe de 1 a 5.000 kcal.")
            s.click("Salvar")
        }
        s.type("Calorias", "250")
        s.absent("Informe de 1 a 5.000 kcal.")
        s.type("Carboidrato", "501")
        s.exists("Até 500 g.")
        s.click("Salvar")
        assertEquals(entry, entry.now())
        assertEquals(0, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-DIARIO-020) C02 o valor que mudou em outro aparelho, com a tela aberta, não volta atrás`() {
        val entry = bakery()
        val diary = s.world.state.diary
        diary.entries = diary.entries.map { if (it.entry.entryId == entry.entryId) it.copy(entry = entry.copy(name = "Café da esquina", meal = Meal.Dinner, values = entry.values.copy(kcal = 300.0))) else it }
        s.world.changes.changed()
        s.idle()
        s.exists("Café da esquina")
        s.type("Proteína", "12")
        s.click("Salvar")
        assertEquals(Macros(300.0, 12.0, 30.0, 0.0), entry.now().values)
        assertEquals("Café da esquina", entry.now().name)
        assertEquals(Meal.Dinner, entry.now().meal)
    }

    @Test
    fun `(RF-ALI-DIARIO-007) RN-ALI-DIARIO-023 o aviso dos macros também aparece ao registrar`() {
        s.add(meal = "afternoon_snack")
        s.click("Calorias rápidas")
        s.type("Calorias", "100")
        s.type("Gordura", "20")
        s.exists("Pelos macros, seriam cerca de 180 kcal. Vale o que você informou.")
        s.clickLast("Registrar")
        assertEquals(Macros(100.0, 0.0, 0.0, 20.0), s.logged().last().values)
    }

    @Test
    fun `(RF-ALI-DIARIO-020) C05 o aviso só vem acima de 10 por cento e de 10 kcal`() {
        fun above(kcal: String, carbs: String, fat: String = "") = QuickTexts(kcal = kcal, carbs = carbs, fat = fat).kcalOfMacrosAbove
        // 110 kcal over 100, and 60 over 50: exactly at the limits.
        assertNull(above("100", "27,5"))
        assertNull(above("50", "15"))
        assertEquals(110.0, above("100", "27,6"))
        assertEquals(60.0, above("50", "15,1"))
        assertNull(above("300", "31", "19"))
        assertNull(above("", "100"))
        assertNull(above("100", "501"))
    }

    @Test
    fun `(RF-ALI-DIARIO-020) C02 o que não foi tocado não vai no pedido`() {
        val entry = DiaryEntry(
            entryId = "e", meal = Meal.Lunch, kind = EntryKind.Quick, name = "Almoço", values = Macros(700.0, 30.126, 60.0, 0.0),
            recordedBy = "guilherme", recordedAt = "2026-12-12T12:00:00-03:00", sourceId = null, quantity = null, measureName = null, measureId = null,
            nutrients = emptyMap(), baseAmount = null, liquid = false,
        )
        val start = QuickTexts.of(entry)
        assertEquals("30,13", start.protein)
        assertEquals(QuickChanges(), start.changesOf(entry))
        assertEquals(QuickChanges(kcal = 650.0), start.copy(kcal = "650").changesOf(entry))
        assertEquals(QuickChanges(carbsG = 0.0, name = ""), start.copy(name = " ", carbs = "").changesOf(entry))
        // Grams with one decimal, as the contract keeps them.
        assertEquals(QuickChanges(fatG = 8.3), start.copy(fat = "8,25").changesOf(entry))
    }
}
