package com.myfamilypal.app.session

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.menu.domain.ShoppingSnapshots

/**
 * Leaving the family, also by accepting the invite of another one, deletes the copy of its shopping list on the device
 * (RN-APP-DADOS-001): kept, it would still open without a connection (RN-ALI-COMPRAS-015). Someone removed by another person loses it on the next read, in
 * `ShoppingUseCases`.
 */
class ForgettingFamilyGateway(private val family: FamilyGateway, private val shopping: ShoppingSnapshots) : FamilyGateway by family {
    override suspend fun leaveFamily(familyId: String): MfpResult<Unit> =
        family.leaveFamily(familyId).also { if (it is MfpResult.Success) shopping.clear() }

    override suspend fun acceptInvite(token: String, leaveCurrentFamily: Boolean): MfpResult<Unit> =
        family.acceptInvite(token, leaveCurrentFamily).also { if (it is MfpResult.Success) shopping.clear() }
}
