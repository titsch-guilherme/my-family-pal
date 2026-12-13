package com.myfamilypal.feature.recipes

import kotlin.test.Test

/** RF-ALI-RESTRICAO-005 C02: the recipe with an allergen the user avoids warns with the user's name. */
class RfAliRestricao005Test : RecipesScreenTest() {
    @Test
    fun `(RF-ALI-RESTRICAO-005) C02 Receita - a lista marca o alérgeno que o usuário evita com o nome dele`() {
        s.list()
        s.exists("Contém leite · Guilherme")
        s.exists("Contém ovo")
    }

    @Test
    fun `(RF-ALI-RESTRICAO-005) C02 Receita - no detalhe, o aviso cita o ingrediente e a restrição`() {
        s.detail()
        s.exists("Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme.")
    }
}
