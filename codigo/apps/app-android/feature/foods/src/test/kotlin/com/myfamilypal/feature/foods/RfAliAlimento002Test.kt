package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.adapters.inbound.CameraAccess
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

/** The reader lives in "Adicionar alimento" on the app (prototype AdicionarAlimento `leitor`). */
class RfAliAlimento002Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-ALIMENTO-002) C01 Produto encontrado pela câmera`() {
        s.openReader()
        s.world.reader.read(YOGURT_CODE)
        s.idle()
        s.exists("Produto encontrado · código $YOGURT_CODE")
        s.exists("Iogurte natural integral")
        // Values per 100 g of the label: 61 kcal.
        assertEquals("100", s.valueOf("Quantidade"))
        s.exists("61")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-002) C02 Código digitado`() {
        s.openReader()
        s.click("Digitar o código")
        s.exists("Digitar o código")
        s.type("Código de barras", YOGURT_CODE)
        s.click("Buscar")
        s.exists("Produto encontrado · código $YOGURT_CODE")
        assertEquals("100", s.valueOf("Quantidade"))
    }

    @Test
    fun `(RF-ALI-ALIMENTO-002) C03 Acesso à câmera negado`() {
        s.world.reader.access = CameraAccess.NotAsked
        s.world.reader.grantOnRequest = false
        s.openReader()
        s.click("Usar a câmera")
        s.exists("Sem acesso à câmera")
        s.exists("Para ler pela câmera, permita o acesso nas configurações do aparelho. Você também pode digitar o código ou buscar pelo nome.")
        assertFalse(s.world.reader.open)
        s.exists("Digitar o código")
        s.click("Buscar pelo nome")
        s.exists("Adicionar alimento")
        s.exists("Buscar alimento ou receita")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-002) C04 Código inválido`() {
        s.openReader()
        s.click("Digitar o código")
        val before = s.world.navigator.routes.size
        s.type("Código de barras", "78912A")
        s.click("Buscar")
        s.exists("O código de barras tem de 8 a 14 números.")
        s.absent("Quanto?")
        s.type("Código de barras", "123456789012345")
        s.click("Buscar")
        s.exists("O código de barras tem de 8 a 14 números.")
        s.absent("Não encontramos", substring = true)
        assertEquals(before, s.world.navigator.routes.size)
    }
}
