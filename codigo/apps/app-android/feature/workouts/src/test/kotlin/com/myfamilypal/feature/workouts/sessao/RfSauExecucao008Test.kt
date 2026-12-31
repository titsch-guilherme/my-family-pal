package com.myfamilypal.feature.workouts.sessao

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.workouts.adapters.inbound.session.SummaryDialog
import com.myfamilypal.feature.workouts.adapters.inbound.session.SummaryEffect
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.domain.session.SaveOptions
import com.myfamilypal.feature.workouts.domain.session.SessionChanges
import com.myfamilypal.feature.workouts.domain.session.SessionRules
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.runTest
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** RF-SAU-EXECUCAO-008: save or discard the session and update the workout (ResumoTreino). */
class RfSauExecucao008Test {
    private val pullover = 3

    @Test
    fun `(RF-SAU-EXECUCAO-008) C01 Salvar`() = runTest {
        val w = SessionWorld()
        val s = w.logAll(w.start(PULL1), 0)
        val vm = summaryVm(w)
        vm.open(s)
        assertFalse(vm.ui!!.options.updateWorkout || vm.ui!!.options.useTodayLoads, "both options unchecked")
        vm.closeDialog()
        vm.save()
        val out = vm.ui!!.saved!!
        assertEquals(1, w.archive.saved.size, "the session is saved")
        assertEquals(LocalDate.of(2026, 12, 8), w.store.workouts.getValue(PULL1).lastSessionOn, "\"feito hoje\"")
        assertEquals(3 to "Pernas 1", out.nextDay to out.nextWorkout, "the plan moves to the next day")
        assertNull(w.drafts.get(GUILHERME))
        assertEquals(1, w.alerts.ended)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C02 Atualizar o treino com as mudanças`() = runTest {
        val w = SessionWorld()
        var s = w.start(PULL1)
        s = w.sessions.swap(s, 1, w.store.exercise("one-arm-dumbbell-row")!!)
        s = w.sessions.addSet(w.sessions.goTo(s, pullover), pullover)
        s = w.logAll(s, pullover)
        w.sessions.save(s, SaveOptions(updateWorkout = true)).ok()
        val workout = w.store.workouts.getValue(PULL1)
        assertEquals("one-arm-dumbbell-row", workout.exercises[1].exerciseId, "the swap is in the workout")
        assertEquals(4, workout.exercises[pullover].sets.size, "the extra set is in the workout")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C03 Atualizar as cargas alvo`() = runTest {
        val w = SessionWorld()
        var s = w.sessions.goTo(w.start(PULL1), pullover)
        for (i in 0..2) s = w.sessions.edit(s, pullover, i, 12, 16.0)
        s = w.logAll(s, pullover)
        w.sessions.save(s, SaveOptions(useTodayLoads = true)).ok()
        assertTrue(w.store.workouts.getValue(PULL1).exercises[pullover].sets.all { it.loadKg == 16.0 }, "the next session suggests 16 kg")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C04 Descartar`() = runTest {
        val w = SessionWorld()
        val before = w.store.plans.getValue(GUILHERME)
        val s = w.logAll(w.start(PULL1), 0)
        val vm = summaryVm(w)
        vm.open(s)
        vm.askDiscard()
        assertEquals(SummaryDialog.Discard, vm.ui!!.dialog, "simple confirmation")
        vm.discard()
        assertTrue(w.archive.saved.isEmpty(), "nothing is saved")
        assertEquals(before, w.store.plans.getValue(GUILHERME), "the plan does not move")
        assertNull(w.drafts.get(GUILHERME))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C04 Descartar - enquanto o treino é salvo não dá para descartar (DIV-2161)`() = runTest {
        val w = SessionWorld()
        val s = w.logAll(w.start(PULL1), 0)
        val vm = summaryVm(w)
        vm.open(s)
        val answer = CompletableDeferred<Unit>().also { w.service.gate = it }
        vm.save()
        assertTrue(vm.ui!!.busy)
        vm.askDiscard()
        assertNull(vm.ui!!.dialog, "nothing to confirm")
        vm.discard()
        assertEquals(s.id, w.drafts.get(GUILHERME)?.id, "still on the device")
        answer.complete(Unit)
        assertEquals(1, w.archive.saved.size)
        assertIs<SummaryEffect.Saved>(vm.effects.first(), "the screen says it was saved, and did not leave before")
        // Saved: there is nothing left to discard.
        vm.askDiscard()
        assertNull(vm.ui!!.dialog)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C04 Descartar - se salvar falha, dá para descartar`() = runTest {
        val w = SessionWorld()
        val s = w.logAll(w.start(PULL1), 0)
        val vm = summaryVm(w)
        vm.open(s)
        w.service.refusal = MfpError.Validation(code = "refused")
        vm.save()
        assertFalse(vm.ui!!.busy)
        vm.askDiscard()
        assertEquals(SummaryDialog.Discard, vm.ui!!.dialog)
        vm.discard()
        assertNull(w.drafts.get(GUILHERME))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C05 Sem séries`() = runTest {
        val w = SessionWorld()
        val s = w.start(PULL1)
        val vm = summaryVm(w)
        vm.open(s)
        assertFalse(vm.ui!!.summary.canSave, "only \"Descartar\"")
        assertNull(vm.ui!!.dialog)
        val r = w.sessions.save(s)
        assertEquals("no_sets", (assertIs<MfpResult.Failure>(r).error as MfpError.Validation).code)
        assertEquals(0, SessionRules.summary(s, w.clock.instant()).doneSets)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C07 O treino mudou durante a sessão - uma edição anterior ao início não conta`() = runTest {
        val w = SessionWorld()
        w.editWorkout()
        w.clock.advance(60)
        val s = w.logAll(w.sessions.swap(w.start(PULL1), 1, w.store.exercise("one-arm-dumbbell-row")!!), pullover)
        val vm = summaryVm(w)
        vm.open(s)
        assertTrue(vm.ui!!.offersChanges)
        w.clock.advance(60)
        w.editWorkout()
        assertFalse(w.sessions.offer(s).open, "edited after the start")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C07 O treino mudou durante a sessão - sem opção marcada, nada a avisar`() = runTest {
        val w = SessionWorld()
        val s = w.logAll(w.start(PULL1), 0)
        w.clock.advance(60)
        w.editWorkout()
        assertFalse(w.sessions.save(s).ok().workoutChanged)
        assertTrue(w.sessions.save(w.logAll(w.start(PULL1), 0).also { w.clock.advance(60); w.editWorkout() }, SaveOptions(updateWorkout = true)).ok().workoutChanged)
    }

    /** What another device or person does: the service raises the version and dates the edit with its own clock. */
    private fun SessionWorld.version(version: Int, at: java.time.Instant) {
        store.workouts[PULL1] = store.workouts.getValue(PULL1).copy(version = version, updatedAt = at)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C07 O treino mudou durante a sessão - aparelho atrasado não vê edição onde não houve (DIV-2349)`() = runTest {
        val w = SessionWorld()
        // Saved before the start, but the clock of the service is 22 s ahead of the device.
        w.version(3, w.clock.instant().plusSeconds(22))
        val s = w.logAll(w.start(PULL1), pullover)
        assertEquals(3, s.workoutVersion)
        assertTrue(w.sessions.offer(s).open, "nobody edited it after the start")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C07 O treino mudou durante a sessão - aparelho adiantado vê a edição feita depois (DIV-2349)`() = runTest {
        val w = SessionWorld()
        w.version(3, w.clock.instant().minusSeconds(600))
        val s = w.logAll(w.start(PULL1), pullover)
        // Edited after the start, in a service whose clock is behind the start of the device.
        w.version(4, w.clock.instant().minusSeconds(300))
        assertFalse(w.sessions.offer(s).open, "the version grew")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C07 O treino mudou durante a sessão - sem uma das versões valem as horas (DIV-2349)`() = runTest {
        val w = SessionWorld()
        val s = w.logAll(w.start(PULL1), pullover)
        assertNull(s.workoutVersion, "a service that does not say it")
        w.version(4, s.startedAt.minusSeconds(60))
        assertTrue(w.sessions.offer(s).open)
        w.version(4, s.startedAt.plusSeconds(60))
        assertFalse(w.sessions.offer(s).open)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C08 Uma linha para cada mudança - exercício acrescentado e séries`() = runTest {
        val w = SessionWorld()
        val plank = w.store.exercise("plank")!!
        var s = w.sessions.addSet(w.start(PULL1), pullover)
        w.sessions.addAfter(s, pullover, plank)
        s = w.reload(s)
        val name = s.exercises[pullover].item.name
        val c = SessionChanges.of(s)
        assertEquals(listOf(plank.name) to listOf(SessionChanges.Sets(name, 4)), c.added to c.sets)
        assertFalse(c.other)
        // Skipped, it stays as it was in the workout, and the one added today does not enter.
        s = w.sessions.skip(w.sessions.skip(s, pullover), pullover + 1)
        assertFalse(SessionChanges.of(s).any)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C08 Uma linha para cada mudança - série acrescentada e removida não é mudança`() = runTest {
        val w = SessionWorld()
        val more = w.sessions.addSet(w.start(PULL1), pullover)
        val same = w.sessions.removeSet(more, pullover, 3)
        assertTrue(same.exercises[pullover].setsChanged)
        assertFalse(SessionChanges.of(same).any)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C08 Uma linha para cada mudança - superset feito e desfeito`() = runTest {
        val w = SessionWorld()
        val linked = w.sessions.toggleSuperset(w.start(PULL1), 1)
        val names = linked.exercises.slice(1..2).map { it.item.name }
        assertEquals(listOf(names), SessionChanges.of(linked).supersets)
        assertFalse(SessionChanges.of(w.sessions.toggleSuperset(linked, 1)).any, "made and undone today: as the workout is")

        // A superset of the workout, undone today; the device keeps what it was.
        w.sessions.discard(linked.id)
        val apart = w.reload(w.sessions.toggleSuperset(w.start(PULL1), 5))
        val c = SessionChanges.of(apart)
        assertEquals(listOf(apart.exercises.slice(5..6).map { it.item.name }) to emptyList(), c.undone to c.supersets)
        assertTrue(c.any)
        // The exercise before joins one of them: both lines.
        val moved = SessionChanges.of(w.sessions.toggleSuperset(apart, 4))
        assertEquals(1 to 1, moved.undone.size to moved.supersets.size)
        assertFalse(SessionChanges.of(w.sessions.toggleSuperset(apart, 5)).any, "together again: as the workout is")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C08 Uma linha para cada mudança - exercício no meio de um superset o desfaz`() = runTest {
        val w = SessionWorld()
        val before = w.start(PULL1)
        val names = before.exercises.slice(5..6).map { it.item.name }
        val plank = w.store.exercise("plank")!!
        w.sessions.addAfter(before, 5, plank)
        val c = SessionChanges.of(w.reload(before))
        assertEquals(listOf(plank.name) to listOf(names), c.added to c.undone)
        assertEquals(emptyList(), c.supersets)

        // After the superset, or away from one, nothing comes apart.
        w.sessions.discard(before.id)
        val away = w.start(PULL1)
        w.sessions.addAfter(away, 6, plank)
        val other = SessionChanges.of(w.reload(away))
        assertEquals(listOf(plank.name), other.added)
        assertFalse(other.regrouped)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C08 Uma linha para cada mudança - o superset que o treino já não tem não foi desfeito hoje`() = runTest {
        val w = SessionWorld()
        val before = w.start(PULL1)
        w.sessions.addAfter(before, 5, w.store.exercise("plank")!!)
        val s = w.reload(before)
        val workout = w.store.workouts.getValue(PULL1).exercises.map { it.copy(supersetGroup = null) }
        val followed = SessionRules.withWorkoutSupersets(s, workout)
        assertEquals(emptyList(), SessionChanges.of(followed).undone)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C08 Uma linha para cada mudança - trocado depois de acrescentar e remover uma série`() = runTest {
        val w = SessionWorld()
        val other = w.store.exercise("one-arm-dumbbell-row")!!
        val same = w.sessions.removeSet(w.sessions.addSet(w.start(PULL1), pullover), pullover, 3)
        val swapped = w.reload(w.sessions.swap(same, pullover, other))
        assertEquals(3, swapped.exercises[pullover].sets.size)
        assertEquals(1 to emptyList(), SessionChanges.of(swapped).let { it.swaps.size to it.sets })
        // With one more than the workout has, the line says it.
        assertEquals(listOf(SessionChanges.Sets(other.name, 4)), SessionChanges.of(w.sessions.addSet(swapped, pullover)).sets)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-008) C08 Uma linha para cada mudança - pulado só leva as séries feitas a mais`() = runTest {
        val w = SessionWorld()
        fun logged(s: WorkoutSession, sets: Int) = (0 until sets).fold(s) { acc, i -> SessionRules.log(acc, pullover, i, w.clock.instant()) }
        fun skipped(s: WorkoutSession) = SessionChanges.of(SessionRules.skip(s, pullover, w.clock.instant())).sets
        val start = w.start(PULL1)
        val name = start.exercises[pullover].item.name
        val five = w.sessions.addSet(w.sessions.addSet(start, pullover), pullover)
        assertEquals(listOf(SessionChanges.Sets(name, 4)), skipped(logged(five, 4)), "3 of the workout, 2 more, 4 done")
        assertEquals(emptyList(), skipped(logged(five, 3)), "no more than the workout has")
        assertEquals(emptyList(), skipped(logged(w.sessions.removeSet(start, pullover, 2), 2)), "the workout keeps its 3")
    }
}
