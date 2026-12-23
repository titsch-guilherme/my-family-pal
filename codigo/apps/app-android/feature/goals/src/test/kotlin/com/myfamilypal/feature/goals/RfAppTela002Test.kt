package com.myfamilypal.feature.goals

import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.goals.adapters.inbound.GoalDetailRoute
import com.myfamilypal.feature.goals.adapters.inbound.ProgressViewModel
import com.myfamilypal.feature.goals.domain.HealthGateway
import com.myfamilypal.feature.goals.domain.RecordProgressCommand
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.shadows.ShadowDialog
import java.time.LocalDate
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertNull

/** RF-APP-TELA-002 in a goal: the sheets that record and correct an entry stay open until the service answers. */
@OptIn(ExperimentalCoroutinesApi::class)
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-xhdpi")
class RfAppTela002Test {
    @get:Rule(order = 0) val main = MainDispatcherRule(UnconfinedTestDispatcher())
    @get:Rule(order = 1) val compose = createComposeRule()

    /** The service takes its time: each entry waits for [answer]. */
    private class Slow(private val real: HealthGateway) : HealthGateway by real {
        val answer = CompletableDeferred<Unit>()
        var sent = 0
        override suspend fun recordProgress(command: RecordProgressCommand): MfpResult<String> {
            sent++
            answer.await()
            return real.recordProgress(command)
        }
        override suspend fun updateEntry(entryId: String, value: Double, date: LocalDate, note: String?): MfpResult<Unit> {
            sent++
            answer.await()
            return real.updateEntry(entryId, value, date, note)
        }
    }

    private lateinit var slow: Slow
    private val world = World(service = { Slow(it).also { g -> slow = g } })
    private val vm = ProgressViewModel(world.useCases)

    private fun open(sheet: () -> Unit) {
        compose.setContent { MfpTheme { GoalDetailRoute("g-weight", null, vm) } }
        compose.waitForIdle()
        compose.runOnIdle(sheet)
        compose.waitForIdle()
    }

    /** Nothing closes the sheet while the action is being sent (RN-APP-TELA-006). */
    private fun assertHeld(field: String) {
        compose.onNodeWithContentDescription("Fechar").assertIsNotEnabled()
        compose.runOnIdle { @Suppress("DEPRECATION") ShadowDialog.getShownDialogs().last { it.isShowing }.onBackPressed() }
        compose.waitForIdle()
        compose.onNodeWithText(field).assertExists()
        compose.onNodeWithText("Descartar o que você mudou?").assertDoesNotExist()
    }

    private fun answered() {
        compose.runOnIdle { slow.answer.complete(Unit) }
        compose.waitForIdle()
        assertNull(vm.sheet.value)
        assertEquals(1, slow.sent)
    }

    @Test
    fun `(RF-APP-TELA-002) C05 Enviando a medida registrada`() {
        open { vm.openRecord(); vm.updateForm { it.copy(value = "82,4") } }
        compose.runOnIdle { vm.saveRecord(); vm.saveRecord() }
        compose.waitForIdle()
        assertHeld("Salvar registro")
        answered()
    }

    @Test
    fun `(RF-APP-TELA-002) C05 Enviando o registro corrigido`() {
        // The latest entry of the goal, not the initial one: it can also be deleted.
        val entry = world.state.entries.last { it.memberId == "m-guilherme" && it.metric == world.goal("g-weight").metric && it.id != world.goal("g-weight").initialEntryId }
        open { vm.openEntry(entry.id); vm.updateForm { it.copy(value = "82,4") } }
        compose.runOnIdle { vm.saveEntry(); vm.saveEntry() }
        compose.waitForIdle()
        assertHeld("Salvar")
        compose.onNodeWithContentDescription("Excluir registro").assertIsNotEnabled()
        assertNotNull(vm.sheet.value)
        answered()
        assertEquals(82.4, world.state.entries.first { it.id == entry.id }.value)
    }
}
