package com.myfamilypal.feature.assistant

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.contracts.MfpHeaders
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.SignedUploads
import com.myfamilypal.core.testing.ContractSchemas
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.assistant.adapters.outbound.HttpAssistantGateway
import com.myfamilypal.feature.assistant.domain.ActionDomain
import com.myfamilypal.feature.assistant.domain.ActionResult
import com.myfamilypal.feature.assistant.domain.AnswerEvent
import com.myfamilypal.feature.assistant.domain.AssistantAction
import com.myfamilypal.feature.assistant.domain.AssistantRequest
import com.myfamilypal.feature.assistant.domain.AssistantStart
import com.myfamilypal.feature.assistant.domain.Availability
import com.myfamilypal.feature.assistant.domain.CardLink
import com.myfamilypal.feature.assistant.domain.Chosen
import com.myfamilypal.feature.assistant.domain.Conversation
import com.myfamilypal.feature.assistant.domain.ConversationSummary
import com.myfamilypal.feature.assistant.domain.Decision
import com.myfamilypal.feature.assistant.domain.Feedback
import com.myfamilypal.feature.assistant.domain.Message
import com.myfamilypal.feature.assistant.domain.MessagePart
import com.myfamilypal.feature.assistant.domain.MessageState
import com.myfamilypal.feature.assistant.domain.NoticeKind
import com.myfamilypal.feature.assistant.domain.Photo
import com.myfamilypal.feature.assistant.domain.Rating
import com.myfamilypal.feature.assistant.domain.RatingReason
import com.myfamilypal.feature.assistant.domain.Resolution
import com.myfamilypal.feature.assistant.domain.SaidSet
import com.myfamilypal.feature.assistant.domain.SessionContext
import com.myfamilypal.feature.assistant.domain.SharedInvite
import com.myfamilypal.feature.assistant.domain.UndoResult
import com.myfamilypal.feature.assistant.domain.UndoState
import com.myfamilypal.feature.assistant.domain.ViewTarget
import com.myfamilypal.feature.assistant.domain.isNotInFamily
import com.myfamilypal.feature.assistant.fake.PrototypeConversations
import com.myfamilypal.feature.assistant.fake.PrototypeWorkouts
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.client.request.HttpRequestData
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.content.OutgoingContent
import io.ktor.http.headersOf
import java.io.File
import java.time.Instant
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertTrue
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

/** The HTTP adapter against the contracts of `codigo/contratos/agent` and the recorded answers of the example data. */
class HttpAssistantGatewayTest {
    private val requests = mutableListOf<HttpRequestData>()
    private val uploads = mutableListOf<HttpRequestData>()
    private var uploadStatus = HttpStatusCode.OK

    private fun gateway(body: String, status: HttpStatusCode = HttpStatusCode.OK, type: String = "application/json") = gateway(status, type) { body }

    private fun gateway(status: HttpStatusCode = HttpStatusCode.OK, type: String = "application/json", body: () -> String) = HttpAssistantGateway(
        ApiClient(
            MfpHttpClient.create(
                AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "1.0", debug = true),
                FakeSessionProvider(),
                MockEngine { request ->
                    requests += request
                    respond(body(), status, headersOf(HttpHeaders.ContentType, type))
                },
            ),
        ),
        SignedUploads(MockEngine { request ->
            uploads += request
            respond("", uploadStatus)
        }),
    )

    private fun examples(query: String): JsonArray {
        val data = File(ContractSchemas.root.parentFile.parentFile, "01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json")
        return Json.parseToJsonElement(data.readText()).jsonObject.getValue("respostas").jsonObject.getValue(query).jsonArray
    }

    private fun example(query: String, case: String): String =
        examples(query).first { it.jsonObject.getValue("caso").jsonPrimitive.content == case }.jsonObject.getValue("result").toString()

    private suspend fun hear(vararg events: String): Pair<MfpResult<Unit>, List<AnswerEvent>> {
        val heard = mutableListOf<AnswerEvent>()
        val stream = events.joinToString("") { "data: $it\n\n" }
        return gateway(stream, type = "text/event-stream").send(AssistantRequest("oi", "r1", "pt-BR"), null) { heard += it } to heard
    }

    @Test
    fun `reads the start of each example, with the limit and the pause`() = runTest {
        val limit = assertIs<MfpResult.Success<AssistantStart>>(gateway(example("GetAssistantStart", "limite")).start()).value
        assertEquals(Availability.LimitReached to LocalDate.of(2027, 1, 1), limit.availability to limit.limitResetsOn)
        val admin = assertIs<MfpResult.Success<AssistantStart>>(gateway(example("GetAssistantStart", "admin")).start()).value
        assertEquals("Guilherme" to listOf("weeklyMenu", "logMeal", "createWorkout", "invite"), admin.actingAs.displayName to admin.suggestions)
        assertEquals("/agent/v1/queries/GetAssistantStart", requests.last().url.encodedPath)
    }

    @Test
    fun `who is in no family is told apart from any other refusal`() = runTest {
        val refused = gateway("""{"title":"Forbidden","code":"not-a-family-member"}""", HttpStatusCode.Forbidden, "application/problem+json").start()
        assertTrue(assertIs<MfpResult.Failure>(refused).error.isNotInFamily)
    }

    @Test
    fun `reads every recorded conversation`() = runTest {
        for (case in examples("GetConversation")) {
            val name = case.jsonObject.getValue("caso").jsonPrimitive.content
            val read = gateway(case.jsonObject.getValue("result").toString()).conversation("c1")
            assertTrue(assertIs<MfpResult.Success<Conversation>>(read, name).value.messages.isNotEmpty(), name)
        }
        assertEquals("c1", requests.last().url.parameters["conversationId"])
    }

    @Test
    fun `reads the cards and the notice of a request done in part`() = runTest {
        val read = assertIs<MfpResult.Success<Conversation>>(gateway(example("GetConversation", "falha-parcial")).conversation("c1")).value
        val answer = read.messages.last()
        assertEquals(MessageState.Complete, answer.state)
        assertEquals(MessagePart.ResultCard("act-051", ActionDomain.Health, "Treino de segunda", "Criado", link = CardLink("health.workout", "wk-seg")), answer.parts[1])
        assertEquals(MessagePart.Notice(NoticeKind.Error, "assistant.error.partial", mapOf("item" to "Treino de sexta"), retry = true), answer.parts.last())
    }

    /**
     * Without the ids and the time to answer, which the recorded data and the fakes choose each on its own, nor where
     * the recorded data is behind the service, which puts the notice of a failed save in the message of the proposal and
     * gives emphasis to the one of a restriction.
     */
    private fun shownIn(talk: Conversation) = talk.messages.flatMap { message ->
        message.parts.map { part ->
            when (part) {
                is MessagePart.Notice -> part.copy(retry = false)
                is MessagePart.Confirmation -> part.copy(pendingActionId = "", expiresAt = null)
                is MessagePart.Proposal -> part.copy(
                    pendingActionId = "", expiresAt = null, hasNoticeEmphasis = part.hasNoticeEmphasis || part.noticeKey == "assistant.proposal.restrictionNotice",
                )
                // The recorded data counts two changes for each set, and on the screens the set is undone with the conversation open.
                is MessagePart.SessionAction -> part.copy(sessionRevision = 0, told = null)
                is MessagePart.Choice -> part.copy(choiceId = "", options = part.options.map { it.copy(optionId = "") })
                else -> part
            }
        }
    }

    @Test
    fun `reads the cards as the screens draw them`() = runTest {
        // A photo that the device refuses never leaves it, and an old photo is not in the recorded data. That the workout changed is found
        // by the device, not said by the service.
        val withCards = (PrototypeConversations.byState - "foto-recusada" - "foto-historico" - "treino-desatualizado").filterValues { talk ->
            talk.messages.any { message -> message.parts.any { it is MessagePart.Card || it is MessagePart.Choice || it is MessagePart.OpenScreen || it is MessagePart.View || it == MessagePart.OpenScanner || it is MessagePart.Attachment || it == MessagePart.PickPhoto || it is MessagePart.SessionAction || it == MessagePart.OpenWorkout } }
        }
        assertEquals(47, withCards.size)
        for ((state, talk) in withCards) {
            val read = assertIs<MfpResult.Success<Conversation>>(gateway(example("GetConversation", state)).conversation("c1"), state).value
            assertEquals(shownIn(talk), shownIn(read), state)
        }
    }

    @Test
    fun `(RF-IA-CONVERSA-010) the button to share an invite reads its link only when asked`() = runTest {
        val (_, heard) = hear("""{"type":"part.added","messageId":"m1","partIndex":0,"part":{"type":"device_action","action":"share_invite","labelKey":"assistant.card.shareInvite","payloadRef":"inv-1","state":"available"}}""")
        assertEquals<List<AnswerEvent>>(listOf(AnswerEvent.PartAdded("m1", 0, MessagePart.ShareInvite("inv-1"))), heard)
        requests.clear()
        // Both readings get the same body, each taking from it what it needs.
        val family = """{"familyId":"f1","name":"Família Castro","memberId":"m1","kind":"adult","role":"admin"}"""
        val body = """{"userId":"u1","displayName":"Guilherme Castro","family":$family,"inviteId":"inv-1","url":"https://my-family-pal.com/i/abc","expiresAt":"2027-01-07T00:00:00Z"}"""
        assertEquals(MfpResult.Success(SharedInvite("https://my-family-pal.com/i/abc", "Guilherme", "Família Castro")), gateway(body).invite("inv-1"))
        assertEquals(listOf("GetMyContext", "GetInviteShareLink"), requests.map { it.url.encodedPath.substringAfterLast('/') })
        assertEquals("f1" to "inv-1", requests.last().url.parameters.let { it["familyId"] to it["inviteId"] })
    }

    @Test
    fun `the touch on a card and on a button goes as the contract asks`() = runTest {
        val answers = mapOf(
            "confirmed" to Resolution.Done, "saved" to Resolution.Done, "cancelled" to Resolution.Rejected, "discarded" to Resolution.Rejected,
            "expired" to Resolution.Expired, "failed" to Resolution.Failed,
        )
        for ((state, resolution) in answers) {
            val decision = if (resolution == Resolution.Rejected) Decision.Reject else Decision.Confirm
            assertEquals(MfpResult.Success(resolution), gateway(accepted("""{"state":"$state"}""")).decide("pa-1", decision), state)
        }
        gateway("", type = "text/event-stream").send(AssistantRequest("Iogurte grego", "r1", "pt-BR", choice = Chosen("ch-1", "opt-1")), "c1") {}
        val bodies = requests.map { Json.parseToJsonElement((it.body as OutgoingContent.ByteArrayContent).bytes().decodeToString()) }
        for ((request, body) in requests.zip(bodies)) {
            val name = request.url.encodedPath.substringAfterLast('/')
            assertEquals(emptyList(), ContractSchemas.commandErrors("agent", name, body), name)
        }
        assertEquals(listOf("confirm", "confirm", "reject", "reject", "confirm", "confirm"), bodies.dropLast(1).map { it.jsonObject.getValue("decision").jsonPrimitive.content })
        assertEquals("""{"choiceId":"ch-1","optionId":"opt-1"}""", bodies.last().jsonObject.getValue("choice").toString())
    }

    @Test
    fun `(RF-IA-TREINO-003) the workout of the device goes with the request, and what was understood comes back for it`() = runTest {
        val api = gateway("", type = "text/event-stream")
        val context = SessionContext(
            sessionId = "ses-1", revision = 7, workoutName = "Puxar 1", target = ViewTarget("lia", "Lia Castro"), exerciseIndex = 4, exerciseCount = 7, exerciseId = "lat-pulldown",
            exerciseName = "Puxada na polia", setIndex = 1, setCount = 4, isSetDone = false, suggestedWeightKg = 30.0, suggestedReps = 10, remainingSets = 3, remainingExercises = 2, startedAt = PrototypeWorkouts.now,
        )
        for (sent in listOf(context, context.copy(target = null, suggestedWeightKg = null, suggestedReps = null))) {
            requests.clear()
            api.send(AssistantRequest("fiz 10", "r1", "pt-BR", sessionContext = sent), "c1") {}
            val body = requests.single().json
            assertEquals(emptyList(), ContractSchemas.commandErrors("agent", "SendMessage", body))
            assertEquals(sent.suggestedWeightKg != null, "suggestedWeightKg" in body.getValue("sessionContext").jsonObject)
            assertEquals("false", body.getValue("sessionContext").jsonObject.getValue("setDone").toString())
        }

        val set = """{"exerciseIndex":4,"setIndex":1,"reps":10,"weightKg":30}"""
        fun action(name: String, more: String = "") = """{"type":"part.added","messageId":"m1","partIndex":0,"part":{"type":"session_action","sessionId":"ses-1","sessionRevision":7,"action":"$name","titleKey":"assistant.workout.setLogged"$more}}"""
        val (_, heard) = hear(
            action("start", ""","workoutId":"wk-1","target":{"memberId":"lia","displayName":"Lia Castro"}"""), action("log_set", ""","titleParams":{"n":2},"meta":"Puxada","set":$set"""),
            action("finish", ""","state":"stale""""), action("discard", ""","state":"undone""""), action("dance"),
            """{"type":"part.added","messageId":"m1","partIndex":0,"part":{"type":"device_action","action":"open_screen","labelKey":"assistant.workout.openFull","payloadRef":"health.session","state":"available"}}""",
        )
        fun read(action: MessagePart.SessionAction.Action) = MessagePart.SessionAction("ses-1", 7, action, titleKey = "assistant.workout.setLogged")
        assertEquals(
            listOf(
                read(MessagePart.SessionAction.Action.Start).copy(workoutId = "wk-1", target = ViewTarget("lia", "Lia Castro")),
                read(MessagePart.SessionAction.Action.LogSet).copy(titleParams = mapOf("n" to "2"), meta = "Puxada", set = SaidSet(4, 1, 10, 30.0, null)),
                read(MessagePart.SessionAction.Action.Finish).copy(told = MessagePart.SessionAction.Told.Stale), read(MessagePart.SessionAction.Action.Discard).copy(told = MessagePart.SessionAction.Told.Undone), MessagePart.Unknown, MessagePart.OpenWorkout,
            ),
            heard.map { assertIs<AnswerEvent.PartAdded>(it).part },
        )
    }

    @Test
    fun `an answer out of the contract is a failure, not a crash`() = runTest {
        assertIs<MfpError.Unknown>(assertIs<MfpResult.Failure>(gateway("{}").start()).error)
    }

    @Test
    fun `sends what the contract asks for, with the id of the message as the key`() = runTest {
        val api = gateway("", type = "text/event-stream")
        api.send(AssistantRequest("Convidar alguém", "r1", "pt-BR", suggestionId = "invite"), "c1") {}
        api.stop("c1", "a1")
        for ((name, request) in listOf("SendMessage", "StopResponse").zip(requests)) {
            assertEquals("/agent/v1/commands/$name", request.url.encodedPath)
            val body = Json.parseToJsonElement((request.body as OutgoingContent.ByteArrayContent).bytes().decodeToString())
            assertEquals(emptyList(), ContractSchemas.commandErrors("agent", name, body), name)
        }
        assertEquals("r1", requests[0].headers[MfpHeaders.IDEMPOTENCY_KEY])
    }

    @Test
    fun `reads the events of an answer, and passes over those of a newer service`() = runTest {
        val (result, heard) = hear(
            """{"type":"message.started","conversationId":"c1","messageId":"a1"}""",
            """{"type":"tool.started","messageId":"a1","statusKey":"assistant.status.reading"}""",
            """{"type":"tool.finished","messageId":"a1","state":"done"}""",
            """{"type":"text.delta","messageId":"a1","partIndex":0,"delta":"Olá"}""",
            """{"type":"something.new","messageId":"a1"}""",
            """{"type":"part.added","messageId":"a1","partIndex":1,"part":{"type":"hologram","x":1}}""",
            """{"type":"message.completed","messageId":"a1","state":"interrupted"}""",
        )
        assertEquals(MfpResult.Success(Unit), result)
        assertEquals(
            listOf(
                AnswerEvent.Started("c1", "a1"),
                AnswerEvent.ToolStarted("a1", "assistant.status.reading"),
                AnswerEvent.ToolFinished("a1"),
                AnswerEvent.TextDelta("a1", 0, "Olá"),
                AnswerEvent.PartAdded("a1", 1, MessagePart.Unknown),
                AnswerEvent.Completed("a1", interrupted = true),
            ),
            heard,
        )
    }

    @Test
    fun `an event out of the contract ends the answer as a failure, with what had arrived`() = runTest {
        val (result, heard) = hear("""{"type":"message.started","conversationId":"c1","messageId":"a1"}""", """{"type":"text.delta"}""")
        assertIs<MfpResult.Failure>(result)
        assertEquals(1, heard.size)
    }

    /** The answer of a command, as the service sends it: what it says is inside `result`. */
    private fun accepted(result: String) = """{"commandId":"cmd-1","status":"completed","result":$result}"""

    private val place = accepted("""{"attachmentId":"at-1","uploadUrl":"https://store.example/at-1?sig=abc","expiresAt":"2026-01-01T00:00:00Z"}""")
    private val HttpRequestData.json get() = Json.parseToJsonElement((body as OutgoingContent.ByteArrayContent).bytes().decodeToString()).jsonObject

    @Test
    fun `(RF-IA-CONVERSA-014) the photo goes straight to the store, with nothing of the person, and the request says which it is`() = runTest {
        var asked = 0
        gateway(place).send(AssistantRequest("", "r1", "pt-BR", photo = Photo(byteArrayOf(1, 2, 3))), "c1", onAsked = { asked = requests.size }) {}
        val upload = uploads.single()
        assertEquals("PUT https://store.example/at-1?sig=abc", "${upload.method.value} ${upload.url}")
        assertEquals("image/jpeg" to 3L, upload.body.contentType.toString() to upload.body.contentLength)
        assertEquals(emptySet(), upload.headers.names().filter { it.startsWith("X-", ignoreCase = true) || it == HttpHeaders.Authorization }.toSet())
        val (ask, send) = requests
        assertEquals(emptyList(), ContractSchemas.commandErrors("agent", "CreateAttachmentUpload", ask.json))
        assertEquals(emptyList(), ContractSchemas.commandErrors("agent", "SendMessage", send.json))
        assertEquals("at-1", send.json.getValue("attachmentId").jsonPrimitive.content)
        assertEquals(false, "text" in send.json)
        assertEquals(1, asked)
    }

    @Test
    fun `(RF-IA-CONVERSA-014) a photo that did not go up - nothing is asked`() = runTest {
        uploadStatus = HttpStatusCode.Forbidden
        var asked = false
        val result = gateway(place).send(AssistantRequest("oi", "r1", "pt-BR", photo = Photo(byteArrayOf(1))), null, onAsked = { asked = true }) {}
        assertIs<MfpResult.Failure>(result)
        assertEquals(1 to false, requests.size to asked)
    }

    @Test
    fun `(RF-IA-CONVERSA-005) (RF-IA-CONVERSA-017) reads what can be undone and what was said of each answer`() = runTest {
        suspend fun last(case: String) = assertIs<MfpResult.Success<Conversation>>(gateway(example("GetConversation", case)).conversation("c1")).value.messages.last()
        fun Message.undo() = parts.filterIsInstance<MessagePart.ResultCard>().single().undo?.state
        assertEquals(listOf(UndoState.Available, UndoState.Done, UndoState.Expired), listOf("resultado", "desfeito", "avaliada").map { last(it).undo() })
        assertEquals(listOf(null, Rating.Helped, Rating.NotHelped), listOf("resultado", "avaliada", "nao-ajudou").map { last(it).rating })
    }

    @Test
    fun `(RF-IA-CONVERSA-005) the undo - done, too late, refused, or not known`() = runTest {
        suspend fun undo(body: String, status: HttpStatusCode) = gateway(body, status, if (status.value < 300) "application/json" else "application/problem+json").undo("act-1")
        assertEquals(MfpResult.Success(UndoResult.Done), undo(accepted("{}"), HttpStatusCode.Accepted))
        assertEquals("""{"actionId":"act-1"}""", requests.last().json.toString())
        assertEquals("/agent/v1/commands/UndoAssistantAction", requests.last().url.encodedPath)
        assertEquals(MfpResult.Success(UndoResult.Expired), undo("""{"title":"Conflict","code":"undo-expired"}""", HttpStatusCode.Conflict))
        assertEquals(MfpResult.Success(UndoResult.Expired), undo("""{"title":"Not found","code":"action-not-found"}""", HttpStatusCode.NotFound))
        assertEquals(MfpResult.Success(UndoResult.Refused), undo("""{"title":"Conflict","code":"undo-failed"}""", HttpStatusCode.Conflict))
        assertIs<MfpResult.Failure>(undo("", HttpStatusCode.BadGateway))
    }

    @Test
    fun `(RF-IA-CONVERSA-017) C03 the rating says only what the person chose`() = runTest {
        val gateway = gateway(accepted("{}"), HttpStatusCode.Accepted)
        gateway.rate("c1", "m1", Feedback(Rating.Helped))
        assertEquals("""{"conversationId":"c1","messageId":"m1","rating":"helped"}""", requests.last().json.toString())
        gateway.rate("c1", "m1", Feedback())
        assertEquals("""{"conversationId":"c1","messageId":"m1"}""", requests.last().json.toString())
        for ((reason, name) in RatingReason.entries.zip(listOf("not_understood", "wrong_information", "unrequested_action", "other"))) {
            gateway.rate("c1", "m1", Feedback(Rating.NotHelped, reason, sharesConversation = false))
            assertEquals("""{"conversationId":"c1","messageId":"m1","rating":"not_helped","reason":"$name","shareConversation":false}""", requests.last().json.toString())
        }
    }

    @Test
    fun `(RF-IA-TREINO-003) C09 tells what the phone did not apply to the workout`() = runTest {
        val gateway = gateway(accepted("{}"), HttpStatusCode.Accepted)
        for ((action, name) in MessagePart.SessionAction.Action.entries.zip(listOf("start", "log_set", "finish", "discard"))) {
            gateway.reportAction("c1", "m1", action, MessagePart.SessionAction.Told.Stale)
            assertEquals("/agent/v1/commands/ReportSessionAction" to """{"conversationId":"c1","messageId":"m1","action":"$name","state":"stale"}""", requests.last().url.encodedPath to requests.last().json.toString())
        }
        for ((told, name) in MessagePart.SessionAction.Told.entries.zip(listOf("stale", "failed", "undone"))) {
            gateway.reportAction("c1", "m1", MessagePart.SessionAction.Action.LogSet, told)
            assertEquals("""{"conversationId":"c1","messageId":"m1","action":"log_set","state":"$name"}""", requests.last().json.toString())
        }
    }

    @Test
    fun `(RF-IA-CONVERSA-009) the list of conversations, and what deletes one or all of them`() = runTest {
        val list = assertIs<MfpResult.Success<List<ConversationSummary>>>(gateway(example("ListConversations", "lista")).conversations()).value
        assertEquals(ConversationSummary("conv-refeicao", "Almoço de hoje", Instant.parse("2026-12-08T13:01:00Z")) to 5, list.first() to list.size)
        assertEquals("50", requests.single().url.parameters["limit"])
        val gateway = gateway(accepted("{}"), HttpStatusCode.Accepted)
        gateway.deleteConversation("c1")
        assertEquals("/agent/v1/commands/DeleteConversation" to """{"conversationId":"c1"}""", requests.last().url.encodedPath to requests.last().json.toString())
        gateway.deleteAllConversations()
        assertEquals("/agent/v1/commands/DeleteAllConversations" to "{}", requests.last().url.encodedPath to requests.last().json.toString())
    }

    @Test
    fun `(RF-IA-CONVERSA-009) a list longer than one page is read to its end`() = runTest {
        val pages = ArrayDeque(listOf("""{"items":[{"conversationId":"c1","title":"Um","updatedAt":"2026-12-08T13:01:00Z"}],"nextCursor":"next"}""", """{"items":[{"conversationId":"c2","title":"Dois","updatedAt":"2026-12-07T13:01:00Z"}]}"""))
        val list = assertIs<MfpResult.Success<List<ConversationSummary>>>(gateway { pages.removeFirst() }.conversations()).value
        assertEquals(listOf("c1", "c2"), list.map { it.conversationId })
        assertEquals(listOf(null, "next"), requests.map { it.url.parameters["cursor"] })
    }

    @Test
    fun `(RF-IA-LIMITES-013) reads every recorded action, with who asked and by which app`() = runTest {
        val all = examples("ListMyAssistantActions").flatMap { case -> assertIs<MfpResult.Success<List<AssistantAction>>>(gateway(case.jsonObject.getValue("result").toString()).actions()).value }
        assertEquals(ActionResult.entries.toSet(), all.map { it.outcome }.toSet())
        assertEquals("Lia" to "Marina", all.first { it.actionId == "act-147" }.let { it.targetName to it.requestedBy })
        assertEquals("Claude" to true, all.first { it.actionId == "act-160" }.let { it.client to it.isConfirmed })
        assertEquals(listOf("act-152"), all.filter { it.isUndone }.map { it.actionId })
    }
}
