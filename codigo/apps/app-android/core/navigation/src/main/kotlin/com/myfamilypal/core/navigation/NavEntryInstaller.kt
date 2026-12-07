package com.myfamilypal.core.navigation

import androidx.navigation3.runtime.EntryProviderScope
import androidx.navigation3.runtime.NavKey

/**
 * Ponto de extensão da navegação: cada módulo `feature` contribui com UM instalador via multibinding Hilt
 * (`@Provides @IntoSet`) no seu pacote `di`; o `:app` coleta o `Set<NavEntryInstaller>` e monta o `NavDisplay`.
 */
fun interface NavEntryInstaller {
    fun install(scope: EntryProviderScope<NavKey>)
}
