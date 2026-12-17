package com.myfamilypal.feature.workouts.domain

import java.text.Normalizer
import java.util.Locale

/** What the relevance search looks at in an exercise: its words, ready to compare (made once per exercise). */
class ExerciseTerms(name: String, synonyms: List<String>) {
    private val nameWords = ExerciseRelevance.terms(name)
    internal val fields: List<Pair<List<String>, Double>> = listOf(
        nameWords.take(1) to ExerciseRelevance.FIELD_FIRST,
        nameWords.drop(1) to ExerciseRelevance.FIELD_NAME,
        synonyms.flatMap(ExerciseRelevance::terms) to ExerciseRelevance.FIELD_SYNONYM,
    )
    internal val whole: Set<String> = (listOf(name) + synonyms).map(ExerciseRelevance::normalize).toSet()
}

/**
 * Relevance search of the exercise library (ADR-0076, RN-SAU-EXERCICIO-004). The same algorithm and weights as
 * `codigo/contratos/health/exercise-search.ts` and the iOS app; the three are checked against
 * `exercise-search.reference.json`, so they keep the same order. Pure.
 */
object ExerciseRelevance {
    const val MATCH_WHOLE = 1.0
    const val MATCH_PREFIX = 0.3
    const val MATCH_TYPO = 0.2
    const val FIELD_FIRST = 3.0
    const val FIELD_NAME = 1.0
    const val FIELD_SYNONYM = 2.0

    /** Typos (one letter added, removed or changed) only in typed words with at least this many letters. */
    const val TYPO_MIN_LENGTH = 5
    const val EXACT = 100.0
    const val USED = 1.5
    const val CURATED = 3.0

    private val marks = Regex("\\p{M}+")
    private val spaces = Regex("\\s+")
    private val separators = Regex("[^\\p{L}\\p{N}]+")

    /** Lower case, no accents, single spaces. */
    fun normalize(text: String): String =
        marks.replace(Normalizer.normalize(text, Normalizer.Form.NFD), "").lowercase(Locale.ROOT).replace(spaces, " ").trim()

    /** The words of a text: no accents, lower case, letters and digits only, simple plural removed ("Remadas" = "remada"). */
    fun terms(text: String): List<String> = normalize(text).split(separators).filter(String::isNotEmpty).map(::singular)

    private fun singular(w: String): String = when {
        w.length > 4 && w.endsWith("es") && !w.endsWith("ses") -> w.dropLast(2)
        w.length > 3 && w.endsWith("s") && !w.endsWith("ss") -> w.dropLast(1)
        else -> w
    }

    /** At most one edit (insert, delete or change of one letter) between a and b. */
    fun withinOneEdit(a: String, b: String): Boolean {
        if (a == b) return true
        if (kotlin.math.abs(a.length - b.length) > 1) return false
        var i = 0
        var j = 0
        var edits = 0
        while (i < a.length && j < b.length) {
            if (a[i] == b[j]) { i++; j++; continue }
            if (++edits > 1) return false
            when {
                a.length > b.length -> i++
                a.length < b.length -> j++
                else -> { i++; j++ }
            }
        }
        return edits + (a.length - i) + (b.length - j) <= 1
    }

    /** How well a typed word matches a word of the exercise: whole, start of the word, a typo, or not at all. */
    fun wordMatch(typed: String, word: String): Double = when {
        word == typed -> MATCH_WHOLE
        word.startsWith(typed) -> MATCH_PREFIX
        typed.length >= TYPO_MIN_LENGTH && (withinOneEdit(typed, word) || withinOneEdit(typed, word.take(typed.length))) -> MATCH_TYPO
        else -> 0.0
    }

    /** Score of one exercise; 0 when a typed word matches nothing (all words are required). */
    fun score(exercise: Exercise, typed: List<String>, normalizedQuery: String, used: Boolean = false): Double {
        var score = 0.0
        for (t in typed) {
            val best = exercise.terms.fields.maxOf { (words, weight) -> (words.maxOfOrNull { wordMatch(t, it) } ?: 0.0) * weight }
            if (best == 0.0) return 0.0
            score += best
        }
        if (normalizedQuery in exercise.terms.whole) score += EXACT
        if (used) score *= USED
        if (exercise.curated) score *= CURATED
        return score
    }

    /** The exercises that match the text, best first; ties by name. A text without words returns the list as it is. */
    fun rank(all: List<Exercise>, text: String, used: Set<String> = emptySet()): List<Exercise> {
        val typed = terms(text)
        if (typed.isEmpty()) return all
        val query = normalize(text)
        // Ties by the name without accents, spaces and hyphens counting: the same order as the web and iOS on any JVM.
        return all.map { it to score(it, typed, query, it.id in used) }
            .filter { (_, s) -> s > 0.0 }
            .sortedWith(compareByDescending<Pair<Exercise, Double>> { it.second }.thenBy { normalize(it.first.name) }.thenBy { it.first.name })
            .map { it.first }
    }
}
