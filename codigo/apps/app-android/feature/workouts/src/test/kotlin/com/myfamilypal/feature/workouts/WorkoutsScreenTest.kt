package com.myfamilypal.feature.workouts

import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.height
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.performSemanticsAction
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.adapters.outbound.HttpHealthStore
import com.myfamilypal.feature.workouts.domain.PlanModel
import com.myfamilypal.feature.workouts.domain.Workouts
import com.myfamilypal.feature.workouts.fake.FakeHealthStore
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.LEGS1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.MARINA
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.time.Clock
import java.time.DayOfWeek
import java.time.Duration
import java.time.LocalTime

/** Treinos (RF-SAU-TREINO-001 to -016), mocked layer (DEC-261): the screens over the in-memory store, on a tall phone. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2000dp")
class WorkoutsScreenTest {
    @get:Rule val compose = createComposeRule()
    private var world = HealthWorld()
    private val x by lazy { LibraryScreens(compose, world) }

    private fun exercises(id: String) = world.workout(id).exercises
    private fun plan(member: String = GUILHERME) = world.store.plans.getValue(member)

    private fun withoutWorkouts(memberId: String) {
        world.store.workouts.values.removeAll { it.memberId == memberId }
        world.store.plans.remove(memberId)
    }

    /** Opens the day of [workout] from the overview. */
    private fun day(workout: String) { x.plan(); x.tap(workout) }

    /** From the sheet of the new workout: "Escolher exercícios", the ones picked in the library; returns the workout made. */
    private fun create(vararg names: String): String {
        val before = world.store.workouts.keys.toSet()
        x.tap("Escolher exercícios")
        x.follow()
        names.forEach(x::pick)
        x.tap("Adicionar ${names.size}")
        return (world.store.workouts.keys - before).single()
    }

    // ------------------------------------------------------------------------------------ RF-SAU-TREINO-001 and -002

    @Test
    fun `(RF-SAU-TREINO-001) C01 Lista na tela`() {
        x.plan()
        x.sees("Empurrar 1", "Puxar 1", "Pernas 1", "Empurrar 2", "Puxar 2", "Pernas 2")
        x.sees("Pernas e glúteos · cerca de 1 h 02 · 7 exercícios", "há 5 dias", "ontem")
    }

    @Test
    fun `(RF-SAU-TREINO-001) C02 Sem treinos na tela`() {
        withoutWorkouts(GUILHERME)
        x.plan()
        x.sees("Nenhum treino ainda", "Novo treino", "Criar plano de treino")
        x.tap("Novo treino")
        x.tap("Escolher exercícios")
        assertEquals(MfpRoute.ExerciseLibrary(mode = "pick", memberId = GUILHERME, newName = "Treino A"), x.navigated.single())
    }

    @Test
    fun `(RF-SAU-TREINO-001) C03 Outro adulto na tela`() {
        x.plan("Marina")
        x.sees("Saúde · Marina", "Semana ABC", "A — Peito e tríceps", "B — Pernas e glúteos", "C — Costas e ombros")
    }

    @Test
    fun `(RF-SAU-TREINO-001) C03 Outro adulto com nome longo na tela`() {
        // Feedback of 2026-12-18: with a long name before it, the last chip was squeezed and its name broke letter by
        // letter. The chips keep their width and the row scrolls sideways, as the member chips of the diary.
        val i = world.store.members.indexOfFirst { it.id == MARINA }
        world.store.members[i] = world.store.members[i].copy(name = "Jessica Titschkoski de Almeida")
        x.plan()
        val theo = compose.onNodeWithText("Theo", useUnmergedTree = true).performScrollTo().assertIsDisplayed()
        // One line of the 14 sp label (16.8 sp of line height), not one letter per line.
        assertTrue(theo.getUnclippedBoundsInRoot().height < 24.dp)
        assertTrue(compose.onNodeWithText("Jessica Titschkoski de Almeida", useUnmergedTree = true).getUnclippedBoundsInRoot().height < 24.dp)
        x.tap("Theo")
        x.seesPart("Você é responsável por ele")
    }

    @Test
    fun `(RF-SAU-TREINO-002) C01 Detalhe na tela`() {
        day("Pernas 1")
        val names = exercises(LEGS1).map { it.name }.toTypedArray()
        x.sees(*names)
        assertEquals(names.toList(), x.order(*names))
        x.sees("3 × 12 · 150 kg", "3 × 15", "Iniciar este treino")
        x.tapLabel("Ações do treino")
        x.tap("Editar treino")
        assertEquals(MfpRoute.WorkoutEdit(LEGS1), x.navigated.single())
    }

    // ------------------------------------------------------------------------------------ RF-SAU-TREINO-007 (quick log)

    @Test
    fun `(RF-SAU-TREINO-007) C04 Registro rapido sem a execucao na tela`() {
        day("Puxar 1")
        x.tapLabel("Ações do treino")
        x.sees("Registrar como feito", "Sem passar pela execução")
        x.tap("Registrar como feito")
        x.sees("Registrar treino feito", "Puxar 1 · sem as séries. O Dia 2 conta como feito, e o próximo passa a ser o Dia 3.")
        x.sees("Hoje · 8 dez 2026", "09:00", "58", "min")
        x.tap("Registrar")
        x.sees("Puxar 1 registrado hoje. O próximo é o Dia 3.")
        assertEquals(PULL1, world.store.quickLogs.values.single().workoutId)
    }

    @Test
    fun `(RF-SAU-TREINO-007) C05 uma hora depois de agora e recusada na tela`() {
        day("Puxar 1")
        x.tapLabel("Ações do treino")
        x.tap("Registrar como feito")
        x.type("Hora", "10:00")
        x.tap("Registrar")
        x.sees("Informe uma hora até agora.")
        assertTrue(world.store.quickLogs.isEmpty())
    }

    @Test
    fun `(RF-SAU-TREINO-007) C06 Treino em andamento na tela`() {
        world.store.openSession()
        day("Puxar 1")
        x.sees("Continuar treino")
        x.tapLabel("Ações do treino")
        x.sees("Editar treino")
        x.doesNotSee("Registrar como feito")
    }

    @Test
    fun `(RF-SAU-TREINO-007) C06 o leitor de tela le o aviso inteiro antes de Continuar (DIV-2634)`() {
        world.store.openSession()
        x.plan()
        compose.onNode(hasText("Treino em andamento") and hasText("Puxar 1", substring = true)).assertIsDisplayed()
    }

    // ------------------------------------------------------------------------------------ RF-SAU-TREINO-003 to -005

    @Test
    fun `(RF-SAU-TREINO-003) C01 Treino valido na tela`() {
        x.plan()
        x.tap("Adicionar treino")
        val id = create("Supino reto com barra")
        assertEquals(GUILHERME, world.workout(id).memberId)
        x.plan()
        x.tap(world.workout(id).name)
        x.tapLabel("Ações de Supino reto com barra")
        x.tap("Editar séries e descanso")
        x.tap("Adicionar série")
        (1..4).forEach { x.type("Carga da série $it", "60"); x.type("Repetições da série $it", "10") }
        x.tap("Pronto")
        x.sees("4 × 10 · 60 kg")
    }

    @Test
    fun `(RF-SAU-TREINO-003) C02 Exercicio por duracao na tela`() {
        x.plan()
        x.tap("Adicionar treino")
        val id = create("Prancha")
        x.plan()
        x.tap(world.workout(id).name)
        x.tapLabel("Ações de Prancha")
        x.tap("Editar séries e descanso")
        // By time there is no load and no repetition column (DIV-1613), and the time is typed as digits.
        x.noLabel("Repetições da série 1")
        x.noLabel("Carga da série 1")
        (1..3).forEach { x.type("Tempo da série $it", "45") }
        x.tap("Pronto")
        x.sees("3 × 45 s")
        assertTrue(exercises(id).single().sets.let { s -> s.size == 3 && s.all { it.durationSeconds == 45 && it.reps == null } })
    }

    @Test
    fun `(RF-SAU-TREINO-003) C03 Treino sem exercicios na tela`() {
        x.plan()
        x.tap("Adicionar treino")
        x.tap("Escolher exercícios")
        x.follow()
        x.doesNotSee("Adicionar 0")
        x.open(MfpRoute.WorkoutEdit(LEGS1))
        // A workout that loses its last exercise cannot be saved.
        val before = exercises(LEGS1)
        before.forEach { e -> x.tapLabel("Ações de ${e.name}"); if (x.count("Remover do dia") == 1) x.tap("Remover do dia") }
        x.sees("Escolha ao menos um exercício.")
        x.tap("Salvar")
        assertTrue(exercises(LEGS1).isNotEmpty())
    }

    @Test
    fun `(RF-SAU-TREINO-003) C03 O unico exercicio do treino nao sai pelo detalhe`() {
        x.plan()
        x.tap("Adicionar treino")
        val id = create("Prancha")
        val before = exercises(id)
        day(world.workout(id).name)
        x.tapLabel("Ações de Prancha")
        x.tap("Remover do dia")
        x.sees("Escolha ao menos um exercício.", "Prancha")
        assertEquals(before, exercises(id))
    }

    @Test
    fun `(RF-SAU-TREINO-003) C04 Dependente com conta vinculada na tela`() {
        world.signInAs(THEO)
        x.plan()
        x.doesNotSee("Marina")
        assertEquals("no chip to choose another person", 0, x.count("Guilherme"))
        x.tap("Adicionar treino")
        assertEquals(THEO, world.workout(create("Prancha")).memberId)
        assertEquals(THEO, (x.navigated.single() as MfpRoute.ExerciseLibrary).memberId)
    }

    @Test
    fun `(RF-SAU-TREINO-004) C01 Atualizar carga na tela`() {
        val sessions = world.store.history.toMap()
        day("Pernas 1")
        x.tapLabel("Ações de Leg press 45°")
        x.tap("Editar séries e descanso")
        (1..3).forEach { x.type("Carga da série $it", "62,5") }
        x.tap("Pronto")
        x.sees("3 × 12 · 62,5 kg")
        assertEquals(sessions, world.store.history.toMap())
    }

    @Test
    fun `(RF-SAU-TREINO-005) C01 Exclusao na tela`() {
        val sessions = world.store.history.toMap()
        day("Pernas 1")
        x.tapLabel("Ações do treino")
        x.tap("Excluir treino")
        x.sees("Excluir “Pernas 1”?", "Ele sai do plano. As sessões já registradas ficam.")
        x.tap("Excluir")
        x.doesNotSee("Pernas 1")
        x.sees("Pernas 2")
        assertFalse(LEGS1 in plan().cycle)
        assertEquals(sessions, world.store.history.toMap())
    }

    // ------------------------------------------------------------------------------------ RF-SAU-TREINO-006

    @Test
    fun `(RF-SAU-TREINO-006) C01 Montar o plano na tela`() {
        x.plan()
        x.tapLabel("Ações do plano de treino")
        x.tap("Por dia da semana")
        listOf("Segunda" to "Empurrar 1", "Terça" to "Folga", "Quarta" to "Puxar 1", "Quinta" to "Folga", "Sexta" to "Pernas 1", "Sábado" to "Folga", "Domingo" to "Folga").forEach { (d, w) -> x.choose(d, w) }
        x.tap("Salvar")
        assertEquals(listOf("w-push1", null, "w-pull1", null, "w-legs1", null, null), DayOfWeek.entries.map { plan().weekly[it] })
        x.label("Semana do plano").assertExists()
        assertEquals("a rest is a dash", 4, x.count("–"))
        x.seesPart("Por dia da semana · 3 treinos")
    }

    @Test
    fun `(RF-SAU-TREINO-006) C01 Montar o plano na tela, com horario`() {
        x.plan("Marina")
        x.tapLabel("Ações do plano de treino")
        x.tap("Por estrutura")
        assertEquals(PlanModel.Cycle, plan(MARINA).model)
        x.tapLabel("Ações do plano de treino")
        x.tap("Por dia da semana")
        x.fill("Horário de Segunda", "25:00")
        x.text("Salvar").let { compose.onNode(androidx.compose.ui.test.hasText("Salvar") and androidx.compose.ui.test.hasClickAction()).assertIsNotEnabled() }
        x.fill("Horário de Segunda", "7:30")
        x.tap("Salvar")
        assertEquals(mapOf(DayOfWeek.MONDAY to LocalTime.of(7, 30)), plan(MARINA).times)
        x.sees("7:30")
    }

    @Test
    fun `(RF-SAU-TREINO-006) C02 Proximo treino na tela`() {
        x.plan("Marina")
        x.sees("Próximo treino · amanhã 18:00 · B — Pernas e glúteos")
    }

    @Test
    fun `(RF-SAU-TREINO-006) C03 Folga na tela`() {
        x.plan("Marina")
        x.sees("Domingo")
        assertEquals("Tuesday, Thursday, Saturday and Sunday", 4, x.count("Folga"))
    }

    @Test
    fun `(RF-SAU-TREINO-006) C04 Sem lembrete na tela`() {
        x.plan("Marina")
        x.doesNotSee("embrete", "otifica")
        val app = org.robolectric.RuntimeEnvironment.getApplication()
        val manager = app.getSystemService(android.app.NotificationManager::class.java)
        assertTrue(manager.activeNotifications.isEmpty())
        val alarms = org.robolectric.Shadows.shadowOf(app.getSystemService(android.app.AlarmManager::class.java))
        assertTrue(alarms.scheduledAlarms.isEmpty())
    }

    // ------------------------------------------------------------------------------------ RF-SAU-TREINO-008

    @Test
    fun `DIV-2441 o dependente com conta nao ve o aviso de quem cuida dele`() {
        world.signInAs(THEO)
        x.plan()
        x.sees("Adicionar treino")
        x.doesNotSee("Você é responsável por ele")
    }

    @Test
    fun `(RF-SAU-TREINO-008) C01 Responsavel na tela`() {
        x.plan("Theo")
        x.seesPart("Você é responsável por ele")
        x.seesPart("montado por Guilherme")
        x.tap("Adicionar treino")
        assertEquals(THEO, world.workout(create("Prancha")).memberId)
    }

    @Test
    fun `(RF-SAU-TREINO-008) C01 Quem montou o plano por dia da semana na tela`() {
        world.store.plans[MARINA] = plan(MARINA).copy(builtBy = "Equipe My Family Pal")
        x.plan("Marina")
        x.seesPart("Por dia da semana · 3 treinos · montado por Equipe My Family Pal · próximo: amanhã 18:00")
    }

    @Test
    fun `(RF-SAU-TREINO-008) C02 Membro adulto tambem e responsavel na tela`() {
        world.signInAs(MARINA)
        x.plan("Theo")
        x.tap("Adicionar treino")
        assertEquals(THEO, world.workout(create("Prancha")).memberId)
    }

    @Test
    fun `(RF-SAU-TREINO-008) C03 Quem nao e responsavel na tela`() {
        world.store.members += com.myfamilypal.feature.workouts.domain.HealthMember("m-lia", "Lia", tone = 4, dependent = true, guardedByViewer = false)
        world.signInAs("m-lia")
        x.plan()
        x.doesNotSee("Theo", "Corpo todo")
        x.sees("Nenhum treino ainda")
    }

    // ------------------------------------------------------------------------------------ RF-SAU-TREINO-010

    @Test
    fun `(RF-SAU-TREINO-010) C01 Plano por estrutura com folgas na tela`() {
        x.plan()
        x.sees("Empurrar, puxar e pernas", "Pernas e glúteos · cerca de 1 h 02 · 7 exercícios", "há 5 dias")
        x.seesPart("Ciclo de 8 dias · 6 treinos, 2 folgas")
        assertEquals(2, x.count("Folga"))
    }

    @Test
    fun `(RF-SAU-TREINO-010) C02 Exemplos de estrutura na tela`() {
        x.plan()
        x.tap("Adicionar folga")
        x.tap("Adicionar folga")
        x.seesPart("Ciclo de 10 dias · 6 treinos, 4 folgas")
    }

    private fun structure(s: String) {
        val ids = mapOf("A" to "w-push1", "B" to "w-pull1", "C" to "w-legs1", "D" to "w-push2", "E" to "w-pull2", "folga" to null)
        world.store.plans[GUILHERME] = plan().copy(cycle = s.split(" ").map(ids::getValue), lastDonePosition = null)
        x.plan()
    }

    @Test fun `(RF-SAU-TREINO-010) C03 ciclo de 8 dias na tela`() { structure("A B C folga A B C folga"); x.seesPart("Ciclo de 8 dias · 6 treinos, 2 folgas") }
    @Test fun `(RF-SAU-TREINO-010) C03 ciclo de 10 dias na tela`() { structure("A B C D folga A B C D folga"); x.seesPart("Ciclo de 10 dias · 8 treinos, 2 folgas") }
    @Test fun `(RF-SAU-TREINO-010) C03 ciclo de 5 dias na tela`() { structure("A B C D E"); x.seesPart("Ciclo de 5 dias · 5 treinos, 0 folgas") }
    @Test fun `(RF-SAU-TREINO-010) C03 ciclo de 1 dia na tela (DIV-224)`() { structure("A"); x.seesPart("Ciclo de 1 dia · 1 treino, 0 folgas") }

    @Test
    fun `(RF-SAU-TREINO-010) C04 Proximo treino pula a folga na tela`() {
        world.store.plans[GUILHERME] = plan().copy(lastDonePosition = 2)
        x.plan()
        x.sees("Folga sugerida entre treinos", "Próximo")
        x.seesPart("próximo: Dia 5, Empurrar 2")
        x.tap("Iniciar treino · Dia 5")
        assertEquals(MfpRoute.WorkoutSession(workoutId = "w-push2", memberId = GUILHERME), x.navigated.single())
    }

    @Test
    fun `(RF-SAU-TREINO-010) C05 Dias livres na tela`() {
        world = HealthWorld(FakeHealthStore(clock = Clock.offset(FakeHealthStore.prototypeClock(), Duration.ofDays(3))).seed())
        val later = world.store.workouts.mapValues { (_, w) -> w.copy(lastSessionOn = w.lastSessionOn?.minusDays(3)) }
        world.store.workouts.putAll(later)
        x.plan()
        x.sees("há 4 dias", "Iniciar treino · Dia 2")
        x.seesPart("próximo: Dia 2, Puxar 1")
    }

    @Test
    fun `(RF-SAU-TREINO-010) C06 Volta ao inicio na tela`() {
        world.store.plans[GUILHERME] = plan().copy(lastDonePosition = 6)
        x.plan()
        x.sees("Folga sugerida; depois, o ciclo recomeça no Dia 1", "Iniciar treino · Dia 1")
    }

    @Test
    fun `(RF-SAU-TREINO-010) C07 Reordenar o ciclo na tela`() {
        val sessions = world.store.history.toMap()
        x.plan()
        x.drag("Folga sugerida entre treinos", "Puxar 1")
        assertEquals(listOf("w-push1", null, "w-pull1", "w-legs1", "w-push2", "w-pull2", "w-legs2", null), plan().cycle)
        assertEquals(listOf("Empurrar 1", "Folga sugerida entre treinos", "Puxar 1"), x.order("Puxar 1", "Empurrar 1", "Folga sugerida entre treinos"))
        x.sees("Iniciar treino · Dia 3")
        x.sees("Dia 3 · Puxar 1")
        assertEquals(sessions, world.store.history.toMap())
    }

    @Test
    fun `(RF-SAU-TREINO-010) C07 Reordenar o ciclo na tela, sem arrastar`() {
        x.plan()
        val node = compose.onNode(androidx.compose.ui.test.hasText("Puxar 1") and androidx.compose.ui.test.hasClickAction()).fetchSemanticsNode()
        val up = node.config.getOrNull(SemanticsActions.CustomActions)!!.single { it.label == "Mover para cima" }
        compose.runOnIdle { up.action() }
        compose.waitForIdle()
        assertEquals(listOf("w-pull1", "w-push1", "w-legs1"), plan().cycle.take(3))
    }

    @Test
    fun `(RF-SAU-TREINO-010) C08 Trocar o modelo do plano na tela`() {
        val workouts = world.store.workouts.toMap()
        x.plan()
        x.tapLabel("Ações do plano de treino")
        x.tap("Por dia da semana")
        x.label("Segunda: Empurrar 1").assertExists()
        x.label("Quinta: Folga").assertExists()
        x.tap("Salvar")
        assertEquals(PlanModel.Weekly, plan().model)
        x.seesPart("Por dia da semana · 6 treinos")
        assertEquals(workouts, world.store.workouts.toMap())
    }

    // ------------------------------------------------------------------------------------ RF-SAU-TREINO-011

    @Test
    fun `(RF-SAU-TREINO-011) C01 Series diferentes na tela`() {
        day("Puxar 1")
        x.tapLabel("Ações de Remada curvada com barra")
        x.tap("Editar séries e descanso")
        x.tap("Adicionar série")
        listOf(13, 9, 11, 11).forEachIndexed { i, r -> x.type("Repetições da série ${i + 1}", "$r"); x.type("Carga da série ${i + 1}", "40") }
        x.tap("Pronto")
        x.seesPart("4 × 13, 9, 11, 11")
    }

    @Test
    fun `(RF-SAU-TREINO-011) C02 Series iguais na tela`() {
        day("Puxar 1")
        x.sees("3 × 12 · 14 kg")
    }

    @Test
    fun `(RF-SAU-TREINO-011) C03 Ajuste em lote na tela`() {
        day("Pernas 1")
        x.tapLabel("Ações de Leg press 45°")
        x.tap("Editar séries e descanso")
        x.tap("Aplicar às séries seguintes")
        x.type("Carga da série 1", "160")
        x.tap("Pronto")
        x.sees("3 × 12 · 160 kg")
    }

    @Test
    fun `(RF-SAU-TREINO-011) C03 Ajuste em lote na tela - the load typed before ticking the box goes to the following sets (DIV-229)`() {
        day("Pernas 1")
        x.tapLabel("Ações de Leg press 45°")
        x.tap("Editar séries e descanso")
        x.type("Carga da série 1", "160")
        x.tap("Aplicar às séries seguintes")
        x.tap("Pronto")
        x.sees("3 × 12 · 160 kg")
        assertEquals(List(3) { 160.0 }, exercises(LEGS1).first { it.exerciseId == "leg-press-45" }.sets.map { it.loadKg })
    }

    @Test
    fun `(RF-SAU-TREINO-011) C03 Ajuste em lote na tela - with the service still reading the old sets, the screen keeps the new ones (DIV-228)`() {
        day("Pernas 1")
        x.tapLabel("Ações de Leg press 45°")
        x.tap("Editar séries e descanso")
        x.tap("Aplicar às séries seguintes")
        x.type("Carga da série 1", "160")
        world.store.laggingReads = 2
        x.tap("Pronto")
        x.settle()
        x.sees("3 × 12 · 160 kg")
    }

    // ------------------------------------------------------------------------------------ RF-SAU-TREINO-012 and -013

    @Test
    fun `(RF-SAU-TREINO-012) C01 Arrastar na tela`() {
        val minutes = Workouts.estimatedMinutes(world.workout(LEGS1))
        day("Pernas 1")
        x.drag("Mesa flexora", "Leg press 45°")
        assertEquals(listOf("back-squat", "lying-leg-curl", "leg-press-45", "leg-extension"), exercises(LEGS1).take(4).map { it.exerciseId })
        assertEquals(listOf("Mesa flexora", "Leg press 45°"), x.order("Leg press 45°", "Mesa flexora"))
        assertEquals(minutes, Workouts.estimatedMinutes(world.workout(LEGS1)))
    }

    @Test
    fun `(RF-SAU-TREINO-012) C01 Arrastar na tela de editar`() {
        x.open(MfpRoute.WorkoutEdit(LEGS1))
        x.drag("Leg press 45°", "Mesa flexora")
        x.tap("Salvar")
        assertEquals(listOf("back-squat", "leg-extension", "lying-leg-curl", "leg-press-45"), exercises(LEGS1).take(4).map { it.exerciseId })
    }

    @Test
    fun `(RF-SAU-TREINO-012) C02 Reordenar sem arrastar (acessibilidade) na tela`() {
        day("Pernas 1")
        x.tapLabel("Ações de Leg press 45°")
        x.tap("Mover para cima")
        assertEquals(listOf("leg-press-45", "back-squat"), exercises(LEGS1).take(2).map { it.exerciseId })
        x.tapLabel("Ações de Leg press 45°")
        x.tap("Mover para baixo")
        assertEquals(listOf("back-squat", "leg-press-45"), exercises(LEGS1).take(2).map { it.exerciseId })
    }

    @Test
    fun `(RF-SAU-TREINO-012) C03 Superset se move junto na tela`() {
        day("Puxar 1")
        x.tapLabel("Ações de Tríceps corda")
        x.tap("Mover para cima")
        assertEquals(listOf("barbell-curl", "triceps-rope-pushdown", "lat-pulldown"), exercises(PULL1).takeLast(3).map { it.exerciseId })
        x.drag("Tríceps corda", "Barra fixa")
        assertEquals(listOf("barbell-curl", "triceps-rope-pushdown"), exercises(PULL1).take(2).map { it.exerciseId })
        assertEquals(1, exercises(PULL1).take(2).map { it.supersetGroup }.distinct().size)
    }

    @Test
    fun `(RF-SAU-TREINO-013) C01 Criar superset na tela`() {
        world.store.workouts[PULL1] = world.workout(PULL1).let { w -> w.copy(exercises = w.exercises.map { it.copy(supersetGroup = null) }) }
        day("Puxar 1")
        x.doesNotSee("SUPERSET")
        x.tapLabel("Ações de Rosca direta")
        x.tap("Fazer superset com…")
        x.seesPart("SUPERSET")
        assertEquals(listOf("barbell-curl", "triceps-rope-pushdown"), exercises(PULL1).filter { it.supersetGroup != null }.map { it.exerciseId })
    }

    @Test
    fun `(RF-SAU-TREINO-013) C01 Criar superset na tela - with the service still reading the old workout, the superset stays (DIV-228)`() {
        world.store.workouts[PULL1] = world.workout(PULL1).let { w -> w.copy(exercises = w.exercises.map { it.copy(supersetGroup = null) }) }
        day("Puxar 1")
        x.tapLabel("Ações de Rosca direta")
        world.store.laggingReads = 2
        x.tap("Fazer superset com…")
        x.settle()
        x.seesPart("SUPERSET")
    }

    @Test
    fun `(RF-SAU-TREINO-013) C02 Desfazer superset na tela - with the service still reading the old workout, it stays undone (DIV-228)`() {
        day("Puxar 1")
        world.store.laggingReads = 2
        x.tap("Desfazer superset")
        x.settle()
        x.doesNotSee("SUPERSET")
    }

    @Test
    fun `(RF-SAU-TREINO-013) C02 Desfazer superset na tela - the one just created, over another whose number the service changed (DIV-2297)`() {
        day("Puxar 1")
        x.tapLabel("Ações de Barra fixa")
        x.tap("Fazer superset com…")
        // The service numbers the groups in order of appearance: the new one, above, becomes 1 and the other becomes 2.
        world.store.workouts[PULL1] = world.workout(PULL1).let { w ->
            val numbers = HttpHealthStore.supersetNumbers(w.exercises.map { it.supersetGroup })
            w.copy(exercises = w.exercises.mapIndexed { i, e -> e.copy(supersetGroup = numbers[i]) })
        }
        compose.onAllNodesWithText("Desfazer superset", useUnmergedTree = true).onFirst().performClick()
        compose.waitForIdle()
        assertEquals(listOf("barbell-curl", "triceps-rope-pushdown"), exercises(PULL1).filter { it.supersetGroup != null }.map { it.exerciseId })
    }

    @Test
    fun `(RF-SAU-TREINO-013) C02 Desfazer superset na tela`() {
        val before = exercises(PULL1).map { it.id }
        day("Puxar 1")
        x.tap("Desfazer superset")
        x.doesNotSee("SUPERSET")
        assertEquals(before, exercises(PULL1).map { it.id })
        assertTrue(exercises(PULL1).all { it.supersetGroup == null })
    }

    // ------------------------------------------------------------------------------------ RF-SAU-TREINO-015 and -016

    @Test
    fun `(RF-SAU-TREINO-015) C01 Descanso padrao na tela`() {
        day("Puxar 1")
        x.tap("Adicionar exercício")
        x.follow()
        x.pick(facePull())
        x.tap("Adicionar 1 ao Dia 2")
        assertEquals(90, exercises(PULL1).last().restSeconds)
        day("Puxar 1")
        x.tapLabel("Ações de ${facePull()}")
        x.tap("Editar séries e descanso")
        x.sees("1:30")
        x.fill("Descanso entre séries", "2:00")
        x.tap("Pronto")
        assertEquals(120, exercises(PULL1).last().restSeconds)
    }

    private fun facePull() = world.exercise("face-pull").name

    @Test
    fun `(RF-SAU-TREINO-015) C02 Duracao estimada na tela`() {
        world.store.workouts[LEGS1] = world.workout(LEGS1).copy(manualMinutes = null)
        val calculated = Workouts.estimatedMinutes(world.workout(LEGS1))
        assertNotEquals(62, calculated)
        x.plan()
        x.seesPart("Pernas e glúteos · cerca de ${hours(calculated)} · 7 exercícios")
        // Informed by hand, the informed one counts.
        x.seesPart("cerca de 58 min · 7 exercícios")
    }

    private fun hours(m: Int) = if (m < 60) "$m min" else if (m % 60 == 0) "${m / 60} h" else "%d h %02d".format(m / 60, m % 60)

    @Test
    fun `(RF-SAU-TREINO-016) C01 Copiar para outro adulto na tela`() {
        x.plan()
        x.tapLabel("Ações do plano de treino")
        x.tap("Copiar para…")
        x.sees("Copiar “Empurrar, puxar e pernas” para…")
        x.tap("Copiar")
        x.sees("Plano de treino copiado para Marina. As mudanças daqui em diante não se propagam.")
        val copy = plan(MARINA)
        assertEquals("Guilherme", copy.builtBy)
        assertTrue(copy.cycle.filterNotNull().map(world::workout).all { it.memberId == MARINA && it.lastSessionOn == null })
    }

    @Test
    fun `(RF-SAU-TREINO-016) C02 Copiar para um dependente na tela`() {
        day("Pernas 1")
        x.tapLabel("Ações do treino")
        x.tap("Copiar para…")
        x.seesPart("as cargas vão em branco")
        compose.onNode(androidx.compose.ui.test.hasText("Dependente", substring = true) and androidx.compose.ui.test.hasClickAction()).let { it.performClickAndWait() }
        x.tap("Copiar")
        val copy = world.store.workouts.values.single { it.memberId == THEO && it.name == "Pernas 1" }
        assertTrue(copy.exercises.flatMap { it.sets }.all { it.loadKg == null })
    }

    private fun androidx.compose.ui.test.SemanticsNodeInteraction.performClickAndWait() {
        performSemanticsAction(SemanticsActions.OnClick)
        compose.waitForIdle()
    }

    @Test
    fun `(RF-SAU-TREINO-016) C03 Copia independente na tela`() {
        x.plan()
        x.tapLabel("Ações do plano de treino")
        x.tap("Copiar para…")
        x.tap("Copiar")
        val copied = plan(MARINA).cycle.filterNotNull().map(world::workout)
        x.tap("Pernas 1")
        x.tapLabel("Ações de Leg press 45°")
        x.tap("Remover do dia")
        assertNull(exercises(LEGS1).firstOrNull { it.exerciseId == "leg-press-45" })
        assertEquals(copied, plan(MARINA).cycle.filterNotNull().map(world::workout))
        x.plan("Marina")
        x.tap("Pernas 1")
        x.sees("Leg press 45°")
    }

    @Test
    fun `(RF-SAU-TREINO-016) C04 Sem permissao na tela`() {
        world.signInAs(THEO)
        x.plan()
        x.tapLabel("Ações do plano de treino")
        x.tap("Copiar para…")
        x.doesNotSee("Marina", "Adulto")
        assertEquals(0, x.count("Guilherme"))
    }
}
