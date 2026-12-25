package com.myfamilypal.feature.menu.adapters.outbound

import com.myfamilypal.core.contracts.ShoppingAmountDto
import com.myfamilypal.core.contracts.ShoppingFoodDto
import com.myfamilypal.core.contracts.ShoppingItemDto
import com.myfamilypal.core.contracts.ShoppingListDto
import com.myfamilypal.core.contracts.ShoppingMeasureDto
import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.feature.menu.domain.ShoppingAmount
import com.myfamilypal.feature.menu.domain.ShoppingItem
import com.myfamilypal.feature.menu.domain.ShoppingList
import com.myfamilypal.feature.menu.domain.ShoppingMeasure
import com.myfamilypal.feature.menu.domain.ShoppingSnapshot
import com.myfamilypal.feature.menu.domain.ShoppingSnapshots
import javax.inject.Inject
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/**
 * The last shopping list read, stored on the device (Room through [LocalCache], ADR-0038) to be seen in the shop without
 * a connection (RN-ALI-COMPRAS-015). Deleted with the rest of the cache when the session ends or another account signs in.
 */
class ShoppingSnapshotStore @Inject constructor(private val cache: LocalCache) : ShoppingSnapshots {
    override suspend fun read(): ShoppingSnapshot? = runCatching {
        cache.get(KEY)?.ifEmpty { null }?.let { json.decodeFromString(Stored.serializer(), it) }?.let { ShoppingSnapshot(it.familyId, it.list.toDomain(), it.savedAt) }
    }.getOrNull()

    override suspend fun write(snapshot: ShoppingSnapshot) =
        cache.put(KEY, json.encodeToString(Stored.serializer(), Stored(snapshot.familyId, snapshot.list.toDto(), snapshot.savedAt)))

    /** The cache deletes everything or nothing, so the copy is emptied. */
    override suspend fun clear() = cache.put(KEY, "")

    @Serializable
    private data class Stored(val familyId: String, val list: ShoppingListDto, val savedAt: Long)

    private companion object {
        const val KEY = "shopping.snapshot.v1"
        val json = Json { ignoreUnknownKeys = true }
    }
}

internal fun ShoppingListDto.toDomain() = ShoppingList(ready, toBuy.map { it.toDomain() }, checked.map { it.toDomain() })

private fun ShoppingItemDto.toDomain(): ShoppingItem {
    val food = food
    return if (kind == "menu" && food != null) {
        ShoppingItem.FromMenu(itemId, food.foodId, food.name, amount?.let { a -> ShoppingAmount(a.value, a.unit == "mL", a.measure?.let { ShoppingMeasure(it.quantity, it.measureId, it.measureName) }) }, checkedAt)
    } else {
        ShoppingItem.Written(itemId, text.orEmpty(), checkedAt)
    }
}

private fun ShoppingList.toDto() = ShoppingListDto(ready, toBuy.map { it.toDto() }, checked.map { it.toDto() })

private fun ShoppingItem.toDto() = when (this) {
    is ShoppingItem.Written -> ShoppingItemDto(itemId, "written", text = text, checkedAt = checkedAt)
    is ShoppingItem.FromMenu -> ShoppingItemDto(
        itemId, "menu", food = ShoppingFoodDto(foodId, name),
        amount = amount?.let { a -> ShoppingAmountDto(a.value, if (a.liquid) "mL" else "g", a.measure?.let { ShoppingMeasureDto(it.quantity, it.measureId, it.measureName) }) },
        checkedAt = checkedAt,
    )
}
