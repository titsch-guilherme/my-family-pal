package com.myfamilypal.feature.foods

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.IngredientFor
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.adapters.inbound.CameraAccess
import com.myfamilypal.feature.foods.adapters.inbound.FoodFormRoute
import com.myfamilypal.feature.foods.adapters.inbound.FoodFormViewModel
import com.myfamilypal.feature.foods.adapters.inbound.FoodsNotice
import com.myfamilypal.feature.foods.domain.BarcodeLookup
import com.myfamilypal.feature.foods.domain.FoodsGateway
import kotlinx.coroutines.delay
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull

private val COMPOSITE = IngredientFor.CompositeFood

/** RF-ALI-ALIMENTO-022: the ingredient of a composite food by its barcode (prototype Alimentos, `leitorIngrediente`). */
class RfAliAlimento022Test : FoodsScreenTest() {
    /** A composite food being written, on "Escolha o ingrediente", with the reader open over it. */
    private fun startReader(): FoodFormViewModel {
        val form = s.form()
        s.type("Nome", "Iogurte com granola")
        s.click("Pelos ingredientes")
        s.type("Nome da porção", "1 tigela")
        s.click("Adicionar ingrediente")
        openReader()
        return form
    }

    private fun openReader() {
        s.exists("Escolha o ingrediente")
        s.click("Código de barras")
        assertEquals(MfpRoute.IngredientBarcode(COMPOSITE), s.world.navigator.routes.last())
        s.barcode(COMPOSITE)
    }

    /** What the back stack does: the form that waited under the reader is shown again. */
    private fun back(form: FoodFormViewModel) = s.show { FoodFormRoute(null, form) }

    private fun kept() {
        assertEquals("Iogurte com granola", s.valueOf("Nome"))
        assertEquals("1 tigela", s.valueOf("Nome da porção"))
    }

    @Test
    fun `(RF-ALI-ALIMENTO-022) C01 Produto encontrado pela câmera`() {
        val form = startReader()
        s.world.reader.read(YOGURT_CODE)
        s.idle()
        assertEquals(1, s.world.navigator.backs)
        back(form)
        s.exists("Ingrediente")
        s.exists("Iogurte natural integral")
        s.type("Quanto?", "1")
        s.click("Adicionar")
        kept()
        s.exists("Iogurte natural integral")
        assertEquals(null, s.world.createdFood.foodId(COMPOSITE).value)
        // The same product again is refused, as when it is found by its name.
        s.click("Adicionar ingrediente")
        openReader()
        s.world.reader.read(YOGURT_CODE)
        s.idle()
        back(form)
        s.exists("Este alimento já está nos ingredientes.")
        s.type("Quanto?", "1")
        s.click("Adicionar")
        s.exists("Quanto?")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-022) C02 Código digitado, também sem acesso à câmera`() {
        s.world.reader.access = CameraAccess.Denied
        val form = startReader()
        s.exists("Buscar pelo nome")
        s.click("Digitar o código")
        s.type("Código de barras", "1234567")
        s.click("Buscar")
        s.exists("O código de barras tem de 8 a 14 números.")
        s.type("Código de barras", YOGURT_CODE)
        s.click("Buscar")
        back(form)
        s.exists("Iogurte natural integral")
        s.exists("Quanto?")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-022) C03 Código não encontrado - cadastra pelo rótulo e mede o produto novo`() {
        val form = startReader()
        s.world.reader.read(UNKNOWN_CODE)
        s.idle()
        s.exists("Não encontramos o código $UNKNOWN_CODE")
        s.click("Cadastrar com este código")
        assertEquals(MfpRoute.FoodCreateWithCode(UNKNOWN_CODE, COMPOSITE), s.world.navigator.routes.last())
        s.form(barcode = UNKNOWN_CODE, ingredientFor = COMPOSITE)
        assertEquals(UNKNOWN_CODE, s.valueOf("Código de barras"))
        // A product with a barcode has its values on the label: it is not made of ingredients.
        s.absent("Pelos ingredientes")
        s.fill(compose, "Nome", "Granola de pote")
        s.fill(compose, "Porção do rótulo, g", "40")
        s.fill(compose, "Carboidrato, g", "26")
        s.fill(compose, "Proteína, g", "4")
        s.fill(compose, "Gordura, g", "6")
        s.click("Salvar")
        val granola = assertNotNull(s.world.state.family.firstOrNull { it.name == "Granola de pote" })
        assertEquals(UNKNOWN_CODE, granola.barcode)
        assertEquals(FoodsNotice.Saved, s.world.changes.notice.value)
        back(form)
        s.exists("Granola de pote")
        s.type("Quanto?", "2")
        s.click("Adicionar")
        kept()
        s.exists("Granola de pote")
        s.click("Salvar")
        val composite = assertNotNull(s.world.state.family.firstOrNull { it.name == "Iogurte com granola" })
        assertEquals(listOf(granola.foodId), composite.composition?.ingredients?.map { it.foodId })
    }

    @Test
    fun `(RF-ALI-ALIMENTO-022) C04 Desistir do código - volta a Escolha o ingrediente e o formulário fica como estava`() {
        val form = startReader()
        s.world.reader.read(UNKNOWN_CODE)
        s.idle()
        s.click("Buscar pelo nome")
        assertEquals(1, s.world.navigator.backs)
        back(form)
        openReader()
        s.world.reader.read(UNKNOWN_CODE)
        s.idle()
        s.click("Cadastrar com este código")
        s.form(barcode = UNKNOWN_CODE, ingredientFor = COMPOSITE)
        val before = s.world.navigator.backs
        s.tap("Voltar")
        assertEquals(before + 1, s.world.navigator.backs)
        back(form)
        s.exists("Escolha o ingrediente")
        s.tap("Voltar")
        kept()
    }

    @Test
    fun `(RF-ALI-ALIMENTO-022) C04 Desistir do código - a resposta que chega depois de Voltar é ignorada`() {
        val s = FoodsScreens(compose, FoodsWorld { service ->
            object : FoodsGateway by service {
                override suspend fun lookupFoodByBarcode(familyId: String, barcode: String) = delay(1_000).let { service.lookupFoodByBarcode(familyId, barcode) }
            }
        })
        s.barcode(COMPOSITE)
        s.click("Digitar o código")
        s.type("Código de barras", YOGURT_CODE)
        s.click("Buscar")
        s.tap("Voltar")
        s.idle(2_000)
        s.exists("Digitar o código")
        assertEquals(null, s.world.createdFood.foodId(COMPOSITE).value)
        assertEquals(0, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-022) C04 Desistir do código - quem volta e abre Digitar o código de novo não é levado pela resposta anterior`() {
        var fails = false
        val s = FoodsScreens(compose, FoodsWorld { service ->
            object : FoodsGateway by service {
                override suspend fun lookupFoodByBarcode(familyId: String, barcode: String): MfpResult<BarcodeLookup> {
                    delay(1_000)
                    return if (fails) MfpResult.Failure(MfpError.Network()) else service.lookupFoodByBarcode(familyId, barcode)
                }
            }
        })
        val vm = s.barcode(COMPOSITE)
        listOf(false, true).forEach { late ->
            fails = late
            s.click("Digitar o código")
            s.type("Código de barras", YOGURT_CODE)
            s.click("Buscar")
            s.tap("Voltar")
            s.click("Digitar o código")
            s.idle(2_000)
            assertEquals("", s.valueOf("Código de barras"))
            assertEquals(null, vm.error.value)
            assertEquals(null, s.world.createdFood.foodId(COMPOSITE).value)
            assertEquals(0, s.world.navigator.backs)
            s.tap("Voltar")
        }
    }

    @Test
    fun `(RF-ALI-ALIMENTO-022) os alimentos do dia a dia continuam só com a busca pelo nome (DEC-2220)`() {
        s.dailyFoods()
        s.click("Adicionar alimento")
        assertEquals("", s.valueOf("Buscar alimento"))
        s.absent("Código de barras")
    }
}
