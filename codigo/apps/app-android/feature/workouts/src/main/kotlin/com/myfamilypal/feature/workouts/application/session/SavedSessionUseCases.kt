package com.myfamilypal.feature.workouts.application.session

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.workouts.domain.HealthMembers
import com.myfamilypal.feature.workouts.domain.session.SavedSession
import com.myfamilypal.feature.workouts.domain.session.SavedSessions
import com.myfamilypal.feature.workouts.domain.session.TakeResult
import com.myfamilypal.feature.workouts.domain.session.WorkoutTake
import java.time.Clock
import java.time.LocalDate

/** A saved workout with what the screen says of it: the day, on this device, and who is reading. */
data class OpenedSession(val session: SavedSession, val date: LocalDate, val viewerName: String)

/** The summary of a workout already saved, and what it takes to the workout (RF-SAU-EXECUCAO-017). */
class SavedSessionUseCases(private val saved: SavedSessions, private val members: HealthMembers, private val clock: Clock) {
    suspend fun open(sessionId: String): MfpResult<OpenedSession> {
        val viewer = when (val v = members.viewer()) {
            is MfpResult.Failure -> return v
            is MfpResult.Success -> v.value
        }
        return when (val s = saved.get(sessionId)) {
            is MfpResult.Failure -> s
            is MfpResult.Success -> MfpResult.Success(OpenedSession(s.value, s.value.performedAt.atZone(clock.zone).toLocalDate(), viewer.member(viewer.memberId)?.name.orEmpty()))
        }
    }

    suspend fun take(session: SavedSession, take: WorkoutTake): MfpResult<TakeResult> = saved.take(session, take)
}
