package com.myfamilypal.feature.goals.adapters.outbound

import com.myfamilypal.core.common.IdGenerator
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.RandomUuidGenerator
import com.myfamilypal.core.common.map
import com.myfamilypal.core.contracts.AggregateVersion
import com.myfamilypal.core.contracts.ApiPaths
import com.myfamilypal.core.contracts.FamilyContracts
import com.myfamilypal.core.contracts.FamilyMemberDto
import com.myfamilypal.core.contracts.ListFamilyMembersResponse
import com.myfamilypal.core.contracts.MyContextDto
import com.myfamilypal.core.contracts.ServiceSlug
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.CreationKeys
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.networking.ReadYourWrites.Companion.withMinVersion
import com.myfamilypal.feature.goals.domain.BodyAssessment
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.CreateGoalCommand
import com.myfamilypal.feature.goals.domain.EntrySource
import com.myfamilypal.feature.goals.domain.Goal
import com.myfamilypal.feature.goals.domain.GoalStatus
import com.myfamilypal.feature.goals.domain.GoalType
import com.myfamilypal.feature.goals.domain.HealthAccess
import com.myfamilypal.feature.goals.domain.HealthErrors
import com.myfamilypal.feature.goals.domain.HealthGateway
import com.myfamilypal.feature.goals.domain.HealthMember
import com.myfamilypal.feature.goals.domain.HealthProfile
import com.myfamilypal.feature.goals.domain.HealthProfileField
import com.myfamilypal.feature.goals.domain.HealthSnapshot
import com.myfamilypal.feature.goals.domain.MemberKind
import com.myfamilypal.feature.goals.domain.Metric
import com.myfamilypal.feature.goals.domain.PerformanceMetric
import com.myfamilypal.feature.goals.domain.ProgressEntry
import com.myfamilypal.feature.goals.domain.RecordAssessmentCommand
import com.myfamilypal.feature.goals.domain.RecordProgressCommand
import com.myfamilypal.feature.goals.domain.Sex
import com.myfamilypal.feature.goals.domain.UpdateGoalCommand
import com.myfamilypal.feature.goals.domain.UpdateHealthProfileCommand
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonObjectBuilder
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import java.math.BigDecimal
import java.math.RoundingMode
import java.time.Clock
import java.time.Instant
import java.time.LocalDate
import java.util.Locale
import javax.inject.Inject

/**
 * HTTP adapter of [HealthGateway]: the health service (`codigo/contratos/health`, `/api/health/v1`) for goals, entries,
 * assessments and the health profile, and the identity service (QRY-GetMyContext, QRY-ListFamilyMembers) for who is
 * looking and the family. Every health call carries `X-Time-Zone` (added by the networking plugin, DEC-120); "today" is
 * the device clock. Command bodies are JSON objects so a required `null` (`protocolId` of a free assessment, a cleared
 * profile field) is sent as `null`.
 *
 * Read your own write by document version (ADR-0078, DEC-900): the versions a command answers go in the next queries that
 * read those documents ([GoalReadScopes]), which wait for the projection. The value just saved then shows at once (DIV-2410).
 */
class HttpHealthGateway(
    private val api: ApiClient,
    private val clock: Clock,
    private val ids: IdGenerator = RandomUuidGenerator,
    private val versions: ReadYourWrites = ReadYourWrites(),
) : HealthGateway {
    @Inject constructor(api: ApiClient, versions: ReadYourWrites) : this(api, Clock.systemDefaultZone(), versions = versions)

    /** Who is looking and the family, for the account that is signed in: signing out puts an empty one in its place. */
    @Volatile private var kept = Kept()

    private inner class Kept {
        @Volatile var family: FamilyContext? = null

        /** The keys of the creations whose answer was lost, for when the member tries again (DIV-2099). */
        val creations = CreationKeys(ids)
    }

    override fun signedOut() { kept = Kept() }

    private data class FamilyContext(val familyId: String, val viewerId: String, val members: List<HealthMember>)

    override fun today(): LocalDate = LocalDate.now(clock)

    // ------------------------------------------------------------------------------------------- family

    private suspend fun context(refresh: Boolean = false): MfpResult<FamilyContext> {
        // Without `refresh` only the ids are used, and they do not change; the members are read on every snapshot.
        val account = kept
        if (!refresh) account.family?.let { return MfpResult.Success(it) }
        val me = when (val r = api.query<MyContextDto>(FamilyContracts.getMyContextPath)) {
            is MfpResult.Failure -> return r
            is MfpResult.Success -> r.value.family ?: return MfpResult.Failure(MfpError.NotFound("no-family"))
        }
        val raw = when (val r = versions.read(me.familyId) { minVersion -> familyMembers(me.familyId, minVersion) }) {
            is MfpResult.Failure -> return r
            is MfpResult.Success -> r.value.filter { it.status == "active" }
                .map { Triple(it.memberId, it.displayName, if (it.kind == "dependent") MemberKind.Dependent else MemberKind.Adult) }
        }
        // DIV-015: every active adult is a guardian of every dependent.
        val adults = raw.filter { it.third == MemberKind.Adult }.map { it.first }.toSet()
        val members = raw.mapIndexed { i, (id, name, kind) ->
            HealthMember(
                id = id,
                name = name,
                initial = name.trim().take(1).uppercase(Locale.getDefault()),
                tone = i % 4 + 1,
                kind = kind,
                hasAccount = kind == MemberKind.Adult,
                guardianIds = if (kind == MemberKind.Dependent) adults else emptySet(),
            )
        }.sortedBy { if (it.id == me.memberId) 0 else 1 }
        return MfpResult.Success(FamilyContext(me.familyId, me.memberId, members).also { account.family = it })
    }

    private suspend fun familyMembers(familyId: String, minVersion: Int?): MfpResult<List<FamilyMemberDto>> {
        val members = mutableListOf<FamilyMemberDto>()
        var next: String? = null
        do {
            val params = buildMap { put("familyId", familyId); put("limit", "100"); next?.let { put("nextToken", it) } }.withMinVersion(minVersion)
            when (val page = api.query<ListFamilyMembersResponse>(FamilyContracts.listFamilyMembersPath, params)) {
                is MfpResult.Failure -> return page
                is MfpResult.Success -> {
                    members += page.value.items
                    next = page.value.nextToken
                }
            }
        } while (next != null)
        return MfpResult.Success(members)
    }

    private suspend inline fun <T> withFamily(block: (FamilyContext) -> MfpResult<T>): MfpResult<T> = when (val c = context()) {
        is MfpResult.Failure -> c
        is MfpResult.Success -> block(c.value)
    }

    // ------------------------------------------------------------------------------------------- transport

    private suspend inline fun <reified T> query(name: String, params: Map<String, String>): MfpResult<T> {
        val kinds = GoalReadScopes.kinds.getValue(name)
        return versions.readMany({ id -> kinds.any { id.startsWith("$it/") } }) { pending ->
            val written = if (pending.isEmpty()) emptyMap() else mapOf("versions" to ReadYourWrites.versionsParam(pending))
            api.query<T>(ApiPaths.query(ServiceSlug.Health, 1, name), params + written)
        }.mapError()
    }

    private suspend fun send(name: String, body: JsonObject, key: String? = null): MfpResult<CommandAcceptedDto> =
        api.command<JsonObject, CommandAcceptedDto>(ApiPaths.command(ServiceSlug.Health, 1, name), body, key).mapError().also {
            if (it is MfpResult.Success) {
                versions.record(it.value.versions)
                kept.creations.answered(name)
            }
        }

    /** A command that creates something: sent again after a lost answer, it does not create twice. */
    private suspend fun create(name: String, body: JsonObject): MfpResult<CommandAcceptedDto> =
        kept.creations.creating(name, body) { key -> send(name, body, key) }

    private suspend fun ack(name: String, body: JsonObject): MfpResult<Unit> = send(name, body).map { }

    // ------------------------------------------------------------------------------------------- queries

    /**
     * The visible members' goals, entries and assessments: three queries per member (ListGoals, ListBodyAssessments and
     * one GetProgressHistory with only the member, which returns all of the member's entries, DEC-193). Asking one
     * GetProgressHistory per goal and per catalog measure made ~27 calls per member and hit the API's rate limit (DEC-485).
     */
    override suspend fun snapshot(): MfpResult<HealthSnapshot> = coroutineScope {
        val ctx = when (val c = context(refresh = true)) {
            is MfpResult.Failure -> return@coroutineScope c
            is MfpResult.Success -> c.value
        }
        val viewer = ctx.members.firstOrNull { it.id == ctx.viewerId }
            ?: return@coroutineScope MfpResult.Failure(MfpError.NotFound("no-member"))
        val visible = ctx.members.filter { HealthAccess.canView(viewer, it) }
        val perMember = visible.map { m -> async { memberData(ctx.familyId, m.id) } }.awaitAll()
        perMember.firstOrNull { it is MfpResult.Failure }?.let { return@coroutineScope it as MfpResult.Failure }
        val data = perMember.map { (it as MfpResult.Success).value }
        MfpResult.Success(
            HealthSnapshot(
                viewerId = ctx.viewerId,
                today = today(),
                now = clock.instant(),
                members = ctx.members,
                goals = data.flatMap { it.goals },
                entries = data.flatMap { it.entries },
                assessments = data.flatMap { it.assessments },
            ),
        )
    }

    override suspend fun goalEntries(goal: Goal): MfpResult<Set<String>> = withFamily { ctx ->
        query<ProgressHistoryResponse>("GetProgressHistory", mapOf("familyId" to ctx.familyId, "memberId" to goal.memberId, "goalId" to goal.id))
            .map { r -> r.items.map { it.entryId }.toSet() }
    }

    private data class MemberData(val goals: List<Goal>, val entries: List<ProgressEntry>, val assessments: List<BodyAssessment>)

    private suspend fun memberData(familyId: String, memberId: String): MfpResult<MemberData> = coroutineScope {
        val base = mapOf("familyId" to familyId, "memberId" to memberId)
        val goalsCall = async { query<ListGoalsResponse>("ListGoals", base) }
        val historyCall = async { query<ProgressHistoryResponse>("GetProgressHistory", base) }
        val assessmentsCall = async { query<ListBodyAssessmentsResponse>("ListBodyAssessments", base) }
        val goals = when (val r = goalsCall.await()) {
            is MfpResult.Failure -> return@coroutineScope r
            is MfpResult.Success -> r.value.items
        }
        val entries = when (val r = historyCall.await()) {
            is MfpResult.Failure -> return@coroutineScope r
            is MfpResult.Success -> r.value.items.distinctBy { it.entryId }
        }
        val assessments = when (val r = assessmentsCall.await()) {
            is MfpResult.Failure -> return@coroutineScope r
            is MfpResult.Success -> r.value.items
        }
        MfpResult.Success(
            MemberData(
                goals = goals.map { g -> g.toDomain(initialEntryOf(g, entries)) },
                entries = entries.map { it.toDomain(memberId) },
                assessments = assessments.map {
                    BodyAssessment(it.assessmentId, memberId, LocalDate.parse(it.date), it.protocolId, it.measureCount, it.estimatedBodyFatPercent)
                },
            ),
        )
    }

    override suspend fun healthProfile(memberId: String): MfpResult<HealthProfile> = withFamily { ctx ->
        query<HealthProfileDto>("GetHealthProfile", mapOf("familyId" to ctx.familyId, "memberId" to memberId)).map { it.toDomain() }
    }

    // ------------------------------------------------------------------------------------------- commands

    override suspend fun createGoal(command: CreateGoalCommand): MfpResult<String> = withFamily { ctx ->
        val body = buildJsonObject {
            put("familyId", ctx.familyId)
            put("memberId", command.memberId)
            put("type", goalType(command.type))
            metric(command.metric)
            put("unit", command.metric.unitSymbol)
            put("title", command.title)
            put("initialValue", amount(command.initialValue))
            put("targetValue", amount(command.target))
            command.deadline?.let { put("deadline", it.toString()) }
        }
        create("CreateGoal", body).map { it.aggregateId ?: it.resultString("goalId") }
    }

    override suspend fun updateGoal(command: UpdateGoalCommand): MfpResult<Unit> = withFamily { ctx ->
        ack(
            "UpdateGoal",
            buildJsonObject {
                put("familyId", ctx.familyId)
                put("goalId", command.goalId)
                command.title?.let { put("title", it) }
                command.target?.let { put("targetValue", amount(it)) }
                when {
                    command.clearDeadline -> put("deadline", JsonNull)
                    command.deadline != null -> put("deadline", command.deadline.toString())
                }
                command.status?.let { put("status", it.name.lowercase(Locale.ROOT)) }
            },
        )
    }

    override suspend fun deleteGoal(goalId: String): MfpResult<Unit> = withFamily { ctx ->
        ack("DeleteGoal", buildJsonObject { put("familyId", ctx.familyId); put("goalId", goalId) })
    }

    override suspend fun recordProgress(command: RecordProgressCommand): MfpResult<String> = withFamily { ctx ->
        val body = buildJsonObject {
            put("familyId", ctx.familyId)
            put("memberId", command.memberId)
            metric(command.metric)
            put("unit", command.metric.unitSymbol)
            put("value", amount(command.value))
            put("date", command.date.toString())
            command.note?.let { put("note", it) }
        }
        create("RecordProgress", body).map { it.aggregateId ?: it.resultString("entryId") }
    }

    override suspend fun updateEntry(entryId: String, value: Double, date: LocalDate, note: String?): MfpResult<Unit> = withFamily { ctx ->
        // UpdateProgressEntry takes no null note: an emptied note goes as "" (the service keeps none).
        ack(
            "UpdateProgressEntry",
            buildJsonObject {
                put("familyId", ctx.familyId)
                put("entryId", entryId)
                put("value", amount(value))
                put("date", date.toString())
                put("note", note.orEmpty())
            },
        )
    }

    override suspend fun deleteEntry(entryId: String): MfpResult<Unit> = withFamily { ctx ->
        ack("DeleteProgressEntry", buildJsonObject { put("familyId", ctx.familyId); put("entryId", entryId) })
    }

    override suspend fun recordAssessment(command: RecordAssessmentCommand): MfpResult<String> = withFamily { ctx ->
        val body = buildJsonObject {
            put("familyId", ctx.familyId)
            put("memberId", command.memberId)
            // A free assessment is `protocolId: null` in the contract (B5).
            put("protocolId", command.protocolId?.let(::JsonPrimitive) ?: JsonNull)
            put("date", command.date.toString())
            put("measures", JsonArray(command.values.map { (id, v) -> buildJsonObject { put("measureId", id); put("value", amount(v)) } }))
            if (command.sex != null && command.birthDate != null) {
                put("estimateInputs", buildJsonObject { put("sex", sex(command.sex)); put("birthDate", command.birthDate.toString()) })
            }
        }
        // The assessment's id is made here and is also the key: sent again after a lost answer, both are the same.
        kept.creations.creating("RecordBodyAssessment", body) { assessmentId ->
            send("RecordBodyAssessment", JsonObject(body + ("assessmentId" to JsonPrimitive(assessmentId))), key = assessmentId).map { it.aggregateId ?: assessmentId }
        }
    }

    override suspend fun deleteAssessment(assessmentId: String): MfpResult<Unit> = withFamily { ctx ->
        ack("DeleteBodyAssessment", buildJsonObject { put("familyId", ctx.familyId); put("assessmentId", assessmentId) })
    }

    override suspend fun updateHealthProfile(command: UpdateHealthProfileCommand): MfpResult<Unit> = withFamily { ctx ->
        fun JsonObjectBuilder.field(field: HealthProfileField, key: String, value: JsonPrimitive?) {
            when {
                field in command.cleared -> put(key, JsonNull)
                value != null -> put(key, value)
            }
        }
        ack(
            "UpdateHealthProfile",
            buildJsonObject {
                put("familyId", ctx.familyId)
                put("memberId", command.memberId)
                field(HealthProfileField.Sex, "sex", command.sex?.let { JsonPrimitive(sex(it)) })
                field(HealthProfileField.BirthDate, "birthDate", command.birthDate?.let { JsonPrimitive(it.toString()) })
                field(HealthProfileField.HeightCm, "heightCm", command.heightCm?.let { JsonPrimitive(amount(it)) })
                field(HealthProfileField.ActivityLevel, "activityLevel", command.activityLevel?.let(::JsonPrimitive))
                field(HealthProfileField.RestingEnergyKcal, "restingEnergyKcal", command.restingEnergyKcal?.let(::JsonPrimitive))
            },
        )
    }

    // ------------------------------------------------------------------------------------------- mapping

    private fun JsonObjectBuilder.metric(metric: Metric) {
        when (metric) {
            is CatalogMetric -> put("measureId", metric.measureId)
            is PerformanceMetric -> put("performanceName", metric.name)
        }
    }

    /**
     * The goal's starting entry among all of the member's entries. The service creates it with the goal, in the same
     * instant (`createdAt`), with the goal's measure or performance; its value may be edited later, so the value is not
     * used. Without an exact instant, the starting entry of the same measure created closest to the goal.
     */
    private fun initialEntryOf(goal: GoalDto, entries: List<ProgressEntryDto>): ProgressEntryDto? {
        val candidates = entries.filter { e ->
            e.isGoalInitial == true && if (goal.measureId != null) e.measureId == goal.measureId
            else e.performanceName.equals(goal.performanceName, ignoreCase = true) && e.unit == goal.unit
        }
        val created = goal.createdAt?.let(Instant::parse) ?: return candidates.singleOrNull()
        return candidates.minByOrNull { e ->
            e.createdAt?.let { kotlin.math.abs(Instant.parse(it).toEpochMilli() - created.toEpochMilli()) } ?: Long.MAX_VALUE
        }
    }

    private fun GoalDto.toDomain(initial: ProgressEntryDto?): Goal {
        val goalStatus = when (status) {
            "active" -> GoalStatus.Active
            "completed" -> GoalStatus.Completed
            else -> GoalStatus.Archived
        }
        val created = createdAt?.let(Instant::parse)
        return Goal(
            id = goalId,
            memberId = memberId,
            type = when (type) {
                "body_weight" -> GoalType.BodyWeight
                "body_measure" -> GoalType.BodyMeasure
                else -> GoalType.Performance
            },
            metric = measureId?.let(::CatalogMetric) ?: PerformanceMetric(performanceName.orEmpty(), unit),
            title = title,
            initialValue = initialValue,
            initialDate = initial?.let { LocalDate.parse(it.date) } ?: created?.atZone(clock.zone)?.toLocalDate() ?: today(),
            initialEntryId = initial?.entryId.orEmpty(),
            target = targetValue,
            deadline = deadline?.let(LocalDate::parse),
            status = goalStatus,
            statusChangedAt = if (goalStatus == GoalStatus.Active) null else statusChangedAt?.let(Instant::parse),
            closedValue = if (goalStatus == GoalStatus.Active) null else currentValue,
            createdAt = created,
            entryCount = entryCount,
        )
    }

    private fun ProgressEntryDto.toDomain(memberId: String) = ProgressEntry(
        id = entryId,
        memberId = memberId,
        metric = measureId?.let(::CatalogMetric) ?: PerformanceMetric(performanceName.orEmpty(), unit),
        value = value,
        date = LocalDate.parse(date),
        authorId = createdBy,
        createdAt = createdAt?.let(Instant::parse) ?: Instant.EPOCH,
        note = note?.ifEmpty { null },
        editedBy = editedBy,
        editedAt = editedAt?.let(Instant::parse),
        assessmentId = assessmentId,
        source = if (source == "estimated_from_skinfolds") EntrySource.EstimatedFromSkinfolds else EntrySource.Manual,
        startsGoal = isGoalInitial == true || isOtherGoalInitial == true,
        goalIds = goalIds?.toSet(),
    )

    private fun HealthProfileDto.toDomain() = HealthProfile(
        memberId = memberId,
        sex = when (sex) {
            "male" -> Sex.Male
            "female" -> Sex.Female
            else -> null
        },
        birthDate = birthDate?.let(LocalDate::parse),
        heightCm = heightCm,
        activityLevel = activityLevel,
        restingEnergyKcal = restingEnergyKcal,
        updatedAt = updatedAt?.let(Instant::parse),
    )

    companion object {
        /** Values in the contract have at most two decimals (`multipleOf: 0.01`). */
        fun amount(value: Double): BigDecimal = BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP).stripTrailingZeros()

        fun sex(sex: Sex): String = if (sex == Sex.Male) "male" else "female"

        fun goalType(type: GoalType): String = when (type) {
            GoalType.BodyWeight -> "body_weight"
            GoalType.BodyMeasure -> "body_measure"
            GoalType.Performance -> "performance"
        }

        /** The service's error codes, as the domain codes the screens map to catalog texts. */
        private val codes = mapOf(
            "future-date" to HealthErrors.FUTURE_DATE,
            "estimate-adult-only" to HealthErrors.ESTIMATE_ADULT_ONLY,
            "dependent-no-health-profile" to HealthErrors.DEPENDENT_NO_PROFILE,
            "deadline-not-future" to HealthErrors.PAST_DEADLINE,
            "target-equals-initial" to HealthErrors.TARGET_EQUALS_INITIAL,
            "initial-entry-not-deletable" to HealthErrors.INITIAL_ENTRY,
            "protocol-incomplete" to HealthErrors.PROTOCOL_INCOMPLETE,
            "measure-out-of-range" to HealthErrors.OUT_OF_RANGE,
            "invalid-value" to HealthErrors.VALUE_NOT_POSITIVE,
        )

        fun domainCode(code: String?): String? = code?.let { codes[it] ?: it }

        private fun <T> MfpResult<T>.mapError(): MfpResult<T> = when (this) {
            is MfpResult.Success -> this
            is MfpResult.Failure -> MfpResult.Failure(
                when (val e = error) {
                    is MfpError.Validation -> e.copy(code = domainCode(e.code))
                    is MfpError.Conflict -> e.copy(code = domainCode(e.code))
                    is MfpError.Forbidden -> e.copy(code = HealthErrors.NOT_ALLOWED)
                    else -> e
                },
            )
        }
    }
}

private fun JsonObjectBuilder.put(key: String, value: BigDecimal) = put(key, JsonPrimitive(value))

// DTOs of the health service's queries and command answers (`codigo/contratos/health`, v1), written by hand from the
// schemas until generation (ADR-0018). Enums stay open strings: the service may add values.

/** CommandAccepted: `aggregateId` is the id a creating command made (DEC-050); `result` is the command's `x-result`. */
@Serializable
internal data class CommandAcceptedDto(
    val commandId: String? = null,
    val aggregateId: String? = null,
    val versions: List<AggregateVersion> = emptyList(),
    val result: JsonObject? = null,
) {
    fun resultString(key: String): String = (result?.get(key) as? JsonPrimitive)?.content.orEmpty()
}

@Serializable
internal data class GoalDto(
    val goalId: String,
    val memberId: String,
    val type: String,
    val measureId: String? = null,
    val performanceName: String? = null,
    val unit: String,
    val title: String,
    val initialValue: Double,
    val targetValue: Double,
    val currentValue: Double,
    val deadline: String? = null,
    val status: String,
    val createdAt: String? = null,
    val statusChangedAt: String? = null,
    val entryCount: Int = 1,
)

@Serializable
internal data class ListGoalsResponse(val items: List<GoalDto> = emptyList())

@Serializable
internal data class ProgressEntryDto(
    val entryId: String,
    val measureId: String? = null,
    val performanceName: String? = null,
    val value: Double,
    val unit: String,
    val date: String,
    val note: String? = null,
    val source: String = "manual",
    val assessmentId: String? = null,
    val isGoalInitial: Boolean? = null,
    val isOtherGoalInitial: Boolean? = null,
    val goalIds: List<String>? = null,
    val createdBy: String,
    val editedBy: String? = null,
    val createdAt: String? = null,
    val editedAt: String? = null,
)

@Serializable
internal data class ProgressHistoryResponse(val items: List<ProgressEntryDto> = emptyList(), val targetValue: Double? = null)

@Serializable
internal data class BodyAssessmentDto(
    val assessmentId: String,
    val date: String,
    val protocolId: String? = null,
    val measureCount: Int,
    val estimatedBodyFatPercent: Double? = null,
)

@Serializable
internal data class ListBodyAssessmentsResponse(val items: List<BodyAssessmentDto> = emptyList())

@Serializable
internal data class HealthProfileDto(
    val memberId: String,
    val sex: String? = null,
    val birthDate: String? = null,
    val heightCm: Double? = null,
    val activityLevel: String? = null,
    val restingEnergyKcal: Int? = null,
    val updatedAt: String? = null,
)
