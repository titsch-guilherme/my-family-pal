package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

/** The reader from the food list (prototype Alimentos, "Ler código de barras"): no meal, the food opens its detail. */
class RfAliAlimento002ListaTest : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-ALIMENTO-002) C01 Produto encontrado pela câmera a partir da lista`() {
        s.list()
        s.click("Ler código de barras")
        assertEquals(MfpRoute.FoodBarcode, s.world.navigator.routes.last())
        s.barcode()
        s.world.reader.read(YOGURT_CODE)
        s.idle()
        assertIs<MfpRoute.FoodDetail>(s.world.navigator.routes.last())
    }

    @Test
    fun `(RF-ALI-ALIMENTO-002) C02 Código digitado a partir da lista`() {
        s.barcode()
        s.click("Digitar o código")
        s.type("Código de barras", YOGURT_CODE)
        s.click("Buscar")
        assertIs<MfpRoute.FoodDetail>(s.world.navigator.routes.last())
    }

    @Test
    fun `(RF-ALI-ALIMENTO-008) C01 Código desconhecido a partir da lista`() {
        s.barcode()
        s.world.reader.read(UNKNOWN_CODE)
        s.idle()
        s.exists("Não encontramos o código $UNKNOWN_CODE")
        s.click("Cadastrar com este código")
        assertEquals(MfpRoute.FoodCreateWithCode(UNKNOWN_CODE), s.world.navigator.routes.last())
    }
}
