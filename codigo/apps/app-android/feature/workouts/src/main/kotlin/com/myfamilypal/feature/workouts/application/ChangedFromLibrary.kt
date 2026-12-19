package com.myfamilypal.feature.workouts.application

import com.myfamilypal.feature.workouts.domain.Workout
import java.util.WeakHashMap

/**
 * The workout as a command from the library left it ("Trocar", "Adicionar ao Dia"), for the plan screen that opens again
 * right after. The read side catches up a moment after the command, and the plan read before that still showed the
 * exercise of before (DIV-228 on the plan itself; the same on the swap and add from the library, found by the E2E journey
 * Android 03/06). The plan takes it once, shows it and reads again until the service has it too.
 *
 * Kept per store (the app has one), so screens over another store, as in the tests, never see it.
 */
internal object ChangedFromLibrary {
    private val last = WeakHashMap<Any, Workout>()

    @Synchronized fun record(store: Any, workout: Workout) { last[store] = workout }

    /** The workout changed from the library for [memberId], once; `null` when there is none. */
    @Synchronized fun take(store: Any, memberId: String): Workout? = last[store]?.takeIf { it.memberId == memberId }?.also { last.remove(store) }
}
