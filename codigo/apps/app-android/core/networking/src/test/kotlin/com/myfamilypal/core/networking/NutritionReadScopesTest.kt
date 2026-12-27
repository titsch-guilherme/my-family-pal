package com.myfamilypal.core.networking

import com.myfamilypal.core.contracts.NutritionReadScopes
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import java.io.File
import kotlin.test.Test
import kotlin.test.assertEquals

class NutritionReadScopesTest {
    @Test
    fun `(RNF-CQRS-CONS-001) ADR-0078 the nutrition table of kinds is the one of the contracts`() {
        val file = generateSequence(File(System.getProperty("user.dir")).absoluteFile) { it.parentFile }.map { File(it, "codigo/contratos/nutrition/read-scopes.json") }.first { it.isFile }
        val queries = Json.parseToJsonElement(file.readText()).jsonObject.getValue("queries").jsonObject
        val expected = queries.mapValues { (_, scope) -> scope.jsonObject.getValue("kinds").jsonArray.map { it.jsonPrimitive.content } }
        assertEquals(expected, NutritionReadScopes.kinds)
    }
}
