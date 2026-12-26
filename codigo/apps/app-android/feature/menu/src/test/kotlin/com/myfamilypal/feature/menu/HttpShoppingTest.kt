package com.myfamilypal.feature.menu

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.code
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.core.testing.ContractSchemas
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.menu.adapters.outbound.HttpMenuGateway
import com.myfamilypal.feature.menu.adapters.outbound.ShoppingSnapshotStore
import com.myfamilypal.feature.menu.domain.ShoppingAmount
import com.myfamilypal.feature.menu.domain.ShoppingChange
import com.myfamilypal.feature.menu.domain.ShoppingItem
import com.myfamilypal.feature.menu.domain.ShoppingMeasure
import com.myfamilypal.feature.menu.domain.ShoppingSnapshot
import com.myfamilypal.feature.menu.fake.FAKE_SHOPPING
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpMethod
import io.ktor.http.HttpStatusCode
import io.ktor.http.content.OutgoingContent
import io.ktor.http.headersOf
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.jsonObject
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** The shopping list over HTTP: command bodies against their JSON Schema, the read, and the copy on the device (RF-ALI-COMPRAS-001 to -007). */
class HttpShoppingTest {
    private val json = headersOf(HttpHeaders.ContentType, "application/json")
    private val bodies = mutableListOf<Pair<String, JsonObject>>()
    private val reads = mutableListOf<Map<String, String>>()
    private var refusal: String? = null
    private var version = 0

    private val engine = MockEngine { request ->
        val name = request.url.encodedPath.substringAfterLast('/')
        val refused = refusal
        when {
            request.method == HttpMethod.Post && refused != null ->
                respond("""{"title":"Refused","status":422,"code":"$refused"}""", HttpStatusCode.UnprocessableEntity, headersOf(HttpHeaders.ContentType, "application/problem+json"))
            request.method == HttpMethod.Post -> {
                bodies += name to Json.parseToJsonElement((request.body as OutgoingContent.ByteArrayContent).bytes().decodeToString()).jsonObject
                val result = if (name == "AddShoppingItems" || name == "ClearCheckedShoppingItems") ""","result":{"itemIds":["i-1","i-2"]}""" else ""
                respond("""{"commandId":"c-1","status":"accepted","aggregateId":"shopping/f-1","versions":[{"aggregateId":"shopping/f-1","version":${++version}}]$result}""", HttpStatusCode.OK, json)
            }
            else -> {
                reads += request.url.parameters.names().associateWith { request.url.parameters[it].orEmpty() }
                respond(
                    """{"ready":true,"toBuy":[
                    {"itemId":"i-1","kind":"written","text":"Leite"},
                    {"itemId":"i-2","kind":"menu","food":{"foodId":"cebola","name":"Cebola"},"amount":{"value":262.5,"unit":"g","measure":{"quantity":1.75,"measureId":"m-1","measureName":"large"}}},
                    {"itemId":"i-3","kind":"menu","food":{"foodId":"leite-de-coco","name":"Leite de coco"},"amount":{"value":350,"unit":"mL"}}],
                    "checked":[{"itemId":"i-4","kind":"written","text":"Ovos","checkedAt":"2026-12-12T15:00:00Z"}]}""",
                    HttpStatusCode.OK, json,
                )
            }
        }
    }

    private val gateway = HttpMenuGateway(
        ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider(), engine, timeZone = { "America/Sao_Paulo" })),
        ReadYourWrites(),
    )

    private fun <T> MfpResult<T>.ok(): T = assertIs<MfpResult.Success<T>>(this).value

    @Test
    fun `the commands follow their contracts`() = runTest {
        gateway.prepareShoppingList("f-1").ok()
        assertEquals(listOf("i-1", "i-2"), gateway.addShoppingItems("f-1", listOf("Leite", "Pão")).ok())
        gateway.updateShoppingItem("f-1", "i-1", ShoppingChange.Text("Leite 2 L")).ok()
        gateway.updateShoppingItem("f-1", "i-1", ShoppingChange.Place("i-2")).ok()
        gateway.updateShoppingItem("f-1", "i-1", ShoppingChange.Place(null)).ok()
        gateway.setShoppingItemsChecked("f-1", listOf("i-1"), true).ok()
        gateway.removeShoppingItem("f-1", "i-1").ok()
        assertEquals(listOf("i-1", "i-2"), gateway.clearCheckedShoppingItems("f-1").ok())
        gateway.restoreShoppingItems("f-1", listOf("i-1")).ok()
        assertEquals(9, bodies.size)
        for ((name, body) in bodies) {
            val errors = ContractSchemas.commandErrors("nutrition", name, body)
            assertTrue(errors.isEmpty(), "$name body $body breaks the contract: $errors")
        }
        // The end of the list is an explicit null; a change of text says nothing of the place.
        val (text, before, end) = bodies.filter { it.first == "UpdateShoppingItem" }.map { it.second }
        assertNull(text["beforeItemId"])
        assertEquals("\"i-2\"", before["beforeItemId"].toString())
        assertEquals(JsonNull, end["beforeItemId"])
        assertNull(end["text"])
    }

    @Test
    fun `the list is read with what this run wrote, once`() = runTest {
        gateway.setShoppingItemsChecked("f-1", listOf("i-4"), true).ok()
        val list = gateway.getShoppingList("f-1").ok()
        assertEquals(ShoppingItem.Written("i-1", "Leite"), list.toBuy[0])
        assertEquals(ShoppingItem.FromMenu("i-2", "cebola", "Cebola", ShoppingAmount(262.5, measure = ShoppingMeasure(1.75, "m-1", "large"))), list.toBuy[1])
        assertEquals(ShoppingAmount(350.0, liquid = true), assertIs<ShoppingItem.FromMenu>(list.toBuy[2]).amount)
        assertEquals("2026-12-12T15:00:00Z", list.checked.single().checkedAt)
        gateway.getShoppingList("f-1").ok()
        assertEquals(listOf(mapOf("familyId" to "f-1", "versions" to "shopping/f-1:1"), mapOf("familyId" to "f-1")), reads)
    }

    @Test
    fun `a refused command keeps the code of the service`() = runTest {
        refusal = "shopping-list-full"
        assertEquals("shopping-list-full", assertIs<MfpResult.Failure>(gateway.addShoppingItems("f-1", listOf("Leite"))).error.code)
    }

    @Test
    fun `the copy on the device comes back as it was, and a broken one is ignored`() = runTest {
        val map = mutableMapOf<String, String>()
        val store = ShoppingSnapshotStore(
            object : LocalCache {
                override suspend fun get(key: String) = map[key]
                override suspend fun put(key: String, json: String) { map[key] = json }
                override suspend fun clear() = map.clear()
                override suspend fun clearExcept(keep: Set<String>) { map.keys.retainAll(keep) }
            },
        )
        assertNull(store.read())
        val snapshot = ShoppingSnapshot("f-1", FAKE_SHOPPING, 1_000)
        store.write(snapshot)
        assertEquals(snapshot, store.read())
        store.clear()
        assertNull(store.read())
        assertEquals(false, map.values.any { "f-1" in it })
        map.keys.toList().forEach { map[it] = "{" }
        assertNull(store.read())
    }
}
