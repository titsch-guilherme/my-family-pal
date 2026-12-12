package com.myfamilypal.feature.workouts.sessao

import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore.Companion.THEO
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

/** RF-SAU-EXECUCAO-010: guided session of a dependent (ExecucaoTreino · dependente). */
class RfSauExecucao010Test {
    @Test
    fun `(RF-SAU-EXECUCAO-010) C01 Responsável conduz`() = runTest {
        val w = SessionWorld()
        val s = w.logAll(w.start("w-theo-a", THEO), 0)
        val ctx = w.sessions.context(s).ok()
        assertTrue(ctx.guardian, "\"Treino de Theo\" band")
        assertEquals("Theo", ctx.member.name)
        w.sessions.save(s).ok()
        val saved = w.archive.saved.values.single()
        assertEquals(THEO to GUILHERME, saved.memberId to saved.loggedBy, "in Theo's history, logged by Guilherme")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-010) C02 Dependente com conta`() = runTest {
        val w = SessionWorld()
        w.store.viewerId = THEO
        val s = w.logAll(w.start("w-theo-a", THEO), 0)
        assertFalse(w.sessions.context(s).ok().guardian, "his own session, no band")
        w.sessions.save(s).ok()
        assertEquals(THEO, w.archive.saved.values.single().loggedBy, "logged by himself")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-010) C03 Sessões simultâneas na família`() = runTest {
        val w = SessionWorld()
        val mine = w.start(PULL1, GUILHERME)
        val theo = w.start("w-theo-a", THEO)
        assertTrue(mine.id != theo.id, "one session per member")
        assertEquals(mine.id, w.drafts.get(GUILHERME)!!.id)
        assertEquals(theo.id, w.drafts.get(THEO)!!.id)
    }
}
