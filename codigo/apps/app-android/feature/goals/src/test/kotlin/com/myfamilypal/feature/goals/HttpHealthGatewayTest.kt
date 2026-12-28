package com.myfamilypal.feature.goals

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.contracts.MfpHeaders
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.testing.ContractSchemas
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.goals.application.HealthUseCases
import com.myfamilypal.feature.goals.adapters.outbound.HttpHealthGateway
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.CreateGoalCommand
import com.myfamilypal.feature.goals.domain.EntrySource
import com.myfamilypal.feature.goals.domain.GoalStatus
import com.myfamilypal.feature.goals.domain.GoalType
import com.myfamilypal.feature.goals.domain.HealthErrors
import com.myfamilypal.feature.goals.domain.HealthProfileField
import com.myfamilypal.feature.goals.domain.PerformanceMetric
import com.myfamilypal.feature.goals.domain.RecordAssessmentCommand
import com.myfamilypal.feature.goals.domain.RecordProgressCommand
import com.myfamilypal.feature.goals.domain.Sex
import com.myfamilypal.feature.goals.domain.UpdateGoalCommand
import com.myfamilypal.feature.goals.domain.UpdateHealthProfileCommand
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.client.request.HttpRequestData
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpMethod
import io.ktor.http.HttpStatusCode
import io.ktor.http.content.OutgoingContent
import io.ktor.http.headersOf
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertTrue
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.put
import java.time.Clock
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.util.Collections

/**
 * The HTTP adapter of the health service (B1 of the PR 68 review): every command body is checked against the JSON
 * Schema of its contract in `codigo/contratos/health`, the query parameters against the query's `params`, and every
 * health call carries `X-Time-Zone`.
 */
class HttpHealthGatewayTest {
    private val json = headersOf(HttpHeaders.ContentType, "application/json")
    private val problem = headersOf(HttpHeaders.ContentType, "application/problem+json")

    /** Captured health requests: the name of the contract and its body or parameters. */
    private class Call(val request: HttpRequestData, val name: String, val body: JsonElement?)

    /** Synchronized: the snapshot asks for every member at once and the mock engine answers on several threads. */
    private val calls: MutableList<Call> = Collections.synchronizedList(mutableListOf())
    private var commandAnswer: () -> Pair<String, HttpStatusCode> = { """{"commandId":"c-1","status":"accepted","aggregateId":"agg-1"}""" to HttpStatusCode.OK }

    private var context = """{"userId":"u-1","displayName":"Guilherme","family":{"familyId":"f-1","name":"Silva","memberId":"m-gui","kind":"adult","role":"member"},"guardianOf":[]}"""
    private val members = """{"items":[
        {"memberId":"m-gui","displayName":"Guilherme","kind":"adult","role":"member","status":"active"},
        {"memberId":"m-mar","displayName":"Marina","kind":"adult","role":"admin","status":"active"},
        {"memberId":"m-theo","displayName":"Theo","kind":"dependent","status":"active","isGuardianOf":false},
        {"memberId":"m-old","displayName":"Old","kind":"adult","status":"removed"}],"nextToken":null}"""
    private val goals = """{"items":[{"goalId":"g-1","memberId":"m-gui","type":"body_weight","measureId":"body-weight","performanceName":null,"unit":"kg",
        "title":"Chegar a 78 kg","initialValue":86,"targetValue":78,"currentValue":81.4,"direction":"decrease","percentComplete":57,"remaining":3.4,
        "deadline":"2027-03-31","status":"active","targetReached":false,"entryCount":2,"createdAt":"2026-10-06T11:00:00Z","statusChangedAt":"2026-10-06T11:00:00Z"}]}"""
    private val goalHistory = """{"items":[
        {"entryId":"e-2","measureId":"body-weight","performanceName":null,"value":81.4,"unit":"kg","date":"2026-12-08","source":"manual","assessmentId":null,"isGoalInitial":false,"createdBy":"m-gui","editedBy":null,"createdAt":"2026-12-08T11:00:00Z","editedAt":null},
        {"entryId":"e-1","measureId":"body-weight","performanceName":null,"value":86,"unit":"kg","date":"2026-10-06","source":"manual","assessmentId":null,"isGoalInitial":true,"createdBy":"m-gui","editedBy":null,"createdAt":"2026-10-06T11:00:00Z","editedAt":null}],"targetValue":78}"""
    private val fatHistory = """{"items":[{"entryId":"e-fat","measureId":"body-fat-percentage","performanceName":null,"value":14.9,"unit":"%","date":"2026-12-08","source":"estimated_from_skinfolds","assessmentId":"a-1","createdBy":"m-gui","editedBy":null,"createdAt":"2026-12-08T10:30:00Z","editedAt":null}],"targetValue":null}"""
    /** An earlier goal (and its starting entry) put before the others, for the tests that need two goals of one measure. */
    private var olderGoals = ""
    private var olderEntries = ""

    /** GetProgressHistory with only the member: every entry, of every measure (DEC-193). */
    private val memberHistory = goalHistory.substringBefore("],\"targetValue\"") + "," +
        fatHistory.substringAfter("[").substringBefore("],\"targetValue\"") + "],\"targetValue\":null}"
    private val assessments = """{"items":[{"assessmentId":"a-1","date":"2026-12-08","protocolId":"jackson-pollock-3-male","measureCount":3,"estimatedBodyFatPercent":14.9}]}"""
    private val profile = """{"memberId":"m-gui","sex":"male","birthDate":"1996-03-14","heightCm":null,"activityLevel":null,"restingEnergyKcal":null,"updatedAt":"2026-11-03T10:00:00Z"}"""

    /** The family list is not read, although the context of whoever uses the app is. */
    private var familyRefused = false

    private fun engine() = MockEngine { request ->
        val path = request.url.encodedPath
        val name = path.substringAfterLast('/')
        val body = (request.body as? OutgoingContent.ByteArrayContent)?.bytes()?.decodeToString()?.let(Json::parseToJsonElement)
        if (path.startsWith("/api/health/")) calls += Call(request, name, body)
        val q = request.url.parameters
        when {
            name == "GetMyContext" -> respond(context, HttpStatusCode.OK, json)
            name == "ListFamilyMembers" && familyRefused -> respond("""{"title":"Too many requests","status":429}""", HttpStatusCode.TooManyRequests, problem)
            name == "ListFamilyMembers" -> respond(members, HttpStatusCode.OK, json)
            request.method == HttpMethod.Post -> commandAnswer().let { (text, status) -> respond(text, status, if (status.value >= 400) problem else json) }
            name == "ListGoals" -> respond(if (q["memberId"] == "m-gui") goals.replace("[", "[$olderGoals") else """{"items":[]}""", HttpStatusCode.OK, json)
            name == "ListBodyAssessments" -> respond(if (q["memberId"] == "m-gui") assessments else """{"items":[]}""", HttpStatusCode.OK, json)
            name == "GetProgressHistory" && q.names() == setOf("familyId", "memberId") && q["memberId"] == "m-gui" -> respond(memberHistory.replace("[", "[$olderEntries"), HttpStatusCode.OK, json)
            name == "GetProgressHistory" && q.names() == setOf("familyId", "memberId") -> respond("""{"items":[],"targetValue":null}""", HttpStatusCode.OK, json)
            name == "GetProgressHistory" && q["goalId"] == "g-1" -> respond(goalHistory, HttpStatusCode.OK, json)
            name == "GetHealthProfile" -> respond(profile, HttpStatusCode.OK, json)
            else -> respond("""{"title":"Not found","status":404}""", HttpStatusCode.NotFound, problem)
        }
    }

    /** 22:30 on 13 Dec in São Paulo = 01:30 UTC on the 14th. */
    private val lateEvening: Clock = Clock.fixed(Instant.parse("2026-12-14T01:30:00Z"), ZoneId.of("America/Sao_Paulo"))

    private fun gateway(clock: Clock = lateEvening) = HttpHealthGateway(
        ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine(), timeZone = { "America/Sao_Paulo" })),
        clock,
    )

    private fun command(name: String): Call = calls.last { it.name == name && it.request.method == HttpMethod.Post }

    private fun assertValid(name: String) {
        val body = requireNotNull(command(name).body) { "no body for $name" }
        val errors = ContractSchemas.commandErrors("health", name, body)
        assertTrue(errors.isEmpty(), "$name body $body breaks the contract: $errors")
    }

    private fun <T> MfpResult<T>.ok(): T = assertIs<MfpResult.Success<T>>(this).value

    @Test
    fun `(RF-SAU-OBJETIVO-006) C02 Objetivo com histórico - the count of entries is the one the service gives, not the history of the measure (DIV-2093)`() = runTest {
        olderEntries = """{"entryId":"e-0","measureId":"body-weight","performanceName":null,"value":88,"unit":"kg","date":"2026-08-01","source":"manual","assessmentId":null,"isGoalInitial":false,"createdBy":"m-gui","editedBy":null,"createdAt":"2026-08-01T11:00:00Z","editedAt":null},"""
        val s = gateway().snapshot().ok()
        val goal = s.goal("g-1")!!
        assertEquals(3, s.history("m-gui", goal.metric).size)
        assertEquals(2, goal.entryCount)
    }

    @Test
    fun `B1 every goal and progress command body follows its contract`() = runTest {
        val g = gateway()
        g.createGoal(CreateGoalCommand("m-gui", GoalType.BodyWeight, CatalogMetric("body-weight"), "Chegar a 78 kg", 86.0, 78.0, LocalDate.of(2027, 3, 31))).ok()
        assertValid("CreateGoal")
        g.createGoal(CreateGoalCommand("m-gui", GoalType.Performance, PerformanceMetric("Nadar 1.500 m", "min"), "Nadar em 30 min", 38.0, 30.0, null)).ok()
        assertValid("CreateGoal")
        g.updateGoal(UpdateGoalCommand("g-1", title = "Chegar a 77 kg", target = 77.0, clearDeadline = true, status = GoalStatus.Completed)).ok()
        assertValid("UpdateGoal")
        assertEquals(JsonNull, command("UpdateGoal").body!!.jsonObject["deadline"])
        g.updateGoal(UpdateGoalCommand("g-1", deadline = LocalDate.of(2027, 4, 30))).ok()
        assertValid("UpdateGoal")
        g.deleteGoal("g-1").ok()
        assertValid("DeleteGoal")
        g.recordProgress(RecordProgressCommand("m-gui", CatalogMetric("body-weight"), 80.95, LocalDate.of(2026, 12, 13), "depois do treino")).ok()
        assertValid("RecordProgress")
        g.recordProgress(RecordProgressCommand("m-theo", PerformanceMetric("Nado contínuo", "m"), 40.0, LocalDate.of(2026, 12, 13))).ok()
        assertValid("RecordProgress")
        g.updateEntry("e-1", 85.9, LocalDate.of(2026, 10, 6), null).ok()
        assertValid("UpdateProgressEntry")
        g.deleteEntry("e-2").ok()
        assertValid("DeleteProgressEntry")
        g.deleteAssessment("a-1").ok()
        assertValid("DeleteBodyAssessment")
        assertTrue(calls.filter { it.request.method == HttpMethod.Post }.all { it.body!!.jsonObject["familyId"] == JsonPrimitive("f-1") })
    }

    @Test
    fun `B5 a free assessment goes with protocolId null and a skinfold one with estimateInputs sex and birthDate`() = runTest {
        val g = gateway()
        g.recordAssessment(RecordAssessmentCommand("m-gui", null, LocalDate.of(2026, 12, 13), mapOf("circumference-waist" to 90.5, "body-weight" to 81.4))).ok()
        assertValid("RecordBodyAssessment")
        assertEquals(JsonNull, command("RecordBodyAssessment").body!!.jsonObject["protocolId"])
        val male3 = mapOf("skinfold-chest" to 12.0, "skinfold-abdominal" to 22.5, "skinfold-thigh" to 15.0)
        g.recordAssessment(RecordAssessmentCommand("m-gui", "jackson-pollock-3-male", LocalDate.of(2026, 12, 13), male3, Sex.Male, LocalDate.of(1996, 3, 14))).ok()
        assertValid("RecordBodyAssessment")
        val inputs = command("RecordBodyAssessment").body!!.jsonObject["estimateInputs"]!!.jsonObject
        assertEquals(JsonPrimitive("male"), inputs["sex"])
        assertEquals(JsonPrimitive("1996-03-14"), inputs["birthDate"])
        // Only one of the two: no estimateInputs (the service uses the profile).
        g.recordAssessment(RecordAssessmentCommand("m-gui", "jackson-pollock-3-male", LocalDate.of(2026, 12, 13), male3, Sex.Male, null)).ok()
        assertValid("RecordBodyAssessment")
        assertEquals(null, command("RecordBodyAssessment").body!!.jsonObject["estimateInputs"])
    }

    @Test
    fun `the schema check refuses what the contract refuses`() {
        val custom = buildJsonObject {
            put("familyId", "f-1"); put("memberId", "m-gui"); put("assessmentId", "a-9"); put("protocolId", "custom"); put("date", "2026-12-13")
            put("measures", kotlinx.serialization.json.JsonArray(listOf(buildJsonObject { put("measureId", "body-weight"); put("value", 81.4) })))
            put("estimateInputs", buildJsonObject { put("sex", "male"); put("ageYears", 30) })
        }
        val errors = ContractSchemas.commandErrors("health", "RecordBodyAssessment", custom)
        assertTrue(errors.any { "protocolId" in it }, errors.toString())
        assertTrue(errors.any { "ageYears" in it || "birthDate" in it }, errors.toString())
    }

    @Test
    fun `RF-SAU-PROGRESSO-008 health profile is read with GetHealthProfile and changed with UpdateHealthProfile`() = runTest {
        val g = gateway()
        val p = g.healthProfile("m-gui").ok()
        assertEquals(Sex.Male, p.sex)
        assertEquals(LocalDate.of(1996, 3, 14), p.birthDate)
        assertEquals(null, p.heightCm)
        val query = calls.last { it.name == "GetHealthProfile" }
        val params = query.request.url.parameters.names().associateWith { query.request.url.parameters[it]!! }
        assertEquals(emptyList(), ContractSchemas.queryParamErrors("health", "GetHealthProfile", params))
        g.updateHealthProfile(UpdateHealthProfileCommand("m-gui", sex = Sex.Female, birthDate = LocalDate.of(1990, 1, 20), heightCm = 165.5, activityLevel = "moderate", restingEnergyKcal = 1400)).ok()
        assertValid("UpdateHealthProfile")
        g.updateHealthProfile(UpdateHealthProfileCommand("m-gui", cleared = setOf(HealthProfileField.HeightCm, HealthProfileField.Sex))).ok()
        assertValid("UpdateHealthProfile")
        val cleared = command("UpdateHealthProfile").body!!.jsonObject
        assertEquals(JsonNull, cleared["heightCm"])
        assertEquals(JsonNull, cleared["sex"])
        assertEquals(null, cleared["birthDate"])
    }

    @Test
    fun `B3 every health call carries X-Time-Zone and today is the device's local date`() = runTest {
        val g = gateway()
        val s = g.snapshot().ok()
        // 22:30 in São Paulo is still the 13th, while UTC is already the 14th.
        assertEquals(LocalDate.of(2026, 12, 13), g.today())
        assertEquals(LocalDate.of(2026, 12, 13), s.today)
        assertTrue(calls.isNotEmpty())
        assertTrue(calls.all { it.request.headers[MfpHeaders.TIME_ZONE] == "America/Sao_Paulo" })
        val tokyo = gateway(Clock.fixed(Instant.parse("2026-12-13T16:30:00Z"), ZoneId.of("Asia/Tokyo")))
        assertEquals(LocalDate.of(2026, 12, 14), tokyo.today())
    }

    @Test
    fun `snapshot maps goals, entries and assessments, with every adult guarding the dependent (DIV-015)`() = runTest {
        val s = gateway().snapshot().ok()
        assertEquals("m-gui", s.viewerId)
        assertEquals(listOf("m-gui", "m-mar", "m-theo"), s.members.map { it.id })
        assertEquals(setOf("m-gui", "m-mar"), s.member("m-theo")!!.guardianIds)
        val goal = s.goal("g-1")!!
        assertEquals("e-1", goal.initialEntryId)
        assertEquals(LocalDate.of(2026, 10, 6), goal.initialDate)
        assertEquals(2, s.history("m-gui", CatalogMetric("body-weight")).size)
        assertEquals(EntrySource.EstimatedFromSkinfolds, s.assessmentEstimate("a-1")!!.source)
        assertEquals(14.9, s.assessment("a-1")!!.estimatedBodyFatPercent)
        // Every query sent follows its contract's parameters.
        calls.filter { it.request.method == HttpMethod.Get }.forEach { c ->
            val params = c.request.url.parameters.names().associateWith { c.request.url.parameters[it]!! }
            assertEquals(emptyList(), ContractSchemas.queryParamErrors("health", c.name, params), "${c.name} $params")
        }
    }

    @Test
    fun `DIV-2095 without the family list there is no snapshot, instead of one with only whoever uses the app`() = runTest {
        familyRefused = true
        assertIs<MfpResult.Failure>(gateway().snapshot())
        assertTrue(calls.isEmpty(), "no health data is asked for")
    }

    @Test
    fun `DEC-485 the snapshot asks three health queries per visible member, never one per measure or goal`() = runTest {
        gateway().snapshot().ok()
        val reads = calls.filter { it.request.method == HttpMethod.Get && it.name != "GetMyContext" && it.name != "ListFamilyMembers" }
        // Guilherme, Marina and Theo: ListGoals, GetProgressHistory and ListBodyAssessments each.
        assertEquals(9, reads.size, reads.map { it.name to it.request.url.parameters.names() }.toString())
        assertEquals(3, reads.count { it.name == "GetProgressHistory" })
        assertTrue(reads.filter { it.name == "GetProgressHistory" }.all { it.request.url.parameters.names() == setOf("familyId", "memberId") })
    }

    @Test
    fun `(RF-SAU-PROGRESSO-005) C02 the history of the goal leaves out the entry it started from, which the service repeats (DIV-175)`() = runTest {
        // Recorded before the goal, on the day it started: the service answers it for the measure, not for the goal.
        olderEntries = """{"entryId":"e-0","measureId":"body-weight","performanceName":null,"value":86,"unit":"kg","date":"2026-10-06","source":"manual","assessmentId":null,"isGoalInitial":false,"createdBy":"m-gui","editedBy":null,"createdAt":"2026-10-06T10:00:00Z","editedAt":null},"""
        val s = HealthUseCases(gateway()).snapshot("g-1").ok()
        assertEquals(listOf("e-2", "e-1"), s.history(s.goal("g-1")!!).map { it.id })
        assertEquals(3, s.history("m-gui", CatalogMetric("body-weight")).size, "Medidas keeps every entry")
        val asked = calls.single { it.name == "GetProgressHistory" && it.request.url.parameters["goalId"] != null }.request.url.parameters
        assertEquals(emptyList(), ContractSchemas.queryParamErrors("health", "GetProgressHistory", asked.names().associateWith { asked[it]!! }))
    }

    @Test
    fun `(RF-SAU-PROGRESSO-004) C02 an entry another goal started from is told apart`() = runTest {
        olderEntries = """{"entryId":"e-0","measureId":"body-weight","performanceName":null,"value":86,"unit":"kg","date":"2026-08-01","source":"manual",
            "assessmentId":null,"isGoalInitial":false,"isOtherGoalInitial":true,"createdBy":"m-gui","editedBy":null,"createdAt":"2026-08-01T12:00:00Z","editedAt":null},"""
        val s = gateway().snapshot().ok()
        assertEquals(setOf("e-0", "e-1"), s.entries.filter { it.memberId == "m-gui" && it.startsGoal }.map { it.id }.toSet())
    }

    @Test
    fun `(RF-SAU-PROGRESSO-005) C03 the goals an entry counts for are the ones the service says`() = runTest {
        olderEntries = """{"entryId":"e-0","measureId":"body-weight","performanceName":null,"value":86,"unit":"kg","date":"2026-08-01","source":"manual",
            "assessmentId":null,"isGoalInitial":false,"goalIds":["g-0"],"createdBy":"m-gui","editedBy":null,"createdAt":"2026-08-01T12:00:00Z","editedAt":null},"""
        val s = gateway().snapshot().ok()
        assertEquals(setOf("g-0"), s.entry("e-0")!!.goalIds)
        assertEquals(null, s.entry("e-1")!!.goalIds, "a service that does not say it yet")
    }

    @Test
    fun `the goal's starting entry is the one created with it, even with another goal of the same measure`() = runTest {
        olderGoals = """{"goalId":"g-0","memberId":"m-gui","type":"body_weight","measureId":"body-weight","performanceName":null,"unit":"kg",
            "title":"Chegar a 84 kg","initialValue":88,"targetValue":84,"currentValue":86,"direction":"decrease","percentComplete":50,"remaining":2,
            "deadline":null,"status":"archived","targetReached":false,"entryCount":1,"createdAt":"2026-08-01T12:00:00Z","statusChangedAt":"2026-10-06T10:00:00Z"},"""
        // Edited later (value 87.5): the value is not what links the entry to the goal.
        olderEntries = """{"entryId":"e-0","measureId":"body-weight","performanceName":null,"value":87.5,"unit":"kg","date":"2026-08-01","source":"manual",
            "assessmentId":null,"isGoalInitial":true,"createdBy":"m-gui","editedBy":"m-gui","createdAt":"2026-08-01T12:00:00Z","editedAt":"2026-08-02T09:00:00Z"},"""
        val s = gateway().snapshot().ok()
        assertEquals("e-1", s.goal("g-1")!!.initialEntryId)
        assertEquals(LocalDate.of(2026, 10, 6), s.goal("g-1")!!.initialDate)
        assertEquals("e-0", s.goal("g-0")!!.initialEntryId)
        assertEquals(LocalDate.of(2026, 8, 1), s.goal("g-0")!!.initialDate)
    }

    @Test
    fun `DIV-2099 what is sent again after a lost answer goes with the same key and body, so nothing is made twice`() = runTest {
        val g = gateway()
        val answered = commandAnswer
        val day = LocalDate.of(2026, 12, 13)
        val creations = mapOf<String, suspend () -> MfpResult<String>>(
            "CreateGoal" to { g.createGoal(CreateGoalCommand("m-gui", GoalType.BodyWeight, CatalogMetric("body-weight"), "Chegar a 78 kg", 86.0, 78.0, null)) },
            "RecordProgress" to { g.recordProgress(RecordProgressCommand("m-gui", CatalogMetric("body-weight"), 80.9, day)) },
            "RecordBodyAssessment" to { g.recordAssessment(RecordAssessmentCommand("m-gui", null, day, mapOf("body-weight" to 81.4))) },
        )
        for ((name, create) in creations) {
            fun sent() = calls.filter { it.name == name }
            fun keys() = sent().map { it.request.headers[MfpHeaders.IDEMPOTENCY_KEY] }.toSet()
            commandAnswer = { throw java.io.IOException("the answer was lost") }
            assertIs<MfpResult.Failure>(create())
            commandAnswer = answered
            create().ok()
            assertEquals(1, keys().size, "$name again is the same creation")
            assertEquals(1, sent().map { it.body }.toSet().size, "$name again has the same body")
            create().ok()
            assertEquals(2, keys().size, "$name after an answer is a new creation")
        }
    }

    @Test
    fun `DIV-2099 the profile saved again before the assessment does not make it another one`() = runTest {
        val g = gateway()
        val answered = commandAnswer
        suspend fun save(assessmentAnswered: Boolean): MfpResult<String> {
            g.updateHealthProfile(UpdateHealthProfileCommand("m-gui", sex = Sex.Male)).ok()
            if (!assessmentAnswered) commandAnswer = { throw java.io.IOException("the answer was lost") }
            return g.recordAssessment(RecordAssessmentCommand("m-gui", null, LocalDate.of(2026, 12, 13), mapOf("body-weight" to 81.4))).also { commandAnswer = answered }
        }
        assertIs<MfpResult.Failure>(save(assessmentAnswered = false))
        save(assessmentAnswered = true).ok()
        val sent = calls.filter { it.name == "RecordBodyAssessment" }
        assertEquals(2, sent.size)
        assertEquals(1, sent.map { it.request.headers[MfpHeaders.IDEMPOTENCY_KEY] to it.body }.toSet().size)
    }

    @Test
    fun `DIV-2090 depois de sair, o que e registrado vai para a familia de quem entrou`() = runTest {
        val g = gateway()
        val useCases = com.myfamilypal.feature.goals.application.HealthUseCases(g)
        g.snapshot().ok()
        useCases.recordAssessment(RecordAssessmentCommand("m-gui", null, LocalDate.of(2026, 12, 13), mapOf("body-weight" to 81.4))).ok()
        assertEquals(1, useCases.savedAssessments("m-gui"))
        useCases.forgetSaved()
        assertEquals(0, useCases.savedAssessments("m-gui"))
        context = context.replace("f-1", "f-2")
        g.recordAssessment(RecordAssessmentCommand("m-gui", null, LocalDate.of(2026, 12, 13), mapOf("body-weight" to 81.4))).ok()
        assertEquals("\"f-2\"", (command("RecordBodyAssessment").body as kotlinx.serialization.json.JsonObject)["familyId"].toString())
    }

    @Test
    fun `service error codes become the domain codes the screens show`() = runTest {
        commandAnswer = { """{"title":"Invalid","status":422,"code":"estimate-adult-only"}""" to HttpStatusCode.UnprocessableEntity }
        val g = gateway()
        val error = g.recordAssessment(RecordAssessmentCommand("m-gui", "jackson-pollock-7", LocalDate.of(2026, 12, 13), emptyMap(), Sex.Male, LocalDate.of(2010, 1, 1)))
        assertEquals(HealthErrors.ESTIMATE_ADULT_ONLY, assertIs<MfpError.Validation>((error as MfpResult.Failure).error).code)
    }
}
