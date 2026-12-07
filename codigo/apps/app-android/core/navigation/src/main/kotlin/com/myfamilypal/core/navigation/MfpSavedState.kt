package com.myfamilypal.core.navigation

import androidx.navigation3.runtime.NavKey
import androidx.savedstate.serialization.SavedStateConfiguration
import kotlinx.serialization.modules.SerializersModule
import kotlinx.serialization.modules.polymorphic
import kotlinx.serialization.modules.subclass

/**
 * Configuração para salvar/restaurar a pilha (rotação, processo morto): registra todas as rotas
 * como subtipos de [NavKey]. Ao criar uma rota nova em [MfpRoute], registre-a aqui também.
 */
val mfpSavedStateConfiguration = SavedStateConfiguration {
    serializersModule = SerializersModule {
        polymorphic(NavKey::class) {
            subclass(MfpRoute.Home::class)
            subclass(MfpRoute.Account::class)
            subclass(MfpRoute.Family::class)
            subclass(MfpRoute.Foods::class)
            subclass(MfpRoute.Recipes::class)
            subclass(MfpRoute.Menu::class)
            subclass(MfpRoute.Workouts::class)
            subclass(MfpRoute.Goals::class)
            subclass(MfpRoute.Assistant::class)
            subclass(MfpRoute.Invite::class)
        }
    }
}
