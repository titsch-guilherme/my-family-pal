package com.myfamilypal.core.navigation

/** "Peça algo ao assistente…" of the Home opens the assistant with the focus on its field (RF-INI-RESUMO-005). Asked once, taken once. */
class AssistantField {
    private var isAsked = false

    fun ask() {
        isAsked = true
    }

    fun take(): Boolean = isAsked.also { isAsked = false }
}
