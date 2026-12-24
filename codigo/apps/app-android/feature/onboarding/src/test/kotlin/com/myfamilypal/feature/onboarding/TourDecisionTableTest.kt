package com.myfamilypal.feature.onboarding

import com.myfamilypal.core.testing.ContractSchemas
import com.myfamilypal.feature.onboarding.adapters.outbound.PACKAGED_TOUR
import com.myfamilypal.feature.onboarding.domain.NewsEntry
import com.myfamilypal.feature.onboarding.domain.TourDefinition
import com.myfamilypal.feature.onboarding.domain.TourPage
import com.myfamilypal.feature.onboarding.domain.pendingPages
import java.io.File
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.int
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.junit.runners.Parameterized

/** The artifact with the revisions of a case: every revision after the first brings one news entry. */
internal fun tourAt(revisions: Map<String, Int>): TourDefinition = PACKAGED_TOUR.copy(
    pages = PACKAGED_TOUR.pages.map { page ->
        val revision = revisions[page.id] ?: page.revision
        page.copy(revision = revision, news = (2..revision).map { NewsEntry(it, "t$it", "b$it") })
    },
)

internal fun label(item: TourPage): String = when (item) {
    is TourPage.Welcome -> item.page.id
    is TourPage.Module -> if (item.isNew) "new:${item.page.id}" else item.page.id
    is TourPage.News -> "news:${item.page.id}:${item.news.joinToString(",") { "${it.revision}" }}"
}

internal val EVERYTHING = setOf("home", "nutrition", "health", "tasks", "assistant", "family")

/**
 * What is still to be seen: the table the web and the iPhone also run (ADR-0091 item 5). RFs of its cases:
 * RF-ONB-MODULOS-001, RF-ONB-NOVIDADE-001, RF-ONB-NOVIDADE-002, RF-ONB-NOVIDADE-003, RF-ONB-REGISTRO-002 and
 * RF-ONB-REGISTRO-003.
 */
@RunWith(Parameterized::class)
class TourDecisionTableTest(@Suppress("unused") private val name: String, private val case: JsonObject) {
    @Test
    fun decision() {
        val launched = case["disponiveis"]?.jsonArray?.map { it.jsonPrimitive.content }?.toSet() ?: EVERYTHING
        val pages = pendingPages(tourAt(numbers(case["revisoes"])), launched, numbers(case["registro"]))
        assertEquals(case.getValue("paginas").jsonArray.map { it.jsonPrimitive.content }, pages.map(::label))
    }

    companion object {
        private fun numbers(value: JsonElement?): Map<String, Int> = value?.jsonObject.orEmpty().mapValues { it.value.jsonPrimitive.int }

        private fun JsonObject.text(key: String): String? = this[key]?.jsonPrimitive?.content

        @JvmStatic
        @Parameterized.Parameters(name = "{0}")
        fun cases(): List<Array<Any>> {
            val table = File(ContractSchemas.root.parentFile, "pacotes/web-onboarding/tests/casos-da-decisao.json")
            return Json.parseToJsonElement(table.readText()).jsonObject.getValue("casos").jsonArray.map { it.jsonObject }.map { case ->
                arrayOf(listOfNotNull("[${case.text("rf") ?: case.text("regra")}]", case.text("caso"), case.text("nome")).joinToString(" "), case)
            }
        }
    }
}
