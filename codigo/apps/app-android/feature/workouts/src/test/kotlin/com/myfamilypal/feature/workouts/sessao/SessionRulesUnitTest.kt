package com.myfamilypal.feature.workouts.sessao

import com.myfamilypal.feature.workouts.domain.Equipment
import com.myfamilypal.feature.workouts.domain.ExerciseSession
import com.myfamilypal.feature.workouts.domain.LoggedSet
import com.myfamilypal.feature.workouts.domain.RecordKind
import com.myfamilypal.feature.workouts.domain.session.LoadChange
import com.myfamilypal.feature.workouts.domain.session.LoadSuggestion
import com.myfamilypal.feature.workouts.domain.session.SessionChanges
import com.myfamilypal.feature.workouts.domain.session.SessionPause
import com.myfamilypal.feature.workouts.domain.session.SessionRest
import com.myfamilypal.feature.workouts.domain.session.SessionRules
import com.myfamilypal.feature.workouts.domain.session.SessionSet
import com.myfamilypal.feature.workouts.domain.session.WorkoutSession
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue
import kotlinx.coroutines.runBlocking

/** The pure rules of the guided session (unit layer, DEC-261): no screen, store or network takes part in the step under test. */
class SessionRulesUnitTest {
    private val w = SessionWorld()
    private val pullover = 3
    private val now get() = w.clock.instant()
    private val session: WorkoutSession by lazy { runBlocking { w.sessions.goTo(w.start(PULL1), pullover) } }

    private fun WorkoutSession.exercise(i: Int) = exercises[i]

    @Test
    fun `(RF-SAU-EXECUCAO-002) C10 Carga da série anterior`() {
        val bare = session.copy(exercises = session.exercises.mapIndexed { i, e -> if (i == pullover) e.copy(last = null, sets = e.sets.map { it.copy(loadKg = null) }) else e })
        val typed = SessionRules.edit(bare, pullover, 0, 12, 20.0, now)
        val next = SessionRules.log(typed, pullover, 0, now)
        assertEquals(20.0, next.exercise(pullover).shownLoad(1))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C09 Pausar o descanso`() {
        val s = SessionRules.log(session, pullover, 0, now)
        w.clock.advance(20)
        val left = s.rest!!.remainingSeconds(now)
        val paused = SessionPause.toggleRest(s, now)
        w.clock.advance(30)
        assertEquals(left, paused.rest!!.remainingSeconds(now), "the rest stands still")
        assertEquals(50_000, SessionPause.elapsedMillis(paused, now) - SessionPause.elapsedMillis(paused, now.minusSeconds(50)), "the workout goes on")
        assertEquals(left, SessionPause.toggleRest(paused, now).rest!!.remainingSeconds(now), "and resumes from there")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C10 Guardar o novo descanso`() {
        val s = SessionRest.adjust(SessionRules.log(session, pullover, 0, now), 15, now)
        val before = session.exercise(pullover).item.restSeconds
        assertEquals(before + 15, SessionRest.toKeep(s))
        val kept = SessionRest.keep(s, now)
        assertEquals(before + 15, kept.exercise(pullover).item.restSeconds)
        assertEquals(listOf(before + 15), SessionChanges.of(kept).rests.map { it.seconds }, "the workout can take it")
        assertNull(SessionRest.toKeep(kept))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C06 Exercício com registro e não concluído`() {
        val s = SessionRules.goTo(SessionRules.log(session, pullover, 0, now), 0, now)
        assertTrue(s.exercise(pullover).partial)
        assertEquals(listOf(pullover), s.exercises.indices.filter { s.exercise(it).partial }, "only the one with a set logged")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C07 Mudar o superset na sessão`() {
        val (curl, triceps) = 5 to 6
        val linked = SessionRules.goTo(SessionRules.linkSuperset(session, curl, now), curl, now)
        val afterCurl = SessionRules.log(linked, curl, 0, now)
        assertNull(afterCurl.rest, "no rest between the two")
        assertEquals(triceps, afterCurl.current)
        assertNotNull(SessionRules.log(afterCurl, triceps, 0, now).rest, "the rest comes after the triceps")
        assertEquals(1, SessionChanges.of(SessionRules.linkSuperset(session, 1, now)).supersets.size, "the workout can take it")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-007) C06 Corrigir uma série no resumo`() {
        var s = session
        repeat(3) { s = SessionRules.log(s, pullover, it, now) }
        val before = SessionRules.summary(s, now).volumeKg
        val reps = s.exercise(pullover).sets[0].reps!!
        val corrected = SessionRules.correct(s, pullover, 0, reps, 16.0, now)
        assertEquals(before + 2.0 * reps * 2, SessionRules.summary(corrected, now).volumeKg, "2 kg more in each dumbbell")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-011) C01 Pausar o treino`() {
        val s = SessionRules.log(session, pullover, 0, now)
        w.clock.advance(20)
        val paused = SessionPause.pause(s, now)
        val at = SessionPause.elapsedMillis(paused, now) to paused.rest!!.remainingSeconds(now)
        w.clock.advance(600)
        assertEquals(at, SessionPause.elapsedMillis(paused, now) to paused.rest!!.remainingSeconds(now), "both clocks stand still")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-011) C02 Retomar`() {
        w.clock.advance(32 * 60 + 14)
        val paused = SessionPause.pause(session, now)
        val at = SessionPause.elapsedMillis(paused, now)
        w.clock.advance(600)
        val resumed = SessionPause.resume(paused, now)
        assertEquals(at, SessionPause.elapsedMillis(resumed, now))
        assertEquals(600_000, resumed.pausedMillis, "the 10 minutes are out of the duration")
        assertNull(resumed.pausedAt)
    }

    // ------------------------------------------------------------------------------------ RF-SAU-EXECUCAO-012

    /** One session a week, the latest first, each with the reps given at 14 kg. */
    private fun history(vararg reps: List<Int>) = reps.mapIndexed { i, r ->
        ExerciseSession(sessionId = "s$i", date = LocalDate.of(2026, 12, 2).minusWeeks(i.toLong()), workoutName = "Puxar 1", sets = r.map { LoggedSet(reps = it, loadKg = 14.0) })
    }

    private fun suggest(vararg reps: List<Int>) = LoadSuggestion.of(history(*reps), listOf(12, 12, 12), Equipment.DUMBBELL_PAIR)

    @Test
    fun `(RF-SAU-EXECUCAO-012) C01 Aumentar`() {
        val s = assertNotNull(suggest(listOf(12, 12, 12), listOf(13, 12, 12), listOf(12, 12, 12)))
        assertEquals(LoadChange.Raise to 15.0, s.change to s.loadKg)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-012) C02 Diminuir`() {
        val s = assertNotNull(suggest(listOf(12, 10, 9), listOf(11, 10, 12), listOf(12, 12, 12)))
        assertEquals(LoadChange.Lower to 13.0, s.change to s.loadKg)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-012) C03 Manter`() {
        val s = assertNotNull(suggest(listOf(12, 12, 11), listOf(12, 12, 12), listOf(12, 12, 12)))
        assertEquals(LoadChange.Keep to 14.0, s.change to s.loadKg)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-012) C04 Histórico insuficiente`() {
        assertNull(suggest(listOf(12, 12, 12), listOf(12, 12, 12)))
    }

    private val alone get() = session.copy(exercises = session.exercises.map { it.copy(item = it.item.copy(supersetGroup = null)) })
    private fun linked(vararg at: Int) = at.fold(alone) { s, i -> SessionRules.linkSuperset(s, i, now) }
    private val WorkoutSession.groups get() = exercises.map { it.item.supersetGroup }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C07 Mudar o superset na sessão, de 2 a 4 exercícios`() {
        val four = linked(0, 1, 2)
        assertEquals(listOf(0, 1, 2, 3), SessionRules.blockOf(four, 0))
        assertTrue(!SessionRules.canLinkSuperset(four, 3))
        assertEquals(four, SessionRules.linkSuperset(four, 3, now))
        val threes = linked(0, 1, 3, 4)
        assertEquals(threes, SessionRules.linkSuperset(threes, 2, now), "two groups of 3 do not join")
        assertEquals(listOf(0, 1, 2, 3), SessionRules.blockOf(SessionRules.linkSuperset(linked(0, 2), 1, now), 0), "two pairs do")
        assertTrue(!SessionRules.canLinkSuperset(alone, alone.exercises.lastIndex))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-005) C07 Mudar o superset na sessão, exercício adicionado no meio do grupo`() {
        val item = alone.exercise(6).item.copy(id = "added")
        val (a, b, added, c, d) = SessionRules.addAfter(linked(0, 1, 2), 1, item, emptyList(), now).groups
        assertEquals(listOf(true, null, true, false), listOf(a == b, added, c == d, a == c), "two groups, not the same one twice")
        assertEquals(listOf(null, null, null), SessionRules.addAfter(linked(0), 0, item, emptyList(), now).groups.take(3))
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C01 Descanso automático, a série anunciada foi removida`() {
        val rest = SessionRules.log(session, pullover, 0, now)
        assertEquals(1, rest.rest!!.setIndex)
        val one = SessionRules.removeSet(SessionRules.removeSet(rest, pullover, 2, now), pullover, 1, now)
        assertNull(one.rest!!.setIndex, "nothing left to announce")
        val back = SessionRules.restoreSet(one, one.exercise(pullover).item.id, rest.exercise(pullover).sets[1], false, now)
        assertEquals(1, back.rest!!.setIndex)
    }

    @Test
    fun `(RF-IA-TREINO-003) a série falada de novo corrige a que já estava, sem outro descanso`() {
        val said = SessionRules.logSaid(session, pullover, 0, SessionSet(12, 14.0), now, null)
        val rest = assertNotNull(said.rest)
        w.clock.advance(20)
        val corrected = SessionRules.logSaid(said, pullover, 0, SessionSet(10, 16.0), now, null)
        assertEquals(Triple(true, 10, 16.0), corrected.exercise(pullover).sets[0].let { Triple(it.done, it.reps, it.loadKg) })
        assertEquals(rest, corrected.rest)
        assertEquals(1, corrected.exercise(pullover).pendingSet)
    }

    @Test
    fun `(RF-IA-TREINO-003) C07 desfazer não mexe no que foi feito depois`() {
        val before = session.exercise(pullover).sets[0]
        val item = session.exercise(pullover).item.id
        val two = SessionRules.log(SessionRules.logSaid(session, pullover, 0, SessionSet(12, 14.0), now, null), pullover, 1, now)
        val undone = SessionRules.undoSaid(two, item, 0, before, now, null)
        assertEquals(listOf(false, true, false), undone.exercise(pullover).sets.map { it.done })
        assertEquals(before, undone.exercise(pullover).sets[0])
        assertEquals(undone, SessionRules.undoSaid(undone, item, 0, before, now, null), "nothing left to undo")
        assertEquals(undone, SessionRules.undoSaid(undone, "gone", 0, before, now, null))
    }

    @Test
    fun `(RF-IA-TREINO-006) C03 desfazer o pulo guarda o que já tinha sido feito`() {
        val logged = SessionRules.log(session, pullover, 0, now)
        val back = SessionRules.unskip(SessionRules.skip(logged, pullover, now), session.exercise(pullover).item.id, now)
        assertEquals(pullover to false, back.current to back.exercise(pullover).skipped)
        assertEquals(1, back.exercise(pullover).pendingSet)
        assertEquals(back, SessionRules.unskip(back, session.exercise(pullover).item.id, now), "only what was skipped")
    }

    @Test
    fun `(RF-IA-TREINO-007) C01 o recorde diz o que foi batido`() {
        val past = listOf(ExerciseSession("s", LocalDate.of(2026, 12, 1), "Puxar 1", listOf(LoggedSet(12, 14.0))))
        fun kindOf(reps: Int, loadKg: Double) = SessionRules.records(SessionRules.logSaid(session, pullover, 0, SessionSet(reps, loadKg), now, past)) { past }.map { it.kind }
        assertEquals(listOf(RecordKind.Heaviest), kindOf(12, 16.0))
        assertEquals(listOf(RecordKind.MostReps), kindOf(14, 14.0))
        assertEquals(emptyList(), kindOf(12, 14.0))
    }
}
