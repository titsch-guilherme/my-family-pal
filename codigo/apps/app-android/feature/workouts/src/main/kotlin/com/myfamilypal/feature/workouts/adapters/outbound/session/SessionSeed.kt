package com.myfamilypal.feature.workouts.adapters.outbound.session

import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.PULLOVER
import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.LoggedSet
import java.time.LocalDate

/**
 * The data of ExecucaoTreino and ResumoTreino on top of the family store (DEC-005): "Puxar 1" as the execution
 * prototype has it (Barra fixa, Remada curvada, Remada unilateral, Pullover com halter, Puxada na polia and the Rosca
 * direta + Tríceps corda superset), the Pullover with a pair of dumbbells (RF-SAU-EXECUCAO-007 C04 and the prototype),
 * the note of 2 December and the past sessions of the pull-up and the barbell curl.
 */
object SessionSeed {
    const val PULL_UP = "pull-up"
    const val BENT_ROW = "barbell-bent-over-row"
    const val ONE_ARM_ROW = "one-arm-dumbbell-row"
    const val PULLDOWN = "lat-pulldown"
    const val CURL = "barbell-curl"
    const val ROPE = "triceps-rope-pushdown"
    const val LAST_NOTE = "banco no furo 3; segurar 1 s embaixo."

    fun apply(store: FakeHealthStore): FakeHealthStore = store.apply {
        val pull1 = workouts[PULL1] ?: return@apply
        val pullover = item(PULLOVER, 12 to null, 12 to null, 12 to null, rest = 60).copy(equipment = Equipment.DUMBBELL_PAIR)
        workouts[PULL1] = pull1.copy(
            exercises = listOf(
                item(PULL_UP, 6 to null, 5 to null, 5 to null, 5 to null, rest = 120),
                item(BENT_ROW, 10 to 50.0, 10 to 50.0, 10 to 50.0, 10 to 50.0),
                item(ONE_ARM_ROW, 12 to 24.0, 12 to 24.0, 12 to 24.0),
                pullover,
                item(PULLDOWN, 10 to 50.0, 10 to 50.0, 10 to 50.0, 10 to 50.0),
                item(CURL, 12 to 25.0, 10 to 25.0, 10 to 25.0, rest = 60, group = 1),
                item(ROPE, 12 to 18.0, 12 to 18.0, 12 to 18.0, group = 1),
            ),
        )
        history[GUILHERME to PULLOVER]?.replaceAll { if (it.sessionId == "s-6") it.copy(note = LAST_NOTE) else it }
        history.getOrPut(GUILHERME to PULL_UP) { mutableListOf() } += ExerciseSession("s-pu-1", LocalDate.of(2026, 12, 2), "Puxar 1", listOf(LoggedSet(6), LoggedSet(5), LoggedSet(5), LoggedSet(5)))
        history.getOrPut(GUILHERME to CURL) { mutableListOf() }.apply {
            add(ExerciseSession("s-cu-1", LocalDate.of(2026, 11, 20), "Puxar 1", listOf(LoggedSet(12, 25.0), LoggedSet(12, 25.0), LoggedSet(10, 25.0))))
            add(ExerciseSession("s-cu-2", LocalDate.of(2026, 12, 2), "Puxar 1", listOf(LoggedSet(6, 27.5), LoggedSet(6, 27.5), LoggedSet(6, 27.5))))
        }
    }
}
