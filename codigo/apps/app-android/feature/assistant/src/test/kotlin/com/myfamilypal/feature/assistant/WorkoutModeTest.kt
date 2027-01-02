package com.myfamilypal.feature.assistant

import androidx.compose.ui.platform.ViewRootForTest
import androidx.compose.ui.test.assertHeightIsAtLeast
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.assertWidthIsAtLeast
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onLast
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.SimulatedKeyboard
import com.myfamilypal.feature.assistant.adapters.inbound.Block
import com.myfamilypal.feature.assistant.adapters.inbound.blocksOf
import com.myfamilypal.feature.assistant.application.ActionOutcome
import com.myfamilypal.feature.assistant.domain.AnswerEvent
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessagePart.SessionAction
import com.myfamilypal.feature.assistant.domain.SaidSet
import com.myfamilypal.feature.assistant.domain.Workout
import com.myfamilypal.feature.assistant.domain.contextOf
import com.myfamilypal.feature.assistant.fake.PrototypeConversations
import com.myfamilypal.feature.assistant.fake.PrototypeViews
import com.myfamilypal.feature.assistant.fake.PrototypeWorkouts
import kotlinx.coroutines.CompletableDeferred
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** RF-IA-TREINO-001 to -008: the workout in progress beside the conversation. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-xhdpi")
class WorkoutModeTest {
    @get:Rule
    val compose = createComposeRule()

    private val workout = ScriptedWorkout(PrototypeWorkouts.set)

    private fun app(initial: Conversation = Conversation(), online: Boolean = true, dictation: ScriptedDictation = ScriptedDictation()) = AssistantHarness(
        compose, ScriptedGateway(MfpResult.Success(PrototypeConversations.start("inicio"))), initial, online = online, dictation = dictation, workout = workout,
    )

    /** With the panel open. */
    private fun training(online: Boolean = true, dictation: ScriptedDictation = ScriptedDictation()) = app(online = online, dictation = dictation).apply { tap("Continuar com o assistente") }

    private fun AssistantHarness.answers(vararg parts: MessagePart) {
        val id = "answer-${gateway.asked.size}"
        says(AnswerEvent.Started("conv", id), *parts.mapIndexed { index, part -> AnswerEvent.PartAdded(id, index, part) }.toTypedArray(), AnswerEvent.Completed(id))
    }

    /** The text first, as the person sees it arrive, and then what is asked of the device and the end. */
    private fun AssistantHarness.arrives(text: MessagePart.Text, action: SessionAction) {
        val id = "answer-${gateway.asked.size}"
        says(AnswerEvent.Started("conv", id), AnswerEvent.TextDelta(id, 0, text.text))
        says(AnswerEvent.PartAdded(id, 1, action), AnswerEvent.Completed(id))
    }

    private fun started(revision: Int = 0, workoutId: String? = "puxar-1") = SessionAction(PrototypeWorkouts.SESSION, revision, SessionAction.Action.Start, workoutId, titleKey = "session.startWorkout")

    @Test
    fun `(RF-IA-TREINO-001) C01 Começar por pedido - o treino começa e o painel abre`() {
        workout.workout = null
        val app = app()
        app.hasNoButton("Continuar com o assistente")
        app.send("começa meu treino")
        app.answers(started(), MessagePart.Text("Puxar 1 começou. Primeiro: barra fixa, 4 séries de 8."))
        assertEquals(listOf("start puxar-1 null ses-puxar-1"), workout.done)
        app.sees("Puxar 1 começou.", "Exercício 1 de 7 · 00:20 de treino", "Série 1 de 4", "Peso do corpo")
        app.hasButton("Registrar série")
    }

    @Test
    fun `(RF-IA-TREINO-001) C02 Treino de hoje com botão - nada começa antes do toque`() {
        workout.workout = null
        val app = app(PrototypeConversations.byState.getValue("treino-hoje"))
        app.hasButton("Começar treino")
        assertEquals(emptyList(), workout.done)
        app.tap("Começar treino")
        assertEquals(listOf("start puxar-1 null null"), workout.done)
        app.hasButton("Registrar série")
        assertEquals(emptyList(), app.wentTo)
    }

    @Test
    fun `(RF-IA-TREINO-001) C02 o treino que não começou é dito`() {
        workout.workout = null
        workout.next = null
        val app = app(PrototypeConversations.byState.getValue("treino-hoje"))
        app.tap("Começar treino")
        app.sees("Não consegui concluir. Nada foi alterado.")
        app.hasNoButton("Registrar série")
    }

    @Test
    fun `(RF-IA-TREINO-001) C03 Sessão já em andamento - a faixa abre o painel onde ela está`() {
        val app = app()
        app.sees("Treino em andamento", "Puxar 1")
        app.hasNoButton("Registrar série")
        app.tap("Continuar com o assistente")
        app.sees("Exercício 5 de 7 · 31:20 de treino", "Puxada na polia", "Série 2 de 4")
        assertEquals(emptyList(), workout.done)
    }

    @Test
    fun `(RF-IA-TREINO-001) C05 Sair do modo - a faixa fica e a sessão continua`() {
        val app = training()
        app.tap("Sair do modo treino")
        app.hasNoButton("Registrar série")
        app.sees("Treino em andamento")
        app.tap("Voltar ao treino")
        app.sees("Série 2 de 4")
        assertEquals(PrototypeWorkouts.set, workout.workout)
    }

    @Test
    fun `(RF-IA-TREINO-002) C01 O que o painel mostra`() {
        workout.workout = PrototypeWorkouts.start
        training().sees("Exercício 1 de 7 · 00:20 de treino", "Barra fixa", "Série 1 de 4", "Peso do corpo", "8")
    }

    @Test
    fun `(RF-IA-TREINO-002) C04 Tela acesa - only while the panel is open`() {
        val app = training()
        assertTrue(staysOn)
        app.tap("Sair do modo treino")
        assertFalse(staysOn)
    }

    private val staysOn get() = (compose.onRoot().fetchSemanticsNode().root as ViewRootForTest).view.keepScreenOn

    @Test
    fun `(RF-IA-TREINO-002) C02 Sempre à vista - o painel não sai com a conversa grande`() {
        val app = training()
        repeat(6) { turn ->
            app.send("quanto falta?")
            app.answers(MessagePart.Text("Resposta ${turn + 1}: faltam 2 séries deste exercício e mais 2 exercícios: rosca direta e tríceps corda.\n\nDepois é só concluir."))
        }
        app.sees("Série 2 de 4")
        app.hasButton("Registrar série")
        app.sees("Resposta 6: faltam")
    }

    @Test
    fun `(RF-IA-TREINO-002) C03 Alvos grandes - 56 dp para registrar, 48 para mais e menos, 44 para os outros`() {
        training()
        compose.onNode(hasText("Registrar série") and hasClickAction()).assertHeightIsAtLeast(56.dp).assertWidthIsAtLeast(358.dp)
        for (step in listOf("Diminuir carga", "Aumentar carga", "Diminuir repetições", "Aumentar repetições")) {
            compose.onNode(hasContentDescription(step)).assertHeightIsAtLeast(48.dp)
        }
        for (other in listOf("Como fazer", "Pular")) compose.onNode(hasText(other) and hasClickAction()).assertHeightIsAtLeast(44.dp)
        compose.onNode(hasContentDescription("Sair do modo treino") and hasClickAction()).assertHeightIsAtLeast(44.dp)
    }

    @Test
    fun `(RF-IA-TREINO-002) C05 Painel recolhido com o teclado, e inteiro quando ele fecha`() {
        val app = training()
        compose.runOnIdle { SimulatedKeyboard.show() }
        app.settle()
        app.hasNoButton("Registrar série")
        app.sees("Puxada na polia", "Série 2 de 4")
        app.tap("Registrar")
        app.sees("Descanso · 01:30")
        app.hasNoButton("Registrar")
        compose.runOnIdle { SimulatedKeyboard.hide() }
        app.settle()
        app.hasButton("Pular descanso")
    }

    @Test
    fun `(RF-IA-TREINO-002) C06 Mesma sessão da tela de execução - o que muda fora aparece no painel`() {
        val app = training()
        workout.workout = PrototypeWorkouts.rest
        app.settle()
        app.sees("01:12", "Depois: série 3 · 30 kg × 10")
        // The end of the workout, too.
        workout.workout = null
        app.settle()
        app.doesNotSee("Puxar 1")
    }

    @Test
    fun `(RF-IA-TREINO-002) C07 Treino de dependente - de quem é fica sempre à vista`() {
        workout.workout = PrototypeWorkouts.ofLia
        val app = training()
        app.sees("Treino de Lia")
        workout.workout = PrototypeWorkouts.ofLia.copy(rest = PrototypeWorkouts.rest.rest)
        app.settle()
        app.sees("Treino de Lia")
    }

    @Test
    fun `(RF-IA-TREINO-003) C01 e C08 Um toque registra, e não vai ao assistente`() {
        val app = training()
        app.tap("Registrar série")
        assertEquals(listOf("log"), workout.done)
        app.sees("01:30", "Depois: série 3 · 30 kg × 10")
        assertEquals(emptyList(), app.requests)
    }

    @Test
    fun `(RF-IA-TREINO-004) C01 Começa sozinho - the rest counts, and the next set shows`() {
        val app = training()
        app.tap("Registrar série")
        app.sees("01:30", "Depois: série 3 · 30 kg × 10")
        workout.clock = workout.clock.plusSeconds(10)
        compose.mainClock.advanceTimeBy(1_100)
        app.sees("01:20")
    }

    @Test
    fun `(RF-IA-CONVERSA-015) C03 Envio ao fim da fala no modo treino`() {
        val app = training(dictation = ScriptedDictation(isSupported = true))
        app.tap("Ditar")
        app.dictation.hears("fiz dez com trinta")
        app.settle()
        assertEquals(emptyList(), app.requests)
        app.dictation.ends()
        app.settle()
        assertEquals("fiz dez com trinta", app.requests.single().text)
    }

    @Test
    fun `(RF-IA-CONVERSA-015) C03 Parar de ouvir no modo treino deixa o texto para revisar`() {
        val app = training(dictation = ScriptedDictation(isSupported = true))
        app.tap("Ditar")
        app.dictation.hears("fiz dez com trinta")
        app.settle()
        app.tap("Parar de ouvir")
        app.dictation.ends()
        app.settle()
        assertEquals(emptyList(), app.requests)
        app.field.assertTextEquals("fiz dez com trinta")
        // The next one ends by itself, and goes.
        app.tap("Ditar")
        app.dictation.hears("quilos")
        app.dictation.ends()
        app.settle()
        assertEquals("fiz dez com trinta quilos", app.requests.single().text)
    }

    @Test
    fun `(RF-IA-TREINO-003) C02 Ajustar antes de registrar`() {
        val app = training()
        app.tap("Aumentar carga")
        app.sees("32,5")
        app.tap("Diminuir repetições")
        app.sees("9")
        assertEquals(listOf("step Load 1", "step Reps -1"), workout.done)
    }

    @Test
    fun `(RF-IA-TREINO-003) C03 e C07 Por fala - a série fica registrada e pode ser desfeita`() {
        val app = training(dictation = ScriptedDictation(isSupported = true))
        app.tap("Ditar")
        app.dictation.hears("fiz 10 com 30")
        app.dictation.ends()
        app.settle()
        // With the hands on the weights, the end of the speech sends it.
        val asked = app.requests.single()
        assertEquals("fiz 10 com 30" to true, asked.text to asked.isDictated)
        val context = assertNotNull(asked.sessionContext)
        assertEquals(listOf<Any?>(7, 4, 1, 4, 30.0, 10), context.run { listOf(revision, exerciseIndex, setIndex, setCount, suggestedWeightKg, suggestedReps) })

        app.answers(PrototypeWorkouts.logged(2, 10))
        assertEquals("logSaid ${SaidSet(4, 1, 10, 30.0, null)}", workout.done.single())
        app.sees("Série 2 registrada", "Puxada na polia · 30 kg × 10", "Série 3 de 4")
        app.tap("Desfazer")
        app.sees("Desfeita", "Série 2 de 4")
        app.hasNoButton("Desfazer")
        assertEquals(listOf<List<Any>>(listOf("conv", "answer-1", SessionAction.Action.LogSet, SessionAction.Told.Undone)), app.gateway.reported)
    }

    @Test
    fun `(RF-IA-TREINO-003) C03 the assistant is told whether the last set is done, also by time or without repetitions`() {
        fun told(vararg sets: Workout.Set, skipped: Boolean = false): Pair<Int, Boolean> {
            val exercise = PrototypeWorkouts.start.exercises.first().copy(sets = sets.toList(), isSkipped = skipped)
            return checkNotNull(contextOf(PrototypeWorkouts.start.copy(exercises = listOf(exercise)), "Treino livre")).run { setIndex to isSetDone }
        }
        val plank = Workout.Set(reps = null, loadKg = null, seconds = 30, isDone = true)
        assertEquals(1 to true, told(plank, plank))
        assertEquals(1 to false, told(plank, plank.copy(isDone = false)))
        assertEquals(1 to false, told(plank, Workout.Set(reps = null, loadKg = 30.0, seconds = null, isDone = false)))
        assertEquals(0 to false, told(plank.copy(isDone = false), skipped = true))
    }

    @Test
    fun `(RF-IA-TREINO-003) C07 depois de 10 minutos já não se desfaz`() {
        val app = training()
        app.send("fiz 10 com 30")
        app.answers(PrototypeWorkouts.logged(2, 10))
        app.leaveOpen(9 * 60)
        app.hasButton("Desfazer")
        app.leaveOpen(61)
        app.hasNoButton("Desfazer")
        app.sees("Série 2 registrada")
    }

    @Test
    fun `(RF-IA-TREINO-003) C09 O treino mudou enquanto o assistente respondia`() {
        val app = training()
        app.send("fiz 10 com 30")
        app.tap("Registrar série")
        app.answers(PrototypeWorkouts.logged(2, 10))
        app.sees("Nada foi registrado: o treino mudou enquanto eu respondia.")
        app.doesNotSee("Série 2 registrada")
        assertEquals(listOf("log"), workout.done)
        assertEquals(listOf<List<Any>>(listOf("conv", "answer-1", SessionAction.Action.LogSet, SessionAction.Told.Stale)), app.gateway.reported)
    }

    @Test
    fun `(RF-IA-TREINO-003) C09 um serviço que não conhece o aviso não muda nada na tela (DEC-2817)`() {
        val app = training()
        app.gateway.report = MfpResult.Failure(MfpError.NotFound("not-found"))
        app.send("fiz 10 com 30")
        app.tap("Registrar série")
        app.answers(PrototypeWorkouts.logged(2, 10))
        app.sees("Nada foi registrado: o treino mudou enquanto eu respondia.")
        app.doesNotSee("Não foi possível")
    }

    @Test
    fun `(RF-IA-TREINO-007) o que o aparelho não conseguiu fazer também é contado (DEC-2817)`() {
        workout.saved = null
        val app = training()
        app.send("terminei")
        app.answers(SessionAction(PrototypeWorkouts.SESSION, 7, SessionAction.Action.Finish, titleKey = "assistant.workout.finish"))
        app.sees("Não consegui concluir. Nada foi alterado.")
        assertEquals(listOf<List<Any>>(listOf("conv", "answer-1", SessionAction.Action.Finish, SessionAction.Told.Failed)), app.gateway.reported)
    }

    @Test
    fun `(RF-IA-TREINO-003) C03 a série que entrou não gera aviso`() {
        val app = training()
        app.send("fiz 10 com 30")
        app.answers(PrototypeWorkouts.logged(2, 10))
        app.sees("Série 2 registrada")
        assertEquals(emptyList(), app.gateway.reported)
    }

    @Test
    fun `(RF-IA-TREINO-003) C09 a resposta não diz que registrou o que o aparelho recusou (DIV-2816)`() {
        val app = training()
        app.send("fiz 10 com 30")
        app.tap("Registrar série")
        app.answers(MessagePart.Text("Vou registrar a série atual."), MessagePart.Text("Registrado: série 2. Faltam 2 séries."), PrototypeWorkouts.logged(2, 10))
        app.sees("Vou registrar a série atual.", "Nada foi registrado: o treino mudou enquanto eu respondia.")
        app.doesNotSee("Registrado: série 2. Faltam 2 séries.")
    }

    @Test
    fun `(RF-IA-TREINO-003) C03 a resposta do que foi registrado fica na tela (DIV-2816)`() {
        val app = training()
        app.send("fiz 10 com 30")
        app.answers(MessagePart.Text("Registrado: série 2. Faltam 2 séries."), PrototypeWorkouts.logged(2, 10))
        app.sees("Registrado: série 2. Faltam 2 séries.", "Série 2 registrada")
    }

    @Test
    fun `(RF-IA-TREINO-003) C09 o leitor de tela só ouve a resposta depois que o aparelho diz o que fez (DIV-2816)`() {
        val said = MessagePart.Text("Registrado: série 2. Faltam 2 séries.")
        val app = training()
        app.send("fiz 10 com 30")
        app.tap("Registrar série")
        workout.reading = CompletableDeferred()
        // The answer ends before the device says that it refused.
        app.arrives(said, PrototypeWorkouts.logged(2, 10))
        app.sees(said.text)
        assertEquals(emptyList(), app.announced().filter { said.text in it })
        workout.reading?.complete(Unit)
        app.settle()
        assertEquals(emptyList(), app.announced().filter { said.text in it })
        assertEquals(1, app.announced().count { "Nada foi registrado: o treino mudou enquanto eu respondia." in it })
    }

    @Test
    fun `(RF-IA-TREINO-003) C03 o leitor de tela ouve a resposta do que foi registrado (DIV-2816)`() {
        val said = MessagePart.Text("Registrado: série 2. Faltam 2 séries.")
        val app = training()
        app.send("fiz 10 com 30")
        workout.reading = CompletableDeferred()
        app.arrives(said, PrototypeWorkouts.logged(2, 10))
        app.sees(said.text)
        assertEquals(emptyList(), app.announced().filter { said.text in it })
        workout.reading?.complete(Unit)
        app.settle()
        assertEquals(1, app.announced().count { said.text in it }, "${app.announced()}")
    }

    @Test
    fun `(RF-IA-TREINO-007) C04 o que foi dito antes da confirmação fica, quando o aparelho recusa (DIV-2816)`() {
        val asked = PrototypeConversations.byState.getValue("treino-descartar").messages.last()
        val discard = SessionAction(PrototypeWorkouts.SESSION, 7, SessionAction.Action.Discard, titleKey = "assistant.workout.discard")
        val message = asked.copy(parts = asked.parts + discard)
        val blocks = blocksOf(message, mapOf(SessionAction.key(message.messageId, message.parts.lastIndex) to ActionOutcome.Stale))
        assertEquals(asked.parts.first(), (blocks.first() as Block.Bubble).parts.single())
        assertEquals(Block.NotDone(isStale = true), blocks.last())
    }

    @Test
    fun `(RF-IA-TREINO-003) C09 o pedido seguinte vale sobre o treino de agora`() {
        val app = training()
        app.send("fiz 10 com 30")
        app.answers(PrototypeWorkouts.logged(2, 10))
        app.send("fiz 8")
        app.answers(MessagePart.Text("Usei os 30 kg do painel."), PrototypeWorkouts.logged(3, 8, revision = 8))
        app.sees("Série 3 registrada", "Série 4 de 4")
    }

    @Test
    fun `(RF-IA-TREINO-004) C02 Ajustar e pular o descanso`() {
        workout.workout = PrototypeWorkouts.rest
        val app = training()
        app.sees("01:12", "Depois: série 3 · 30 kg × 10")
        app.hasNoButton("Registrar série")
        app.tap("Mais 15 segundos")
        app.sees("01:27")
        app.tap("Menos 15 segundos")
        app.tap("Pular descanso")
        app.hasButton("Registrar série")
        assertEquals(listOf("adjustRest 15", "adjustRest -15", "skipRest"), workout.done)
    }

    @Test
    fun `(RF-IA-TREINO-004) C03 o painel acompanha o descanso só enquanto está à vista`() {
        val app = training()
        assertEquals(listOf(PrototypeWorkouts.SESSION), workout.accompanied)
        app.tap("Sair do modo treino")
        assertEquals(emptyList(), workout.accompanied)
    }

    @Test
    fun `(RF-IA-TREINO-005) C01 Como fazer - pergunta do exercício do painel e mostra o guia`() {
        val app = training()
        app.tap("Como fazer")
        assertEquals("Como fazer: Puxada na polia", app.requests.single().text)
        app.hasButton("Como fazer", enabled = false)
        app.answers(PrototypeViews.guide)
        app.sees("Abrir exercício")
    }

    @Test
    fun `(RF-IA-TREINO-006) C02 Ir para outro exercício pela barra`() {
        val app = training()
        app.tap("Exercício 6 de 7: Rosca direta")
        app.sees("Rosca direta", "Série 1 de 3", "Exercício 6 de 7")
        assertEquals(listOf("goTo 5"), workout.done)
    }

    @Test
    fun `(RF-IA-TREINO-006) C03 Pular exercício, com Desfazer`() {
        val app = training()
        app.tap("Pular")
        app.seesTimes("Exercício pulado", 2)
        app.tap("Desfazer")
        assertEquals(listOf("skip", "unskip"), workout.done)
        app.hasButton("Registrar série")
    }

    @Test
    fun `(RF-IA-TREINO-006) C04 Trocar exercício - na tela do treino, de quem ele é`() {
        workout.workout = PrototypeWorkouts.ofLia
        val app = app(PrototypeConversations.byState.getValue("treino-troca"))
        app.tap("Abrir treino completo")
        assertEquals(listOf<MfpRoute>(MfpRoute.WorkoutSession(memberId = "lia")), app.wentTo)
    }

    @Test
    fun `(RF-IA-TREINO-007) C01, C02 e C06 Concluir pelo painel - o cartão fica na conversa e o modo fecha`() {
        workout.workout = PrototypeWorkouts.last
        val app = training()
        app.sees("Todas as séries feitas")
        app.tap("Concluir treino")
        app.sees("TREINO CONCLUÍDO", "Hoje · 7 exercícios", "58 min", "6.240 kg", "Maior carga: 32 kg × 8")
        app.doesNotSee("Todas as séries feitas", "Não sincronizado")
        app.tap("Abrir resumo")
        assertEquals(listOf<MfpRoute>(MfpRoute.SavedWorkoutSummary(PrototypeWorkouts.SESSION)), app.wentTo)
    }

    @Test
    fun `(RF-IA-TREINO-007) C02 o que não foi salvo continua em andamento`() {
        workout.workout = PrototypeWorkouts.last
        workout.saved = null
        val app = training()
        app.tap("Concluir treino")
        app.sees("Não consegui concluir. Nada foi alterado.")
        app.hasButton("Concluir treino")
    }

    @Test
    fun `(RF-IA-TREINO-007) C03 Concluir pela conversa, na mesma resposta que registra a última série`() {
        val app = training()
        app.send("fiz 10 com 30, terminei")
        app.answers(PrototypeWorkouts.logged(2, 10), SessionAction(PrototypeWorkouts.SESSION, 7, SessionAction.Action.Finish, titleKey = "assistant.workout.finish"))
        assertEquals("finish", workout.done.last())
        app.sees("TREINO CONCLUÍDO", "6.240 kg")
        app.hasNoButton("Registrar série")
    }

    @Test
    fun `(RF-IA-TREINO-007) C04 Descartar pela conversa`() {
        val app = training()
        app.send("descarta esse treino")
        app.answers(SessionAction(PrototypeWorkouts.SESSION, 7, SessionAction.Action.Discard, titleKey = "assistant.workout.discard"))
        assertEquals(listOf("discard"), workout.done)
        assertNull(workout.workout)
        app.doesNotSee("Puxada na polia")
    }

    @Test
    fun `(RF-IA-TREINO-007) C05 Sem conexão ao concluir - a marca sai quando o treino sobe`() {
        workout.workout = PrototypeWorkouts.last
        workout.saved = PrototypeWorkouts.finished.copy(isSynced = false)
        val app = training()
        app.setOnline(false)
        app.tap("Concluir treino")
        app.sees("TREINO CONCLUÍDO", "Não sincronizado")
        workout.sent.tryEmit(PrototypeWorkouts.SESSION)
        app.settle()
        app.sees("TREINO CONCLUÍDO")
        app.doesNotSee("Não sincronizado")
    }

    @Test
    fun `(RF-IA-TREINO-008) C01 Sem conexão - o painel continua e só o assistente para`() {
        val app = training()
        app.setOnline(false)
        app.sees("Sem conexão. O assistente precisa de internet.")
        app.hasButton("Como fazer", enabled = false)
        app.tap("Registrar série")
        app.sees("DESCANSO", "01:30")
    }

    @Test
    fun `(RF-IA-TREINO-008) C04 No web-app - what stops there without a connection goes on here, on the device`() {
        val app = training(online = false)
        app.hasButton("Registrar série")
        app.tap("Registrar série")
        assertEquals(listOf("log"), workout.done)
        app.sees("Depois: série 3 · 30 kg × 10")
    }

    @Test
    fun `(RF-IA-TREINO-008) C02 Reabrir o app - o que a conversa já fez não se repete`() {
        val app = app(PrototypeConversations.byState.getValue("treino-serie-voz"))
        assertEquals(emptyList(), workout.done)
        app.sees("Série 3 registrada")
        app.hasNoButton("Desfazer")
        app.tap("Continuar com o assistente")
        app.sees("Exercício 5 de 7", "Série 2 de 4")
    }

    @Test
    fun `(RF-IA-TREINO-008) C03 Seis horas sem atividade - nada se descarta sem a escolha`() {
        workout.workout = PrototypeWorkouts.idle
        val app = training()
        app.sees("Este treino está parado há mais de 6 horas.")
        app.hasButton("Concluir com o que foi registrado")
        app.hasNoButton("Registrar série")
        app.tap("Descartar treino")
        app.sees("Descartar este treino?", "Nada desta sessão fica salvo.")
        app.tap("Cancelar")
        assertEquals(emptyList(), workout.done)
        app.tap("Descartar treino")
        // The one of the dialog, drawn over the panel.
        compose.onAllNodes(hasText("Descartar treino") and hasClickAction()).onLast().performClick()
        app.settle()
        assertEquals(listOf("discard"), workout.done)
        app.doesNotSee("Puxar 1")
    }

    @Test
    fun `(RF-IA-TREINO-008) C03 parado sem nenhuma série - só se descarta`() {
        workout.workout = PrototypeWorkouts.start.copy(isIdle = true)
        val app = training()
        app.hasNoButton("Concluir com o que foi registrado")
        app.hasButton("Descartar treino")
    }

    @Test
    fun `(RF-IA-TREINO-002) por tempo sem meta, a série se registra na tela do treino`() {
        val timed = PrototypeWorkouts.ofLia.exercises[2]
        workout.workout = PrototypeWorkouts.ofLia.copy(target = null, exercises = listOf(timed.copy(sets = timed.sets.map { it.copy(seconds = null) })))
        val app = training()
        app.hasNoButton("Registrar série")
        app.tap("Abrir treino completo")
        assertEquals(listOf<MfpRoute>(MfpRoute.WorkoutSession()), app.wentTo)
    }

    @Test
    fun `(RF-IA-TREINO-001) fora do modo treino, o pedido não leva o treino`() {
        val app = app()
        app.send("oi")
        assertNull(app.requests.single().sessionContext)
        assertTrue(workout.done.isEmpty())
    }
}
