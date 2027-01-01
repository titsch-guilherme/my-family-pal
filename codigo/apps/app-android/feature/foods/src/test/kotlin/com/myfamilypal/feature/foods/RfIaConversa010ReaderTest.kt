package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.adapters.inbound.CameraAccess
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-IA-CONVERSA-010, the reader's side: the code goes back to the conversation, and the assistant looks for the food. */
class RfIaConversa010ReaderTest : FoodsScreenTest() {
    private val given get() = s.world.createdFood.scannedCode.value

    @Test
    fun `(RF-IA-CONVERSA-010) C02 Ler código de barras - o código volta para a conversa, conhecido ou não`() {
        s.barcode(givesCode = true)
        s.world.reader.read(UNKNOWN_CODE)
        s.idle()
        assertEquals(UNKNOWN_CODE, given)
        assertEquals(1, s.world.navigator.backs)
        assertEquals(emptyList<MfpRoute>(), s.world.navigator.routes)
    }

    @Test
    fun `(RF-IA-CONVERSA-010) C03 No web-app sem câmera - on a device without it, the code typed goes back too, and giving up gives nothing`() {
        s.world.reader.access = CameraAccess.Denied
        s.barcode(givesCode = true)
        s.click("Buscar pelo nome")
        assertEquals(null to 1, given to s.world.navigator.backs)
        s.click("Digitar o código")
        s.type("Código de barras", YOGURT_CODE)
        s.click("Buscar")
        assertEquals(YOGURT_CODE to 2, given to s.world.navigator.backs)
    }
}
