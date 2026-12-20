package com.myfamilypal.feature.workouts.sessao

import com.myfamilypal.core.designsystem.components.MfpMuscle
import com.myfamilypal.core.designsystem.components.MfpMuscleLevel
import com.myfamilypal.feature.workouts.adapters.inbound.session.SummaryDialog
import com.myfamilypal.feature.workouts.adapters.inbound.session.muscleMap
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.domain.session.SessionRules
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull
import kotlin.test.assertTrue
import org.junit.Rule
import com.myfamilypal.feature.workouts.PortugueseRule

/** RF-SAU-EXECUCAO-007: the summary (ResumoTreino · resumo, incompleto). */
class RfSauExecucao007Test {
    @get:Rule val portuguese = PortugueseRule()
    @Test
    fun `(RF-SAU-EXECUCAO-007) C01 Resumo`() = runTest {
        val w = SessionWorld()
        var s = w.start(PULL1)
        w.clock.advance(58 * 60)
        for (i in s.exercises.indices) s = w.logAll(s, i)
        val sum = SessionRules.summary(s, w.clock.instant())
        assertEquals(58, sum.durationMinutes)
        assertEquals(s.totalSets, sum.doneSets)
        assertTrue(sum.volumeKg > 0)
        val map = muscleMap(sum.primaryMuscles, sum.secondaryMuscles)
        assertEquals(MfpMuscleLevel.Primary, map[MfpMuscle.Back], "primary groups strong")
        assertEquals(MfpMuscleLevel.Secondary, map[MfpMuscle.Forearms], "secondary groups light")
        assertTrue(s.exercises.all { e -> e.sets.all { it.done } }, "each exercise with its sets")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-007) C02 Recordes em destaque`() = runTest {
        val w = SessionWorld()
        var s = w.sessions.goTo(w.start(PULL1), 0)
        s = w.sessions.edit(s, 0, 0, 7, null) // pull-up: 7 > 6
        s = w.sessions.log(s, 0, 0)
        s = w.sessions.goTo(s, 3)
        s = w.sessions.edit(s, 3, 0, 14, 14.0) // pullover: 14 reps > 12 (with the 2 December history)
        w.store.history[com.myfamilypal.feature.workouts.fake.FakeHealthStore.GUILHERME to "dumbbell-pullover"]?.removeAll { it.date.dayOfMonth == 7 }
        s = w.sessions.log(s, 3, 0)
        val sum = SessionRules.summary(s, w.clock.instant())
        assertEquals(2, sum.records, "\"2 recordes\"")
        assertTrue(s.exercises[0].sets[0].record && s.exercises[3].sets[0].record, "each record set shows \"Recorde\"")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-007) C03 Séries não feitas`() = runTest {
        val w = SessionWorld()
        var s = w.start(PULL1)
        for (i in 0..5) s = w.logAll(s, i)
        val vm = summaryVm(w)
        vm.open(s)
        assertNull(vm.ui!!.dialog, "the last page opens without asking")
        vm.askSave()
        assertEquals(SummaryDialog.Incomplete, vm.ui!!.dialog, "\"Concluir com 18 de 21 séries?\"")
        assertEquals(18 to 21, vm.ui!!.summary.doneSets to vm.ui!!.summary.totalSets)
        assertEquals(listOf("Tríceps corda"), vm.ui!!.summary.unfinished, "\"Faltam Tríceps corda.\"")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-007) C04 Volume com halteres`() = runTest {
        val w = SessionWorld()
        val s = w.logAll(w.start(PULL1), 3)
        assertEquals(14.0 * 12 * 2 * 3, SessionRules.volume(s.exercises[3]), "14 × 12 × 2 × 3 = 1.008 kg")
        assertEquals(1008.0, SessionRules.summary(s, w.clock.instant()).volumeKg)
    }
}
