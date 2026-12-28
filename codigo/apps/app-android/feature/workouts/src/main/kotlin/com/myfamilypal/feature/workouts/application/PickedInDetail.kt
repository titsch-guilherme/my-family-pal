package com.myfamilypal.feature.workouts.application

import java.util.WeakHashMap

/**
 * The exercise chosen with "Adicionar ao treino" in the detail, for the library that opens again right after: it comes back
 * marked, with the others chosen before, and "Adicionar 2 ao Dia 3" writes them all at once (FL-SAU-EXERCICIO-01 A1).
 *
 * Kept per store, as [ChangedFromLibrary]; taken once.
 */
internal object PickedInDetail {
    private val last = WeakHashMap<Any, String>()

    @Synchronized fun record(store: Any, exerciseId: String) { last[store] = exerciseId }

    @Synchronized fun take(store: Any): String? = last.remove(store)
}
