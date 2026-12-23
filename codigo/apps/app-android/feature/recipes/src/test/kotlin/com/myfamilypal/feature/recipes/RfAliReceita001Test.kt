package com.myfamilypal.feature.recipes

import com.myfamilypal.feature.recipes.fake.FakeRecipesPersona
import kotlin.test.Test

/** RF-ALI-RECEITA-001: the family's recipes, by meal and name (prototype Receitas, states `lista` and `vazio`). */
class RfAliReceita001Test : RecipesScreenTest() {
    @Test
    fun `(RF-ALI-RECEITA-001) C01 Lista com filtro - o chip mostra só as receitas da refeição, com refeições, tempo, porções e macros por porção`() {
        s.list()
        s.exists("Frango ao curry com arroz")
        s.exists("4 porções · 40 min · 620 kcal por porção")
        s.exists("Para Almoço e jantar · P 43 g · C 65 g · G 19 g")
        s.click("Café da manhã")
        s.exists("Omelete de legumes")
        s.absent("Frango ao curry com arroz")
        s.absent("Feijoada")
        s.click("Almoço e jantar")
        s.exists("Feijoada")
        s.absent("Omelete de legumes")
    }

    @Test
    fun `(RF-ALI-RECEITA-001) C02 Busca por nome - sem diferenciar acentos e maiúsculas`() {
        s.list()
        s.type("Buscar receita", "GRAO")
        s.exists("Salada de grão-de-bico")
        s.absent("Feijoada")
        s.type("Buscar receita", "pizza")
        s.exists("Nada encontrado para “pizza”")
    }

    @Test
    fun `(RF-ALI-RECEITA-001) C03 Catálogo vazio - o app convida a criar a primeira receita`() {
        val s = RecipesScreens(compose, RecipesWorld(FakeRecipesPersona.EmptyFamily))
        s.list()
        s.exists("Nenhuma receita ainda")
        s.exists("Criar receita")
        s.absent("Buscar receita")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-013) C02 O guia do cardápio abre a lista no grupo da refeição`() {
        s.list(meal = "breakfast")
        s.exists("Omelete de legumes")
        s.absent("Frango ao curry com arroz")
    }
}
