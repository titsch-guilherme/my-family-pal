package com.myfamilypal.feature.recipes

import kotlin.test.Test
import kotlin.test.assertTrue

/** RF-ALI-RECEITA-009: content of one serving (prototype Receitas, state `detalhe`). */
class RfAliReceita009Test : RecipesScreenTest() {
    @Test
    fun `(RF-ALI-RECEITA-009) C01 Conteúdo por porção - cada ingrediente mostra sua parte de uma porção, e a porção a distribuição das calorias`() {
        s.detail()
        assertTrue(s.hasLabel("Carboidrato 43%, proteína 29%, gordura 28% das calorias"))
        s.click("Peito de frango")
        s.exists("Por porção: 125 g · 206 kcal · C 0 g · P 38,8 g · G 4,5 g")
    }

    @Test
    fun `(RF-ALI-RECEITA-009) C02 Nutrientes por porção - soma dos ingredientes, marcada como parcial se falta em algum`() {
        s.detail()
        s.exists("Nutrientes por porção")
        s.exists("Fibras")
        s.exists("2,1 g")
        s.exists("Sódio *")
        s.exists("* Parcial: algum ingrediente não informa este dado.")
    }

    @Test
    fun `(RF-ALI-RECEITA-009) C02 sob Gordura, a linha diz Saturada, como no protótipo (DIV-2771)`() {
        s.detail()
        s.exists("Saturada")
        s.absent("Gordura saturada", substring = true)
    }
}
