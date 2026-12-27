package com.myfamilypal.core.testing

import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.booleanOrNull
import kotlinx.serialization.json.doubleOrNull
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import java.io.File
import java.math.BigDecimal
import java.time.LocalDate
import java.time.OffsetDateTime

/**
 * The JSON Schemas of `codigo/contratos` (draft 2020-12), read from the repository by the adapter tests: a body sent by
 * an HTTP adapter is checked against the schema of its command, so a field the contract refuses fails the test before
 * it reaches the service (code review of PR 68, B5 and B10).
 */
object ContractSchemas {
    /** `codigo/contratos`, found by walking up from the module under test. */
    val root: File by lazy {
        var dir: File? = File(System.getProperty("user.dir")).absoluteFile
        while (dir != null) {
            val candidate = File(dir, "contratos")
            if (File(candidate, "health").isDirectory && File(dir, "apps").isDirectory) return@lazy candidate
            dir = dir.parentFile
        }
        error("codigo/contratos not found above ${System.getProperty("user.dir")}")
    }

    fun file(service: String, kind: String, name: String): File = File(root, "$service/$kind/$name.v1.json")

    fun exists(service: String, kind: String, name: String): Boolean = file(service, kind, name).isFile

    fun schema(service: String, kind: String, name: String): JsonObject =
        Json.parseToJsonElement(file(service, kind, name).readText()).jsonObject

    /** Errors of a command body against `<service>/commands/<name>.v1.json`; empty when the body is valid. */
    fun commandErrors(service: String, name: String, body: JsonElement): List<String> =
        JsonSchemaValidator.validate(schema(service, "commands", name), body)

    /** Errors of a query's parameters (all strings in the query string) against the `params` of the query schema. */
    fun queryParamErrors(service: String, name: String, params: Map<String, String>): List<String> {
        val schema = schema(service, "queries", name)["properties"]!!.jsonObject["params"]!!.jsonObject
        val props = schema["properties"]?.jsonObject ?: JsonObject(emptyMap())
        val typed = params.mapValues { (k, v) ->
            val type = props[k]?.jsonObject?.get("type")
            when ((type as? JsonPrimitive)?.content) {
                "integer" -> v.toLongOrNull()?.let(::JsonPrimitive) ?: JsonPrimitive(v)
                "number" -> v.toDoubleOrNull()?.let(::JsonPrimitive) ?: JsonPrimitive(v)
                else -> JsonPrimitive(v)
            }
        }
        return JsonSchemaValidator.validate(schema, JsonObject(typed))
    }
}

/** The subset of JSON Schema 2020-12 the contracts use (type, enum, properties, items, ranges, lengths, pattern, format, oneOf). */
object JsonSchemaValidator {
    fun validate(schema: JsonElement, instance: JsonElement, path: String = "$"): List<String> {
        if (schema is JsonPrimitive) return if (schema.booleanOrNull == false) listOf("$path: not allowed") else emptyList()
        val s = schema as? JsonObject ?: return emptyList()
        val errors = mutableListOf<String>()
        s["type"]?.let { t ->
            val types = if (t is JsonArray) t.map { it.jsonPrimitive.content } else listOf(t.jsonPrimitive.content)
            if (types.none { matches(it, instance) }) return listOf("$path: expected ${types.joinToString("|")}, got $instance")
        }
        s["enum"]?.let { e -> if ((e as JsonArray).none { it == instance || (it is JsonPrimitive && instance is JsonPrimitive && sameNumber(it, instance)) }) errors += "$path: $instance not in $e" }
        s["const"]?.let { c -> if (c != instance) errors += "$path: expected const $c" }
        s["oneOf"]?.let { alternatives ->
            val passing = (alternatives as JsonArray).count { validate(it, instance, path).isEmpty() }
            if (passing != 1) errors += "$path: matches $passing of the oneOf alternatives"
        }
        when (instance) {
            is JsonObject -> errors += objectErrors(s, instance, path)
            is JsonArray -> {
                s["minItems"]?.let { if (instance.size < it.jsonPrimitive.content.toInt()) errors += "$path: fewer than $it items" }
                s["maxItems"]?.let { if (instance.size > it.jsonPrimitive.content.toInt()) errors += "$path: more than $it items" }
                s["items"]?.let { item -> instance.forEachIndexed { i, e -> errors += validate(item, e, "$path[$i]") } }
            }
            is JsonPrimitive -> if (instance !is JsonNull) errors += primitiveErrors(s, instance, path)
        }
        return errors
    }

    private fun objectErrors(s: JsonObject, o: JsonObject, path: String): List<String> {
        val errors = mutableListOf<String>()
        val props = s["properties"]?.jsonObject ?: JsonObject(emptyMap())
        (s["required"] as? JsonArray)?.forEach { r -> if (r.jsonPrimitive.content !in o) errors += "$path: missing required '${r.jsonPrimitive.content}'" }
        o.forEach { (k, v) ->
            val p = props[k]
            when {
                p != null -> errors += validate(p, v, "$path.$k")
                s["additionalProperties"] is JsonPrimitive && (s["additionalProperties"] as JsonPrimitive).booleanOrNull == false -> errors += "$path: unknown property '$k'"
                s["additionalProperties"] is JsonObject -> errors += validate(s["additionalProperties"]!!, v, "$path.$k")
            }
        }
        return errors
    }

    private fun primitiveErrors(s: JsonObject, p: JsonPrimitive, path: String): List<String> {
        val errors = mutableListOf<String>()
        if (p.isString) {
            val text = p.content
            s["minLength"]?.let { if (text.codePointCount(0, text.length) < it.jsonPrimitive.content.toInt()) errors += "$path: shorter than $it" }
            s["maxLength"]?.let { if (text.codePointCount(0, text.length) > it.jsonPrimitive.content.toInt()) errors += "$path: longer than $it" }
            s["pattern"]?.let { if (!Regex(it.jsonPrimitive.content).containsMatchIn(text)) errors += "$path: '$text' does not match ${it.jsonPrimitive.content}" }
            when (s["format"]?.jsonPrimitive?.content) {
                "date" -> if (runCatching { LocalDate.parse(text) }.isFailure) errors += "$path: '$text' is not a date"
                "date-time" -> if (runCatching { OffsetDateTime.parse(text) }.isFailure) errors += "$path: '$text' is not a date-time"
            }
        } else p.doubleOrNull?.let { v ->
            val d = BigDecimal(p.content)
            s["minimum"]?.let { if (d < BigDecimal(it.jsonPrimitive.content)) errors += "$path: $v < minimum $it" }
            s["maximum"]?.let { if (d > BigDecimal(it.jsonPrimitive.content)) errors += "$path: $v > maximum $it" }
            s["exclusiveMinimum"]?.let { if (d <= BigDecimal(it.jsonPrimitive.content)) errors += "$path: $v <= exclusiveMinimum $it" }
            s["exclusiveMaximum"]?.let { if (d >= BigDecimal(it.jsonPrimitive.content)) errors += "$path: $v >= exclusiveMaximum $it" }
            s["multipleOf"]?.let { if (d.remainder(BigDecimal(it.jsonPrimitive.content)).signum() != 0) errors += "$path: $v is not a multiple of $it" }
        }
        return errors
    }

    private fun matches(type: String, e: JsonElement): Boolean = when (type) {
        "null" -> e is JsonNull
        "object" -> e is JsonObject
        "array" -> e is JsonArray
        "string" -> e is JsonPrimitive && e !is JsonNull && e.isString
        "boolean" -> e is JsonPrimitive && !e.isString && e.booleanOrNull != null
        "number" -> e is JsonPrimitive && !e.isString && e.doubleOrNull != null
        "integer" -> e is JsonPrimitive && !e.isString && e.doubleOrNull != null && BigDecimal(e.content).stripTrailingZeros().scale() <= 0
        else -> false
    }

    private fun sameNumber(a: JsonPrimitive, b: JsonPrimitive): Boolean =
        !a.isString && !b.isString && a.doubleOrNull != null && a.doubleOrNull == b.doubleOrNull
}
