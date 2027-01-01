package com.myfamilypal.feature.foods

import kotlin.test.Test
import kotlin.test.assertEquals

class RfAliAlimento013Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-ALIMENTO-013) C01 Detalhe com nutrientes`() {
        s.detail("alimento-iogurte-natural-integral")
        s.exists("Informação nutricional (por 100 g)")
        s.exists("Açúcares")
        s.exists("4,7 g")
        s.exists("Sódio")
        s.exists("50 mg")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-013) C01 sob Gordura, as linhas dizem Saturada e Insaturada, como no protótipo (DIV-2752)`() {
        s.detail("alimento-iogurte-natural-integral")
        s.exists("Saturada")
        s.exists("Insaturada")
        s.absent("Gordura saturada")
        s.absent("Gordura insaturada")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-013) C02 Nutriente não informado`() {
        s.detail("alimento-pao-de-queijo-da-vo")
        s.absent("Sódio")
        s.exists("Outros nutrientes não informados.")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-013) C03 Cadastrar nutrientes opcionais`() {
        s.form()
        s.exists("Outros nutrientes (opcional)")
        s.fill(compose, "Nome", "Pão integral da feira")
        s.fill(compose, "Carboidrato, g", "43")
        s.fill(compose, "Proteína, g", "12")
        s.fill(compose, "Gordura, g", "4")
        s.fill(compose, "Fibras, g", "6,9")
        s.click("Salvar")
        assertEquals(mapOf("fiber" to 6.9), s.world.state.family.first { it.name == "Pão integral da feira" }.nutrientsPer100)
    }
}
