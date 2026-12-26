package com.myfamilypal.feature.workouts.adapters.outbound

import com.myfamilypal.feature.workouts.domain.Exercise
import com.myfamilypal.feature.workouts.domain.ExerciseCatalog
import com.myfamilypal.feature.workouts.domain.ExerciseOrigin
import com.myfamilypal.feature.workouts.domain.ExerciseVocabulary
import com.myfamilypal.feature.workouts.domain.LogType
import com.myfamilypal.feature.workouts.domain.TimerMode
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import java.util.Locale

/**
 * Base exercise catalog (ART-EXERCICIOS, `01-requisitos-funcionais/_artefatos/catalogo-de-exercicios`), shipped as a
 * module resource (`health/exercise-catalog.json`, a copy of the artifact) and read in the app language.
 */
object ExerciseCatalogSource {
    private const val RESOURCE = "/health/exercise-catalog.json"

    /** pt-BR unless the app runs in English (the catalog's two locales). */
    fun localeTag(locale: Locale = Locale.getDefault()): String = if (locale.language == "en") "en-US" else "pt-BR"

    fun load(tag: String = localeTag()): ExerciseCatalog {
        val text = requireNotNull(ExerciseCatalogSource::class.java.getResourceAsStream(RESOURCE)) { "missing $RESOURCE" }.bufferedReader().use { it.readText() }
        return parse(text, tag)
    }

    fun parse(text: String, tag: String): ExerciseCatalog {
        val root = Json.parseToJsonElement(text).jsonObject
        fun JsonElement.localized(): String = jsonObject[tag]?.jsonPrimitive?.content ?: jsonObject.values.first().jsonPrimitive.content
        fun JsonElement?.localizedList(): List<String> = (this as? JsonObject)?.get(tag)?.let { it as? JsonArray }?.map { it.jsonPrimitive.content }.orEmpty()
        fun named(key: String) = root.getValue(key).jsonArray.associate { it.jsonObject.getValue("id").jsonPrimitive.content to it.jsonObject.getValue("name").localized() }
        val vocabulary = ExerciseVocabulary(
            muscles = named("muscleGroups"),
            equipment = named("equipment"),
            logTypes = named("logTypes").mapKeys { LogType.of(it.key) },
        )
        val exercises = root.getValue("exercises").jsonArray.map { item ->
            val o = item.jsonObject
            val logType = LogType.of(o.getValue("logType").jsonPrimitive.content)
            Exercise(
                id = o.getValue("id").jsonPrimitive.content,
                origin = ExerciseOrigin.Base,
                name = o.getValue("name").localized(),
                primaryMuscles = o.getValue("primaryMuscles").jsonArray.map { it.jsonPrimitive.content },
                secondaryMuscles = o.getValue("secondaryMuscles").jsonArray.map { it.jsonPrimitive.content },
                equipment = o.getValue("equipment").jsonPrimitive.content,
                logType = logType,
                synonyms = o["synonyms"].localizedList(),
                steps = o["steps"].takeUnless { it == JsonNull }.localizedList(),
                active = o["status"]?.jsonPrimitive?.content != "inactive",
                curated = "source" !in o,
                perSide = o["perSide"]?.jsonPrimitive?.content == "true",
                timerMode = TimerMode.ofKey(o["timerMode"]?.jsonPrimitive?.content),
            )
        }
        return ExerciseCatalog(vocabulary, exercises, Locale.forLanguageTag(tag))
    }
}
