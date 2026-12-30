package com.myfamilypal.feature.goals.domain

import java.time.Instant
import java.time.LocalDate

// Goals and progress of the health module (RF-SAU-OBJETIVO-*, RF-SAU-PROGRESSO-*). Values are stored in SI units.

enum class MemberKind { Adult, Dependent }

/** A family member as the health service sees them: who can see and change whose goals (RN-SAU-OBJETIVO-008). */
data class HealthMember(
    val id: String,
    val name: String,
    val initial: String,
    val tone: Int,
    val kind: MemberKind,
    val hasAccount: Boolean = kind == MemberKind.Adult,
    /** A dependent's guardians: every active adult of the family (DIV-015, RN-IDF-MEMBRO-004). */
    val guardianIds: Set<String> = emptySet(),
)

/**
 * A member's health profile (RN-SAU-PROGRESSO-011): optional data of an adult, used only in calculations (the body-fat
 * estimate takes the sex and the date of birth). Every field may be missing; a dependent has no profile.
 */
data class HealthProfile(
    val memberId: String,
    val sex: Sex? = null,
    val birthDate: LocalDate? = null,
    val heightCm: Double? = null,
    val activityLevel: String? = null,
    val restingEnergyKcal: Int? = null,
    /** Last change, UTC; null when never filled. */
    val updatedAt: Instant? = null,
)

/** The fields of the health profile, for [UpdateHealthProfileCommand.cleared]. */
enum class HealthProfileField { Sex, BirthDate, HeightCm, ActivityLevel, RestingEnergyKcal }

/** What a goal or a progress entry measures: a catalog measure (ART-MEDIDAS) or a free performance measure. */
sealed interface Metric {
    val key: String
    val unitSymbol: String
}

data class CatalogMetric(val measureId: String) : Metric {
    val measure: Measure get() = requireNotNull(MeasureCatalog.measure(measureId)) { "unknown measure $measureId" }
    override val key: String get() = measureId
    override val unitSymbol: String get() = measure.unit.symbol
}

/** Free name and unit (RN-SAU-OBJETIVO-002): "Nadar 1.500 m" in min, "Nado contínuo" in m. */
data class PerformanceMetric(val name: String, val unit: String) : Metric {
    override val key: String get() = "performance:$name"
    override val unitSymbol: String get() = unit
}

enum class GoalType { BodyWeight, BodyMeasure, Performance }

enum class GoalStatus { Active, Completed, Archived }

enum class Direction { Decrease, Increase }

data class Goal(
    val id: String,
    val memberId: String,
    val type: GoalType,
    val metric: Metric,
    val title: String,
    val initialValue: Double,
    val initialDate: LocalDate,
    val initialEntryId: String,
    val target: Double,
    val deadline: LocalDate? = null,
    val status: GoalStatus = GoalStatus.Active,
    /** When the status last changed (completed, archived), UTC (DEC-050), with the value of that moment (the card of a closed goal does not move). */
    val statusChangedAt: Instant? = null,
    val closedValue: Double? = null,
    /** When the goal was created, UTC (DEC-050). */
    val createdAt: Instant? = null,
    /** Entries that belong to the goal and go with it when it is deleted (RN-SAU-OBJETIVO-007), counted by the service. */
    val entryCount: Int = 1,
)

enum class EntrySource { Manual, EstimatedFromSkinfolds }

data class ProgressEntry(
    val id: String,
    val memberId: String,
    val metric: Metric,
    val value: Double,
    val date: LocalDate,
    val authorId: String,
    val createdAt: Instant,
    val note: String? = null,
    val editedBy: String? = null,
    /** Last edit, UTC; null when never edited (DEC-050). */
    val editedAt: Instant? = null,
    val assessmentId: String? = null,
    val source: EntrySource = EntrySource.Manual,
    /** The service says a goal started from it, whichever goal: it can be corrected, never deleted. */
    val startsGoal: Boolean = false,
    /** The goals the service counts it for (RN-SAU-PROGRESSO-008), decided when it was recorded; null when the service does not say. */
    val goalIds: Set<String>? = null,
)

/**
 * Several catalog measures on one date, free or by protocol (RN-SAU-PROGRESSO-009): one item of the query
 * ListBodyAssessments (DEC-050). Its entries are the progress entries that carry its id.
 */
data class BodyAssessment(
    val id: String,
    val memberId: String,
    val date: LocalDate,
    val protocolId: String?,
    val measureCount: Int,
    val estimatedBodyFatPercent: Double? = null,
)

/** The author the service gives, by name instead of a member id, for what the team recorded (RN-BKO-API-004). */
private const val TEAM_AUTHOR = "Equipe My Family Pal"

/** Everything the screens of goals and progress need from the service, for one family and one signed-in member. */
data class HealthSnapshot(
    val viewerId: String,
    val today: LocalDate,
    val now: Instant,
    val members: List<HealthMember>,
    val goals: List<Goal>,
    val entries: List<ProgressEntry>,
    val assessments: List<BodyAssessment>,
    /** The entries of the goals read on their own, by goal (`goalEntries`); a goal not here follows [history]. */
    val goalEntries: Map<String, Set<String>> = emptyMap(),
) {
    val viewer: HealthMember get() = members.first { it.id == viewerId }
    fun member(id: String): HealthMember? = members.firstOrNull { it.id == id }
    /** The name of who recorded something; null for someone no longer in the family, known only by the id. */
    fun authorName(id: String): String? = if (id == TEAM_AUTHOR) id else member(id)?.name
    fun goal(id: String): Goal? = goals.firstOrNull { it.id == id }
    fun entry(id: String): ProgressEntry? = entries.firstOrNull { it.id == id }
    fun assessment(id: String): BodyAssessment? = assessments.firstOrNull { it.id == id }

    /** The measures an assessment recorded, in recording order, without the estimate. */
    fun assessmentMeasures(id: String): List<ProgressEntry> = entries.filter { it.assessmentId == id && it.source == EntrySource.Manual }

    /** The body-fat estimate of an assessment (RN-SAU-PROGRESSO-010), when there is one. */
    fun assessmentEstimate(id: String): ProgressEntry? = entries.firstOrNull { it.assessmentId == id && it.source == EntrySource.EstimatedFromSkinfolds }

    /** Entries of one member and measure, newest first (date, then creation: RN-SAU-PROGRESSO-003). */
    fun history(memberId: String, metric: Metric): List<ProgressEntry> =
        entries.filter { it.memberId == memberId && it.metric.key == metric.key }.sortedWith(GoalRules.newestFirst)

    /**
     * The history of a goal: without the entry of the measure it started from, which its initial entry repeats (DIV-175).
     * When its own read failed, the entries choose themselves by the service's rule, so the list never shows an entry that
     * "Atual" leaves out: the ones that count for the goal and the ones of the measure from before it started. An entry
     * from a service that does not say its goals stays. A goal just created may have no entry in the read yet: its own
     * date says when it started.
     */
    fun history(goal: Goal): List<ProgressEntry> {
        val all = history(goal.memberId, goal.metric)
        goalEntries[goal.id]?.let { ids -> return all.filter { it.id in ids } }
        fun counts(e: ProgressEntry) = e.goalIds == null || goal.id in e.goalIds
        val start = (all.firstOrNull { it.id == goal.initialEntryId } ?: all.lastOrNull(::counts))?.date ?: goal.initialDate
        return all.filter { counts(it) || it.date < start }
    }

    fun goalsOf(memberId: String): List<Goal> = goals.filter { it.memberId == memberId }
    fun activeGoals(memberId: String, metric: Metric): List<Goal> =
        goals.filter { it.memberId == memberId && it.status == GoalStatus.Active && it.metric.key == metric.key }
}

/** The goal as the screens show it: current value, % done, what is left (RN-SAU-OBJETIVO-004). */
data class GoalProgress(
    val goal: Goal,
    val current: Double,
    val percent: Int,
    val remaining: Double,
    val reached: Boolean,
    val entries: List<ProgressEntry>,
)

/** Domain error codes (MfpError.Validation / Forbidden). The UI maps each one to a catalog text. */
object HealthErrors {
    const val TARGET_EQUALS_INITIAL = "TARGET_EQUALS_INITIAL"
    const val VALUE_NOT_POSITIVE = "VALUE_NOT_POSITIVE"
    const val FUTURE_DATE = "FUTURE_DATE"
    const val TITLE_INVALID = "TITLE_INVALID"
    const val PAST_DEADLINE = "PAST_DEADLINE"
    const val OUT_OF_RANGE = "OUT_OF_RANGE"
    const val PROTOCOL_INCOMPLETE = "PROTOCOL_INCOMPLETE"
    const val EMPTY_ASSESSMENT = "EMPTY_ASSESSMENT"
    const val INITIAL_ENTRY = "INITIAL_ENTRY"
    const val TYPE_IMMUTABLE = "TYPE_IMMUTABLE"
    const val INITIAL_IMMUTABLE = "INITIAL_IMMUTABLE"
    const val NOT_ALLOWED = "NOT_ALLOWED"

    /** The body-fat estimate is for adults: a date of birth under 18 on the assessment date (RN-SAU-PROGRESSO-010, B10). */
    const val ESTIMATE_ADULT_ONLY = "ESTIMATE_ADULT_ONLY"

    /** A dependent has no health profile (RN-SAU-PROGRESSO-011). */
    const val DEPENDENT_NO_PROFILE = "DEPENDENT_NO_PROFILE"
}
