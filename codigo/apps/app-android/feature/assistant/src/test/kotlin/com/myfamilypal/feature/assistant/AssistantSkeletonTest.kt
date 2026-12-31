package com.myfamilypal.feature.assistant

import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.assistant.domain.AnswerEvent
import com.myfamilypal.feature.assistant.fake.PrototypeConversations
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import kotlin.test.assertEquals

/**
 * Skeleton of the Assistant screen: it shows the conversation the gateway returns and makes no other call. This is not
 * evidence of RF-IDF-MEMBRO-010 C03 (the same permission rule in the assistant): that needs the api-agente, and the
 * scenario stays N/A in the validation record until then (code review cr01, AST-003).
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class AssistantSkeletonTest {
    @get:Rule val compose = createComposeRule()

    @Test
    fun `the refusal the service answers is shown as it came, and the app calls nothing else`() {
        val gateway = ScriptedGateway(MfpResult.Success(PrototypeConversations.start("inicio-membro")))
        val app = AssistantHarness(compose, gateway)
        app.send("Remova o Pedro da família.")
        app.says(AnswerEvent.Started("c1", "a1"), AnswerEvent.TextDelta("a1", 0, REFUSAL), AnswerEvent.Completed("a1"))
        app.sees(REFUSAL)
        assertEquals(1, gateway.asked.size)
    }

    private companion object {
        const val REFUSAL = "Não posso remover membros: só um administrador da família pode fazer isso. Peça ao Guilherme."
    }
}
