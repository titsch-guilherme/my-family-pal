package com.myfamilypal.core.navigation

import androidx.navigation3.runtime.NavKey
import kotlinx.serialization.Serializable

/**
 * Contrato de rotas entre módulos. Cada `feature` registra a tela do seu destino em
 * [NavEntryInstaller]; quem quer navegar para outro domínio usa só estas rotas, nunca a classe do outro módulo.
 *
 * `sealed` + `@Serializable` permite salvar/restaurar a pilha (processo morto, rotação).
 */
@Serializable
sealed interface MfpRoute : NavKey {
    @Serializable data object Home : MfpRoute
    @Serializable data object Account : MfpRoute
    @Serializable data object Family : MfpRoute
    @Serializable data object Foods : MfpRoute
    @Serializable data object Recipes : MfpRoute
    @Serializable data object Menu : MfpRoute
    @Serializable data object Workouts : MfpRoute
    @Serializable data object Goals : MfpRoute
    @Serializable data object Assistant : MfpRoute

    /** Aceitar convite (deep link `https://my-family-pal.com/invite/{token}`, ADR-0023). */
    @Serializable data class Invite(val token: String) : MfpRoute
}
