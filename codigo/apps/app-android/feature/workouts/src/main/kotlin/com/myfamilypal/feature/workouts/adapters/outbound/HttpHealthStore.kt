package com.myfamilypal.feature.workouts.adapters.outbound

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.RandomUuidGenerator
import com.myfamilypal.core.common.map
import com.myfamilypal.core.contracts.ApiPaths
import com.myfamilypal.core.contracts.FamilyContracts
import com.myfamilypal.core.contracts.FamilyMemberDto
import com.myfamilypal.core.contracts.ListFamilyMembersResponse
import com.myfamilypal.core.contracts.ServiceSlug
import com.myfamilypal.core.contracts.AggregateVersion
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.CreationKeys
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.networking.ReadYourWrites.Companion.withMinVersion
import com.myfamilypal.core.networking.myContext
import com.myfamilypal.feature.workouts.domain.CopyResult
import com.myfamilypal.feature.workouts.domain.CopyScope
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.Exercise
import com.myfamilypal.feature.workouts.domain.ExerciseCatalog
import com.myfamilypal.feature.workouts.domain.ExerciseDraft
import com.myfamilypal.feature.workouts.domain.ExerciseOrigin
import com.myfamilypal.feature.workouts.domain.ExerciseRepository
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.FreeWorkout
import com.myfamilypal.feature.workouts.domain.ExerciseVideo
import com.myfamilypal.feature.workouts.domain.ExerciseVocabulary
import com.myfamilypal.feature.workouts.domain.HealthAccess
import com.myfamilypal.feature.workouts.domain.HealthMember
import com.myfamilypal.feature.workouts.domain.HealthMembers
import com.myfamilypal.feature.workouts.domain.HealthViewer
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.LoggedSet
import com.myfamilypal.feature.workouts.domain.PlanModel
import com.myfamilypal.feature.workouts.domain.PlanPlacement
import com.myfamilypal.feature.workouts.domain.PlanShelf
import com.myfamilypal.feature.workouts.domain.PlanSlot
import com.myfamilypal.feature.workouts.domain.PlanSummary
import com.myfamilypal.feature.workouts.domain.QuickLog
import com.myfamilypal.feature.workouts.domain.SetTarget
import com.myfamilypal.feature.workouts.domain.TimerMode
import com.myfamilypal.feature.workouts.domain.TrainingDefaults
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutExercise
import com.myfamilypal.feature.workouts.domain.WorkoutPlan
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonObjectBuilder
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.put
import java.math.BigDecimal
import java.math.RoundingMode
import java.time.Clock
import java.time.DayOfWeek
import java.time.Instant
import java.time.LocalTime
import java.time.format.DateTimeFormatter
import java.util.concurrent.ConcurrentHashMap
import javax.inject.Inject
import javax.inject.Singleton

/**
 * HTTP adapters of the workout ports (B1 of the PR 68 review): the health service (`codigo/contratos/health`) for the
 * library, workouts and plans, and the identity service for who is looking and the family. The base catalog
 * (ART-EXERCICIOS, shipped with the app) completes what the search does not bring (secondary muscles, steps, synonyms).
 * Every health call carries `X-Time-Zone` (networking plugin, DEC-120). One instance backs the three ports.
 *
 * Read your own write by document version (ADR-0078, DEC-900, DEC-901): a command answers `versions` as
 * `<kind>/<id>:<version>`, and each health query sends back, in `versions`, the pairs of the kinds it reads
 * ([HealthReadScopes], the table of `codigo/contratos/health/read-scopes.json`); while the projection is behind them the
 * service answers 409 `projection-behind` and the read is asked again after 1, 2, 4 and 8 s, then without.
 */
@Singleton
class HttpHealthStore(
    private val api: ApiClient,
    private val clock: Clock,
    private val versions: ReadYourWrites = ReadYourWrites(),
    private val background: CoroutineDispatcher = Dispatchers.Default,
    private val baseCatalog: (locale: String) -> ExerciseCatalog,
) {
    @Inject constructor(api: ApiClient, versions: ReadYourWrites) : this(api, Clock.systemDefaultZone(), versions, baseCatalog = ExerciseCatalogSource::load)

    private val mutex = Mutex()
    private val bases = ConcurrentHashMap<String, ExerciseCatalog>()

    /** The base catalog in the language of the app now: the person can change it with the app open (DIV-2295). */
    private val base: ExerciseCatalog get() = locale.let { bases.getOrPut(it) { baseCatalog(it) } }
    private val loadingBase = Mutex()

    /** [base], read away from the caller's thread: the file has megabytes, and the plan opens on the main one (DIV-2932). */
    private suspend fun loadBase(): ExerciseCatalog {
        val tag = locale
        return bases[tag] ?: loadingBase.withLock { bases[tag] ?: withContext(background) { baseCatalog(tag) }.also { bases[tag] = it } }
    }

    @Volatile private var kept = Kept()

    /**
     * What is kept in memory for the account that is signed in. This store lives as long as the app, so all of it leaves
     * with the account (DIV-2090): signing out puts an empty one in its place, and each operation writes in the one it
     * started with, so an answer that arrives after the sign-out brings nothing back.
     */
    private inner class Kept {
        @Volatile var context: Context? = null
        val family = linkedMapOf<String, Exercise>()

        /** In a workout, but neither in the app's catalog nor the family's: as the service has it, or null when it has none. */
        val strays = mutableMapOf<String, Exercise?>()

        /** Workouts known to exist in the service (an id not here is a new workout made on the device). */
        val knownWorkouts = mutableSetOf<String>()
        val lastSessions = mutableMapOf<String, java.time.LocalDate?>()

        /** The member's active plan as last read, so saving it unchanged (the session moved it on) sends nothing. */
        val activePlans = mutableMapOf<String, WorkoutPlan?>()

        /** The keys of the creations whose answer was lost, for when the member tries again (DIV-2099). */
        val creations = CreationKeys()

        fun known(id: String): Exercise? = family[id] ?: base.exercises.firstOrNull { it.id == id }
    }

    /** [version]: the newest version of the family this run had written when it was read (ADR-0078). */
    internal data class Context(val familyId: String, val viewer: HealthViewer, val version: Int?)

    private val locale: String get() = ExerciseCatalogSource.localeTag()

    // ------------------------------------------------------------------------------------------- family

    internal suspend fun viewerContext(refresh: Boolean = false): MfpResult<Context> = viewerContext(kept, refresh)

    private suspend fun viewerContext(account: Kept, refresh: Boolean = false): MfpResult<Context> = mutex.withLock {
        val last = account.context?.takeUnless { refresh }
        if (last != null && last.version == versions.latestVersion(last.familyId)) return@withLock MfpResult.Success(last)
        // A command of Família made the copy in memory old (DIV-373); without connection it still serves.
        readContext(account).let { if (it is MfpResult.Failure && last != null) MfpResult.Success(last) else it }
    }

    private suspend fun readContext(account: Kept): MfpResult<Context> {
        val me = when (val r = api.myContext(versions)) {
            is MfpResult.Failure -> return r
            is MfpResult.Success -> r.value.family ?: return MfpResult.Failure(MfpError.NotFound("no-family"))
        }
        val viewerAdult = me.kind != "dependent"
        val version = versions.latestVersion(me.familyId)
        val members = when (val r = versions.read(me.familyId) { minVersion -> familyMembers(me.familyId, minVersion) }) {
            is MfpResult.Failure -> return r
            is MfpResult.Success -> r.value.filter { it.status == "active" }.mapIndexed { i, it ->
                val dependent = it.kind == "dependent"
                // DIV-015: every active adult is a guardian of every dependent.
                HealthMember(it.memberId, it.displayName, tone = i % 4 + 1, dependent = dependent, guardedByViewer = dependent && viewerAdult)
            }
        }
        val viewer = HealthViewer(me.memberId, members.sortedBy { if (it.id == me.memberId) 0 else 1 })
        return MfpResult.Success(Context(me.familyId, viewer, version).also { account.context = it })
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

    /** The id does not change with the members: it never waits for the family's projection. */
    internal suspend fun familyId(): MfpResult<String> = familyId(kept)

    private suspend fun familyId(account: Kept): MfpResult<String> =
        account.context?.let { MfpResult.Success(it.familyId) } ?: viewerContext(account).map { it.familyId }

    /** Runs [block] with the family's id, over what is kept for the account signed in when it started. */
    private suspend inline fun <T> withFamily(block: Kept.(String) -> MfpResult<T>): MfpResult<T> {
        val account = kept
        return when (val f = familyId(account)) {
            is MfpResult.Failure -> f
            is MfpResult.Success -> account.block(f.value)
        }
    }

    // ------------------------------------------------------------------------------------------- transport

    internal suspend inline fun <reified T> query(name: String, params: Map<String, String>): MfpResult<T> {
        val kinds = HealthReadScopes.kindsOf(name)
        return versions.readMany({ id -> kinds.any { id.startsWith("$it/") } }) { pending ->
            api.query<T>(ApiPaths.query(ServiceSlug.Health, 1, name), if (pending.isEmpty()) params else params + ("versions" to ReadYourWrites.versionsParam(pending)))
        }
    }

    internal suspend fun send(name: String, body: JsonObject, key: String? = null): MfpResult<AcceptedDto> =
        api.command<JsonObject, AcceptedDto>(ApiPaths.command(ServiceSlug.Health, 1, name), body, key).also {
            if (it is MfpResult.Success) {
                versions.record(it.value.versions)
                kept.creations.answered(name)
            }
        }

    /** A command that creates something: sent again after a lost answer, it does not create twice. */
    private suspend fun Kept.create(name: String, body: JsonObject, newKey: String = RandomUuidGenerator.newId()): MfpResult<AcceptedDto> =
        creations.creating(name, body, newKey) { key -> send(name, body, key) }

    /** Every page, or up to the first one that ends in an item that is not [wanted], for a list that has them first. */
    private suspend inline fun <reified T : Paged<I>, I> pages(name: String, params: Map<String, String>, wanted: (I) -> Boolean = { true }): MfpResult<List<I>> {
        val out = mutableListOf<I>()
        var next: String? = null
        do {
            val p = params + ("limit" to "100") + (next?.let { mapOf("nextToken" to it) } ?: emptyMap())
            when (val page = query<T>(name, p)) {
                is MfpResult.Failure -> return page
                is MfpResult.Success -> {
                    out += page.value.items
                    next = page.value.nextToken.takeIf { page.value.items.all(wanted) }
                }
            }
        } while (next != null)
        return MfpResult.Success(out)
    }

    // ------------------------------------------------------------------------------------------- members

    val healthMembers: HealthMembers = object : HealthMembers {
        override suspend fun viewer(refresh: Boolean): MfpResult<HealthViewer> = viewerContext(refresh).map { it.viewer }
        override fun signedOut() { kept = Kept() }
    }

    // ------------------------------------------------------------------------------------------- library

    private fun ExerciseDto.toDomain(): Exercise {
        val local = base.exercises.firstOrNull { it.id == exerciseId }
        return Exercise(
            id = exerciseId,
            origin = if (origin == "family") ExerciseOrigin.Family else ExerciseOrigin.Base,
            name = name,
            primaryMuscles = primaryMuscles,
            secondaryMuscles = secondaryMuscles,
            equipment = equipment,
            logType = logTypeOf(logType),
            synonyms = local?.synonyms.orEmpty(),
            steps = steps ?: local?.steps.orEmpty(),
            active = status != "inactive",
            createdBy = createdBy,
            curated = local?.curated ?: false,
            perSide = local?.perSide ?: false,
            timerMode = TimerMode.ofKey(timerMode),
        )
    }

    val exercises: ExerciseRepository = object : ExerciseRepository {
        override suspend fun catalog(): MfpResult<ExerciseCatalog> = withFamily { familyId ->
            loadBase()
            // Each page waits for the one before. By equipment, which every exercise has one of, the lists are read at the
            // same time, and the whole library takes as long as the longest one (DIV-2933).
            val parts = together(Equipment.ALL) { kind ->
                pages<SearchExercisesResponse, ExerciseListItemDto>("SearchExercises", mapOf("familyId" to familyId, "equipment" to kind, "locale" to locale))
            }
            val familyIds = parts.flatMap { r ->
                when (r) {
                    is MfpResult.Failure -> return@withFamily r
                    is MfpResult.Success -> r.value.filter { it.origin == "family" }.map { it.exerciseId }
                }
            }.toSet()
            // The search brings the family's exercises without the steps: each one is read once.
            val read = together(familyIds - family.keys) { it to query<ExerciseDto>("GetExercise", mapOf("familyId" to familyId, "exerciseId" to it, "locale" to locale)) }
            for ((id, e) in read) {
                when (e) {
                    is MfpResult.Failure -> return@withFamily e
                    is MfpResult.Success -> family[id] = e.value.toDomain()
                }
            }
            family.keys.retainAll(familyIds)
            strays.clear()
            MfpResult.Success(base.copy(exercises = base.exercises + family.values))
        }

        override suspend fun vocabulary(): ExerciseVocabulary = loadBase().vocabulary

        override suspend fun get(exerciseId: String): MfpResult<Exercise> {
            loadBase()
            return kept.known(exerciseId)?.let { MfpResult.Success(it) } ?: withFamily { familyId ->
                query<ExerciseDto>("GetExercise", mapOf("familyId" to familyId, "exerciseId" to exerciseId, "locale" to locale)).map { dto ->
                    dto.toDomain().also { if (it.origin == ExerciseOrigin.Family) family[it.id] = it }
                }
            }
        }

        override suspend fun lastUsed(memberId: String): MfpResult<Map<String, Instant>> = withFamily { familyId ->
            // The ones the member used come first: after the first one never used, there is nothing more to read (DIV-2933).
            pages<SearchExercisesResponse, ExerciseListItemDto>("SearchExercises", mapOf("familyId" to familyId, "memberId" to memberId, "locale" to locale)) { it.lastUsedAt != null }
                .map { list -> list.mapNotNull { i -> i.lastUsedAt?.let { i.exerciseId to Instant.parse(it) } }.toMap() }
        }

        override suspend fun history(memberId: String, exerciseId: String): MfpResult<List<ExerciseSession>> = withFamily { familyId ->
            pages<ExerciseHistoryResponse, ExerciseHistoryItemDto>("GetExerciseHistory", mapOf("familyId" to familyId, "memberId" to memberId, "exerciseId" to exerciseId)).map { items ->
                items.map { h ->
                    ExerciseSession(
                        sessionId = h.sessionId,
                        date = Instant.parse(h.performedAt).atZone(clock.zone).toLocalDate(),
                        workoutName = h.workoutName.orEmpty(),
                        sets = h.sets.sortedBy { it.setIndex }.map { LoggedSet(it.reps, it.loadKg, it.durationSeconds, it.distanceMeters) },
                        note = h.note,
                    )
                }.sortedByDescending { it.date }
            }
        }

        override suspend fun createCustom(draft: ExerciseDraft): MfpResult<Exercise> = withFamily { familyId ->
            val viewerId = (viewerContext(this) as? MfpResult.Success)?.value?.viewer?.memberId
            val body = buildJsonObject {
                put("familyId", familyId)
                put("name", draft.name.trim())
                put("primaryMuscles", JsonArray(draft.primaryMuscles.map(::JsonPrimitive)))
                put("secondaryMuscles", JsonArray(draft.secondaryMuscles.map(::JsonPrimitive)))
                put("equipment", draft.equipment)
                put("logType", draft.logType.key)
                draft.timerMode?.let { put("timerMode", it.key) }
                draft.duplicatedFrom?.let { put("duplicatedFrom", it) }
            }
            create("CreateCustomExercise", body).map { a ->
                Exercise(a.aggregateId.orEmpty(), ExerciseOrigin.Family, draft.name.trim(), draft.primaryMuscles, draft.secondaryMuscles, draft.equipment, draft.logType, createdBy = viewerId, duplicatedFrom = draft.duplicatedFrom, timerMode = draft.timerMode)
                    .also { family[it.id] = it }
            }
        }

        override suspend fun updateCustom(exerciseId: String, draft: ExerciseDraft): MfpResult<Exercise> = withFamily { familyId ->
            val body = buildJsonObject {
                put("familyId", familyId)
                put("exerciseId", exerciseId)
                put("name", draft.name.trim())
                put("primaryMuscles", JsonArray(draft.primaryMuscles.map(::JsonPrimitive)))
                put("secondaryMuscles", JsonArray(draft.secondaryMuscles.map(::JsonPrimitive)))
                put("equipment", draft.equipment)
                put("logType", draft.logType.key)
                draft.timerMode?.let { put("timerMode", it.key) }
            }
            send("UpdateCustomExercise", body).map {
                val before = family[exerciseId]
                (before ?: Exercise(exerciseId, ExerciseOrigin.Family, draft.name, draft.primaryMuscles, draft.secondaryMuscles, draft.equipment, draft.logType))
                    .copy(name = draft.name.trim(), primaryMuscles = draft.primaryMuscles, secondaryMuscles = draft.secondaryMuscles, equipment = draft.equipment, logType = draft.logType, timerMode = draft.timerMode)
                    .also { family[exerciseId] = it }
            }
        }

        override suspend fun deleteCustom(exerciseId: String): MfpResult<Unit> = withFamily { familyId ->
            send("DeleteCustomExercise", buildJsonObject { put("familyId", familyId); put("exerciseId", exerciseId) }).map { family.remove(exerciseId); Unit }
        }

        /** Always asked to the service: the video is not in the catalog the app ships with. */
        override suspend fun video(exerciseId: String): MfpResult<ExerciseVideo?> = withFamily { familyId ->
            query<ExerciseDto>("GetExercise", mapOf("familyId" to familyId, "exerciseId" to exerciseId, "locale" to locale)).map { dto ->
                dto.video?.let { ExerciseVideo(it.url, it.addedBy, Instant.parse(it.addedAt).atZone(clock.zone).toLocalDate()) }
            }
        }

        override suspend fun setVideo(exerciseId: String, url: String?): MfpResult<ExerciseVideo?> {
            val viewer = when (val c = viewerContext()) {
                is MfpResult.Failure -> return c
                is MfpResult.Success -> c.value
            }
            val body = buildJsonObject { put("familyId", viewer.familyId); put("exerciseId", exerciseId); put("url", url) }
            return send("SetExerciseVideo", body).map { url?.let { ExerciseVideo(it, viewer.viewer.memberId, java.time.LocalDate.now(clock)) } }
        }

        /** No usage query in v1: counts the workouts of the members the viewer sees. */
        override suspend fun workoutsUsing(exerciseId: String): MfpResult<Int> {
            val viewer = when (val c = viewerContext()) {
                is MfpResult.Failure -> return c
                is MfpResult.Success -> c.value.viewer
            }
            var count = 0
            for (m in HealthAccess.visibleMembers(viewer)) {
                when (val list = workoutRepository.list(m.id)) {
                    is MfpResult.Failure -> return list
                    is MfpResult.Success -> count += list.value.count { w -> w.exercises.any { it.exerciseId == exerciseId } }
                }
            }
            return MfpResult.Success(count)
        }
    }

    // ------------------------------------------------------------------------------------------- workouts and plans

    /**
     * The service keeps no id for the exercises of a workout, only their order. The id here is the exercise and which of
     * its appearances it is, not the place: by the place, an exercise that moved took the id of another, and the next
     * change went to the wrong one (DIV-2293).
     */
    private fun List<WorkoutExercise>.identified(workoutId: String): List<WorkoutExercise> {
        val seen = mutableMapOf<String, Int>()
        return map { x -> x.copy(id = "$workoutId-${x.exerciseId}-${seen.merge(x.exerciseId, 1, Int::plus)}") }
    }

    /** The exercises that were sent, as the next read gives them: also with the numbers the service has for the supersets (DIV-2297). */
    private fun List<WorkoutExercise>.asRead(workoutId: String): List<WorkoutExercise> {
        val groups = supersetNumbers(map { it.supersetGroup })
        return identified(workoutId).mapIndexed { i, x -> x.copy(supersetGroup = groups[i]) }
    }

    private suspend fun <A, B> together(of: Collection<A>, block: suspend (A) -> B): List<B> = coroutineScope { of.map { async { block(it) } }.awaitAll() }

    /**
     * The muscles of the family's exercises in [workouts], each read once. The base ones come with the app: a workout never
     * waits for the whole library, which takes one request for every 100 exercises (DIV-2932). One that cannot be read
     * stays without muscles until the next read; one the service does not have is not asked again.
     */
    private suspend fun Kept.learnExercises(familyId: String, workouts: List<WorkoutDto>) {
        loadBase()
        val unknown = workouts.flatMap { it.exercises }.map { it.exerciseId }.distinct().filter { known(it) == null && it !in strays }
        together(unknown) { it to query<ExerciseDto>("GetExercise", mapOf("familyId" to familyId, "exerciseId" to it, "locale" to locale)) }.forEach { (id, r) ->
            when (r) {
                is MfpResult.Success -> r.value.toDomain().let { if (it.origin == ExerciseOrigin.Family) family[id] = it else strays[id] = it }
                is MfpResult.Failure -> if (r.error is MfpError.NotFound) strays[id] = null
            }
        }
    }

    private fun Kept.toDomain(w: WorkoutDto): Workout = with(w) {
        knownWorkouts += workoutId
        Workout(
            id = workoutId,
            memberId = memberId,
            name = name,
            exercises = exercises.map { x ->
                val e = known(x.exerciseId) ?: strays[x.exerciseId]
                WorkoutExercise(
                    id = x.exerciseId,
                    exerciseId = x.exerciseId,
                    name = x.exerciseName,
                    logType = logTypeOf(x.logType),
                    equipment = x.equipment,
                    primaryMuscles = e?.primaryMuscles.orEmpty(),
                    secondaryMuscles = e?.secondaryMuscles.orEmpty(),
                    sets = x.sets.map { SetTarget(it.reps, it.durationSeconds, it.loadKg) },
                    restSeconds = x.restSeconds,
                    supersetGroup = x.supersetGroup,
                    note = x.note,
                    timerMode = TimerMode.ofKey(x.timerMode),
                    perSide = e?.perSide ?: false,
                )
            }.identified(workoutId),
            manualMinutes = if (estimatedMinutesSource == "manual") estimatedMinutes else null,
            copiedFrom = copiedFrom,
            lastSessionOn = lastSessions[workoutId],
            updatedAt = updatedAt?.let(Instant::parse),
            version = version,
        )
    }

    private fun JsonObjectBuilder.workoutBody(w: Workout) {
        put("name", w.name.trim())
        w.manualMinutes?.let { put("estimatedMinutes", it) }
        val groups = supersetNumbers(w.exercises.map { it.supersetGroup })
        put(
            "exercises",
            JsonArray(
                w.exercises.mapIndexed { i, x ->
                    buildJsonObject {
                        put("exerciseId", x.exerciseId)
                        put("sets", JsonArray(x.sets.map { setTarget(it) }))
                        put("restSeconds", x.restSeconds.coerceIn(0, 600))
                        groups[i]?.let { put("supersetGroup", it) }
                        x.note?.takeIf { it.isNotBlank() }?.let { put("note", it) }
                    }
                },
            ),
        )
    }

    val workoutRepository: WorkoutRepository = object : WorkoutRepository {
        override suspend fun list(memberId: String): MfpResult<List<Workout>> = withFamily { familyId ->
            val items = when (val r = pages<ListWorkoutsResponse, WorkoutListItemDto>("ListWorkouts", mapOf("familyId" to familyId, "memberId" to memberId))) {
                is MfpResult.Failure -> return@withFamily r
                is MfpResult.Success -> r.value
            }
            for (item in items) lastSessions[item.workoutId] = item.lastSessionAt?.let { Instant.parse(it).atZone(clock.zone).toLocalDate() }
            val read = together(items.map { it.workoutId }) { query<WorkoutDto>("GetWorkout", mapOf("familyId" to familyId, "workoutId" to it)) }.map { w ->
                when (w) {
                    is MfpResult.Failure -> return@withFamily w
                    is MfpResult.Success -> w.value
                }
            }
            learnExercises(familyId, read)
            MfpResult.Success(read.map { toDomain(it) })
        }

        override suspend fun get(workoutId: String): MfpResult<Workout> = withFamily { familyId ->
            query<WorkoutDto>("GetWorkout", mapOf("familyId" to familyId, "workoutId" to workoutId)).map {
                learnExercises(familyId, listOf(it))
                toDomain(it)
            }
        }

        override suspend fun save(workout: Workout): MfpResult<Workout> = withFamily { familyId ->
            val exists = workout.id in knownWorkouts || query<WorkoutDto>("GetWorkout", mapOf("familyId" to familyId, "workoutId" to workout.id)) is MfpResult.Success
            if (exists) {
                send("UpdateWorkout", buildJsonObject { put("familyId", familyId); put("workoutId", workout.id); workoutBody(workout) }).map {
                    lastSessions[workout.id] = workout.lastSessionOn
                    // The version read before is not of this content; a session reads the workout again when it starts (DIV-2349).
                    workout.copy(exercises = workout.exercises.asRead(workout.id), version = null)
                }
            } else {
                create(workout, null)
            }
        }

        override suspend fun create(workout: Workout, placement: PlanPlacement?): MfpResult<Workout> = withFamily { familyId ->
            val body = buildJsonObject {
                put("familyId", familyId)
                put("memberId", workout.memberId)
                workoutBody(workout)
                when (placement) {
                    null -> Unit
                    PlanPlacement.CycleEnd -> put("placement", buildJsonObject { put("cycle", "end") })
                    is PlanPlacement.Weekday -> put("placement", buildJsonObject { put("weekday", weekday(placement.day)) })
                }
            }
            // The device id only serves as the idempotency key; the workout keeps the service's id.
            create("CreateWorkout", body, newKey = workout.id).map { a ->
                val id = a.aggregateId ?: workout.id
                knownWorkouts += id
                lastSessions[id] = workout.lastSessionOn
                workout.copy(id = id, exercises = workout.exercises.asRead(id), version = null)
            }
        }

        override suspend fun delete(workoutId: String): MfpResult<Unit> = withFamily { familyId ->
            send("DeleteWorkout", buildJsonObject { put("familyId", familyId); put("workoutId", workoutId) }).map { knownWorkouts -= workoutId; Unit }
        }

        override suspend fun activePlan(memberId: String): MfpResult<WorkoutPlan?> = withFamily { familyId ->
            query<WorkoutPlanResponse>("GetWorkoutPlan", mapOf("familyId" to familyId, "memberId" to memberId)).map { r ->
                r.toDomain(memberId)?.copy(builtBy = builtBy(r.active?.createdBy, memberId)).also { activePlans[memberId] = it }
            }
        }

        override suspend fun savePlan(plan: WorkoutPlan): MfpResult<WorkoutPlan> = withFamily { familyId ->
            val current = activePlans[plan.memberId]
            // The plan moves on by itself when a session is saved (the service): the same structure sends nothing.
            if (current != null && current.id == plan.id && sameStructure(current, plan)) {
                activePlans[plan.memberId] = plan
                return@withFamily MfpResult.Success(plan)
            }
            val body = buildJsonObject {
                put("familyId", familyId)
                put("memberId", plan.memberId)
                if (current?.id == plan.id) put("planId", plan.id)
                put(
                    "plan",
                    buildJsonObject {
                        put("name", plan.name.trim())
                        when (plan.model) {
                            PlanModel.Weekly -> {
                                put("model", "weekly")
                                put(
                                    "days",
                                    JsonArray(
                                        DayOfWeek.entries.map { d ->
                                            buildJsonObject {
                                                put("weekday", weekday(d))
                                                put("workoutId", plan.weekly[d]?.let(::JsonPrimitive) ?: JsonNull)
                                                put("time", plan.times[d]?.let { JsonPrimitive(it.format(HHMM)) } ?: JsonNull)
                                            }
                                        },
                                    ),
                                )
                            }
                            PlanModel.Cycle -> {
                                put("model", "cycle")
                                put("cycle", JsonArray(plan.cycle.map { id -> buildJsonObject { put("workoutId", id?.let(::JsonPrimitive) ?: JsonNull) } }))
                            }
                        }
                    },
                )
            }
            // Without `planId` the command makes a new plan.
            (if (current?.id == plan.id) send("SetWorkoutPlan", body) else create("SetWorkoutPlan", body)).map { a -> plan.copy(id = a.aggregateId ?: plan.id).also { activePlans[plan.memberId] = it } }
        }

        override suspend fun removeFromPlan(plan: WorkoutPlan, position: Int): MfpResult<Unit> = withFamily { familyId ->
            val body = buildJsonObject {
                put("familyId", familyId)
                put("planId", plan.id)
                if (plan.model == PlanModel.Weekly) put("weekday", weekday(DayOfWeek.entries[position])) else put("position", position)
            }
            // After a lost answer the read may still bring the plan of before: over the same days it is the same removal (DIV-2174).
            val week = JsonObject(plan.weekly.entries.associate { (day, workout) -> weekday(day) to JsonPrimitive(workout) })
            val removal = JsonObject(body + ("cycle" to JsonArray(plan.cycle.map(::JsonPrimitive))) + ("week" to week))
            creations.creating("RemoveWorkoutFromPlan", removal) { key -> send("RemoveWorkoutFromPlan", body, key) }.map { activePlans.clear() }
        }

        override suspend fun shelf(memberId: String): MfpResult<PlanShelf> = withFamily { familyId ->
            query<WorkoutPlansResponse>("ListWorkoutPlans", mapOf("familyId" to familyId, "memberId" to memberId)).map { r ->
                PlanShelf(
                    active = r.active?.toDomain(),
                    saved = r.saved.map { it.toDomain() },
                    free = r.freeWorkouts.map { FreeWorkout(it.workoutId, it.name, it.exerciseCount, it.estimatedMinutes, it.lastSessionAt?.let(::dateOf)) },
                )
            }
        }

        override suspend fun archivePlan(planId: String): MfpResult<Unit> = planCommand("ArchiveWorkoutPlan") { put("planId", planId) }

        override suspend fun choosePlan(memberId: String, planId: String): MfpResult<Unit> = withFamily { familyId ->
            val body = buildJsonObject {
                put("familyId", familyId)
                put("memberId", memberId)
                put("planId", planId)
            }
            // Someone else's plan becomes a copy: chosen again after a lost answer, it is the same copy (DIV-2175).
            create("ChooseWorkoutPlan", body).map { activePlans.clear() }
        }

        override suspend fun deletePlan(planId: String): MfpResult<Unit> = planCommand("DeleteWorkoutPlan") { put("planId", planId) }

        /** A command that changes which plan is active or what is in it: the plan as last read is no longer the current one. */
        private suspend fun planCommand(name: String, body: JsonObjectBuilder.() -> Unit): MfpResult<Unit> = withFamily { familyId ->
            send(name, buildJsonObject { put("familyId", familyId); body() }).map { activePlans.clear() }
        }

        override suspend fun copy(scope: CopyScope, sourceId: String, targetMemberId: String): MfpResult<CopyResult> = withFamily { familyId ->
            val body = buildJsonObject {
                put("familyId", familyId)
                put("scope", if (scope == CopyScope.Plan) "plan" else "workout")
                put("sourceId", sourceId)
                put("targetMemberId", targetMemberId)
            }
            create("CopyWorkout", body).map { a ->
                val ids = (a.result?.get("workoutIds") as? JsonArray)?.map { (it as JsonPrimitive).content }.orEmpty()
                val planId = (a.result?.get("planId") as? JsonPrimitive)?.takeUnless { it is JsonNull }?.content
                knownWorkouts += ids
                CopyResult(a.aggregateId ?: ids.firstOrNull().orEmpty(), ids, planId)
            }
        }

        override suspend fun trainingDefaults(memberId: String): MfpResult<TrainingDefaults> = withFamily { familyId ->
            query<TrainingDefaultsDto>("GetTrainingDefaults", mapOf("familyId" to familyId, "memberId" to memberId))
                .map { TrainingDefaults(it.sets, it.reps, it.durationSeconds, it.restSeconds) }
        }

        override suspend fun logDone(log: QuickLog): MfpResult<Unit> = withFamily { familyId ->
            val body = buildJsonObject {
                put("familyId", familyId)
                put("memberId", log.memberId)
                put("sessionId", log.sessionId)
                put("workoutId", log.workoutId)
                put("performedAt", log.performedAt.toString())
                log.durationMinutes?.let { put("durationMinutes", it) }
            }
            // The service knows the session by its id and answers a repeated one with the saved session. The id is not the
            // idempotency key: sent again with another duration after a lost answer, the key would be refused (409) for good.
            send("LogWorkoutSession", body).map { }
        }
    }

    /** The name of who built the plan: null for the member's own, and for someone no longer in the family. */
    private fun Kept.builtBy(author: String?, memberId: String): String? = when (author) {
        null, memberId -> null
        // The service gives the team by its name, not by a member id (RN-BKO-API-004).
        TEAM_AUTHOR -> author
        else -> context?.viewer?.member(author)?.name
    }

    private fun dateOf(instant: String): java.time.LocalDate = Instant.parse(instant).atZone(clock.zone).toLocalDate()

    private fun PlanSummaryDto.toDomain() = PlanSummary(
        id = planId,
        memberId = memberId,
        name = name,
        model = if (model == "weekly") PlanModel.Weekly else PlanModel.Cycle,
        days = days,
        workouts = workouts,
        rests = rests,
        updatedOn = dateOf(updatedAt),
        slots = positions.map { p -> PlanSlot(p.weekday?.let(::dayOf), p.workoutName.takeIf { p.workoutId != null }, p.exerciseCount ?: 0) },
    )

    private fun WorkoutPlanResponse.toDomain(memberId: String): WorkoutPlan? {
        val a = active ?: return null
        if (a.model == "weekly") {
            val days = a.days.orEmpty().mapNotNull { d -> dayOf(d.weekday)?.let { it to d } }
            return WorkoutPlan(
                id = a.planId,
                memberId = memberId,
                name = a.name,
                model = PlanModel.Weekly,
                weekly = days.associate { (day, d) -> day to d.workoutId },
                times = days.mapNotNull { (day, d) -> d.time?.let { day to LocalTime.parse(it, HHMM) } }.toMap(),
            )
        }
        val cycle = a.cycle.orEmpty().map { it.workoutId }
        val position = next?.position
        val lastDone = if (position == null || cycle.isEmpty() || (next?.restSuggestedBefore == null && position == 0)) null
        else Math.floorMod(position - ((next?.restSuggestedBefore ?: 0) + 1), cycle.size)
        return WorkoutPlan(a.planId, memberId, a.name, PlanModel.Cycle, cycle = cycle, lastDonePosition = lastDone)
    }

    companion object {
        private const val TEAM_AUTHOR = "Equipe My Family Pal"
        private val HHMM: DateTimeFormatter = DateTimeFormatter.ofPattern("HH:mm")

        fun logTypeOf(key: String): LogType = LogType.entries.firstOrNull { it.key == key } ?: LogType.WeightReps

        fun weekday(d: DayOfWeek): String = d.name.take(3).lowercase()

        fun dayOf(key: String): DayOfWeek? = DayOfWeek.entries.firstOrNull { weekday(it) == key }

        /** Loads in the contract have two decimals (`multipleOf: 0.01`): 135 lb is kept as 61,23 kg (DEC-647). */
        fun load(kg: Double): BigDecimal = BigDecimal.valueOf(kg).setScale(2, RoundingMode.HALF_UP).stripTrailingZeros().let { if (it.scale() < 0) it.setScale(0) else it }

        fun setTarget(t: SetTarget): JsonObject = buildJsonObject {
            t.reps?.let { put("reps", it) }
            t.durationSeconds?.let { put("durationSeconds", it) }
            t.loadKg?.let { put("loadKg", JsonPrimitive(load(it))) }
        }

        /** Superset numbers of a body: 1, 2, … in order of appearance (the contract's minimum is 1). */
        fun supersetNumbers(groups: List<Int?>): List<Int?> {
            val map = linkedMapOf<Int, Int>()
            return groups.map { g -> g?.let { map.getOrPut(it) { map.size + 1 } } }
        }

        fun sameStructure(a: WorkoutPlan, b: WorkoutPlan): Boolean =
            a.name == b.name && a.model == b.model && a.cycle == b.cycle &&
                a.weekly.filterValues { it != null } == b.weekly.filterValues { it != null } && a.times == b.times
    }
}

// DTOs of the health service's workout queries (`codigo/contratos/health`, v1), written by hand from the schemas until
// generation (ADR-0018). Enums stay open strings.

internal interface Paged<I> {
    val items: List<I>
    val nextToken: String?
}

/** CommandAccepted: `aggregateId` is the id a creating command made (DEC-050); `result` is the command's `x-result`. */
@Serializable
internal data class AcceptedDto(
    val commandId: String? = null,
    val aggregateId: String? = null,
    val result: JsonObject? = null,
    /** The documents the command wrote, as `<kind>/<id>` with their version (ADR-0078, DEC-900). */
    val versions: List<AggregateVersion> = emptyList(),
)

@Serializable
internal data class ExerciseListItemDto(
    val exerciseId: String,
    val origin: String,
    val name: String,
    val primaryMuscles: List<String> = emptyList(),
    val equipment: String,
    val logType: String,
    val lastUsedAt: String? = null,
)

@Serializable
internal data class SearchExercisesResponse(override val items: List<ExerciseListItemDto> = emptyList(), override val nextToken: String? = null) : Paged<ExerciseListItemDto>

@Serializable
internal data class ExerciseDto(
    val exerciseId: String,
    val origin: String,
    val name: String,
    val primaryMuscles: List<String> = emptyList(),
    val secondaryMuscles: List<String> = emptyList(),
    val equipment: String,
    val logType: String,
    val timerMode: String? = null,
    val steps: List<String>? = null,
    val status: String = "active",
    val createdBy: String? = null,
    val video: ExerciseVideoDto? = null,
)

/** The family's video of the exercise (RF-SAU-EXERCICIO-007). */
@Serializable
internal data class ExerciseVideoDto(val url: String, val addedBy: String, val addedAt: String)

@Serializable
internal data class HistorySetDto(
    val setIndex: Int,
    val reps: Int? = null,
    val durationSeconds: Int? = null,
    val distanceMeters: Double? = null,
    val loadKg: Double? = null,
)

@Serializable
internal data class ExerciseHistoryItemDto(
    val sessionId: String,
    val performedAt: String,
    val sets: List<HistorySetDto> = emptyList(),
    val note: String? = null,
    val workoutName: String? = null,
)

@Serializable
internal data class ExerciseHistoryResponse(override val items: List<ExerciseHistoryItemDto> = emptyList(), override val nextToken: String? = null) : Paged<ExerciseHistoryItemDto>

@Serializable
internal data class TrainingDefaultsDto(val sets: Int, val reps: Int, val durationSeconds: Int, val restSeconds: Int)

@Serializable
internal data class WorkoutListItemDto(val workoutId: String, val name: String, val lastSessionAt: String? = null)

@Serializable
internal data class ListWorkoutsResponse(override val items: List<WorkoutListItemDto> = emptyList(), override val nextToken: String? = null) : Paged<WorkoutListItemDto>

@Serializable
internal data class WorkoutSetDto(val reps: Int? = null, val durationSeconds: Int? = null, val loadKg: Double? = null)

@Serializable
internal data class WorkoutExerciseDto(
    val exerciseId: String,
    val sets: List<WorkoutSetDto> = emptyList(),
    val restSeconds: Int = 90,
    val supersetGroup: Int? = null,
    val note: String? = null,
    val exerciseName: String,
    val logType: String,
    val equipment: String,
    val timerMode: String? = null,
)

@Serializable
internal data class WorkoutDto(
    val workoutId: String,
    val memberId: String,
    val name: String,
    val estimatedMinutes: Int? = null,
    val estimatedMinutesSource: String = "calculated",
    val exercises: List<WorkoutExerciseDto> = emptyList(),
    val copiedFrom: String? = null,
    val updatedAt: String? = null,
    val version: Int? = null,
)

@Serializable
internal data class PlanDayDto(val weekday: String, val workoutId: String? = null, val time: String? = null)

@Serializable
internal data class PlanSlotDto(val workoutId: String? = null)

@Serializable
internal data class ActivePlanDto(
    val planId: String, val name: String, val model: String, val days: List<PlanDayDto>? = null, val cycle: List<PlanSlotDto>? = null, val createdBy: String? = null,
)

@Serializable
internal data class PlanNextDto(val position: Int? = null, val weekday: String? = null, val workoutId: String? = null, val restSuggestedBefore: Int? = null)

@Serializable
internal data class WorkoutPlanResponse(val active: ActivePlanDto? = null, val next: PlanNextDto? = null)

@Serializable
internal data class PlanPositionDto(val weekday: String? = null, val workoutId: String? = null, val workoutName: String? = null, val exerciseCount: Int? = null)

@Serializable
internal data class PlanSummaryDto(
    val planId: String,
    val memberId: String,
    val name: String,
    val model: String,
    val days: Int,
    val workouts: Int,
    val rests: Int,
    val updatedAt: String,
    val positions: List<PlanPositionDto> = emptyList(),
)

@Serializable
internal data class FreeWorkoutDto(val workoutId: String, val name: String, val exerciseCount: Int, val estimatedMinutes: Int, val lastSessionAt: String? = null)

@Serializable
internal data class WorkoutPlansResponse(val active: PlanSummaryDto? = null, val saved: List<PlanSummaryDto> = emptyList(), val freeWorkouts: List<FreeWorkoutDto> = emptyList())

/** The JSON array of a result field, empty when absent. */
internal fun JsonElement?.asArray(): JsonArray = (this as? JsonArray) ?: JsonArray(emptyList())

internal fun JsonObject?.strings(key: String): List<String> = this?.get(key)?.jsonArray?.map { (it as JsonPrimitive).content }.orEmpty()
