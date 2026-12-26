package com.myfamilypal.feature.goals.fake

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.goals.domain.BodyAssessment
import com.myfamilypal.feature.goals.domain.BodyAssessmentRules
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.CreateGoalCommand
import com.myfamilypal.feature.goals.domain.EntrySource
import com.myfamilypal.feature.goals.domain.Goal
import com.myfamilypal.feature.goals.domain.GoalRules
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
import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.ZoneId

/**
 * In-memory health service with the prototypes' family (Você/Guilherme, Marina, Theo) and data, "today" = Tuesday 8
 * December 2026 (the day of the r09 prototypes: the weight registered "Hoje, 8 dez" and the assessment of 8 dez), and the
 * health profiles (Guilherme's filled, Marina's empty). Only in the `mock` variant (ADR-0051) and in the tests. It applies
 * the same permission rules as the service (RN-SAU-OBJETIVO-008, RN-SAU-PROGRESSO-002/-006), answering Forbidden.
 */
class FakeHealthGateway(val state: FakeState = FakeState.seed()) : HealthGateway {

    class FakeState(var viewerId: String, var today: LocalDate, val members: MutableList<HealthMember>) {
        /** Health profiles of the adults (RN-SAU-PROGRESSO-011); a member without one has nothing filled. */
        val profiles = mutableMapOf<String, HealthProfile>()
        val goals = mutableListOf<Goal>()
        val entries = mutableListOf<ProgressEntry>()
        val assessments = mutableListOf<BodyAssessment>()
        private var seq = 0
        private var clock: Instant = today.atTime(12, 0).atZone(ZoneId.systemDefault()).toInstant()

        fun nextId(prefix: String) = "$prefix-${++seq}"

        /** Creation time of the next entry: always later than the previous one, so "the last created" is well defined. */
        fun tick(): Instant = clock.plusSeconds(1).also { clock = it }

        fun at(date: String, time: String = "08:00"): Instant = LocalDateTime.parse("${date}T$time").atZone(ZoneId.systemDefault()).toInstant()

        fun entry(member: String, metric: Metric, value: Double, date: String, author: String = member, note: String? = null, time: String = "08:00", id: String? = null, assessment: String? = null, source: EntrySource = EntrySource.Manual) =
            ProgressEntry(id ?: nextId("e"), member, metric, value, LocalDate.parse(date), author, at(date, time), note, assessmentId = assessment, source = source).also { entries += it }

        /** The entries of the goal, as the service links them: the initial one and those recorded while it was active. */
        fun entriesOf(goal: Goal): List<ProgressEntry> = entries.filter { e ->
            e.id == goal.initialEntryId || (
                e.memberId == goal.memberId && e.metric.key == goal.metric.key &&
                    goal.createdAt?.let { !e.createdAt.isBefore(it) } == true &&
                    goal.statusChangedAt?.takeIf { goal.status != GoalStatus.Active }?.let { e.createdAt.isAfter(it) } != true
                )
        }

        companion object {
            /** The prototypes' day for the health module (Progresso "Hoje, 8 dez", AvaliacaoCorporal "8 dez"); nothing after it. */
            val TODAY: LocalDate = LocalDate.of(2026, 12, 8)

            val WEIGHT = CatalogMetric("body-weight")
            val WAIST = CatalogMetric("circumference-waist")
            val BODY_FAT = CatalogMetric(BodyAssessmentRules.BODY_FAT_MEASURE)
            val SWIM_1500 = PerformanceMetric("Nadar 1.500 m", "min")
            val SWIM_CONTINUOUS = PerformanceMetric("Nado contínuo", "m")
            val BENCH = PerformanceMetric("Supino", "kg")

            fun members() = mutableListOf(
                HealthMember("guilherme", "Guilherme", "G", 1, MemberKind.Adult),
                HealthMember("marina", "Marina", "M", 2, MemberKind.Adult),
                // Every active adult is Theo's guardian (DIV-015).
                HealthMember("theo", "Theo", "T", 3, MemberKind.Dependent, hasAccount = true, guardianIds = setOf("guilherme", "marina")),
            )

            /** Guilherme's health profile as in AvaliacaoCorporal · perfil: male, born 14 Mar 1996 (RF-SAU-PROGRESSO-008 C03). Marina has none (C02). */
            val GUILHERME_PROFILE = HealthProfile("guilherme", Sex.Male, LocalDate.of(1996, 3, 14), updatedAt = Instant.parse("2026-11-03T10:00:00Z"))

            /** Same data as the approved prototypes (Objetivos "lista", Progresso "medidas" and "objetivo"). */
            fun seed(today: LocalDate = TODAY, viewerId: String = "guilherme"): FakeState = FakeState(viewerId, today, members()).apply {
                val me = "guilherme"
                profiles[me] = GUILHERME_PROFILE
                // Weight: "Chegar a 78 kg", 86,0 on 6 Oct to 81,4 on 8 Dec (10 entries; 1 Dec by Marina at 7:42).
                val weightStart = entry(me, WEIGHT, 86.0, "2026-10-06", id = "e-weight-start")
                listOf("2026-10-13" to 85.4, "2026-10-20" to 85.1, "2026-10-27" to 84.3, "2026-11-03" to 84.0, "2026-11-10" to 83.2).forEach { (d, v) -> entry(me, WEIGHT, v, d) }
                entry(me, WEIGHT, 82.9, "2026-11-17", note = "depois do feriado")
                entry(me, WEIGHT, 82.1, "2026-11-24")
                entry(me, WEIGHT, 81.6, "2026-12-01", author = "marina", time = "07:42", id = "e-weight-dec1")
                entry(me, WEIGHT, 81.4, "2026-12-08")
                goals += Goal("g-weight", me, GoalType.BodyWeight, WEIGHT, "Chegar a 78 kg", 86.0, weightStart.date, weightStart.id, 78.0, LocalDate.of(2027, 3, 31), createdAt = weightStart.createdAt)

                // Swimming 1,500 m: 38 → 33,5 min, target 30 (56 %).
                val swimStart = entry(me, SWIM_1500, 38.0, "2026-10-01")
                entry(me, SWIM_1500, 35.0, "2026-11-20")
                entry(me, SWIM_1500, 33.5, "2026-12-05")
                goals += Goal("g-swim-1500", me, GoalType.Performance, SWIM_1500, "Nadar 1.500 m em 30 min", 38.0, swimStart.date, swimStart.id, 30.0, createdAt = swimStart.createdAt)

                // Waist: 92,0 on 5 Nov and 91,2 on 19 Nov; the goal starts at the latest, 90,5 on 3 Dec, target 86 (0 %).
                entry(me, WAIST, 92.0, "2026-11-05", id = "e-waist-first")
                entry(me, WAIST, 91.2, "2026-11-19")
                val waistStart = entry(me, WAIST, 90.5, "2026-12-03", id = "e-waist-start")
                goals += Goal("g-waist", me, GoalType.BodyMeasure, WAIST, "Reduzir a cintura para 86 cm", 90.5, waistStart.date, waistStart.id, 86.0, LocalDate.of(2027, 2, 28), createdAt = waistStart.createdAt)

                // Continuous swim: 1.200 → 2.000 m (target reached, not yet completed).
                val swim2kStart = entry(me, SWIM_CONTINUOUS, 1200.0, "2026-09-15")
                entry(me, SWIM_CONTINUOUS, 2000.0, "2026-12-06")
                goals += Goal("g-swim-2k", me, GoalType.Performance, SWIM_CONTINUOUS, "Nadar 2 km contínuos", 1200.0, swim2kStart.date, swim2kStart.id, 2000.0, createdAt = swim2kStart.createdAt)

                // Closed goals: "Chegar a 82 kg" completed on 20 Nov (81,9 kg) and "Supino com 80 kg" archived on 2 Oct (70 kg).
                goals += Goal("g-weight-82", me, GoalType.BodyWeight, WEIGHT, "Chegar a 82 kg", 86.0, weightStart.date, weightStart.id, 82.0, status = GoalStatus.Completed, statusChangedAt = at("2026-11-20", "19:10"), closedValue = 81.9, createdAt = weightStart.createdAt)
                val benchStart = entry(me, BENCH, 60.0, "2026-08-01")
                entry(me, BENCH, 70.0, "2026-09-15")
                goals += Goal("g-bench", me, GoalType.Performance, BENCH, "Supino com 80 kg", 60.0, benchStart.date, benchStart.id, 80.0, status = GoalStatus.Archived, statusChangedAt = at("2026-10-02", "19:10"), closedValue = 70.0, createdAt = benchStart.createdAt)

                // Other measures of 3 Dec and the 3-skinfold assessment of 8 Dec (14,9 % estimated).
                entry(me, CatalogMetric("circumference-arm-flexed-right"), 38.0, "2026-12-03")
                entry(me, CatalogMetric("circumference-thigh-right"), 58.5, "2026-12-03")
                val a = "a-dec8"
                val folds = listOf("skinfold-chest" to 12.0, "skinfold-abdominal" to 22.5, "skinfold-thigh" to 15.0)
                    .map { (m, v) -> entry(me, CatalogMetric(m), v, "2026-12-08", time = "07:30", assessment = a) }
                val fat = entry(me, BODY_FAT, 14.9, "2026-12-08", time = "07:30", assessment = a, source = EntrySource.EstimatedFromSkinfolds)
                assessments += BodyAssessment(a, me, LocalDate.of(2026, 12, 8), "jackson-pollock-3-male", folds.size, fat.value)

                // Theo (dependent, guardian Guilherme): "Nadar 50 m contínuos", 25 → 35 m (40 %), recorded by Guilherme.
                val theoStart = entry("theo", SWIM_CONTINUOUS, 25.0, "2026-10-18", author = me)
                entry("theo", SWIM_CONTINUOUS, 30.0, "2026-11-08", author = me)
                entry("theo", SWIM_CONTINUOUS, 30.0, "2026-11-29", author = me)
                entry("theo", SWIM_CONTINUOUS, 35.0, "2026-12-06", author = me)
                goals += Goal("g-theo-swim", "theo", GoalType.Performance, SWIM_CONTINUOUS, "Nadar 50 m contínuos", 25.0, theoStart.date, theoStart.id, 50.0, createdAt = theoStart.createdAt)
            }
        }
    }

    private val forbidden = MfpResult.Failure(MfpError.Forbidden(HealthErrors.NOT_ALLOWED))
    private fun notFound() = MfpResult.Failure(MfpError.NotFound())
    private fun viewer() = state.members.first { it.id == state.viewerId }
    private fun member(id: String) = state.members.firstOrNull { it.id == id }

    override fun today(): LocalDate = state.today

    /**
     * Reads that still show the service as the previous read saw it, as the read side does for a moment after a command
     * (DIV-225, journeys against dev). Each read while it is above 0 spends one.
     */
    var laggingReads = 0
    private var published: HealthSnapshot? = null

    /** As the service: what was recorded with the goal open, and the older entries of its measure. */
    override suspend fun goalEntries(goal: Goal): MfpResult<Set<String>> {
        val entries = state.entries.filter { it.memberId == goal.memberId && it.metric.key == goal.metric.key }
        val initial = entries.firstOrNull { it.id == goal.initialEntryId } ?: return MfpResult.Success(entries.map { it.id }.toSet())
        return MfpResult.Success(entries.filter { it.date < initial.date || it.createdAt >= initial.createdAt }.map { it.id }.toSet())
    }

    override suspend fun snapshot(): MfpResult<HealthSnapshot> {
        val previous = published
        if (laggingReads > 0 && previous != null) {
            laggingReads--
            return MfpResult.Success(previous)
        }
        val viewer = viewer()
        val visible = state.members.filter { HealthAccess.canView(viewer, it) }.map { it.id }.toSet()
        return MfpResult.Success(
            HealthSnapshot(
                viewerId = viewer.id,
                today = state.today,
                now = state.tick(),
                members = state.members.toList(),
                goals = state.goals.filter { it.memberId in visible }.map { it.copy(entryCount = state.entriesOf(it).size.coerceAtLeast(1)) },
                entries = state.entries.filter { it.memberId in visible },
                assessments = state.assessments.filter { it.memberId in visible },
            ).also { published = it },
        )
    }

    override suspend fun createGoal(command: CreateGoalCommand): MfpResult<String> {
        val target = member(command.memberId) ?: return notFound()
        if (!HealthAccess.canManageGoals(viewer(), target)) return forbidden
        // The suggested initial value is the latest entry, which becomes the goal's first entry (RN-SAU-PROGRESSO-008);
        // a different value is a new entry dated today.
        val latest = state.entries.filter { it.memberId == target.id && it.metric.key == command.metric.key }.sortedWith(GoalRules.newestFirst).firstOrNull()
        val initial = latest?.takeIf { it.value == command.initialValue }
            ?: ProgressEntry(state.nextId("e"), target.id, command.metric, command.initialValue, state.today, viewer().id, state.tick()).also { state.entries += it }
        val id = state.nextId("g")
        state.goals += Goal(id, target.id, command.type, command.metric, command.title, command.initialValue, initial.date, initial.id, command.target, command.deadline, createdAt = initial.createdAt)
        return MfpResult.Success(id)
    }

    override suspend fun updateGoal(command: UpdateGoalCommand): MfpResult<Unit> {
        val index = state.goals.indexOfFirst { it.id == command.goalId }.takeIf { it >= 0 } ?: return notFound()
        val goal = state.goals[index]
        if (!HealthAccess.canManageGoals(viewer(), member(goal.memberId)!!)) return forbidden
        val snapshot = (snapshot() as MfpResult.Success).value
        var next = goal.copy(
            title = command.title ?: goal.title,
            target = command.target ?: goal.target,
            deadline = if (command.clearDeadline) null else command.deadline ?: goal.deadline,
        )
        val status = command.status
        if (status != null && status != goal.status) {
            next = if (status == GoalStatus.Active) {
                next.copy(status = GoalStatus.Active, statusChangedAt = state.tick(), closedValue = null)
            } else {
                next.copy(status = status, statusChangedAt = state.tick(), closedValue = GoalRules.current(goal, snapshot.history(goal.memberId, goal.metric)))
            }
        }
        state.goals[index] = next
        return MfpResult.Success(Unit)
    }

    override suspend fun deleteGoal(goalId: String): MfpResult<Unit> {
        val goal = state.goals.firstOrNull { it.id == goalId } ?: return notFound()
        if (!HealthAccess.canDeleteGoal(viewer(), member(goal.memberId)!!)) return forbidden
        state.goals.remove(goal)
        // The goal's own entries go with it (RN-SAU-OBJETIVO-007); the ones from before it stay.
        state.entries.removeAll(state.entriesOf(goal).toSet())
        return MfpResult.Success(Unit)
    }

    override suspend fun recordProgress(command: RecordProgressCommand): MfpResult<String> {
        val target = member(command.memberId) ?: return notFound()
        if (!HealthAccess.canRecord(viewer(), target)) return forbidden
        val entry = ProgressEntry(state.nextId("e"), target.id, command.metric, command.value, command.date, viewer().id, state.tick(), command.note)
        state.entries += entry
        return MfpResult.Success(entry.id)
    }

    override suspend fun updateEntry(entryId: String, value: Double, date: java.time.LocalDate, note: String?): MfpResult<Unit> {
        val index = state.entries.indexOfFirst { it.id == entryId }.takeIf { it >= 0 } ?: return notFound()
        val entry = state.entries[index]
        if (!HealthAccess.canEditEntries(viewer(), member(entry.memberId)!!)) return forbidden
        state.entries[index] = entry.copy(value = value, date = date, note = note, editedBy = viewer().id, editedAt = state.tick())
        // The initial entry carries the goal's initial value and date (RN-SAU-OBJETIVO-006: corrected through it).
        state.goals.replaceAll { if (it.initialEntryId == entryId) it.copy(initialValue = value, initialDate = date) else it }
        return MfpResult.Success(Unit)
    }

    override suspend fun deleteEntry(entryId: String): MfpResult<Unit> {
        val entry = state.entries.firstOrNull { it.id == entryId } ?: return notFound()
        if (!HealthAccess.canEditEntries(viewer(), member(entry.memberId)!!)) return forbidden
        if (state.goals.any { it.initialEntryId == entryId }) return MfpResult.Failure(MfpError.Conflict(HealthErrors.INITIAL_ENTRY))
        state.entries.remove(entry)
        return MfpResult.Success(Unit)
    }

    override suspend fun recordAssessment(command: RecordAssessmentCommand): MfpResult<String> {
        val target = member(command.memberId) ?: return notFound()
        if (!HealthAccess.canRecord(viewer(), target)) return forbidden
        val dependent = target.kind == MemberKind.Dependent
        // Like the service: estimateInputs go to the health profile in the same command; under 18 is refused (422).
        val birthDate = command.birthDate
        if (command.sex != null && birthDate != null && !dependent) {
            if (!BodyAssessmentRules.isAdult(BodyAssessmentRules.ageOn(birthDate, command.date))) {
                return MfpResult.Failure(MfpError.Validation(code = HealthErrors.ESTIMATE_ADULT_ONLY))
            }
            val current = state.profiles[target.id] ?: HealthProfile(target.id)
            state.profiles[target.id] = current.copy(sex = command.sex, birthDate = birthDate, updatedAt = state.tick())
        }
        val id = state.nextId("a")
        val created = command.values.map { (measureId, value) ->
            ProgressEntry(state.nextId("e"), target.id, CatalogMetric(measureId), value, command.date, viewer().id, state.tick(), assessmentId = id)
        }
        state.entries += created
        val profile = state.profiles[target.id]
        val age = profile?.birthDate?.let { BodyAssessmentRules.ageOn(it, command.date) }
        val estimate = BodyAssessmentRules.estimate(command.protocolId, command.values, profile?.sex, age, dependent)
        val fat = estimate?.let {
            ProgressEntry(state.nextId("e"), target.id, CatalogMetric(BodyAssessmentRules.BODY_FAT_MEASURE), it, command.date, viewer().id, state.tick(), assessmentId = id, source = EntrySource.EstimatedFromSkinfolds)
                .also { e -> state.entries += e }
        }
        state.assessments += BodyAssessment(id, target.id, command.date, command.protocolId, created.size, fat?.value)
        return MfpResult.Success(id)
    }

    override suspend fun deleteAssessment(assessmentId: String): MfpResult<Unit> {
        val assessment = state.assessments.firstOrNull { it.id == assessmentId } ?: return notFound()
        if (!HealthAccess.canEditEntries(viewer(), member(assessment.memberId)!!)) return forbidden
        state.assessments.remove(assessment)
        state.entries.removeAll { it.assessmentId == assessmentId }
        return MfpResult.Success(Unit)
    }

    override suspend fun healthProfile(memberId: String): MfpResult<HealthProfile> {
        val target = member(memberId) ?: return notFound()
        if (!HealthAccess.canView(viewer(), target)) return forbidden
        if (target.kind == MemberKind.Dependent) return MfpResult.Failure(MfpError.Validation(code = HealthErrors.DEPENDENT_NO_PROFILE))
        return MfpResult.Success(state.profiles[memberId] ?: HealthProfile(memberId))
    }

    override suspend fun updateHealthProfile(command: UpdateHealthProfileCommand): MfpResult<Unit> {
        val target = member(command.memberId) ?: return notFound()
        if (!HealthAccess.canView(viewer(), target)) return forbidden
        if (target.kind == MemberKind.Dependent) return MfpResult.Failure(MfpError.Validation(code = HealthErrors.DEPENDENT_NO_PROFILE))
        if (command.birthDate?.isAfter(state.today) == true) return MfpResult.Failure(MfpError.Validation(code = HealthErrors.FUTURE_DATE))
        val p = state.profiles[target.id] ?: HealthProfile(target.id)
        fun <T> pick(field: HealthProfileField, new: T?, old: T?): T? = if (field in command.cleared) null else new ?: old
        state.profiles[target.id] = p.copy(
            sex = pick(HealthProfileField.Sex, command.sex, p.sex),
            birthDate = pick(HealthProfileField.BirthDate, command.birthDate, p.birthDate),
            heightCm = pick(HealthProfileField.HeightCm, command.heightCm, p.heightCm),
            activityLevel = pick(HealthProfileField.ActivityLevel, command.activityLevel, p.activityLevel),
            restingEnergyKcal = pick(HealthProfileField.RestingEnergyKcal, command.restingEnergyKcal, p.restingEnergyKcal),
            updatedAt = state.tick(),
        )
        return MfpResult.Success(Unit)
    }
}
