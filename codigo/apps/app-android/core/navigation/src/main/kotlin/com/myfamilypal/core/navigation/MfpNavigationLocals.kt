package com.myfamilypal.core.navigation

import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.staticCompositionLocalOf
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

/** Seções do destino atual para o seletor no topo da tela raiz (RN-APP-NAV-008): rótulos no idioma da UI. */
data class DestinationSections(
    /** Nome acessível do seletor ("Seções de saúde"). */
    val label: String,
    val items: List<Item>,
) {
    data class Item(val label: String, val route: MfpRoute, val selected: Boolean)
}

/** Fornecido pelo `:app` em volta das telas; `null` fora de um destino com seções (e em previews). */
val LocalDestinationSections = compositionLocalOf<DestinationSections?> { null }

/**
 * Aumenta quando o membro toca no destino atual já na tela raiz (APP-P-01): a tela rola até o topo, ex.:
 * `LaunchedEffect(LocalDestinationReselections.current) { if (it > 0) listState.animateScrollToItem(0) }`.
 */
val LocalDestinationReselections = compositionLocalOf { 0 }

/** Selo de atenção num destino (RF-APP-NAV-006): número de itens que falharam e exigem ação + texto do leitor de tela. */
data class DestinationBadge(val count: Int, val label: String)

/**
 * Selos publicados pelos módulos donos e lidos pelo `:app` (RN-APP-NAV-007). O texto diz o que falhou, nunca de quem.
 * `null` apaga (resolvido).
 */
object MfpDestinationBadges {
    private val state = MutableStateFlow<Map<MfpDestination, DestinationBadge>>(emptyMap())
    val badges: StateFlow<Map<MfpDestination, DestinationBadge>> = state.asStateFlow()

    fun publish(destination: MfpDestination, badge: DestinationBadge?) {
        state.update { if (badge == null || badge.count <= 0) it - destination else it + (destination to badge) }
    }
}

/** Ordem dos destinos escolhida pelo membro (RF-APP-NAV-010), guardada pelo `:app`. */
interface NavigationOrderStore {
    val order: StateFlow<List<String>?>
    suspend fun save(order: List<String>?)
}

/**
 * A ordem é de cada membro (RN-APP-NAV-013): enquanto ela fica só no aparelho (sem o endpoint de preferências do membro),
 * a sessão encerrada apaga a ordem, para quem entrar depois no mesmo aparelho não herdar a de outro membro (DEC-034).
 */
suspend fun NavigationOrderStore.onSessionChange(signedIn: Boolean) {
    if (!signedIn && order.value != null) save(null)
}

val LocalNavigationOrderStore = staticCompositionLocalOf<NavigationOrderStore?> { null }
