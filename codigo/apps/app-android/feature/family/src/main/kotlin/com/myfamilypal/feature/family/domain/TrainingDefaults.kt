package com.myfamilypal.feature.family.domain

import java.io.Serializable
import java.math.BigDecimal
import java.math.RoundingMode

// The member's training defaults (RF-SAU-TREINO-019, RN-SAU-TREINO-019): the limits and what the person types. The values
// belong to the health service, beside the workouts; they are changed here, in Preferências and in the dependent's
// profile. Pure.

data class TrainingDefaults(
    val sets: Int,
    val reps: Int,
    /** Per set, in the exercises by time. */
    val durationSeconds: Int,
    val restSeconds: Int,
)

/** One of the four values, with its limits (SetTrainingDefaults.v1.json). */
enum class TrainingField(private val limits: IntRange) {
    Sets(1..20), Reps(1..200), Duration(5..7200), Rest(0..600);

    /** The value typed; null when it is not a number or is out of its limits. */
    fun valueOf(typed: String): Int? {
        val text = typed.trim()
        val value = if (this == Rest) restOf(text) else text.takeIf(DIGITS::matches)?.toIntOrNull()
        return value?.takeIf { it in limits }
    }

    private companion object {
        val DIGITS = Regex("[0-9]+")
        val CLOCK = Regex("([0-9]{1,2}):([0-5][0-9])")
        val MINUTES = Regex("[0-9]{1,4}([.,][0-9]{1,4})?")

        /** The rest is typed in minutes: "2:00", or "2" and "1,5" as the rest of an exercise in Treinos takes them. */
        fun restOf(text: String): Int? {
            CLOCK.matchEntire(text)?.destructured?.let { (minutes, seconds) -> return minutes.toInt() * 60 + seconds.toInt() }
            if (!MINUTES.matches(text)) return null
            return BigDecimal(text.replace(',', '.')).multiply(BigDecimal(60)).setScale(0, RoundingMode.HALF_UP).toInt()
        }
    }
}

/** The four fields as typed (kept while the sheet is open, also when the system recreates the screen). */
data class TrainingDraft(val sets: String, val reps: String, val duration: String, val rest: String) : Serializable {
    operator fun get(field: TrainingField): String = when (field) {
        TrainingField.Sets -> sets
        TrainingField.Reps -> reps
        TrainingField.Duration -> duration
        TrainingField.Rest -> rest
    }

    fun with(field: TrainingField, typed: String): TrainingDraft = when (field) {
        TrainingField.Sets -> copy(sets = typed)
        TrainingField.Reps -> copy(reps = typed)
        TrainingField.Duration -> copy(duration = typed)
        TrainingField.Rest -> copy(rest = typed)
    }

    fun isValid(field: TrainingField): Boolean = field.valueOf(this[field]) != null

    /** The four values, saved together; null when one of them is not valid, and then nothing is saved (C06). */
    fun defaults(): TrainingDefaults? {
        val (sets, reps, duration, rest) = TrainingField.entries.map { it.valueOf(this[it]) ?: return null }
        return TrainingDefaults(sets, reps, duration, rest)
    }

    companion object {
        fun of(d: TrainingDefaults) = TrainingDraft(d.sets.toString(), d.reps.toString(), d.durationSeconds.toString(), restClock(d.restSeconds))
    }
}

/** Rest as a clock: "1:30". */
fun restClock(seconds: Int): String = "${seconds / 60}:${(seconds % 60).toString().padStart(2, '0')}"
