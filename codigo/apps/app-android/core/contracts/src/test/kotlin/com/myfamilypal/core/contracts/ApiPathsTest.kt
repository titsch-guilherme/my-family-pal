package com.myfamilypal.core.contracts

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class ApiPathsTest {
    @Test
    fun `query path segue o contrato CQRS`() {
        assertEquals("/api/family/v1/queries/ListFamilyMembers", FamilyContracts.listFamilyMembersPath)
    }

    @Test
    fun `command path e deteccao de command`() {
        val path = ApiPaths.command(ServiceSlug.Nutrition, 1, "CreateRecipe")
        assertEquals("/api/nutrition/v1/commands/CreateRecipe", path)
        assertTrue(ApiPaths.isCommandPath(path))
        assertFalse(ApiPaths.isCommandPath(FamilyContracts.listFamilyMembersPath))
    }

    @Test
    fun `the assistant answers apart from the api, with the time zone of the device`() {
        val path = ApiPaths.agentCommand(1, "SendMessage")
        assertEquals("/agent/v1/commands/SendMessage", path)
        assertEquals("/agent/v1/queries/GetAssistantStart", ApiPaths.agentQuery(1, "GetAssistantStart"))
        assertTrue(ApiPaths.isCommandPath(path))
        assertTrue(ApiPaths.isAgentPath(path))
        assertTrue(ApiPaths.carriesTimeZone(path))
        assertFalse(ApiPaths.isAgentPath(FamilyContracts.listFamilyMembersPath))
    }
}
