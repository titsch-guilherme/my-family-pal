package com.myfamilypal.feature.workouts.sessao

import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.domain.session.SaveOptions
import com.myfamilypal.feature.workouts.domain.session.SessionChanges
import com.myfamilypal.feature.workouts.domain.session.SessionOrigin
import com.myfamilypal.feature.workouts.domain.session.SessionRules
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue
import org.junit.Rule
import com.myfamilypal.feature.workouts.fake.SessionSeed
import com.myfamilypal.feature.workouts.PortugueseRule

/** RF-SAU-EXECUCAO-005: move around and change exercises on the spot (ExecucaoTreino · menu). */
class RfSauExecucao005Test {
    @get:Rule val portuguese = PortugueseRule()
    @Test
    fun `(RF-SAU-EXECUCAO-005) C01 Ir para outro exercício`() = runTest {
        val w = SessionWorld()
        var s = w.sessions.log(w.start(PULL1), 0, 0)
        s = w.sessions.goTo(s, 3) // the fourth segment
        assertEquals(3, s.current)
        assertTrue(w.reload(s).exercises[0].sets[0].done, "what was in progress is kept")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C02 Trocar na hora`() = runTest {
        val w = SessionWorld()
        val s = w.sessions.swap(w.start(PULL1), 1, w.store.exercise("one-arm-dumbbell-row")!!)
        assertEquals("Remada unilateral com halter", s.exercises[1].item.name)
        assertEquals("Remada curvada com barra", s.exercises[1].swappedFrom)
        assertEquals("barbell-bent-over-row", w.store.workouts.getValue(PULL1).exercises[1].exerciseId, "the workout does not change")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C09 Trocar com séries já feitas`() = runTest {
        val w = SessionWorld()
        val logged = w.sessions.log(w.start(PULL1), 1, 0)
        val before = logged.exercises[1]

        val s = w.sessions.swap(logged, 1, w.store.exercise("plank")!!)
        val (old, new) = s.exercises.slice(1..2)
        assertEquals(before.sets.take(1), old.sets, "the exercise before stays with what was done, and only that")
        assertEquals(before.item, old.item)
        assertTrue(old.finished && !old.skipped, "and counts as done")
        assertEquals("plank", new.item.exerciseId, "the new one enters right after")
        assertEquals(before.sets.size - 1, new.sets.size, "with the sets missing")
        assertTrue(new.sets.all { !it.done && it.reps == null && it.durationSeconds == 60 }, "to do, in seconds")
        assertEquals(before.item.name, new.swappedFrom)
        assertEquals(2, s.current, "and it is the one open")
        assertEquals(logged.exercises.drop(2), s.exercises.drop(3), "the others keep their order")
        assertEquals(s.exercises.map { it.item.id }.distinct().size, s.exercises.size)
        val rest = s.rest!!
        assertEquals(2 to 0, rest.exerciseIndex to rest.setIndex, "the rest leads to the first set of the new one")
        val reloaded = w.reload(s).exercises
        assertEquals(s.exercises.map { it.place }, reloaded.map { it.place }, "it survives the app being closed")
        assertEquals(old.place, reloaded[2].place)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C09 vale o mesmo entre exercícios da mesma medida`() = runTest {
        val w = SessionWorld()
        val logged = w.sessions.log(w.start(PULL1), 1, 0)
        val reps = w.sessions.swap(logged, 1, w.store.exercise("one-arm-dumbbell-row")!!)
        assertEquals(listOf(1, 0), reps.exercises.slice(1..2).map { it.doneSets })
        assertEquals("Remada unilateral com halter", reps.exercises[2].item.name)

        // Both by time: from the plank already started to another one.
        val other = SessionWorld()
        var timed = other.sessions.swap(other.start(PULL1), 1, other.store.exercise("plank")!!)
        assertEquals("plank", timed.exercises[1].item.exerciseId, "with no set done it only takes the place")
        val size = timed.exercises.size
        timed = other.sessions.swap(other.sessions.log(timed, 1, 0), 1, other.store.exercise("straight-arm-plank")!!)
        assertEquals(size + 1, timed.exercises.size)
        assertTrue(timed.exercises[1].sets.single().done)
        assertTrue(timed.exercises[2].sets.all { !it.done && it.durationSeconds != null })
        assertEquals("Remada curvada com barra" to "barbell-bent-over-row", timed.exercises[2].swappedFrom to timed.exercises[2].swappedFromId, "the workout has the first one")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C09 em superset, o novo fica no mesmo grupo`() {
        val w = SessionWorld()
        runTest {
            var s = w.start(PULL1)
            s = w.sessions.log(w.sessions.log(w.sessions.toggleSuperset(s, 1), 1, 0), 2, 0)
            assertEquals(1 to 2, s.rest!!.exerciseIndex to s.rest!!.from, "the round is over: back to the first")
            s = w.sessions.swap(s, 1, w.store.exercise("plank")!!)
            assertEquals(listOf(1, 2, 3), SessionRules.blockOf(s, 1))
            assertEquals(2 to 3, s.rest!!.exerciseIndex to s.rest!!.from, "the rest leads to the new one, and its partner is one place further")
        }
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C12 Exercício trocado que ficou na sessão`() = runTest {
        val w = SessionWorld()
        var s = w.sessions.log(w.sessions.toggleSuperset(w.start(PULL1), 1), 1, 0)
        val before = SessionRules.supersetRest(s, SessionRules.blockOf(s, 1))
        s = w.sessions.swap(s, 1, w.store.exercise("plank")!!)
        assertTrue(SessionRules.replaced(s.exercises, 1) && !SessionRules.replaced(s.exercises, 2))
        assertEquals(before, SessionRules.supersetRest(s, SessionRules.blockOf(s, 2)), "the rest of the round is still of two")
        assertEquals(s.exercises, w.sessions.addSet(s, 1).exercises)
        assertEquals(s.exercises, w.sessions.swap(s, 1, w.store.exercise("face-pull")!!).exercises)
        assertEquals(s.exercises, w.sessions.skip(s, 1).exercises)
        assertFalse(SessionRules.canLinkSuperset(s, 1))
        // An exercise added after the one replaced enters after the one that took its place.
        val added = w.sessions.addAfter(s, 1, w.store.exercise("face-pull")!!)
        assertEquals("face-pull", w.reload(s).exercises[3].item.exerciseId, added.name)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C11 Voltar ao exercício trocado`() = runTest {
        val w = SessionWorld()
        val logged = w.sessions.log(w.start(PULL1), 1, 0)
        val row = w.store.exercise("barbell-bent-over-row")!!
        val swapped = w.sessions.swap(logged, 1, w.store.exercise("plank")!!)
        assertFalse(row.id in SessionRules.notOffered(swapped, swap = true), "it can be chosen again")
        assertTrue(row.id in SessionRules.notOffered(swapped, swap = false))
        val back = w.sessions.swap(swapped, 2, row)
        assertEquals(logged.exercises, back.exercises, "as if it had not been swapped")
        assertEquals(1, back.current)
        assertEquals(logged.rest!!.exerciseIndex to logged.rest!!.setIndex, back.rest!!.exerciseIndex to back.rest!!.setIndex)
        assertFalse(SessionChanges.of(back).any)

        // With a set done in the new one, each keeps its own.
        val three = w.sessions.swap(w.sessions.log(swapped, 2, 0), 2, row)
        assertEquals(listOf("barbell-bent-over-row", "plank", "barbell-bent-over-row"), three.exercises.slice(1..3).map { it.item.exerciseId })

        assertTrue(row.id in SessionRules.notOffered(w.sessions.log(swapped, 2, 0), swap = true))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C10 Trocar com todas as séries feitas`() = runTest {
        val w = SessionWorld()
        val all = w.logAll(w.start(PULL1), 1)
        val extra = w.sessions.swap(all, 1, w.store.exercise("plank")!!)
        assertEquals(all.exercises[1].sets, extra.exercises[1].sets, "every set stays")
        assertEquals(1, extra.exercises[2].sets.size)
        assertFalse(extra.exercises[2].sets.single().done)
        // Swapped back, the extra one leaves with the new exercise.
        assertEquals(all.exercises, w.sessions.swap(extra, 2, w.store.exercise("barbell-bent-over-row")!!).exercises)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C09 as séries mudadas no dia não mudam as do treino no novo`() = runTest {
        val w = SessionWorld()
        val before = w.store.workouts.getValue(PULL1).exercises
        var s = w.sessions.addSet(w.sessions.log(w.start(PULL1), 1, 0), 1)
        s = w.sessions.addSet(w.sessions.swap(s, 1, w.store.exercise("plank")!!), 2)
        assertFalse(SessionChanges.of(s).other)
        val updated = SessionRules.updatedExercises(s, before, SaveOptions(updateWorkout = true))
        assertEquals("plank" to before[1].sets.size, updated[1].exerciseId to updated[1].sets.size)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C09 ao atualizar o treino, o novo toma o lugar do antigo`() = runTest {
        val w = SessionWorld()
        val before = w.store.workouts.getValue(PULL1).exercises
        var s = w.sessions.swap(w.sessions.log(w.start(PULL1), 1, 0), 1, w.store.exercise("plank")!!)
        assertEquals(listOf(SessionChanges.Swap("Remada curvada com barra", s.exercises[2].item.name)), SessionChanges.of(s).swaps)
        assertFalse(SessionChanges.of(s).other)
        // Skipped, it gives the place back (DEC-566).
        val skipped = w.sessions.skip(s, 2)
        assertFalse(SessionChanges.of(skipped).any)
        val updated = SessionRules.updatedExercises(skipped, before, SaveOptions(updateWorkout = true))
        assertEquals(before.map { it.exerciseId to it.sets.size }, updated.map { it.exerciseId to it.sets.size })

        s = w.logAll(s, 2)
        w.sessions.save(s, SaveOptions(updateWorkout = true)).ok()
        val after = w.store.workouts.getValue(PULL1).exercises
        assertEquals(before.map { it.id }, after.map { it.id })
        assertEquals("plank", after[1].exerciseId)
        assertEquals(before[1].sets.size, after[1].sets.size, "the number of sets the workout had")
        assertTrue(after[1].sets.all { it.durationSeconds != null })
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C02 trocar de volta antes da primeira série desfaz a troca`() = runTest {
        val w = SessionWorld()
        val s = w.start(PULL1)
        val swapped = w.sessions.swap(s, 1, w.store.exercise("plank")!!)
        assertTrue(SessionChanges.of(swapped).any)
        val back = w.sessions.swap(swapped, 1, w.store.exercise("barbell-bent-over-row")!!)
        assertEquals(SessionOrigin.Planned, back.exercises[1].origin)
        assertEquals(null to null, back.exercises[1].swappedFrom to back.exercises[1].swappedFromId)
        assertFalse(SessionChanges.of(back).any)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C09 a contagem de outro exercício segue nele depois da troca`() = runTest {
        val w = SessionWorld().apply { SessionSeed.timed(store) }
        // The core exercise comes after the one swapped: with a set done there, it goes one place further.
        var s = w.sessions.log(w.start(SessionSeed.CARDIO_CORE), 0, 0)
        val plank = s.exercises.indexOfFirst { it.timed && it.item.exerciseId == "plank" }
        assertTrue(plank > 0)
        s = w.sessions.startTimer(s, plank, 30)
        val swapped = w.sessions.swap(s, 0, w.store.exercise("face-pull")!!)
        assertEquals(plank + 1, swapped.timer!!.exercise)
        assertEquals(1, swapped.exercises.size - s.exercises.size)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C02 Trocar na hora durante o descanso`() = runTest {
        val w = SessionWorld()
        val resting = w.sessions.log(w.start(PULL1), 1, 0)
        assertEquals(1, resting.rest!!.setIndex, "the rest announces the second set")

        // The set done stays with the exercise before (DEC-2070): the rest announces the first one of the new exercise.
        val swapped = w.sessions.swap(resting, 1, w.store.exercise("plank")!!)
        assertEquals(0, swapped.exercises[2].pendingSet)
        assertEquals(2 to 0, swapped.rest!!.exerciseIndex to swapped.rest!!.setIndex)
        assertEquals(resting.rest!!.endsAt, swapped.rest!!.endsAt, "the count goes on")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C03 Adicionar exercício na hora`() = runTest {
        val w = SessionWorld()
        // "Encolhimento com halteres" of the Gherkin is not in the exercise catalog: any library exercise works the same.
        val shrug = w.store.exercise("face-pull")!!
        var s = w.sessions.goTo(w.start(PULL1), 3)
        w.sessions.addAfter(s, 3, shrug)
        s = w.reload(s)
        assertEquals(shrug.name, s.exercises[4].item.name, "after the current one")
        assertEquals(3, s.exercises[4].sets.size, "with 3 sets")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C04 Pular exercício`() = runTest {
        val w = SessionWorld()
        val s = w.sessions.skip(w.sessions.goTo(w.start(PULL1), 4), 4)
        assertTrue(s.exercises[4].skipped, "the segment shows as skipped")
        assertEquals(5, s.current, "the next one")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C11 em superset, o descanso volta a apontar para o antigo`() = runTest {
        val w = SessionWorld()
        val row = w.store.exercise("barbell-bent-over-row")!!
        var s = w.sessions.toggleSuperset(w.start(PULL1), 1)
        s = w.sessions.log(w.sessions.log(s, 1, 0), 2, 0)
        val back = w.sessions.swap(w.sessions.swap(s, 1, w.store.exercise("plank")!!), 2, row)
        assertEquals(s.exercises, back.exercises, "the superset is the same of before")
        assertEquals(s.rest!!.exerciseIndex to s.rest!!.setIndex, back.rest!!.exerciseIndex to back.rest!!.setIndex, "the rest announces the set on screen, not its partner's")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C11 voltar depois de duas trocas não aumenta as séries`() = runTest {
        val w = SessionWorld()
        val plank = w.store.exercise("plank")!!
        // 1 of the row, 1 of the plank and 1 left, of the 3 of the workout.
        var s = w.sessions.swap(w.sessions.log(w.start(PULL1), 1, 0), 1, plank)
        s = w.sessions.log(s, 2, 0)
        val before = s.exercises
        s = w.sessions.swap(s, 2, w.store.exercise("face-pull")!!)
        assertEquals(listOf(1, 1, 1), s.exercises.slice(1..3).map { it.sets.size })
        assertEquals(before, w.sessions.swap(s, 3, plank).exercises)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C10 voltar com todas feitas mantém as séries que ele tinha no dia`() = runTest {
        val row = "barbell-bent-over-row"
        // One set more than the workout, and one less.
        val changes = listOf<suspend (SessionWorld) -> WorkoutSession>({ it.sessions.addSet(it.start(PULL1), 1) }, { it.sessions.removeSet(it.start(PULL1), 1, 2) })
        changes.forEach { change ->
            val w = SessionWorld()
            val all = w.logAll(change(w), 1)
            val back = w.sessions.swap(w.sessions.swap(all, 1, w.store.exercise("plank")!!), 2, w.store.exercise(row)!!)
            assertEquals(all.exercises, back.exercises)
        }
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C12 desfazer a série removida não reabre o exercício trocado`() = runTest {
        val w = SessionWorld()
        val logged = w.sessions.log(w.start(PULL1), 1, 0)
        val old = logged.exercises[1]
        val swapped = w.sessions.swap(w.sessions.removeSet(logged, 1, 2), 1, w.store.exercise("plank")!!)
        assertEquals(swapped.exercises, w.sessions.restoreSet(swapped, old.item.id, old.sets[2], old.setsChanged).exercises)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C12 o novo sozinho com o antigo não é superset`() = runTest {
        val w = SessionWorld()
        var s = w.sessions.swap(w.sessions.log(w.sessions.toggleSuperset(w.start(PULL1), 1), 1, 0), 1, w.store.exercise("plank")!!)
        // Added between the plank and its partner: the superset is over.
        w.sessions.addAfter(s, 2, w.store.exercise("face-pull")!!)
        s = w.reload(s)
        assertFalse(SessionRules.inSuperset(s, 2))
        s = w.sessions.toggleSuperset(s, 2)
        assertEquals(listOf(1, 2, 3), SessionRules.blockOf(s, 2), "it links with the next one instead of undoing")
        assertTrue(SessionRules.inSuperset(s, 2))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C09 pulado o novo, o treino fica com o exercício que é dele`() = runTest {
        val w = SessionWorld()
        val before = w.store.workouts.getValue(PULL1).exercises
        // Swapped with nothing done, one set done, swapped again, and the last one skipped: the service gives the place back (DEC-566).
        var s = w.sessions.swap(w.start(PULL1), 1, w.store.exercise("face-pull")!!)
        s = w.sessions.swap(w.sessions.log(s, 1, 0), 1, w.store.exercise("plank")!!)
        s = w.sessions.skip(s, 2)
        assertFalse(SessionChanges.of(s).any)
        assertEquals(before.map { it.exerciseId }, SessionRules.updatedExercises(s, before, SaveOptions(updateWorkout = true)).map { it.exerciseId })
    }
}
