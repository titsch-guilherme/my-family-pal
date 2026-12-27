package com.myfamilypal.feature.foods

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.adapters.inbound.CameraAccess
import com.myfamilypal.feature.foods.domain.BarcodeLookup
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodsGateway
import kotlinx.coroutines.delay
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
        assertEquals("100", s.valueOf("Quanto?"))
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
        assertEquals("100", s.valueOf("Quanto?"))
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

    @Test
    fun `(RF-ALI-ALIMENTO-002) C02 Código digitado - a resposta que chega depois de Voltar é ignorada (DIV-2222)`() {
        var fails = false
        val slow = FoodsScreens(compose, FoodsWorld { service ->
            object : FoodsGateway by service {
                override suspend fun lookupFoodByBarcode(familyId: String, barcode: String): MfpResult<BarcodeLookup> {
                    delay(1_000)
                    return if (fails) MfpResult.Failure(MfpError.Network()) else service.lookupFoodByBarcode(familyId, barcode)
                }
            }
        })
        slow.openReader()
        listOf(false, true).forEach { late ->
            fails = late
            slow.click("Digitar o código")
            slow.type("Código de barras", YOGURT_CODE)
            slow.click("Buscar")
            slow.tap("Voltar")
            // The same step again: the first answer is not for it.
            slow.click("Digitar o código")
            slow.idle(2_000)
            assertEquals("", slow.valueOf("Código de barras"))
            slow.absent("Produto encontrado", substring = true)
            slow.absent("Quanto?")
            slow.tap("Voltar")
        }
    }

    @Test
    fun `(RF-ALI-ALIMENTO-002) C01 Produto encontrado pela câmera - o código lido de novo não reabre Quanto (DIV-2222)`() {
        var lookups = 0
        val slow = FoodsScreens(compose, FoodsWorld { service ->
            object : FoodsGateway by service {
                override suspend fun lookupFoodByBarcode(familyId: String, barcode: String): MfpResult<BarcodeLookup> {
                    lookups++
                    delay(1_000)
                    return service.lookupFoodByBarcode(familyId, barcode)
                }

                override suspend fun getFood(familyId: String, foodId: String): MfpResult<FoodDetail> {
                    delay(500)
                    return service.getFood(familyId, foodId)
                }
            }
        })
        slow.openReader()
        slow.world.reader.read(YOGURT_CODE)
        // The code is found and its product is still being read: the camera keeps seeing the package.
        slow.idle(1_100)
        slow.world.reader.read(YOGURT_CODE)
        slow.idle(500)
        slow.exists("Produto encontrado · código $YOGURT_CODE")
        slow.tap("Voltar")
        slow.idle(2_000)
        slow.absent("Quanto?")
        assertEquals(1, lookups)
    }
}
