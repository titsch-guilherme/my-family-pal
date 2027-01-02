package com.myfamilypal.feature.workouts.domain

import java.text.Collator
import java.time.Instant
import java.util.Locale

/** Where an exercise comes from (RN-SAU-EXERCICIO-001): the product catalog, or the family's own. */
enum class ExerciseOrigin { Base, Family }

/** How a set is logged (RN-SAU-EXERCICIO-002); [key] is the id in ART-EXERCICIOS and in the contracts. */
enum class LogType(val key: String) {
    WeightReps("weight_reps"),
    Reps("reps"),
    Duration("duration"),
    DistanceDuration("distance_duration");

    companion object {
        fun of(key: String): LogType = entries.first { it.key == key }
    }
}

/** How an exercise by time is timed (RN-SAU-EXERCICIO-010): the target down to zero, or the time done until the person stops. */
enum class TimerMode(val key: String) {
    Countdown("countdown"),
    Stopwatch("stopwatch");

    companion object {
        fun ofKey(key: String?): TimerMode? = entries.firstOrNull { it.key == key }

        /**
         * None for an exercise not done by time, always the stopwatch for distance and time, and the countdown for the ones
         * by duration saved before the mode existed (RN-SAU-EXERCICIO-010).
         */
        fun of(logType: LogType, kept: TimerMode?): TimerMode? = when (logType) {
            LogType.DistanceDuration -> Stopwatch
            LogType.Duration -> kept ?: Countdown
            else -> null
        }
    }
}

/** Closed lists of RN-SAU-EXERCICIO-002 (ids of ART-EXERCICIOS). */
object Muscles {
    const val CHEST = "chest"
    const val BACK = "back"
    const val SHOULDERS = "shoulders"
    const val BICEPS = "biceps"
    const val TRICEPS = "triceps"
    const val FOREARMS = "forearms"
    const val ABS = "abs"
    const val LOWER_BACK = "lower_back"
    const val GLUTES = "glutes"
    const val QUADRICEPS = "quadriceps"
    const val HAMSTRINGS = "hamstrings"
    const val CALVES = "calves"
    const val FULL_BODY = "full_body"
    const val CARDIO = "cardio"

    /** Group chips of the library: "Pernas" and "Braços" join several muscle groups. */
    val LEGS = setOf(QUADRICEPS, HAMSTRINGS, GLUTES, CALVES)
    val ARMS = setOf(BICEPS, TRICEPS, FOREARMS)
}

object Equipment {
    const val BARBELL = "barbell"
    const val DUMBBELL_PAIR = "dumbbell_pair"
    const val DUMBBELL_SINGLE = "dumbbell_single"
    const val MACHINE = "machine"
    const val CABLE = "cable"
    const val KETTLEBELL = "kettlebell"
    const val BAND = "band"
    const val BODYWEIGHT = "bodyweight"
    const val OTHER = "other"

    /** Every kind: the library is read one kind at a time, so one missing here would be missing from it (DIV-2933). */
    val ALL = setOf(BARBELL, DUMBBELL_PAIR, DUMBBELL_SINGLE, MACHINE, CABLE, KETTLEBELL, BAND, BODYWEIGHT, OTHER)

    /** "Halteres" chip: both dumbbell kinds. */
    val DUMBBELLS = setOf(DUMBBELL_PAIR, DUMBBELL_SINGLE)
}

/** An exercise in the app language (base names are resolved from the catalog's locale; family ones have one name). */
data class Exercise(
    val id: String,
    val origin: ExerciseOrigin,
    val name: String,
    val primaryMuscles: List<String>,
    val secondaryMuscles: List<String>,
    val equipment: String,
    val logType: LogType,
    val synonyms: List<String> = emptyList(),
    val steps: List<String> = emptyList(),
    val active: Boolean = true,
    val createdBy: String? = null,
    val duplicatedFrom: String? = null,
    /** One of the curated exercises of the catalog (no `source` in ART-EXERCICIOS): above the imported ones in the search (ADR-0076). */
    val curated: Boolean = false,
    /** Unilateral base exercise (`perSide` in ART-EXERCICIOS): the library row ends with "por lado" (RN-SAU-EXERCICIO-002). */
    val perSide: Boolean = false,
    /** Only in the ones done by time; read it with [timer]. */
    val timerMode: TimerMode? = null,
) {
    val timer: TimerMode? get() = TimerMode.of(logType, timerMode)

    /** The words the search compares, made once per exercise. */
    val terms: ExerciseTerms by lazy(LazyThreadSafetyMode.PUBLICATION) { ExerciseTerms(name, synonyms) }

    /** Pair of dumbbells: the load is per dumbbell (SAU-P-19). */
    val perDumbbell: Boolean get() = equipment == Equipment.DUMBBELL_PAIR
}

/** Names of the closed lists in the app language, in the catalog's order. */
data class ExerciseVocabulary(
    val muscles: Map<String, String>,
    val equipment: Map<String, String>,
    val logTypes: Map<LogType, String>,
) {
    fun muscle(id: String) = muscles[id] ?: id
    fun equipment(id: String) = equipment[id] ?: id
    fun logType(type: LogType) = logTypes[type] ?: type.key
}

/** [locale] is the language the names are in (ties of the search are by name). */
data class ExerciseCatalog(val vocabulary: ExerciseVocabulary, val exercises: List<Exercise>, val locale: Locale = Locale.forLanguageTag("pt-BR"))

/** Fields of a family exercise (RF-SAU-EXERCICIO-003/-004). */
data class ExerciseDraft(
    val name: String,
    val primaryMuscles: List<String>,
    val secondaryMuscles: List<String> = emptyList(),
    val equipment: String = Equipment.OTHER,
    val logType: LogType = LogType.WeightReps,
    val duplicatedFrom: String? = null,
    val timerMode: TimerMode? = null,
)

/** Search filters of the library: text plus one muscle chip and one equipment chip, combinable. */
data class ExerciseQuery(
    val text: String = "",
    val muscles: Set<String> = emptySet(),
    val equipment: Set<String> = emptySet(),
)

/** RN-SAU-EXERCICIO-004: search, filters and order. Pure. */
object ExerciseSearch {
    fun matches(exercise: Exercise, query: ExerciseQuery): Boolean {
        if (!exercise.active) return false
        if (query.muscles.isNotEmpty() && (exercise.primaryMuscles + exercise.secondaryMuscles).none { it in query.muscles }) return false
        if (query.equipment.isNotEmpty() && exercise.equipment !in query.equipment) return false
        return true
    }

    /**
     * With a text, by relevance ([ExerciseRelevance], ADR-0076). Without one, the exercises the member used (most recent
     * first), then alphabetical in the app language. The filters cut the whole catalog.
     */
    fun search(all: List<Exercise>, query: ExerciseQuery, lastUsed: Map<String, Instant>, locale: Locale = Locale.forLanguageTag("pt-BR")): List<Exercise> {
        val found = all.filter { matches(it, query) }
        if (ExerciseRelevance.terms(query.text).isNotEmpty()) return ExerciseRelevance.rank(found, query.text, lastUsed.keys)
        val collator = Collator.getInstance(locale).apply { strength = Collator.PRIMARY }
        return found.sortedWith(
            compareBy<Exercise> { e -> if (lastUsed.containsKey(e.id)) 0 else 1 }
                .thenByDescending { e -> lastUsed[e.id] ?: Instant.MIN }
                .thenComparator { a, b -> collator.compare(a.name, b.name) },
        )
    }

    /**
     * Swap suggestions (RN-SAU-TREINO-014): more primary muscles in common; fewer primary muscles that [current] does
     * not have; curated before imported; same equipment; more secondary muscles in common; name. Never the exercise
     * itself nor the ones already in the workout. Same order as `codigo/contratos/health/exercise-swap.ts` and iOS,
     * checked against `exercise-swap.reference.json`.
     */
    fun swapSuggestions(all: List<Exercise>, current: Exercise, exclude: Set<String>): List<Exercise> {
        return all.filter { it.active && it.id != current.id && it.id !in exclude }
            .filter { e -> e.primaryMuscles.any { it in current.primaryMuscles } || e.equipment == current.equipment }
            .sortedWith(
                compareByDescending<Exercise> { e -> e.primaryMuscles.count { it in current.primaryMuscles } }
                    .thenBy { e -> e.primaryMuscles.count { it !in current.primaryMuscles } }
                    .thenBy { e -> if (e.curated) 0 else 1 }
                    .thenBy { e -> if (e.equipment == current.equipment) 0 else 1 }
                    .thenByDescending { e -> e.secondaryMuscles.count { it in current.secondaryMuscles } }
                    .thenBy { e -> ExerciseRelevance.normalize(e.name) },
            )
    }

    const val NAME_MAX = 80
    const val PRIMARY_MAX = 3
    const val SECONDARY_MAX = 5

    /** RN-SAU-EXERCICIO-002: name 1 to 80, up to 3 primary and 5 secondary muscle groups. */
    fun validate(draft: ExerciseDraft): Boolean =
        draft.name.trim().length in 1..NAME_MAX && draft.primaryMuscles.size <= PRIMARY_MAX && draft.secondaryMuscles.size <= SECONDARY_MAX
}
