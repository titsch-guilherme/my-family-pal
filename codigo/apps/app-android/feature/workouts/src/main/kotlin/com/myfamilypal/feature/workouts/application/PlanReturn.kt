package com.myfamilypal.feature.workouts.application

import java.util.WeakHashMap

/** What the plans screen leaves for Treinos, which opens again right after: a plan just archived, or a free workout to open. */
sealed interface PlanReturn {
    val memberId: String

    data class Archived(override val memberId: String, val planName: String) : PlanReturn
    data class Open(override val memberId: String, val workoutId: String) : PlanReturn
}

/** Kept per store, as [ChangedFromLibrary]; taken once. */
internal object PlanReturns {
    private val last = WeakHashMap<Any, PlanReturn>()

    @Synchronized fun record(store: Any, value: PlanReturn) { last[store] = value }

    @Synchronized fun take(store: Any, memberId: String): PlanReturn? = last.remove(store)?.takeIf { it.memberId == memberId }
}
