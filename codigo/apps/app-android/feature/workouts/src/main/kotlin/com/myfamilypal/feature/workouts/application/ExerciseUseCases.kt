package com.myfamilypal.feature.workouts.application

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.workouts.domain.Exercise
import com.myfamilypal.feature.workouts.domain.ExerciseCatalog
import com.myfamilypal.feature.workouts.domain.ExerciseDraft
import com.myfamilypal.feature.workouts.domain.ExerciseOrigin
import com.myfamilypal.feature.workouts.domain.ExerciseQuery
import com.myfamilypal.feature.workouts.domain.ExerciseRepository
import com.myfamilypal.feature.workouts.domain.ExerciseSearch
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.ExerciseVideo
import com.myfamilypal.feature.workouts.domain.ExerciseVocabulary
import com.myfamilypal.feature.workouts.domain.HealthAccess
import com.myfamilypal.feature.workouts.domain.HealthMembers
import com.myfamilypal.feature.workouts.domain.HealthViewer
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.PersonalRecord
import com.myfamilypal.feature.workouts.domain.Strength
import com.myfamilypal.feature.workouts.domain.VideoLink
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import java.time.Instant

/** What the library screen needs to search: catalog, the member's usage and who is looking. */
data class LibraryData(val catalog: ExerciseCatalog, val lastUsed: Map<String, Instant>, val viewer: HealthViewer, val memberId: String) {
    fun search(query: ExerciseQuery): List<Exercise> = ExerciseSearch.search(catalog.exercises, query, lastUsed, catalog.locale)
}

/** Exercise detail (RF-SAU-EXERCICIO-002): the exercise, the member's last session with it and its estimated 1RM. */
data class ExerciseOverview(val exercise: Exercise, val vocabulary: ExerciseVocabulary, val last: ExerciseSession?, val lastOneRepMax: Double?, val canEdit: Boolean, val video: FamilyVideo? = null)

/**
 * "Vídeo da família" of the detail (RF-SAU-EXERCICIO-007). [addedBy] is the name of who added it, or null when that
 * person left the family; only adults change it ([canChange], RN-SAU-EXERCICIO-009).
 */
data class FamilyVideo(val video: ExerciseVideo?, val addedBy: String?, val canChange: Boolean)

/** History and records of a member with one exercise (RF-SAU-EXERCICIO-005/-006). */
data class ExerciseProgress(val exercise: Exercise, val sessions: List<ExerciseSession>, val records: List<PersonalRecord>, val memberId: String, val viewer: HealthViewer)

/** Use cases of the exercise library (RF-SAU-EXERCICIO-001 to -007). */
class ExerciseUseCases(private val exercises: ExerciseRepository, private val members: HealthMembers) {
    /** "Adicionar ao treino" in the detail: the library that opens again right after has it chosen (see [PickedInDetail]). */
    fun pickedInDetail(exerciseId: String) = PickedInDetail.record(exercises, exerciseId)

    /** The exercise last chosen in the detail, once. */
    fun takePickedInDetail(): String? = PickedInDetail.take(exercises)

    suspend fun vocabulary(): ExerciseVocabulary = exercises.vocabulary()

    suspend fun library(memberId: String?): MfpResult<LibraryData> {
        val viewer = members.viewer().orFail { return it }
        val member = memberId ?: viewer.memberId
        if (!HealthAccess.canManage(viewer, member)) return MfpResult.Failure(MfpError.Forbidden(FORBIDDEN))
        val (catalog, used) = coroutineScope {
            val catalog = async { exercises.catalog() }
            val used = async { exercises.lastUsed(member) }
            catalog.await() to used.await()
        }
        return MfpResult.Success(LibraryData(catalog.orFail { return it }, used.orFail { return it }, viewer, member))
    }

    suspend fun overview(exerciseId: String, memberId: String?): MfpResult<ExerciseOverview> {
        val viewer = members.viewer().orFail { return it }
        val member = memberId ?: viewer.memberId
        val exercise = exercises.get(exerciseId).orFail { return it }
        val history = if (HealthAccess.canManage(viewer, member)) exercises.history(member, exerciseId).orFail { return it } else emptyList()
        val last = history.maxByOrNull { it.date }
        return MfpResult.Success(ExerciseOverview(exercise, exercises.vocabulary(), last, last?.let { Strength.sessionOneRepMax(it.sets) }, canEdit(viewer, exercise), video(viewer, exerciseId)))
    }

    /** The card is left out when there is nothing to show: a dependent without a video, or the video could not be read. */
    private suspend fun video(viewer: HealthViewer, exerciseId: String): FamilyVideo? = when (val v = exercises.video(exerciseId)) {
        is MfpResult.Failure -> null
        is MfpResult.Success -> familyVideo(viewer, v.value)
    }

    private fun familyVideo(viewer: HealthViewer, video: ExerciseVideo?): FamilyVideo? =
        if (video == null && viewer.self.dependent) null
        else FamilyVideo(video, video?.let { viewer.member(it.addedBy)?.name }, canChange = !viewer.self.dependent)

    /** Adds, changes or takes away (null) the family's video (RF-SAU-EXERCICIO-007 C01, C03, C05). */
    suspend fun setVideo(exerciseId: String, link: String?): MfpResult<FamilyVideo?> {
        val viewer = members.viewer().orFail { return it }
        if (viewer.self.dependent) return MfpResult.Failure(MfpError.Forbidden(FORBIDDEN))
        val url = link?.let { VideoLink.normalize(it) ?: return MfpResult.Failure(MfpError.Validation(code = INVALID_VIDEO)) }
        val saved = exercises.setVideo(exerciseId, url).orFail { return it }
        return MfpResult.Success(familyVideo(viewer, saved))
    }

    /** History of another member only for who manages their workouts (RF-SAU-EXERCICIO-005 C03, RN-SAU-TREINO-002). */
    suspend fun progress(exerciseId: String, memberId: String?): MfpResult<ExerciseProgress> {
        val viewer = members.viewer().orFail { return it }
        val member = memberId ?: viewer.memberId
        if (!HealthAccess.canManage(viewer, member)) return MfpResult.Failure(MfpError.Forbidden(FORBIDDEN))
        val exercise = exercises.get(exerciseId).orFail { return it }
        val sessions = exercises.history(member, exerciseId).orFail { return it }.sortedByDescending { it.date }
        return MfpResult.Success(ExerciseProgress(exercise, sessions, Strength.records(sessions, exercise.logType, exercise.equipment == Equipment.DUMBBELL_PAIR), member, viewer))
    }

    suspend fun create(draft: ExerciseDraft): MfpResult<Exercise> {
        if (!ExerciseSearch.validate(draft)) return MfpResult.Failure(MfpError.Validation(code = INVALID))
        return exercises.createCustom(draft.copy(name = draft.name.trim()))
    }

    /** "Duplicar como exercício da família": copies the attributes of a base exercise (RN-SAU-EXERCICIO-005). */
    fun duplicateDraft(base: Exercise): ExerciseDraft =
        ExerciseDraft(base.name, base.primaryMuscles, base.secondaryMuscles, base.equipment, base.logType, timerMode = base.timerMode, duplicatedFrom = base.id)

    suspend fun update(exerciseId: String, draft: ExerciseDraft): MfpResult<Exercise> {
        val viewer = members.viewer().orFail { return it }
        val current = exercises.get(exerciseId).orFail { return it }
        if (!canEdit(viewer, current)) return MfpResult.Failure(MfpError.Forbidden(BASE_READ_ONLY))
        if (!ExerciseSearch.validate(draft)) return MfpResult.Failure(MfpError.Validation(code = INVALID))
        return exercises.updateCustom(exerciseId, draft.copy(name = draft.name.trim()))
    }

    suspend fun workoutsUsing(exerciseId: String): MfpResult<Int> = exercises.workoutsUsing(exerciseId)

    suspend fun delete(exerciseId: String): MfpResult<Int> {
        val viewer = members.viewer().orFail { return it }
        val current = exercises.get(exerciseId).orFail { return it.orGone(0) }
        if (!canEdit(viewer, current)) return MfpResult.Failure(MfpError.Forbidden(BASE_READ_ONLY))
        // DeleteCustomExercise answers with the envelope only (DEC-050): the count comes from the query before.
        val using = exercises.workoutsUsing(exerciseId).orFail { return it }
        exercises.deleteCustom(exerciseId).orFail { return it.orGone(using) }
        return MfpResult.Success(using)
    }

    /** Base exercises are read-only; adults edit any family one, a dependent only the ones they created. */
    fun canEdit(viewer: HealthViewer, exercise: Exercise): Boolean = when {
        exercise.origin == ExerciseOrigin.Base -> false
        viewer.self.dependent -> exercise.createdBy == viewer.memberId
        else -> true
    }

    companion object {
        const val FORBIDDEN = "HEALTH_FORBIDDEN"
        const val INVALID = "EXERCISE_INVALID"
        /** The service refuses to delete the only exercise of a workout (RN-SAU-EXERCICIO-005). */
        const val ONLY_EXERCISE_OF_WORKOUT = "exercise-is-only-exercise-of-workout"
        const val INVALID_VIDEO = "EXERCISE_VIDEO_INVALID"
        const val BASE_READ_ONLY = "EXERCISE_BASE_READ_ONLY"
    }
}

/** Deleting what the service no longer has is done: the answer of the attempt that deleted it may have been lost (DIV-2099). */
internal fun <T> MfpResult.Failure.orGone(value: T): MfpResult<T> = if (error is MfpError.NotFound) MfpResult.Success(value) else this

internal inline fun <T> MfpResult<T>.orFail(onFailure: (MfpResult.Failure) -> Nothing): T = when (this) {
    is MfpResult.Success -> value
    is MfpResult.Failure -> onFailure(this)
}
