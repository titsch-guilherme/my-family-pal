package com.myfamilypal.feature.foods

import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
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
    fun `(RF-ALI-ALIMENTO-001) C04 Favoritos primeiro no Adicionar alimento (DEC-742)`() {
        s.add(meal = "afternoon_snack")
        s.type("Buscar alimento ou receita", "iogurte")
        // The favorite first, then the order of the search, by name.
        val shown = listOf("Iogurte grego natural", "Iogurte desnatado", "Iogurte natural integral")
            .sortedBy { compose.onAllNodesWithText(it)[0].fetchSemanticsNode().positionInRoot.y }
        assertEquals(listOf("Iogurte natural integral", "Iogurte desnatado", "Iogurte grego natural"), shown)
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
}
