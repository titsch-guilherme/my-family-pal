package com.myfamilypal.core.navigation

import androidx.compose.runtime.staticCompositionLocalOf

/** O que uma tela de `feature` pode pedir ao shell: navegar para uma rota (de qualquer domínio) ou voltar. */
interface MfpNavigator {
    fun navigate(route: MfpRoute)
    fun back()

    /** Troca a tela atual (fluxos de entrada: depois de criar a família, não se volta para "Criar"). */
    fun replace(route: MfpRoute) {
        back()
        navigate(route)
    }

    /** Recomeça a pilha numa rota (após login, logout ou trocar de família). */
    fun reset(route: MfpRoute) = replace(route)
}

object NoOpNavigator : MfpNavigator {
    override fun navigate(route: MfpRoute) = Unit
    override fun back() = Unit
}

/** Fornecido pelo `:app`. Em previews/testes de UI o padrão é um navegador que não faz nada. */
val LocalMfpNavigator = staticCompositionLocalOf<MfpNavigator> { NoOpNavigator }
