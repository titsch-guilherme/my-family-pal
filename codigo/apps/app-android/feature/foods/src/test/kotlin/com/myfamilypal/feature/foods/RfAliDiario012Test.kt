package com.myfamilypal.feature.foods

import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.onAllNodesWithText
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.adapters.inbound.NutrientSum
import com.myfamilypal.feature.foods.adapters.inbound.partialNotes
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue
import org.robolectric.RuntimeEnvironment

class RfAliDiario012Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-012) C01 Nutrientes somados`() {
        s.diary()
        s.tap("Mais ações")
        s.click("Nutrientes de hoje")
        assertEquals(MfpRoute.DiaryNutrients("guilherme", "2026-12-12"), s.world.navigator.routes.last())
        s.nutrients()
        s.exists("Calorias")
        s.exists("Carboidrato")
        s.exists("Fibra", substring = true)
        s.exists("Valores de cada registro guardados na hora de registrar.")
    }

    @Test
    fun `(RF-ALI-DIARIO-012) C02 Nutriente com dado parcial`() {
        s.nutrients()
        s.exists("* Parcial:", substring = true)
        // DIV-199, as the web: the day's items lack different nutrients in different counts, so each count names them
        // ("1 item sem fibras, gordura saturada e sódio"); one count alone gives "1 item sem este dado".
        s.exists("* Parcial: 1 item sem", substring = true)
    }

    @Test
    fun `(RF-ALI-DIARIO-012) C02 A nota conta os itens de cada nutriente, no singular ou no plural (DIV-1302)`() {
        fun notes(vararg sums: Pair<String, Int>) =
            partialNotes(RuntimeEnvironment.getApplication().resources, sums.map { (id, missing) -> NutrientSum(id, 0.0, missing) })
        assertEquals(listOf("* Parcial: 1 item sem este dado"), notes("sodium" to 1, "fiber" to 0))
        assertEquals(listOf("* Parcial: 2 itens sem este dado"), notes("sodium" to 2, "fiber" to 2))
        assertEquals(listOf("* Parcial: 1 item sem sódio", "* Parcial: 2 itens sem fibras e açúcares"), notes("sodium" to 1, "fiber" to 2, "sugars" to 2))
        assertEquals(emptyList(), notes("sodium" to 0))
    }

    @Test
    fun `(RF-ALI-DIARIO-012) C01 Saturada fica sob Gordura, pelo nome curto (DEC-740, DIV-307)`() {
        s.nutrients()
        val labels = factsUnder("Nutrientes de hoje").map { it.first.removeSuffix(" *") }
        assertEquals("Saturada", labels[labels.indexOf("Gordura") + 1])
        s.absent("Gordura saturada")
    }

    @Test
    fun `(RF-ALI-DIARIO-012) C02 O asterisco marca só os nutrientes que a nota cita (DEC-740, DIV-307)`() {
        // Every item says its sodium, so one nutrient of the day is complete and must not carry the mark.
        s.world.state.diary.entries = s.world.state.diary.entries
            .map { if ("sodium" in it.entry.nutrients) it else it.copy(entry = it.entry.copy(nutrients = it.entry.nutrients + ("sodium" to 1.0))) }.toMutableList()
        s.nutrients()
        val rows = factsUnder("Nutrientes de hoje").map { it.first }
        val marked = rows.filter { it.endsWith(" *") }.map { it.removeSuffix(" *") }
        assertTrue(marked.isNotEmpty())
        assertTrue("Sódio" in rows, "$rows")
        // The macros are always known; the notes name every starred nutrient, by its full name.
        assertTrue(marked.none { it in setOf("Calorias", "Carboidrato", "Proteína", "Gordura") })
        val notes = compose.onAllNodesWithText("* Parcial:", substring = true).fetchSemanticsNodes()
            .joinToString(" ") { node -> node.config[SemanticsProperties.Text].joinToString(" ") { it.text } }
        marked.forEach { name -> assertTrue((if (name == "Saturada") "gordura saturada" else name.lowercase()) in notes, "$name in $notes") }
        rows.filterNot { it.endsWith(" *") }.drop(1).forEach { name -> assertFalse(Regex("\\b${name.lowercase()}\\b(?! saturada)") in notes, "$name in $notes") }
    }

    @Test
    fun `(RF-ALI-DIARIO-012) C01 A frase dos valores guardados fica fora do quadro, abaixo das notas (DEC-740, DIV-307)`() {
        s.nutrients()
        val frozen = s.node("Valores de cada registro guardados na hora de registrar.").fetchSemanticsNode().positionInRoot
        val notes = compose.onAllNodesWithText("* Parcial:", substring = true).fetchSemanticsNodes().map { it.positionInRoot }
        assertTrue(notes.all { it.y < frozen.y })
        // The panel has a padding of its own: what is outside starts to the left of what is inside.
        assertTrue(notes.all { it.x > frozen.x })
    }
}
