package com.myfamilypal.feature.foods

import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performTextInput
import com.myfamilypal.feature.foods.adapters.inbound.FoodsListViewModel
import com.myfamilypal.feature.foods.adapters.inbound.Load
import com.myfamilypal.feature.foods.application.FoodsUseCases
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

class RfAliAlimento001Test : FoodsScreenTest() {
    private fun type(text: String) {
        compose.onNodeWithContentDescription("Buscar alimento").performTextInput(text)
        s.idle(FoodsListViewModel.SEARCH_DEBOUNCE_MS + 50)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-001) C01 Busca encontra itens do catálogo base e da família`() {
        s.list()
        s.exists("Da família (3)")
        s.exists("Catálogo base")
        type("iogurte")
        // The family's yogurt first, then the base ones, each with its meta line and macros.
        s.exists("Da família (1)")
        s.exists("Iogurte de morango da Lia")
        s.exists("Iogurte natural integral")
        s.exists("Iogurte grego natural")
        s.absent("Pão de queijo da vó")
        s.exists("1 pote · 170 g · 104 kcal")
        s.exists("Verificado", substring = true)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-001) C02 Busca sem resultado`() {
        s.list()
        type("xyzw")
        s.exists("Nada encontrado para “xyzw”")
        s.exists("Cadastrar alimento")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-001) C03 Busca curta demais`() {
        // One character does not search: the list stays as it was, and the use case sends no text.
        assertEquals("", FoodsUseCases.searchText(" i "))
        s.list()
        type("i")
        s.exists("Da família (3)")
        s.absent("Nada encontrado", substring = true)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-001) C04 Favoritos primeiro no Adicionar alimento (decidido em 2026-12-18, DEC-742)`() {
        fun top(name: String) = compose.onNodeWithText(name).fetchSemanticsNode().positionInRoot.y
        val names = listOf("Iogurte grego natural", "Iogurte natural integral")
        s.world.state.diary.favorites = mutableMapOf()
        s.add()
        s.type("Buscar alimento ou receita", "iogurte")
        assertEquals(names, names.sortedBy(::top))
        s.click(names[1])
        s.tap("Marcar como favorito")
        s.tap("Voltar")
        assertEquals(names.reversed(), names.sortedBy(::top))
    }

    @Test
    fun `família com 30 alimentos, Carregar mais traz o 26º em diante`() {
        val w = FoodsWorld().apply {
            state.family = (1..30).map { n -> state.family[0].copy(foodId = "f-$n", name = "Alimento %02d".format(n)) }
        }
        val screens = FoodsScreens(compose, w)
        val vm = screens.list()
        val ready = assertIs<Load.Ready<FoodsListViewModel.Results>>(assertIs<Load.Ready<FoodsListViewModel.State>>(vm.state.value).value.results)
        assertEquals(25, ready.value.items.size)
        screens.click("Carregar mais")
        screens.exists("Alimento 30")
    }

    /** The texts of the card of [name] on the list: the name, the measure, the badges and the macros. */
    private fun card(name: String) = compose.onNodeWithText(name).fetchSemanticsNode().config[SemanticsProperties.Text].map { it.text }

    @Test
    fun `(RF-ALI-ALIMENTO-001) A lista mantém a ordem de nome que recebe, com o selo Favorito do membro (DEC-740, DIV-304)`() {
        fun top(name: String) = compose.onNodeWithText(name).fetchSemanticsNode().positionInRoot.y
        // The service sorts by name (rf-ali-alimento-001.test.ts, query-side); here the fake does, and the list keeps the order it gets.
        s.world.state.family = s.world.state.family.sortedByDescending { it.name }
        s.list()
        val names = listOf("Granola caseira", "Iogurte de morango da Lia", "Pão de queijo da vó")
        assertEquals(names, names.sortedBy(::top))
        // Only the one marked carries the badge.
        assertEquals(listOf("Granola caseira"), names.filter { "Favorito" in card(it) })
    }

    @Test
    fun `(RF-ALI-ALIMENTO-001) Sem favoritos, nenhum alimento da lista leva o selo (DEC-740, DIV-304)`() {
        s.world.state.diary.favorites = mutableMapOf()
        s.list()
        s.exists("Granola caseira")
        s.absent("Favorito")
    }
}
