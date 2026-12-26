package com.myfamilypal.feature.menu.domain

// The family's shopping list as the screen sees it (capability lista-de-compras; QRY-GetShoppingList). Pure: the shape
// and what each change does to it, so the screen shows the change before the service answers. As the web's `shopping.ts`.

/** The measure of the food itself every recipe uses ("2 grandes"). */
data class ShoppingMeasure(val quantity: Double, val measureId: String, val measureName: String)

/** In g or mL ([liquid]), unrounded: rounding is only for display (RN-ALI-COMPRAS-006). */
data class ShoppingAmount(val value: Double, val liquid: Boolean = false, val measure: ShoppingMeasure? = null)

sealed interface ShoppingItem {
    val itemId: String

    /** When it was bought (ISO instant); null while it is to buy. */
    val checkedAt: String?
    val name: String

    /** A free text of the person (RN-ALI-COMPRAS-002). */
    data class Written(override val itemId: String, val text: String, override val checkedAt: String? = null) : ShoppingItem {
        override val name get() = text
    }

    /** A food of the approved menus. */
    data class FromMenu(
        override val itemId: String,
        val foodId: String,
        override val name: String,
        val amount: ShoppingAmount?,
        override val checkedAt: String? = null,
    ) : ShoppingItem
}

data class ShoppingList(
    /** `false` until the family's list exists: opening it asks the service to prepare it (RN-ALI-COMPRAS-003). */
    val ready: Boolean = true,
    val toBuy: List<ShoppingItem> = emptyList(),
    val checked: List<ShoppingItem> = emptyList(),
) {
    val isEmpty get() = toBuy.isEmpty() && checked.isEmpty()

    fun withAdded(items: List<ShoppingItem>) = copy(toBuy = toBuy + items)

    /** The text of the person: an item of the menu becomes a written one in the same place (RN-ALI-COMPRAS-008). */
    fun withText(itemId: String, text: String) = copy(toBuy = toBuy.map { if (it.itemId == itemId) ShoppingItem.Written(itemId, text) else it })

    /** Bought goes to the top of [checked], unchecked to the end of [toBuy] (RN-ALI-COMPRAS-010). */
    fun withChecked(itemId: String, bought: Boolean, at: String): ShoppingList {
        val item = (if (bought) toBuy else checked).firstOrNull { it.itemId == itemId } ?: return this
        val rest = without(itemId)
        return if (bought) rest.copy(checked = listOf(item.checkedAt(at)) + rest.checked) else rest.copy(toBuy = rest.toBuy + item.checkedAt(null))
    }

    fun without(itemId: String) = copy(toBuy = toBuy.filter { it.itemId != itemId }, checked = checked.filter { it.itemId != itemId })

    /** Moves an item to buy before another one, or to the end with `null` (RN-ALI-COMPRAS-011). */
    fun withMoved(itemId: String, beforeItemId: String?): ShoppingList {
        val item = toBuy.firstOrNull { it.itemId == itemId } ?: return this
        val rest = toBuy.filter { it.itemId != itemId }
        val at = if (beforeItemId == null) rest.size else rest.indexOfFirst { it.itemId == beforeItemId }
        return if (at < 0) this else copy(toBuy = rest.take(at) + item + rest.drop(at))
    }

    private fun ShoppingItem.checkedAt(at: String?): ShoppingItem = when (this) {
        is ShoppingItem.Written -> copy(checkedAt = at)
        is ShoppingItem.FromMenu -> copy(checkedAt = at)
    }

    companion object {
        /** Most items to buy (RN-ALI-COMPRAS-016) and characters of a written item (RN-ALI-COMPRAS-002). */
        const val MAX_TO_BUY = 300
        const val MAX_TEXT = 120
    }
}

/** The change of an item: its text, its place, or both. */
sealed interface ShoppingChange {
    data class Text(val text: String) : ShoppingChange

    /** Before [beforeItemId]; `null` is the end of the list. */
    data class Place(val beforeItemId: String?) : ShoppingChange
}

/** The last list the service gave, kept on the device to be read without a connection (RN-ALI-COMPRAS-015). */
data class ShoppingSnapshot(val familyId: String, val list: ShoppingList, /** Epoch ms. */ val savedAt: Long)

/** Port of the local storage (Room on Android, ADR-0038). */
interface ShoppingSnapshots {
    suspend fun read(): ShoppingSnapshot?
    suspend fun write(snapshot: ShoppingSnapshot)
    suspend fun clear()
}
