package com.myfamilypal.feature.workouts.domain

import java.time.LocalDate
import kotlin.math.roundToInt

/** One logged set of a past session (load in kg, per dumbbell for a pair). */
data class LoggedSet(
    val reps: Int? = null,
    val loadKg: Double? = null,
    val durationSeconds: Int? = null,
    val distanceMeters: Double? = null,
)

/** The member's sets of one exercise in one saved session (RF-SAU-EXERCICIO-005). */
data class ExerciseSession(
    val sessionId: String,
    val date: LocalDate,
    val workoutName: String,
    val sets: List<LoggedSet>,
    val note: String? = null,
)

enum class RecordKind { Heaviest, OneRepMax, MostReps, Volume }

data class PersonalRecord(val kind: RecordKind, val value: Double, val date: LocalDate, val reps: Int? = null, val loadKg: Double? = null)

/** RN-SAU-EXERCICIO-006 and -007: estimated 1RM (Epley), volume and personal records. Pure. */
object Strength {
    /** Epley, for a set with load > 0 and 1 to 12 reps; one rep is the load itself. Not rounded. */
    fun epley(loadKg: Double?, reps: Int?): Double? {
        if (loadKg == null || reps == null || loadKg <= 0.0 || reps !in 1..12) return null
        return if (reps == 1) loadKg else loadKg * (1 + reps / 30.0)
    }

    /** Displayed 1RM: rounded to 0.5 kg. */
    fun roundHalf(kg: Double): Double = (kg * 2).roundToInt() / 2.0

    fun sessionOneRepMax(sets: List<LoggedSet>): Double? = sets.mapNotNull { epley(it.loadKg, it.reps) }.maxOrNull()?.let(::roundHalf)

    /** Σ load × reps; a pair of dumbbells counts the load per dumbbell twice (RN-SAU-EXECUCAO-007). */
    fun volume(sets: List<LoggedSet>, pair: Boolean = false): Double = sets.sumOf { (it.loadKg ?: 0.0) * (it.reps ?: 0) } * if (pair) 2 else 1

    /** Records only count from the second session of the exercise (RN-SAU-EXERCICIO-007): none with fewer. */
    fun records(sessions: List<ExerciseSession>, logType: LogType, pair: Boolean = false): List<PersonalRecord> {
        if (sessions.size < 2) return emptyList()
        val ordered = sessions.sortedBy { it.date }
        val out = mutableListOf<PersonalRecord>()
        // `heavierWins`: an equal value with a heavier set also beats it (most reps: 12 × 14 kg over 12 × 12 kg).
        fun firstBest(kind: RecordKind, heavierWins: Boolean = false, value: (ExerciseSession) -> Pair<Double, LoggedSet?>?) {
            var best: PersonalRecord? = null
            ordered.forEach { s ->
                val (v, set) = value(s) ?: return@forEach
                val b = best
                val beats = b == null || v > b.value || (heavierWins && v == b.value && (set?.loadKg ?: 0.0) > (b.loadKg ?: 0.0))
                if (beats) best = PersonalRecord(kind, v, s.date, set?.reps, set?.loadKg)
            }
            best?.let { out += it }
        }
        if (logType == LogType.WeightReps) {
            firstBest(RecordKind.Heaviest) { s -> s.sets.filter { (it.loadKg ?: 0.0) > 0 }.maxByOrNull { it.loadKg!! }?.let { it.loadKg!! to it } }
            firstBest(RecordKind.OneRepMax) { s ->
                s.sets.mapNotNull { set -> epley(set.loadKg, set.reps)?.let { it to set } }.maxByOrNull { it.first }?.let { roundHalf(it.first) to it.second }
            }
        }
        if (logType == LogType.WeightReps || logType == LogType.Reps) {
            firstBest(RecordKind.MostReps, heavierWins = true) { s ->
                s.sets.filter { (it.reps ?: 0) > 0 }.maxWithOrNull(compareBy<LoggedSet> { it.reps!! }.thenBy { it.loadKg ?: 0.0 })?.let { it.reps!!.toDouble() to it }
            }
        }
        if (logType == LogType.WeightReps) {
            firstBest(RecordKind.Volume) { s -> volume(s.sets, pair).takeIf { it > 0 }?.let { it to null } }
        }
        return out
    }

    /**
     * Records that a new session beats (used while logging, RF-SAU-EXERCICIO-006): none for the first session of the
     * exercise, since nothing was there to beat.
     */
    fun beatenRecords(previous: List<ExerciseSession>, current: ExerciseSession, logType: LogType, pair: Boolean = false): Set<RecordKind> {
        if (previous.isEmpty()) return emptySet()
        val before = records(previous + previous.first().copy(sessionId = "_", sets = emptyList()), logType, pair).associateBy { it.kind }
        val after = records(previous + current, logType, pair).filter { it.date == current.date && it.kind in RecordKind.entries }
        return after.filter { rec -> before[rec.kind]?.let { rec.value > it.value } ?: true }.map { it.kind }.toSet()
    }
}
