package com.myfamilypal.core.navigation

import androidx.compose.runtime.staticCompositionLocalOf

/**
 * Destinos que a variante do app mostra (ADR-0051, decisão 6). Em `dev` e `prod` só entra o que está implementado de
 * ponta a ponta, com serviço; o resto fica fora da navegação e dos atalhos até o adaptador HTTP existir. Na variante
 * `mock` (testes, capturas e Maestro) todos aparecem. Montado pelo `:app`, por variante.
 */
data class AvailableDestinations(val destinations: Set<MfpDestination>) {
    /** Na ordem padrão (RN-APP-NAV-001). */
    val ordered: List<MfpDestination> get() = MfpDestination.defaultOrder.filter { it in destinations }

    /** Rotas sem destino dono (entrada, convite, conta) sempre valem; as outras só se o destino estiver na variante. */
    fun allows(route: MfpRoute): Boolean = MfpDestination.of(route)?.let { it in destinations } ?: true

    companion object {
        val All = AvailableDestinations(MfpDestination.entries.toSet())
    }
}

/** Fornecido pelo `:app` em volta das telas; nos testes e previews, todos os destinos. */
val LocalAvailableDestinations = staticCompositionLocalOf { AvailableDestinations.All }
