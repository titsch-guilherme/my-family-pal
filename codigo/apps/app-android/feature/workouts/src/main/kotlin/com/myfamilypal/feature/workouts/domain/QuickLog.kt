package com.myfamilypal.feature.workouts.domain

import java.time.Instant
import java.time.LocalDate

/**
 * A workout done without the guided session (RF-SAU-TREINO-007 C04, C05; RN-SAU-TREINO-006): no sets, only when and how
 * long. [sessionId] is made when the sheet opens, so that sending it again does not log the workout twice.
 */
data class QuickLog(
    val sessionId: String,
    val memberId: String,
    val workoutId: String,
    val performedAt: Instant,
    val durationMinutes: Int?,
)

/** Rules of the quick log. Pure. */
object QuickLogs {
    /** Days back a quick log may go, today excluded; the service refuses older ones (`date-too-old`). */
    const val MAX_DAYS = 30L

    /** Longest duration the command takes, in minutes. */
    const val MAX_MINUTES = 600

    fun oldest(today: LocalDate): LocalDate = today.minusDays(MAX_DAYS)

    fun validDate(date: LocalDate, today: LocalDate): Boolean = date in oldest(today)..today

    /** Empty is allowed: the session is saved without a duration. */
    fun validMinutes(text: String): Boolean = text.isBlank() || text.trim().toIntOrNull() in 1..MAX_MINUTES
}
