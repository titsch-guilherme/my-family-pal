package com.myfamilypal.feature.workouts

import com.myfamilypal.feature.workouts.adapters.outbound.ExerciseCatalogSource
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.Exercise
import com.myfamilypal.feature.workouts.domain.ExerciseOrigin
import com.myfamilypal.feature.workouts.domain.ExerciseQuery
import com.myfamilypal.feature.workouts.domain.ExerciseRelevance
import com.myfamilypal.feature.workouts.domain.ExerciseSearch
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.Muscles
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.int
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import java.io.File
import java.time.Instant
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

/** ADR-0076: the relevance search of the library against the reference searches the web, service and iOS tests read too. */
class ExerciseRelevanceTest {

    private fun repoFile(path: String): File =
        generateSequence(File(System.getProperty("user.dir")).absoluteFile) { it.parentFile }.map { File(it, path) }.first { it.isFile }

    private fun exercise(id: String, name: String, synonyms: List<String> = emptyList(), curated: Boolean = false, primary: String = Muscles.BACK, secondary: List<String> = emptyList()) =
        Exercise(id, ExerciseOrigin.Base, name, listOf(primary), secondary, Equipment.BARBELL, LogType.WeightReps, synonyms, curated = curated)

    private fun ids(all: List<Exercise>, text: String, used: Set<String> = emptySet()) = ExerciseRelevance.rank(all, text, used).map { it.id }

    @Test
    fun `(RF-SAU-EXERCICIO-001) ADR-0076 buscas de referencia`() {
        val text = repoFile("01-requisitos-funcionais/_artefatos/catalogo-de-exercicios/catalogo-de-exercicios.json").readText()
        val catalogs = listOf("pt-BR", "en-US").associateWith { ExerciseCatalogSource.parse(text, it) }
        val cases = Json.parseToJsonElement(repoFile("codigo/contratos/health/exercise-search.reference.json").readText()).jsonObject.getValue("cases").jsonArray.map { it.jsonObject }
        assertTrue(cases.isNotEmpty())
        val failures = cases.mapNotNull { c ->
            fun s(key: String) = c.getValue(key).jsonPrimitive.content
            val catalog = catalogs.getValue(s("locale"))
            val found = ExerciseSearch.search(catalog.exercises, ExerciseQuery(s("text")), emptyMap(), catalog.locale).map { it.id }
            if (s("expected") in found.take(c.getValue("top").jsonPrimitive.int)) null else "${s("locale")} \"${s("text")}\": ${found.take(5)}"
        }
        assertEquals(emptyList(), failures)
    }

    @Test
    fun `(RF-SAU-TREINO-014) trocas de referencia da RN`() {
        val text = repoFile("01-requisitos-funcionais/_artefatos/catalogo-de-exercicios/catalogo-de-exercicios.json").readText()
        val cases = Json.parseToJsonElement(repoFile("codigo/contratos/health/exercise-swap.reference.json").readText()).jsonObject.getValue("cases").jsonArray.map { it.jsonObject }
        assertTrue(cases.isNotEmpty())
        cases.forEach { c ->
            val all = ExerciseCatalogSource.parse(text, c.getValue("locale").jsonPrimitive.content).exercises
            val source = all.first { it.id == c.getValue("source").jsonPrimitive.content }
            val expected = c.getValue("expected").jsonArray.map { it.jsonPrimitive.content }
            assertEquals(expected, ExerciseSearch.swapSuggestions(all, source, emptySet()).take(expected.size).map { it.id }, source.name)
        }
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) ADR-0076 termos sem acento e com plural simples`() {
        assertEquals(listOf("remada"), ExerciseRelevance.terms("Remadas"))
        assertEquals(listOf("elastico"), ExerciseRelevance.terms("Elásticos"))
        assertEquals(emptyList(), ExerciseRelevance.terms("-"))
        assertEquals(listOf("pull", "up", "barra"), ExerciseRelevance.terms("Pull-up (barra)"))
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) ADR-0076 palavra inteira, comeco e erro de digitacao`() {
        val whole = ExerciseRelevance.wordMatch("supino", "supino")
        val prefix = ExerciseRelevance.wordMatch("sup", "supino")
        val typo = ExerciseRelevance.wordMatch("supno", "supino")
        assertTrue(whole > prefix && prefix > typo && typo > 0.0)
        assertEquals(0.0, ExerciseRelevance.wordMatch("rsca", "rosca"), "four letters: no typo")
        assertTrue(ExerciseRelevance.withinOneEdit("agachameto", "agachamento"))
        assertFalse(ExerciseRelevance.withinOneEdit("abc", "axz"))
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) ADR-0076 todas as palavras, igual primeiro, usados e curados sobem`() {
        val a = exercise("a", "Remada curvada")
        val b = exercise("b", "Remada baixa")
        assertEquals(emptyList(), ids(listOf(a, b), "remada xyz"))
        assertEquals(listOf("b", "a"), ids(listOf(a, b.copy(synonyms = listOf("remada"))), "remada"))
        assertEquals(listOf("b", "a"), ids(listOf(a, b), "remada"), "tie: by name")
        assertEquals(listOf("a", "b"), ids(listOf(b, a), "remada", used = setOf("a")))
        assertEquals(listOf("a", "b"), ids(listOf(b, a.copy(curated = true)), "remada"))
        assertEquals(listOf("a", "b"), ids(listOf(a, b), "  "), "no text: the list as it is")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-001) ADR-0076 filtros sobre o catalogo e ordem sem texto`() {
        val all = listOf(
            exercise("a", "Remada curvada"),
            exercise("b", "Remada alta", primary = Muscles.SHOULDERS, secondary = listOf(Muscles.BACK)),
            exercise("c", "Remada no peito", primary = Muscles.CHEST),
        )
        assertEquals(setOf("a", "b"), ExerciseSearch.search(all, ExerciseQuery("remadas", setOf(Muscles.BACK)), emptyMap()).map { it.id }.toSet())
        assertEquals(listOf("c", "b", "a"), ExerciseSearch.search(all, ExerciseQuery(), mapOf("c" to Instant.EPOCH)).map { it.id })
    }
}
