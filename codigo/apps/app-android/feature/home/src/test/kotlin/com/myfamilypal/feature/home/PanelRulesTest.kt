package com.myfamilypal.feature.home

import com.myfamilypal.feature.home.domain.CompleteRun
import com.myfamilypal.feature.home.domain.DayProgress
import com.myfamilypal.feature.home.domain.EnergyToday
import com.myfamilypal.feature.home.domain.GoalWidget
import com.myfamilypal.feature.home.domain.HealthDay
import com.myfamilypal.feature.home.domain.HealthRead
import com.myfamilypal.feature.home.domain.HealthSetup
import com.myfamilypal.feature.home.domain.HealthToday
import com.myfamilypal.feature.home.domain.HomeHealthSummary
import com.myfamilypal.feature.home.domain.HomeNutritionSummary
import com.myfamilypal.feature.home.domain.MacroToday
import com.myfamilypal.feature.home.domain.MealSlot
import com.myfamilypal.feature.home.domain.MealSlot.AfternoonSnack
import com.myfamilypal.feature.home.domain.MealSlot.Breakfast
import com.myfamilypal.feature.home.domain.MealSlot.Dinner
import com.myfamilypal.feature.home.domain.MealSlot.LateSnack
import com.myfamilypal.feature.home.domain.MealSlot.Lunch
import com.myfamilypal.feature.home.domain.MealState
import com.myfamilypal.feature.home.domain.MemberHealth
import com.myfamilypal.feature.home.domain.MemberKind
import com.myfamilypal.feature.home.domain.MemberNutrition
import com.myfamilypal.feature.home.domain.MemberStatus
import com.myfamilypal.feature.home.domain.MenuMeal
import com.myfamilypal.feature.home.domain.NutritionDay
import com.myfamilypal.feature.home.domain.NutritionSetup
import com.myfamilypal.feature.home.domain.NutritionToday
import com.myfamilypal.feature.home.domain.OpenWorkout
import com.myfamilypal.feature.home.domain.PanelMember
import com.myfamilypal.feature.home.domain.PanelSlot
import com.myfamilypal.feature.home.domain.Streak
import com.myfamilypal.feature.home.domain.SummaryPeriod
import com.myfamilypal.feature.home.domain.TodayWorkouts
import com.myfamilypal.feature.home.domain.TopGoal
import com.myfamilypal.feature.home.domain.WeekMenu
import com.myfamilypal.feature.home.domain.WorkoutState
import com.myfamilypal.feature.home.domain.bestStreak
import com.myfamilypal.feature.home.domain.celebratesNow
import com.myfamilypal.feature.home.domain.dayProgress
import com.myfamilypal.feature.home.domain.diaryDone
import com.myfamilypal.feature.home.domain.diaryIsEmpty
import com.myfamilypal.feature.home.domain.diaryRings
import com.myfamilypal.feature.home.domain.earlierRun
import com.myfamilypal.feature.home.domain.energyToday
import com.myfamilypal.feature.home.domain.familyWeek
import com.myfamilypal.feature.home.domain.goalWidget
import com.myfamilypal.feature.home.domain.menuWeek
import com.myfamilypal.feature.home.domain.panelMembers
import com.myfamilypal.feature.home.domain.panelOrder
import com.myfamilypal.feature.home.domain.streakOf
import com.myfamilypal.feature.home.domain.todayMenu
import com.myfamilypal.feature.home.domain.todayOf
import com.myfamilypal.feature.home.domain.todayWorkouts
import com.myfamilypal.feature.home.domain.withOpenWorkouts
import com.myfamilypal.feature.home.domain.trainingWeek
import java.time.LocalDate
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

// Rules of the Home panel on Android, the same scenarios as the web-app's domain tests. "Now" is Tuesday 8 Dec 2026, 19:30.
class PanelRulesTest {
    private val today = LocalDate.of(2026, 12, 8)
    private val monday = LocalDate.of(2026, 12, 7)
    private val now = today.atTime(19, 30)
    private val all = listOf(Breakfast, Lunch, AfternoonSnack, Dinner)

    private fun person(id: String, kind: MemberKind = MemberKind.Adult, status: MemberStatus = MemberStatus.Active) = PanelMember(id, id, kind, status)
    private val guilherme = person("guilherme")
    private val marina = person("marina")
    private val lia = person("lia", MemberKind.Dependent)
    private val family = listOf(guilherme, marina, lia)

    /** [logged]: meals by days ago. */
    private data class Food(val kcal: Number = 0, val target: Int? = null, val logged: Map<Int, List<MealSlot>> = emptyMap(), val planned: List<MealSlot>? = null)

    private fun nutrition(vararg members: Pair<String, Food>, span: Int = 8): HomeNutritionSummary {
        val none = MacroToday(0.0, null)
        return HomeNutritionSummary(
            date = today,
            from = today.minusDays(span - 1L),
            members = members.map { (id, f) ->
                MemberNutrition(id, NutritionToday(f.kcal.toDouble(), f.target?.toDouble(), none, none, none), (span - 1 downTo 0).map { ago ->
                    val planned = f.planned ?: all
                    val logged = f.logged[ago].orEmpty()
                    NutritionDay(today.minusDays(ago.toLong()), planned, logged, if (planned.isEmpty()) logged.size >= 3 else logged.containsAll(planned))
                })
            },
            setup = NutritionSetup(0, 2, 0, 7, everHadMenu = false, loggedAnyMeal = false),
        )
    }

    /** [asked]: days ago that asked for a workout, and whether it was done. */
    private data class Training(
        val state: WorkoutState = WorkoutState.NoPlan,
        val time: String? = null,
        val workout: String? = null,
        val asked: Map<Int, Boolean> = emptyMap(),
        val sessions: Map<Int, Int> = emptyMap(),
        val goal: Pair<String, Int>? = null,
        val goals: Int = if (goal == null) 0 else 1,
    )

    private fun health(vararg members: Pair<String, Training>, span: Int = 8) = HomeHealthSummary(
        date = today,
        from = today.minusDays(span - 1L),
        members = members.map { (id, t) ->
            MemberHealth(
                memberId = id,
                today = HealthToday(t.state, t.workout?.let { "W" }, t.workout, t.time, if (t.state == WorkoutState.InProgress) "S" else null),
                days = (span - 1 downTo 0).map { HealthDay(today.minusDays(it.toLong()), t.sessions[it] ?: 0, it in t.asked, t.asked[it] ?: true) },
                topGoal = t.goal?.let { TopGoal("G", it.first, it.second) },
                activeGoals = t.goals,
            )
        },
        setup = HealthSetup(0, hasPlan = false, everHadGoal = false, hasProgress = false),
    )

    private fun known(vararg members: Pair<String, Training>) = HealthRead.Known(health(*members))
    private fun progress(food: Food, training: Training? = null) =
        dayProgress(today, nutrition("guilherme" to food).members[0], training?.let { health("guilherme" to it).members[0] })
    private fun completeFor(vararg ago: Int) = Food(logged = ago.associateWith { all })
    private fun streak(food: Food, training: Training = Training()) = streakOf("guilherme", nutrition("guilherme" to food), health("guilherme" to training))
    private fun menu(meals: List<Triple<LocalDate, MealSlot, String>>, draft: Boolean = false, weekStart: LocalDate = monday) =
        WeekMenu("M-$weekStart", weekStart, draft, meals.map { (d, s, name) -> MenuMeal(d, s, name, name) })
    private val tuesday = listOf(Triple(today, Dinner, "Salada"), Triple(today, Breakfast, "Tapioca"), Triple(today, Lunch, "Frango"), Triple(today, AfternoonSnack, "Iogurte"))
    private fun states(hour: Int, meals: List<Triple<LocalDate, MealSlot, String>> = tuesday) = todayMenu(listOf(menu(meals)), today.atTime(hour, 0))?.meals?.map { it.state }

    @Test fun `RF-INI-PAINEL-001 C01 ordem do painel, sem os widgets de um módulo escondido`() {
        assertEquals(PanelSlot.entries, panelOrder(diary = true, menu = true, workouts = true, goals = true))
        assertEquals(listOf(PanelSlot.Diary, PanelSlot.Celebration, PanelSlot.FullDay, PanelSlot.Streak), panelOrder(diary = true, menu = false, workouts = false, goals = false))
        assertEquals(listOf(PanelSlot.WorkoutToday, PanelSlot.WorkoutWeek, PanelSlot.Goals), panelOrder(diary = false, menu = false, workouts = true, goals = true))
        assertEquals(listOf(PanelSlot.MenuToday), panelOrder(diary = false, menu = true, workouts = false, goals = false))
    }

    @Test fun `RF-INI-PAINEL-002 C01 um anel por membro`() {
        val rings = diaryRings(family, nutrition("guilherme" to Food(1240, 2100), "marina" to Food(1800, 1800), "lia" to Food()), known())
        assertEquals(listOf(59, 100, 0), rings.map { Math.round(it.progress * 100) })
        // Above the target the ring stays full and the number keeps the value.
        val above = diaryRings(listOf(guilherme), nutrition("guilherme" to Food(2250, 2100)), known()).single()
        assertEquals(1f, above.progress)
        assertEquals(2250.0, above.consumedKcal, 0.0)
    }

    @Test fun `RF-INI-PAINEL-002 C01 o anel fecha com os números inteiros da tela (DIV-378)`() {
        fun ring(kcal: Number) = diaryRings(listOf(marina), nutrition("marina" to Food(kcal, 1800)), known()).single().progress
        assertEquals(1f, ring(1799.6))
        assertTrue(ring(1799.4) < 1f)
    }

    @Test fun `RF-INI-PAINEL-002 C02 membro sem meta`() {
        val two = mapOf(0 to listOf(Breakfast, Lunch))
        val withMenu = diaryRings(listOf(lia), nutrition("lia" to Food(logged = two, planned = listOf(Breakfast, Lunch, Dinner))), known()).single()
        assertNull(withMenu.targetKcal)
        assertEquals(2, withMenu.loggedMeals)
        assertEquals(2f / 3, withMenu.progress)
        assertEquals(0.5f, diaryRings(listOf(lia), nutrition("lia" to Food(logged = two, planned = emptyList())), known()).single().progress)
    }

    @Test fun `RF-INI-PAINEL-003 C01 próxima refeição em destaque`() {
        assertEquals(listOf(MealState.Past, MealState.Past, MealState.Past, MealState.Next), states(19))
        assertEquals(listOf(MealState.Past, MealState.Next, MealState.Later, MealState.Later), states(12))
        // Before 4:00 the window is still the previous evening's: nothing of today has passed.
        assertEquals(listOf(MealState.Next, MealState.Later, MealState.Later, MealState.Later), states(2))
        // After the last meal of the day, the next one is tomorrow's.
        val late = todayMenu(listOf(menu(tuesday + Triple(today.plusDays(1), Breakfast, "Panqueca"))), today.atTime(23, 0))!!
        assertTrue(late.meals.all { it.state == MealState.Past })
        assertEquals("Panqueca", late.next?.meal?.recipeName)
        assertEquals(true, late.next?.tomorrow)
    }

    @Test fun `RF-INI-PAINEL-003 C02 cardápio em rascunho`() {
        assertEquals(true, todayMenu(listOf(menu(tuesday, draft = true)), now)?.draft)
        assertEquals(false, todayMenu(listOf(menu(tuesday)), now)?.draft)
    }

    @Test fun `RF-INI-PAINEL-003 C03 semana sem cardápio`() {
        assertNull(todayMenu(listOf(null), now))
        // Next week's menu does not fill this week.
        assertNull(todayMenu(listOf(null, menu(emptyList(), weekStart = monday.plusDays(7))), now))
    }

    @Test fun `RF-INI-PAINEL-004 C01 treino do dia por membro`() {
        val w = todayWorkouts(family, health("guilherme" to Training(WorkoutState.Scheduled, "18:00", "Treino A"), "marina" to Training(WorkoutState.Done, "07:00", "Treino B"), "lia" to Training(WorkoutState.Rest)), "guilherme")!!
        assertEquals(listOf(WorkoutState.Scheduled to "18:00", WorkoutState.Done to "07:00", WorkoutState.Rest to null), w.rows.map { it.state to it.time })
        assertEquals(1 to 2, w.done to w.total)
        assertNull(w.inProgress)
    }

    @Test fun `RF-INI-PAINEL-004 C02 treino em andamento`() {
        val open = Training(WorkoutState.InProgress, workout = "Treino A")
        assertEquals(TodayWorkouts.OpenSession("W", "S", here = false), todayWorkouts(family, health("guilherme" to open), "guilherme")?.inProgress)
        // "Voltar ao treino" is only for one's own session.
        assertNull(todayWorkouts(family, health("marina" to open), "guilherme")!!.inProgress)
    }

    @Test fun `RF-INI-PAINEL-004 C02 a sessão aberta neste aparelho só muda o treino de hoje de quem a abriu`() {
        fun mine(training: Training, open: OpenWorkout?) =
            todayWorkouts(family, health("guilherme" to training, "marina" to Training(WorkoutState.Scheduled)).withOpenWorkouts(listOfNotNull(open).associateBy { "guilherme" }), "guilherme")
        val today = Training(WorkoutState.Scheduled, "18:00", "Treino A")
        val open = mine(today, OpenWorkout("S-HERE", "W"))!!
        assertEquals(TodayWorkouts.OpenSession("W", "S-HERE", here = true), open.inProgress)
        assertEquals(listOf(WorkoutState.InProgress, WorkoutState.Scheduled), open.rows.map { it.state })
        assertEquals(0 to 2, open.done to open.total)
        // Nothing open, a free workout, another workout, one already done, a day off and no plan: today stays as it was.
        assertEquals(mine(today, null), mine(today, OpenWorkout("S-HERE", null)))
        assertEquals(mine(today, null), mine(today, OpenWorkout("S-HERE", "OTHER")))
        for (other in listOf(Training(WorkoutState.Done, workout = "Treino A"), Training(WorkoutState.Rest), Training())) assertEquals(mine(other, null), mine(other, OpenWorkout("S-HERE", "W")))
        assertEquals(0, mine(Training(WorkoutState.Rest), OpenWorkout("S-HERE", null))!!.rows.count { it.state == WorkoutState.InProgress })
    }

    @Test fun `RF-INI-PAINEL-004 C05 o próximo treino do ciclo, adiantado neste aparelho num dia de folga, aparece em andamento`() {
        val rest = health("guilherme" to Training(WorkoutState.Rest, workout = "Treino B"))
        fun mine(workoutId: String) = todayWorkouts(family, rest.withOpenWorkouts(mapOf("guilherme" to OpenWorkout("S-HERE", workoutId))), "guilherme")!!
        val ahead = mine("W")
        assertEquals(TodayWorkouts.OpenSession("W", "S-HERE", here = true), ahead.inProgress)
        assertEquals(0 to 1, ahead.done to ahead.total)
        // Another workout, on the same day off, is not the one of the plan.
        assertEquals(todayWorkouts(family, rest, "guilherme"), mine("OTHER"))
    }

    @Test fun `RF-INI-PAINEL-004 C03 ninguém tem plano`() {
        assertNull(todayWorkouts(family, health("guilherme" to Training(), "marina" to Training()), "guilherme"))
        assertEquals(listOf(marina), todayWorkouts(family, health("guilherme" to Training(), "marina" to Training(WorkoutState.Rest)), "guilherme")?.rows?.map { it.member })
    }

    @Test fun `RF-INI-PAINEL-004 C04 e C05 plano por estrutura no dia do treino e no dia de folga`() {
        val training = todayWorkouts(family, health("guilherme" to Training(WorkoutState.Scheduled, workout = "Treino B")), "guilherme")!!
        assertEquals(listOf(WorkoutState.Scheduled to null), training.rows.map { it.state to it.time })
        val rest = todayWorkouts(family, health("guilherme" to Training(WorkoutState.Rest)), "guilherme")!!
        assertEquals(0 to 0, rest.done to rest.total)
    }

    @Test fun `RF-INI-PAINEL-004 C06 o treino aberto em outro celular continua no horário até ser salvo`() {
        fun marina(training: Training) = todayWorkouts(family, health("guilherme" to Training(WorkoutState.Rest), "marina" to training), "guilherme")!!
        // The service keeps the other member's workout as scheduled until it is saved.
        val open = marina(Training(WorkoutState.Scheduled, "18:00", "Treino B"))
        assertEquals(listOf(WorkoutState.Rest to null, WorkoutState.Scheduled to "18:00"), open.rows.map { it.state to it.time })
        assertNull(open.inProgress)
        assertEquals(1 to 1, marina(Training(WorkoutState.Done, "18:00", "Treino B")).let { it.done to it.total })
    }

    @Test fun `RF-INI-PAINEL-005 C01 pontos da semana`() {
        // The sessions of last week (2 days ago is Sunday) do not count.
        val week = trainingWeek(family, health("guilherme" to Training(sessions = mapOf(1 to 1, 2 to 1)), "marina" to Training(sessions = mapOf(0 to 1, 1 to 1))), today)
        assertEquals(3, week.total)
        assertEquals(listOf(listOf(guilherme, marina), listOf(marina)) + List(5) { emptyList() }, week.days.map { it.members })
        assertEquals(monday to monday.plusDays(6), week.days.first().date to week.days.last().date)
    }

    @Test fun `RF-INI-PAINEL-005 C03 semana sem treinos`() {
        val week = trainingWeek(family, health("guilherme" to Training()), today)
        assertEquals(0 to 7, week.total to week.days.size)
        assertTrue(week.days.all { it.members.isEmpty() })
    }

    @Test fun `RF-INI-PAINEL-006 C01, C02 e C03 objetivos`() {
        assertEquals(GoalWidget(guilherme, true, "Chegar a 80 kg", 60, 0), goalWidget(family, health("guilherme" to Training(goal = "Chegar a 80 kg" to 60)), "guilherme"))
        val both = health("guilherme" to Training(goal = "Chegar a 80 kg" to 60, goals = 3), "marina" to Training(goal = "Correr 5 km" to 35))
        assertEquals(1, goalWidget(family, both, "guilherme")?.others)
        // Without a goal of one's own, another member's, with their avatar.
        assertEquals(GoalWidget(marina, false, "Correr 5 km", 35, 0), goalWidget(family, health("guilherme" to Training(), "marina" to Training(goal = "Correr 5 km" to 35)), "guilherme"))
        assertNull(goalWidget(family, health("guilherme" to Training()), "guilherme"))
    }

    @Test fun `RF-INI-PAINEL-007 C01 dia completo`() {
        val food = Food(logged = mapOf(0 to all))
        val done = Training(WorkoutState.Done, asked = mapOf(0 to true))
        assertEquals(DayProgress(5, 5, emptyList(), 0, missingWorkout = false, complete = true), progress(food, done))
        fun tick(health: HealthRead) = diaryRings(listOf(marina), nutrition("marina" to food), health).single().dayComplete
        assertTrue(tick(known("marina" to done)))
        assertTrue(tick(HealthRead.Hidden))
        // Health did not answer: no tick on a day that may not be complete (INI-P-24).
        assertFalse(tick(HealthRead.Unknown))
    }

    @Test fun `RF-INI-PAINEL-007 C02 dia de folga conta`() {
        assertEquals(DayProgress(4, 4, emptyList(), 0, missingWorkout = false, complete = true), progress(Food(logged = mapOf(0 to all)), Training(WorkoutState.Rest)))
    }

    @Test fun `RF-INI-PAINEL-007 C03 o widget mostra o que falta`() {
        assertEquals(DayProgress(3, 5, listOf(Dinner), 0, missingWorkout = true, complete = false), progress(Food(logged = mapOf(0 to all.take(3))), Training(WorkoutState.Scheduled, asked = mapOf(0 to false))))
        // Without a menu, three meals; a meal outside the menu does not stand for one of it.
        assertEquals(DayProgress(1, 3, emptyList(), 2, missingWorkout = false, complete = false), progress(Food(planned = emptyList(), logged = mapOf(0 to listOf(Lunch)))))
        assertEquals(DayProgress(1, 2, listOf(Dinner), 0, missingWorkout = false, complete = false), progress(Food(planned = listOf(Lunch, Dinner), logged = mapOf(0 to listOf(Lunch, LateSnack)))))
        // What is missing comes in the order of the day, whatever the order of the menu.
        assertEquals(listOf(Breakfast, Dinner), progress(Food(planned = listOf(Dinner, Breakfast))).missingMeals)
    }

    @Test fun `RF-INI-PAINEL-007 C04 comemoração uma vez por dia`() {
        val full = todayOf("guilherme", nutrition("guilherme" to Food(logged = mapOf(0 to all))), known("guilherme" to Training(WorkoutState.Rest)))
        assertTrue(celebratesNow(full, today, null))
        assertTrue(celebratesNow(full, today, today.minusDays(1)))
        assertFalse(celebratesNow(full, today, today))
        assertFalse(celebratesNow(todayOf("guilherme", nutrition("guilherme" to Food()), known()), today, null))
    }

    @Test fun `RF-INI-PAINEL-007 C05 e C06 módulo sem resposta e Saúde escondida`() {
        val full = nutrition("guilherme" to Food(logged = mapOf(0 to all)))
        assertNull(todayOf("guilherme", full, HealthRead.Unknown))
        assertNull(todayOf("guilherme", null, known()))
        assertFalse(celebratesNow(null, today, null))
        assertEquals(DayProgress(4, 4, emptyList(), 0, missingWorkout = false, complete = true), todayOf("guilherme", full, HealthRead.Hidden))
    }

    @Test fun `RF-INI-PAINEL-008 C01 sequência em andamento, que continua no período anterior`() {
        assertEquals(Streak(6, todayComplete = false, openEnded = false), streak(completeFor(1, 2, 3, 4, 5, 6)))
        // The whole period is complete: the days before it may count too.
        assertTrue(streak(completeFor(1, 2, 3, 4, 5, 6, 7)).openEnded)
        assertEquals(CompleteRun(8, openEnded = true), earlierRun("guilherme", nutrition("guilherme" to completeFor(0, 1, 2, 3, 4, 5, 6, 7)), null))
        assertEquals(CompleteRun(2, openEnded = false), earlierRun("guilherme", nutrition("guilherme" to completeFor(0, 1)), null))
        assertEquals(CompleteRun(0, openEnded = false), earlierRun("guilherme", nutrition("marina" to Food()), null))
    }

    @Test fun `RF-INI-PAINEL-008 C02 sequência cresce no dia feito`() {
        assertEquals(Streak(7, todayComplete = true, openEnded = false), streak(completeFor(0, 1, 2, 3, 4, 5, 6)))
    }

    @Test fun `RF-INI-PAINEL-008 C03 dia perdido zera a sequência`() {
        assertEquals(0, streak(completeFor(2, 3, 4)).days)
        assertEquals(0, streak(completeFor(1, 2, 3), Training(asked = mapOf(1 to false))).days)
    }

    @Test fun `RF-INI-PAINEL-008 C04 a semana da família`() {
        fun week(other: Food) = familyWeek(family, nutrition("guilherme" to completeFor(0, 1, 2), "marina" to other, "lia" to Food()), health())
        assertEquals(2, week(completeFor(0, 1)))
        assertEquals(1, week(completeFor(1)))
    }

    @Test fun `RF-INI-PAINEL-008 C05 e C06 registro atrasado refaz e mudar o plano não desfaz`() {
        val before = completeFor(2, 3, 4, 5, 6).logged
        assertEquals(0, streak(Food(logged = before + (1 to all.take(3)))).days)
        assertEquals(6, streak(Food(logged = before + (1 to all))).days)
        // The service answers each day by the plan in force on it: the past rest day still asks for nothing.
        assertEquals(2, streak(completeFor(1, 2), Training(WorkoutState.Scheduled, asked = mapOf(0 to false))).days)
    }

    @Test fun `RF-INI-PAINEL-008 C07 o recorde é o maior entre os aparelhos`() {
        assertEquals(listOf(12, 6, 6), listOf(bestStreak(12, 6), bestStreak(4, 6), bestStreak(null, 6)))
    }

    @Test fun `RF-INI-PAINEL-009 C01 tudo vazio na família nova`() {
        val food = nutrition("guilherme" to Food(planned = emptyList()))
        val training = health("guilherme" to Training())
        assertTrue(diaryIsEmpty(food))
        assertNull(todayMenu(emptyList(), now))
        assertNull(todayWorkouts(listOf(guilherme), training, "guilherme"))
        assertNull(goalWidget(listOf(guilherme), training, "guilherme"))
        assertNull(menuWeek(emptyList(), food, "guilherme", today))
    }

    @Test fun `RF-INI-PAINEL-009 C02 e C03 em andamento, e feito quando todos os adultos completaram`() {
        val rest = known(*family.map { it.memberId to Training(WorkoutState.Rest) }.toTypedArray())
        val half = nutrition("guilherme" to Food(logged = mapOf(0 to all)), "marina" to Food(logged = mapOf(0 to listOf(Breakfast))), "lia" to Food())
        assertFalse(diaryIsEmpty(half))
        assertFalse(diaryDone(diaryRings(family, half, rest)))
        assertTrue(diaryDone(diaryRings(family, nutrition("guilherme" to completeFor(0), "marina" to completeFor(0), "lia" to Food()), rest)))
        assertFalse(diaryDone(emptyList()))
    }

    @Test fun `RF-INI-PAINEL-010 C01, C02 e C03 membros ativos, com quem está usando primeiro`() {
        val list = listOf(marina, lia, person("ana", status = MemberStatus.Pending), guilherme, person("jose", status = MemberStatus.Removed))
        assertEquals(listOf("guilherme", "marina", "lia"), panelMembers(list, "guilherme").map { it.memberId })
        assertEquals(listOf("lia", "marina", "guilherme"), panelMembers(list, "lia").map { it.memberId })
    }

    @Test fun `RF-INI-PAINEL-011 C01, C02, C03 e C04 resumo do dia só de quem está usando`() {
        val food = nutrition("guilherme" to Food(1240, 2100), "marina" to Food(1950, 1800), "lia" to Food(500))
        assertEquals(EnergyToday(1240.0, 2100.0, over = false, differenceKcal = 860.0), energyToday("guilherme", food))
        assertEquals(EnergyToday(1950.0, 1800.0, over = true, differenceKcal = 150.0), energyToday("marina", food))
        assertNull(energyToday("lia", food))
    }

    @Test fun `RF-INI-PAINEL-012 C01, C02 e C04 cardápio da semana`() {
        val week = (0..6).flatMap { i -> all.map { Triple(monday.plusDays(i.toLong()), it, "${it.wire} $i") } }
        val food = nutrition("guilherme" to Food(logged = mapOf(0 to all.take(3), 1 to all)))
        val w = menuWeek(listOf(menu(week)), food, "guilherme", today)!!
        assertEquals(listOf(7, 28, 7), listOf(w.logged, w.total, w.days.size))
        assertEquals(listOf(1), w.days.indices.filter { w.days[it].today })
        assertEquals(listOf(true, true, true, false), w.days[1].meals.map { it.logged })
        assertEquals("lunch 2" to "dinner 2", w.tomorrowLunch to w.tomorrowDinner)
        // On a Sunday tomorrow is in next week's menu.
        val nextWeek = menu(listOf(Triple(monday.plusDays(7), Dinner, "Sopa")), weekStart = monday.plusDays(7))
        val sunday = menuWeek(listOf(menu(week), nextWeek), food, "guilherme", monday.plusDays(6))!!
        assertEquals(null to "Sopa", sunday.tomorrowLunch to sunday.tomorrowDinner)
        assertNull(menuWeek(listOf(null), food, "guilherme", today))
    }

    @Test fun `o período de uma abertura cobre 92 dias, hoje incluído`() {
        assertEquals(SummaryPeriod(today, LocalDate.of(2026, 9, 8)), SummaryPeriod.of(today))
        assertEquals(LocalDate.of(2026, 9, 7), SummaryPeriod.of(today).before().date)
    }
}
