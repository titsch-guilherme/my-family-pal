package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.adapters.inbound.AddFoodRoute
import com.myfamilypal.feature.foods.adapters.inbound.CameraAccess
import com.myfamilypal.feature.foods.domain.BarcodeFormat
import com.myfamilypal.feature.foods.domain.Barcodes
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.fake.FakePersona
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** Codes of the example data: the yogurt of the base catalog, and one in no catalog. */
internal const val YOGURT_CODE = "7891234567895"
internal const val UNKNOWN_CODE = "7891000100103"

/** Entries of [member] logged in the fake diary, newest last. */
internal fun FoodsScreens.loggedBy(member: String) = world.state.diary.entries.filter { it.memberId == member }.map { it.entry }

/** Opens the reader from "Adicionar alimento" of [meal]. */
internal fun FoodsScreens.openReader(meal: String = "dinner", member: String = "guilherme") = add(member = member, meal = meal).also {
    click("Código de barras")
    exists("Ler código de barras")
}

class RfAliDiario004Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-DIARIO-004) C01 Produto encontrado`() {
        s.openReader(meal = "dinner", member = "marina")
        s.exists("Aponte para o código de barras")
        s.world.reader.read(YOGURT_CODE)
        s.idle()
        s.exists("Quanto?")
        s.exists("Iogurte natural integral")
        s.exists("Produto encontrado · código $YOGURT_CODE")
        assertTrue(s.hasLabel("Iogurte natural integral encontrado"))
        s.clickLast("Registrar")
        // Marina avoids nothing with milk, so it is logged without the restriction's confirmation.
        if (s.count("Registrar") > 1) s.clickLast("Registrar")
        val entry = s.loggedBy("marina").last()
        assertEquals("Iogurte natural integral", entry.name)
        assertEquals(Meal.Dinner, entry.meal)
        assertEquals(0, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-DIARIO-004) C02 Pouca luz`() {
        s.openReader()
        s.absent("Lanterna")
        s.world.reader.lowLight(true)
        s.idle()
        s.exists("Está escuro. Ligue a lanterna para ler o código.")
        // Offered, never turned on by itself (ADR-0048 item 5).
        assertFalse(s.world.reader.torch)
        s.click("Lanterna")
        assertTrue(s.world.reader.torch)
        s.exists("Desligar lanterna")
        s.click("Desligar lanterna")
        assertFalse(s.world.reader.torch)
        // Once offered it stays: the button does not come and go while the light changes.
        s.world.reader.lowLight(false)
        s.idle()
        s.exists("Aponte para o código de barras")
        s.exists("Lanterna")
    }

    @Test
    fun `(RF-ALI-DIARIO-004) C03 Digitar o código`() {
        s.openReader()
        s.click("Digitar o código")
        s.exists("Os números embaixo das barras, de 8 a 14 dígitos.")
        s.type("Código de barras", "789 1234 567895")
        s.click("Buscar")
        s.exists("Quanto?")
        s.exists("Produto encontrado · código $YOGURT_CODE")
    }

    @Test
    fun `(RF-ALI-DIARIO-004) C04 Produto não encontrado`() {
        val vm = s.openReader()
        s.world.reader.read(UNKNOWN_CODE)
        s.idle()
        s.exists("Não encontramos o código $UNKNOWN_CODE")
        s.exists("Cadastre o produto com os valores do rótulo. Da próxima vez, a família encontra pelo código.")
        s.click("Cadastrar com este código")
        assertEquals(MfpRoute.FoodCreateWithCode(UNKNOWN_CODE), s.world.navigator.routes.last())

        // The form opens with the code filled in (RF-ALI-ALIMENTO-008) and, saved, goes back to log the product.
        s.form(barcode = UNKNOWN_CODE)
        assertEquals(UNKNOWN_CODE, s.valueOf("Código de barras"))
        s.fill(compose, "Nome", "Biscoito de polvilho")
        s.fill(compose, "Carboidrato, g", "80")
        s.fill(compose, "Proteína, g", "2")
        s.fill(compose, "Gordura, g", "15")
        s.click("Salvar")
        s.show { AddFoodRoute("guilherme", "2026-12-12", "dinner", null, vm) }
        s.idle(1_000)
        s.exists("Quanto?")
        s.exists("Biscoito de polvilho")
        s.exists("Produto encontrado · código $UNKNOWN_CODE")
        s.clickLast("Registrar")
        assertEquals("Biscoito de polvilho", s.loggedBy("guilherme").last().name)
    }

    @Test
    fun `(RF-ALI-DIARIO-004) C05 Dependente com conta`() {
        val lia = FoodsScreens(compose, FoodsWorld(FakePersona.Dependent))
        lia.openReader(member = "lia", meal = "afternoon_snack")
        lia.world.reader.read(YOGURT_CODE)
        lia.idle()
        lia.clickLast("Registrar")
        if (lia.count("Registrar") > 1) lia.clickLast("Registrar")
        assertEquals("Iogurte natural integral", lia.loggedBy("lia").last().name)
    }

    @Test
    fun `(RF-ALI-DIARIO-004) C05 Dependente com conta - produto que não existe`() {
        val lia = FoodsScreens(compose, FoodsWorld(FakePersona.Dependent))
        lia.openReader(member = "lia", meal = "afternoon_snack")
        lia.world.reader.read(UNKNOWN_CODE)
        lia.idle()
        lia.exists("Não encontramos o código $UNKNOWN_CODE")
        lia.exists("Só um adulto da família cadastra alimentos", substring = true)
        lia.absent("Cadastrar com este código")
        lia.exists("Buscar pelo nome")
    }

    @Test
    fun `(RF-ALI-DIARIO-004) Leitura com dígito verificador errado é ignorada e UPC vira EAN-13`() {
        assertNull(Barcodes.scanned("7891234567894", BarcodeFormat.Ean13))
        assertEquals("0012345678905", Barcodes.scanned("012345678905", BarcodeFormat.UpcA))
        assertEquals("0012345000058", Barcodes.scanned("01234558", BarcodeFormat.UpcE))
        s.openReader()
        s.world.reader.read("7891234567894")
        s.idle()
        s.exists("Aponte para o código de barras")
        s.absent("Quanto?")
    }

    @Test
    fun `(RF-ALI-DIARIO-004) Sem pedir a câmera antes da explicação`() {
        s.world.reader.access = CameraAccess.NotAsked
        s.openReader()
        s.exists("O app usa a câmera só para ler o número do código. Nenhuma imagem é guardada nem enviada.")
        assertFalse(s.world.reader.open)
        s.click("Usar a câmera")
        s.exists("Aponte para o código de barras")
        assertTrue(s.world.reader.open)
    }
}
