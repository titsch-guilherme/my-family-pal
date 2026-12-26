package com.myfamilypal.app.session

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.menu.adapters.outbound.ShoppingSnapshotStore
import com.myfamilypal.feature.menu.domain.ShoppingItem
import com.myfamilypal.feature.menu.domain.ShoppingList
import com.myfamilypal.feature.menu.domain.ShoppingSnapshot
import kotlinx.coroutines.test.runTest
import java.lang.reflect.Proxy
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

/** RF-ALI-COMPRAS-001 / RN-APP-DADOS-001: the copy of the shopping list leaves the device with the person who leaves the family. */
class ForgettingFamilyGatewayTest {
    private val cache = object : LocalCache {
        val map = mutableMapOf<String, String>()
        override suspend fun get(key: String) = map[key]
        override suspend fun put(key: String, json: String) { map[key] = json }
        override suspend fun clear() = map.clear()
        override suspend fun clearExcept(keep: Set<String>) { map.keys.retainAll(keep) }
    }
    private val shopping = ShoppingSnapshotStore(cache)
    private val saved = ShoppingSnapshot("f-1", ShoppingList(true, listOf(ShoppingItem.Written("i-1", "Leite 2 L", null)), emptyList()), 1L)

    /** The service answers [answer] to leaving and to accepting an invite; nothing else is called. */
    private fun gateway(answer: MfpResult<Unit>): FamilyGateway {
        val none = Proxy.newProxyInstance(javaClass.classLoader, arrayOf(FamilyGateway::class.java)) { _, method, _ -> error("unexpected ${method.name}") } as FamilyGateway
        return ForgettingFamilyGateway(object : FamilyGateway by none {
            override suspend fun leaveFamily(familyId: String) = answer
            override suspend fun acceptInvite(token: String, leaveCurrentFamily: Boolean) = answer
        }, shopping)
    }

    @Test
    fun `(RF-ALI-COMPRAS-001) C05 leaving the family deletes the copy, which no longer opens without a connection`() = runTest {
        shopping.write(saved)
        assertEquals(MfpResult.Success(Unit), gateway(MfpResult.Success(Unit)).leaveFamily("f-1"))
        assertNull(shopping.read())
    }

    @Test
    fun `(RF-ALI-COMPRAS-001) C05 a refused leave keeps the copy`() = runTest {
        shopping.write(saved)
        gateway(MfpResult.Failure(MfpError.Forbidden("last-admin"))).leaveFamily("f-1")
        assertEquals(saved, shopping.read())
    }

    @Test
    fun `(RF-ALI-COMPRAS-001) C05 going to another family by its invite deletes the copy, and a refused invite keeps it`() = runTest {
        shopping.write(saved)
        gateway(MfpResult.Failure(MfpError.Forbidden("last-admin"))).acceptInvite("t-1", leaveCurrentFamily = true)
        assertEquals(saved, shopping.read())
        gateway(MfpResult.Success(Unit)).acceptInvite("t-1", leaveCurrentFamily = true)
        assertNull(shopping.read())
    }
}
