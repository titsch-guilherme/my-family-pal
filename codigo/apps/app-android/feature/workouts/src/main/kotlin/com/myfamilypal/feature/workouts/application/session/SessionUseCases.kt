package com.myfamilypal.feature.workouts.application.session

import com.myfamilypal.core.common.IdGenerator
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.workouts.domain.ActiveSessionInfo
import com.myfamilypal.feature.workouts.domain.ActiveSessionProbe
import com.myfamilypal.feature.workouts.domain.Exercise
import com.myfamilypal.feature.workouts.domain.ExerciseCatalog
import com.myfamilypal.feature.workouts.domain.ExerciseRepository
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.HealthMember
import com.myfamilypal.feature.workouts.domain.HealthMembers
import com.myfamilypal.feature.workouts.domain.Plans
import com.myfamilypal.feature.workouts.domain.Workout
import com.myfamilypal.feature.workouts.domain.WorkoutExercise
import com.myfamilypal.feature.workouts.domain.WorkoutRepository
import com.myfamilypal.feature.workouts.domain.Workouts
import com.myfamilypal.feature.workouts.domain.session.CompletedSession
import com.myfamilypal.feature.workouts.domain.session.RestAlerts
import com.myfamilypal.feature.workouts.domain.session.SaveOptions
import com.myfamilypal.feature.workouts.domain.session.SessionArchive
import com.myfamilypal.feature.workouts.domain.session.SessionDrafts
import com.myfamilypal.feature.workouts.domain.session.SessionRules
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import java.time.Clock
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId

/** Starting a session: it began, or the member already has one open (RN-SAU-EXECUCAO-001: one at a time). */
sealed interface StartResult {
    data class Started(val session: WorkoutSession) : StartResult
    data class AlreadyOpen(val open: WorkoutSession) : StartResult
}

/** The session as the screen needs it: the member it belongs to and who is logging (RN-SAU-EXECUCAO-011). */
data class SessionContext(val session: WorkoutSession, val member: HealthMember, val loggedBy: HealthMember, val guardian: Boolean)

/** After saving: whether it went to the service and the next day of the plan ("Próximo: Dia 3, Pernas 1"). */
data class SavedOutcome(val synced: Boolean, val nextDay: Int?, val nextWorkout: String?)

/** The day the plan stays on when the session is discarded ("o plano continua no Dia 2"). */
data class PlanPosition(val day: Int?, val workoutName: String?)

/**
 * The guided session (RF-SAU-EXECUCAO-001 to -010 and RF-SAU-TREINO-007): start, log, rest, changes on the spot, summary,
 * save and discard. Every change is kept as a draft on the device (RN-SAU-EXECUCAO-010).
 */
class SessionUseCases(
    private val workouts: WorkoutRepository,
    private val exercises: ExerciseRepository,
    private val members: HealthMembers,
    private val drafts: SessionDrafts,
    private val archive: SessionArchive,
    val alerts: RestAlerts,
    val clock: Clock,
    private val ids: IdGenerator,
) : ActiveSessionProbe {
    private fun now() = clock.instant()
    private fun today() = LocalDate.now(clock)

    /**
     * Starts the workout [workoutId] (or a free one when null) for [memberId] (RN-SAU-EXECUCAO-001): the next day of the
     * plan or any other workout. With a session already open, nothing starts.
     */
    suspend fun start(memberId: String, workoutId: String?): MfpResult<StartResult> {
        drafts.get(memberId)?.let { return MfpResult.Success(StartResult.AlreadyOpen(it)) }
        val viewer = when (val v = members.viewer()) {
            is MfpResult.Success -> v.value
            is MfpResult.Failure -> return v
        }
        val workout: Workout? = workoutId?.let { id ->
            when (val w = workouts.get(id)) {
                is MfpResult.Success -> w.value
                is MfpResult.Failure -> return w
            }
        }
        val history = workout?.exercises.orEmpty().map { it.exerciseId }.distinct().associateWith { history(memberId, it) }
        val session = SessionRules.start(
            id = ids.newId(), memberId = memberId, loggedBy = viewer.memberId, workoutId = workout?.id,
            workoutName = workout?.name.orEmpty(), exercises = workout?.exercises.orEmpty(), history = history, now = now(),
        )
        drafts.put(session)
        return MfpResult.Success(StartResult.Started(session))
    }

    /** "Descartar e começar outra" (RN-SAU-EXECUCAO-001). */
    suspend fun discardAndStart(memberId: String, workoutId: String?): MfpResult<StartResult> {
        drafts.get(memberId)?.let { drafts.remove(it.id) }
        alerts.sessionEnded()
        return start(memberId, workoutId)
    }

    suspend fun open(memberId: String): WorkoutSession? = drafts.get(memberId)

    /** The member who is looking (the session of "Iniciar treino" without a member is theirs). */
    suspend fun viewerId(): String? = (members.viewer() as? MfpResult.Success)?.value?.memberId

    suspend fun session(sessionId: String): WorkoutSession? = drafts.byId(sessionId)

    suspend fun context(session: WorkoutSession): MfpResult<SessionContext> {
        val viewer = when (val v = members.viewer()) {
            is MfpResult.Success -> v.value
            is MfpResult.Failure -> return v
        }
        val member = viewer.member(session.memberId) ?: return MfpResult.Failure(MfpError.NotFound())
        val by = viewer.member(session.loggedBy) ?: viewer.self
        return MfpResult.Success(SessionContext(session, member, by, guardian = member.dependent && member.id != viewer.memberId))
    }

    /** No activity for 6 hours: ask to finish or discard (RN-SAU-EXECUCAO-010). */
    fun idle(session: WorkoutSession): Boolean = SessionRules.idle(session, now())

    suspend fun history(memberId: String, exerciseId: String): List<ExerciseSession> =
        (exercises.history(memberId, exerciseId) as? MfpResult.Success)?.value.orEmpty()

    /** Applies a change and keeps the draft (every set is saved on the device, RN-SAU-EXECUCAO-010). */
    suspend fun update(session: WorkoutSession, change: suspend (WorkoutSession) -> WorkoutSession): WorkoutSession {
        val next = change(session)
        drafts.put(next)
        when {
            next.rest != null && next.rest != session.rest -> alerts.restStarted(next, next.rest)
            next.rest == null && session.rest != null -> alerts.restCleared()
        }
        return next
    }

    suspend fun log(s: WorkoutSession, exercise: Int, set: Int) =
        update(s) { SessionRules.log(it, exercise, set, now(), previousOf(s, exercise)) }

    suspend fun edit(s: WorkoutSession, exercise: Int, set: Int, reps: Int?, loadKg: Double?) =
        update(s) { SessionRules.edit(it, exercise, set, reps, loadKg, now()) }

    suspend fun correct(s: WorkoutSession, exercise: Int, set: Int, reps: Int?, loadKg: Double?) =
        update(s) { SessionRules.correct(it, exercise, set, reps, loadKg, now(), previousOf(s, exercise)) }

    private suspend fun previousOf(s: WorkoutSession, exercise: Int): List<ExerciseSession> =
        history(s.memberId, s.exercises[exercise].item.exerciseId).filter { it.sessionId != s.id }

    suspend fun addSet(s: WorkoutSession, exercise: Int) = update(s) { SessionRules.addSet(it, exercise, now()) }
    suspend fun removeSet(s: WorkoutSession, exercise: Int, set: Int) = update(s) { SessionRules.removeSet(it, exercise, set, now()) }
    suspend fun adjustRest(s: WorkoutSession, delta: Int) = update(s) { SessionRules.adjustRest(it, delta, now()) }
    suspend fun skipRest(s: WorkoutSession) = update(s) { SessionRules.skipRest(it, now()) }
    suspend fun tick(s: WorkoutSession) = update(s) { SessionRules.tick(it, now()) }
    suspend fun goTo(s: WorkoutSession, exercise: Int) = update(s) { SessionRules.goTo(it, exercise, now()) }
    suspend fun skip(s: WorkoutSession, exercise: Int) = update(s) { SessionRules.skip(it, exercise, now()) }
    suspend fun exerciseNote(s: WorkoutSession, exercise: Int, note: String) = update(s) { SessionRules.exerciseNote(it, exercise, note, now()) }
    suspend fun sessionNote(s: WorkoutSession, note: String) = update(s) { SessionRules.sessionNote(it, note, now()) }

    /** "Trocar só hoje" (RN-SAU-EXECUCAO-006): the workout does not change. */
    suspend fun swap(s: WorkoutSession, exercise: Int, replacement: Exercise): WorkoutSession {
        val old = s.exercises[exercise].item
        val item = Workouts.swap(old, replacement)
        return update(s) { SessionRules.swap(it, exercise, item, history(s.memberId, replacement.id), now()) }
    }

    /** "Adicionar exercício" (after the current one; the first one of a free workout), with 3 sets. */
    suspend fun addAfter(s: WorkoutSession, exercise: Int, added: Exercise): WorkoutExercise {
        val item = Workouts.newExercise(ids.newId(), added)
        update(s) { SessionRules.addAfter(it, exercise, item, history(s.memberId, added.id), now()) }
        return item
    }

    /** Exercises to swap in or add (the library of the family) and the names of muscles and equipment. */
    suspend fun catalog(): ExerciseCatalog? = (exercises.catalog() as? MfpResult.Success)?.value

    /**
     * Saves the session (RN-SAU-EXECUCAO-008, RN-SAU-TREINO-006): it is kept with the workout, the date, the duration and
     * who logged; the workout shows "feito hoje" and the plan moves to the next day. With the options, the workout gets
     * the changes and today's loads (RN-SAU-EXECUCAO-006). Nothing logged: nothing to save.
     */
    suspend fun save(s: WorkoutSession, options: SaveOptions = SaveOptions()): MfpResult<SavedOutcome> {
        val done: CompletedSession = SessionRules.complete(s, today(), now()) ?: return MfpResult.Failure(MfpError.Validation(code = "no_sets"))
        val receipt = when (val r = archive.save(done)) {
            is MfpResult.Success -> r.value
            is MfpResult.Failure -> return r
        }
        var nextDay: Int? = null
        var nextName: String? = null
        if (s.workoutId != null) {
            val workout = (workouts.get(s.workoutId) as? MfpResult.Success)?.value
            if (workout != null) {
                workouts.save(workout.copy(exercises = SessionRules.updatedExercises(s, workout.exercises, options), lastSessionOn = today()))
                val plan = (workouts.activePlan(s.memberId) as? MfpResult.Success)?.value
                val position = plan?.cycle?.indexOf(workout.id)?.takeIf { it >= 0 }
                if (plan != null && position != null) {
                    val advanced = plan.copy(lastDonePosition = position)
                    workouts.savePlan(advanced)
                    Plans.nextPosition(advanced)?.let { p ->
                        nextDay = p + 1
                        nextName = advanced.cycle[p]?.let { (workouts.get(it) as? MfpResult.Success)?.value?.name }
                    }
                }
            }
        } else if (!options.saveAsNewWorkout.isNullOrBlank()) {
            workouts.save(Workout(ids.newId(), s.memberId, options.saveAsNewWorkout.trim(), s.exercises.map { it.item }, lastSessionOn = today()))
        }
        drafts.remove(s.id)
        alerts.sessionEnded()
        return MfpResult.Success(SavedOutcome(receipt.synced, nextDay, nextName))
    }

    /** "Descartar" with its simple confirmation (RN-SAU-EXECUCAO-008): nothing is kept and the plan does not move. */
    override suspend fun discard(sessionId: String): MfpResult<Unit> {
        drafts.remove(sessionId)
        alerts.sessionEnded()
        return MfpResult.Success(Unit)
    }

    /** The day the plan is on (the discard dialog). */
    suspend fun planPosition(memberId: String): PlanPosition {
        val plan = (workouts.activePlan(memberId) as? MfpResult.Success)?.value ?: return PlanPosition(null, null)
        val p = Plans.nextPosition(plan) ?: return PlanPosition(null, null)
        return PlanPosition(p + 1, plan.cycle[p]?.let { (workouts.get(it) as? MfpResult.Success)?.value?.name })
    }

    suspend fun flush(): Int = archive.flush()

    // ActiveSessionProbe: the plan screen asks whether the member has a session open (TreinosPlano · emAndamento).
    override suspend fun active(memberId: String): ActiveSessionInfo? = drafts.get(memberId)?.let { s ->
        ActiveSessionInfo(s.id, s.memberId, s.workoutName, s.exercises.count { it.finished }, s.exercises.size, LocalTime.ofInstant(s.startedAt, clock.zone ?: ZoneId.systemDefault()))
    }

}
