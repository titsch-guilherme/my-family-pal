package com.myfamilypal.feature.workouts.sessao

import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.domain.session.SaveOptions
import com.myfamilypal.feature.workouts.domain.session.SessionChanges
import com.myfamilypal.feature.workouts.domain.session.SessionRules
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue
import org.junit.Rule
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
}
