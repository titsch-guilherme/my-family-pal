package com.myfamilypal.feature.assistant.domain

import java.time.Instant

/** One conversation of the list, which only its person sees (RF-IA-CONVERSA-009). */
data class ConversationSummary(val conversationId: String, val title: String, val updatedAt: Instant)

/** What the assistant did, tried or was refused on behalf of the person (RF-IA-LIMITES-013). */
data class AssistantAction(
    val actionId: String,
    val occurredAt: Instant,
    /** Built by the service, without health values. */
    val summary: String,
    val outcome: ActionResult,
    val isConfirmed: Boolean = false,
    /** Whom it was about, when not the person. */
    val targetName: String? = null,
    /** Who asked, when not the person. */
    val requestedBy: String? = null,
    /** The AI app that asked, over MCP (RF-IA-MCP-006). */
    val client: String? = null,
    val isUndone: Boolean = false,
)

enum class ActionResult { Done, Declined, Failed, Cancelled }
