package com.myfamilypal.feature.menu.application

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.code
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.ShoppingChange
import com.myfamilypal.feature.menu.domain.ShoppingSnapshot
import com.myfamilypal.feature.menu.domain.ShoppingSnapshots
import java.time.Instant

/** Use cases of the shopping list (RF-ALI-COMPRAS-001 to -007) over the [MenuGateway] port and the copy on the device. */
class ShoppingUseCases(private val gateway: MenuGateway, private val snapshots: ShoppingSnapshots, private val clock: () -> Long = System::currentTimeMillis) {
    fun now(): String = Instant.ofEpochMilli(clock()).toString()

    /** What the device has of the last read (RF-ALI-COMPRAS-001 C05). */
    suspend fun stored(): ShoppingSnapshot? = snapshots.read()

    /**
     * Reads the list of the member's family; one that does not exist yet is prepared first (RN-ALI-COMPRAS-003). The copy
     * on the device leaves with the family it is of: without a connection, it would show again.
     */
    suspend fun read(): MfpResult<ShoppingSnapshot> {
        val context = when (val r = gateway.getContext()) {
            is MfpResult.Success -> r.value ?: return MfpResult.Failure(MfpError.NotFound("family-not-found")).also { snapshots.clear() }
            is MfpResult.Failure -> return r.also { if (it.error.code in LEFT) snapshots.clear() }
        }
        return readList(context).also { r ->
            if (r is MfpResult.Failure && (r.error.code in LEFT || stored()?.familyId != context.familyId)) snapshots.clear()
        }
    }

    private suspend fun readList(context: MenuContext): MfpResult<ShoppingSnapshot> {
        var read = gateway.getShoppingList(context.familyId)
        if (read is MfpResult.Success && !read.value.ready) {
            val prepared = gateway.prepareShoppingList(context.familyId)
            if (prepared is MfpResult.Failure) return prepared
            read = gateway.getShoppingList(context.familyId)
        }
        return when (read) {
            is MfpResult.Success -> MfpResult.Success(ShoppingSnapshot(context.familyId, read.value, clock()).also { snapshots.write(it) })
            is MfpResult.Failure -> read
        }
    }

    suspend fun add(familyId: String, text: String) = gateway.addShoppingItems(familyId, listOf(text))
    suspend fun change(familyId: String, itemId: String, change: ShoppingChange) = gateway.updateShoppingItem(familyId, itemId, change)
    suspend fun check(familyId: String, itemId: String, checked: Boolean) = gateway.setShoppingItemsChecked(familyId, listOf(itemId), checked)
    suspend fun remove(familyId: String, itemId: String) = gateway.removeShoppingItem(familyId, itemId)
    suspend fun clear(familyId: String) = gateway.clearCheckedShoppingItems(familyId)
    suspend fun restore(familyId: String, itemIds: List<String>) = gateway.restoreShoppingItems(familyId, itemIds)

    private companion object {
        /** What identity and nutrition answer to a person who is no longer in the family. */
        val LEFT = setOf("family-not-found", "not-a-family-member")
    }
}
