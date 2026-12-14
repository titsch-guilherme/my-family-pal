package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import kotlin.test.Test
import kotlin.test.assertEquals

class RfAliAlimento008Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-ALIMENTO-008) C01 Código desconhecido`() {
        s.openReader()
        s.click("Digitar o código")
        s.type("Código de barras", "7890000000017")
        s.click("Buscar")
        s.exists("Não encontramos o código 7890000000017")
        s.click("Cadastrar com este código")
        assertEquals(MfpRoute.FoodCreateWithCode("7890000000017"), s.world.navigator.routes.last())
        s.form(barcode = "7890000000017")
        assertEquals("7890000000017", s.valueOf("Código de barras"))
    }
}
