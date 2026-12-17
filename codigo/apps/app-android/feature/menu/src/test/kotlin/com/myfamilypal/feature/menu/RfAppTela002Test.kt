package com.myfamilypal.feature.menu

import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.Slot
import kotlinx.coroutines.CompletableDeferred
import org.robolectric.shadows.ShadowDialog
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-APP-TELA-002 in the menu: "Repetir em outros dias" stays open until the service answers. */
class RfAppTela002Test : MenuScreenTest() {
    /** The service takes its time: repeating a meal waits for [answer]. */
    private class Slow(private val real: MenuGateway) : MenuGateway by real {
        val answer = CompletableDeferred<Unit>()
        var sent = 0
        override suspend fun duplicateMeal(familyId: String, menuId: String, from: Slot, to: List<Slot>): MfpResult<Unit> {
            sent++
            answer.await()
            return real.duplicateMeal(familyId, menuId, from, to)
        }
    }

    private lateinit var slow: Slow
    private lateinit var s: MenuScreens

    /** Nothing closes the sheet while the action is being sent (RN-APP-TELA-006). */
    private fun assertHeld(field: String) {
        compose.onNodeWithContentDescription("Fechar").assertIsNotEnabled()
        compose.runOnIdle { @Suppress("DEPRECATION") ShadowDialog.getShownDialogs().last { it.isShowing }.onBackPressed() }
        compose.waitForIdle()
        s.exists(field)
        compose.onNodeWithText("Descartar o que você mudou?").assertDoesNotExist()
    }

    @Test
    fun `(RF-APP-TELA-002) C05 Enviando a refeicao repetida`() {
        s = screens(MenuWorld { Slow(it).also { g -> slow = g } }.withDraft())
        s.meal(NEXT_WEEK, Meal.Dinner)
        s.click("Repetir em outros dias")
        s.click("Terça, 15")
        s.click("Repetir em 1 dia")
        s.click("Repetir em 1 dia")
        assertHeld("Repetir o jantar de segunda em")
        slow.answer.complete(Unit)
        s.idle()
        s.absent("Repetir o jantar de segunda em")
        s.exists("Refeição repetida em 1 dia.")
        assertEquals(1, slow.sent)
    }
}
