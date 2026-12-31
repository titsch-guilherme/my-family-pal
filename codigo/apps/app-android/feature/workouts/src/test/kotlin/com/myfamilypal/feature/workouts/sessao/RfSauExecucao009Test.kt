package com.myfamilypal.feature.workouts.sessao

import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO
import com.myfamilypal.feature.workouts.adapters.outbound.session.LocalSessionDrafts
import com.myfamilypal.feature.workouts.application.session.SessionUseCases
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

/** RF-SAU-EXECUCAO-009: resume an interrupted session (ExecucaoTreino · retomar; ResumoTreino · offline). */
class RfSauExecucao009Test {
    private val pullover = 3

    @Test
    fun `(RF-SAU-EXECUCAO-009) C01 App fechado`() = runTest {
        val w = SessionWorld()
        val cache = object : com.myfamilypal.core.storage.LocalCache {
            val map = mutableMapOf<String, String>()
            override suspend fun get(key: String) = map[key]
            override suspend fun put(key: String, json: String) { map[key] = json }
            override suspend fun clear() = map.clear()
            override suspend fun clearExcept(keep: Set<String>) { map.keys.retainAll(keep) }
        }
        w.store.workouts[PULL1] = w.store.workouts.getValue(PULL1).copy(version = 3)
        val first = SessionUseCases(w.store.workoutRepository, w.store.exercises, w.store.healthMembers, LocalSessionDrafts(cache), w.archive, w.alerts, w.clock) { "s-1" }
        val started = (first.start(GUILHERME, PULL1).ok() as com.myfamilypal.feature.workouts.application.session.StartResult.Started).session
        var s = first.goTo(started, pullover)
        s = first.log(s, pullover, 0)
        s = first.log(first.skipRest(s), pullover, 1)
        w.clock.advance(20)
        // The process dies; a new one reads the device.
        val again = SessionUseCases(w.store.workoutRepository, w.store.exercises, w.store.healthMembers, LocalSessionDrafts(cache), w.archive, w.alerts, w.clock) { "s-2" }
        val back = assertNotNull(again.open(GUILHERME), "the session comes back")
        assertEquals(pullover, back.current, "in the same exercise")
        assertEquals(3, back.workoutVersion, "with the version of the workout it copied")
        assertEquals(2, back.exercises[pullover].doneSets, "with the sets logged")
        assertEquals(40, back.rest!!.remainingSeconds(w.clock.instant()), "with the rest that was left")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-009) C01 Sessão de quem saiu da conta não abre para a conta seguinte`() = runTest {
        val w = SessionWorld()
        val cache = object : com.myfamilypal.core.storage.LocalCache {
            val map = mutableMapOf<String, String>()
            override suspend fun get(key: String) = map[key]
            override suspend fun put(key: String, json: String) { map[key] = json }
            override suspend fun clear() = map.clear()
            override suspend fun clearExcept(keep: Set<String>) { map.keys.retainAll(keep) }
        }
        val sessions = SessionUseCases(w.store.workoutRepository, w.store.exercises, w.store.healthMembers, LocalSessionDrafts(cache), w.archive, w.alerts, w.clock) { "s-1" }
        sessions.start(GUILHERME, PULL1).ok()
        assertNotNull(sessions.openOnDevice())
        // Signing out erases the cache (SessionDataCleanup) while the process goes on; the next account has no network.
        cache.clearExcept(emptySet())
        assertEquals(null, sessions.openOnDevice())
    }

    @Test
    fun `(RF-SAU-EXECUCAO-009) C02 Sem rede`() = runTest {
        val w = SessionWorld()
        w.archive.online = false
        val s = w.logAll(w.start(PULL1), 0)
        val out = w.sessions.save(s).ok()
        assertFalse(out.synced, "\"Não sincronizada\"")
        assertTrue(w.archive.saved.isEmpty())
        w.archive.online = true
        assertEquals(1, w.sessions.flush(), "sent when the network comes back")
        assertEquals(0, w.sessions.flush(), "only once")
        assertEquals(1, w.archive.saved.size)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-009) C02 App fechado antes da resposta, a sessão fecha no aparelho`() = runTest {
        val w = SessionWorld()
        val s = w.logAll(w.start(PULL1), 0)
        // Queued and accepted by the service; the process died before the device closed the session.
        w.archive.pending[s.id] = completed(w, s)
        assertEquals(1, w.sessions.flush())
        assertEquals(listOf(s.id), w.archive.saved.keys.toList())
        assertEquals(null, w.sessions.open(GUILHERME))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-009) C02 Quem continuou o treino não perde as séries para a cópia antiga da fila`() = runTest {
        val w = SessionWorld()
        val s = w.logAll(w.start(PULL1), 0)
        w.archive.pending[s.id] = completed(w, s)
        w.clock.advance(60)
        val more = w.logAll(s, 1)
        assertEquals(0, w.sessions.flush(), "the old copy does not go")
        assertEquals(more.doneSets, assertNotNull(w.sessions.open(GUILHERME)).doneSets)
        assertTrue(w.sessions.save(more).ok().synced)
        assertEquals(more.doneSets, w.archive.saved.getValue(s.id).exercises.sumOf { it.doneSets })
    }

    @Test
    fun `(RF-SAU-EXECUCAO-009) C02 O treino descartado depois de o app fechar ao salvar não é enviado`() = runTest {
        for (startAnother in listOf(false, true)) {
            val w = SessionWorld()
            val s = w.logAll(w.start(PULL1), 0)
            w.archive.pending[s.id] = completed(w, s)
            if (startAnother) w.sessions.discardAndStart(GUILHERME, PULL1).ok() else w.sessions.discard(s.id).ok()
            assertEquals(0, w.sessions.flush())
            assertTrue(w.archive.saved.isEmpty())
        }
    }

    /** As [SessionUseCases.save] hands it to the queue, which keeps whole seconds. */
    private fun completed(w: SessionWorld, s: com.myfamilypal.feature.workouts.domain.session.WorkoutSession) =
        assertNotNull(com.myfamilypal.feature.workouts.domain.session.SessionRules.complete(s, java.time.LocalDate.now(w.clock), w.clock.instant()))
            .let { it.copy(finishedAt = it.finishedAt!!.truncatedTo(java.time.temporal.ChronoUnit.SECONDS)) }

    @Test
    fun `(RF-SAU-EXECUCAO-009) C01 App reaberto sem rede no treino de um dependente`() = runTest {
        val w = SessionWorld()
        val cache = object : com.myfamilypal.core.storage.LocalCache {
            val map = mutableMapOf<String, String>()
            override suspend fun get(key: String) = map[key]
            override suspend fun put(key: String, json: String) { map[key] = json }
            override suspend fun clear() = map.clear()
            override suspend fun clearExcept(keep: Set<String>) { map.keys.retainAll(keep) }
        }
        var id = 0
        fun process() = SessionUseCases(w.store.workoutRepository, w.store.exercises, w.members, LocalSessionDrafts(cache), w.archive, w.alerts, w.clock) { "s-${++id}" }
        process().start(THEO, "w-theo-a").ok()
        w.members.offline = true
        val again = process()
        val open = assertNotNull(again.openOnDevice(), "the dependent's session comes back")
        val ctx = again.context(open).ok()
        assertEquals("Theo", ctx.member.name)
        assertTrue(ctx.guardian, "with the band that says whose it is")
        assertEquals(GUILHERME, ctx.loggedBy.id)
        // With the person's own session open too, theirs comes first.
        w.members.offline = false
        process().start(GUILHERME, PULL1).ok()
        w.members.offline = true
        assertEquals(GUILHERME, process().openOnDevice()?.memberId)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-009) C03 Sessão esquecida`() = runTest {
        val w = SessionWorld()
        val s = w.logAll(w.start(PULL1), 0)
        w.clock.advance(5 * 3600)
        assertFalse(w.sessions.idle(s))
        w.clock.advance(3600)
        assertTrue(w.sessions.idle(s), "6 h without activity: \"Concluir com o que foi registrado\" or \"Descartar\"")
        val h = SessionVmHarness(w)
        h.vm.load(com.myfamilypal.core.navigation.MfpRoute.WorkoutSession(workoutId = PULL1, memberId = GUILHERME))
        assertEquals(com.myfamilypal.feature.workouts.adapters.inbound.session.SessionOverlay.Resume, h.vm.ui!!.overlay)
        h.vm.discardForgotten()
        assertEquals(null, w.drafts.get(GUILHERME))
    }
}
