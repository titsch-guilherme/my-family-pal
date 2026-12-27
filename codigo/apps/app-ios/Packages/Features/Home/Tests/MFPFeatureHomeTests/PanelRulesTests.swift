import Foundation
import Testing
@testable import MFPFeatureHome

/// Rules of the Home panel on iOS, the same scenarios as the web-app's and Android's. "Now" is Tuesday 8 Dec 2026, 19:30.
@Suite struct PanelRulesTests {
    private let today = LocalDate(2026, 12, 8)
    private let monday = LocalDate(2026, 12, 7)
    private let all: [MealSlot] = [.breakfast, .lunch, .afternoonSnack, .dinner]
    private var now: LocalDateTime { at(19, 30) }
    private func at(_ hour: Int, _ minute: Int = 0) -> LocalDateTime { LocalDateTime(date: today, hour: hour, minute: minute) }

    private static func person(_ id: String, _ kind: MemberKind = .adult, _ status: MemberStatus = .active) -> PanelMember {
        PanelMember(memberId: id, displayName: id, kind: kind, status: status)
    }
    private let guilherme = person("guilherme"), marina = person("marina"), lia = person("lia", .dependent)
    private var family: [PanelMember] { [guilherme, marina, lia] }

    /// `logged`: meals by days ago.
    private struct Food {
        var kcal = 0.0, target: Double?, logged: [Int: [MealSlot]] = [:], planned: [MealSlot]?
    }

    private func nutrition(_ members: KeyValuePairs<String, Food>, span: Int = 8) -> HomeNutritionSummary {
        let none = MacroToday(consumedG: 0, targetG: nil)
        return HomeNutritionSummary(
            date: today, from: today.adding(days: 1 - span),
            members: members.map { id, f in
                MemberNutrition(
                    memberId: id, today: NutritionToday(consumedKcal: f.kcal, targetKcal: f.target, carbs: none, protein: none, fat: none),
                    days: (0..<span).reversed().map { ago in
                        let planned = f.planned ?? all, logged = f.logged[ago] ?? []
                        return NutritionDay(date: today.adding(days: -ago), plannedMeals: planned, loggedMeals: logged,
                                            mealsComplete: planned.isEmpty ? logged.count >= 3 : Set(planned).isSubset(of: logged))
                    }
                )
            },
            setup: NutritionSetup(adultsWithTargets: 0, adults: 2, recipesReady: 0, recipesRequired: 7, everHadMenu: false, loggedAnyMeal: false)
        )
    }

    /// `asked`: days ago that asked for a workout, and whether it was done.
    private struct Training {
        var state: WorkoutState = .noPlan, time: String?, workout: String?, asked: [Int: Bool] = [:], sessions: [Int: Int] = [:]
        var goal: (title: String, percent: Int)?, goals: Int?
    }

    private func health(_ members: KeyValuePairs<String, Training> = [:], span: Int = 8) -> HomeHealthSummary {
        HomeHealthSummary(
            date: today, from: today.adding(days: 1 - span),
            members: members.map { id, t in
                MemberHealth(
                    memberId: id,
                    today: HealthToday(state: t.state, workoutId: t.workout.map { _ in "W" }, workoutName: t.workout, time: t.time, sessionId: t.state == .inProgress ? "S" : nil),
                    days: (0..<span).reversed().map {
                        HealthDay(date: today.adding(days: -$0), sessions: t.sessions[$0] ?? 0, workoutRequired: t.asked[$0] != nil, workoutComplete: t.asked[$0] ?? true)
                    },
                    topGoal: t.goal.map { TopGoal(goalId: "G", title: $0.title, percentComplete: $0.percent) },
                    activeGoals: t.goals ?? (t.goal == nil ? 0 : 1)
                )
            },
            setup: HealthSetup(workouts: 0, hasPlan: false, everHadGoal: false, hasProgress: false)
        )
    }

    private func known(_ members: KeyValuePairs<String, Training> = [:]) -> HealthRead { .known(health(members)) }
    private func progress(_ food: Food, _ training: Training? = nil) -> DayProgress {
        dayProgress(today, nutrition: nutrition(["guilherme": food]).members[0], health: training.map { health(["guilherme": $0]).members[0] })
    }
    private func day(_ done: Int, _ total: Int, missing: [MealSlot] = [], any: Int = 0, workout: Bool = false, complete: Bool) -> DayProgress {
        DayProgress(done: done, total: total, missingMeals: missing, missingAnyMeals: any, missingWorkout: workout, complete: complete)
    }
    private func completeFor(_ ago: Int...) -> Food { Food(logged: Dictionary(uniqueKeysWithValues: ago.map { ($0, all) })) }
    private func streak(_ food: Food, _ training: Training = Training()) -> Streak {
        streakOf(me: "guilherme", nutrition: nutrition(["guilherme": food]), health: health(["guilherme": training]))
    }
    private typealias Planned = (date: LocalDate, slot: MealSlot, name: String)
    private func menu(_ meals: [Planned], draft: Bool = false, weekStart: LocalDate? = nil) -> WeekMenu {
        WeekMenu(menuId: "M", weekStart: weekStart ?? monday, draft: draft, meals: meals.map { MenuMeal(date: $0.date, slot: $0.slot, recipeId: $0.name, recipeName: $0.name) })
    }
    private var tuesday: [Planned] { [(today, .dinner, "Salada"), (today, .breakfast, "Tapioca"), (today, .lunch, "Frango"), (today, .afternoonSnack, "Iogurte")] }
    private func states(_ hour: Int) -> [MealState]? { todayMenu([menu(tuesday)], now: at(hour))?.meals.map(\.state) }

    @Test("[RF-INI-PAINEL-001] C01 ordem do painel, sem os widgets de um módulo escondido")
    func order() {
        #expect(panelOrder(diary: true, menu: true, workouts: true, goals: true) == PanelSlot.allCases)
        #expect(panelOrder(diary: true, menu: false, workouts: false, goals: false) == [.diary, .celebration, .fullDay, .streak])
        #expect(panelOrder(diary: false, menu: false, workouts: true, goals: true) == [.workoutToday, .workoutWeek, .goals])
        #expect(panelOrder(diary: false, menu: true, workouts: false, goals: false) == [.menuToday])
    }

    @Test("[RF-INI-PAINEL-002] C01 um anel por membro")
    func rings() {
        let rings = diaryRings(family, nutrition: nutrition(["guilherme": Food(kcal: 1240, target: 2100), "marina": Food(kcal: 1800, target: 1800), "lia": Food()]), health: known())
        #expect(rings.map { Int(($0.progress * 100).rounded()) } == [59, 100, 0])
        // Above the target the ring stays full and the number keeps the value.
        let above = diaryRings([guilherme], nutrition: nutrition(["guilherme": Food(kcal: 2250, target: 2100)]), health: known())[0]
        #expect(above.progress == 1)
        #expect(above.consumedKcal == 2250)
    }

    @Test("[RF-INI-PAINEL-002] C01 o anel fecha com os números inteiros da tela (DIV-378)")
    func ringFromTheShownNumbers() {
        func progress(_ kcal: Double) -> Double {
            diaryRings([marina], nutrition: nutrition(["marina": Food(kcal: kcal, target: 1800)]), health: known())[0].progress
        }
        #expect(progress(1799.6) == 1)
        #expect(progress(1799.4) < 1)
    }

    @Test("[RF-INI-PAINEL-002] C02 membro sem meta")
    func ringWithoutTarget() {
        let two: [Int: [MealSlot]] = [0: [.breakfast, .lunch]]
        let withMenu = diaryRings([lia], nutrition: nutrition(["lia": Food(logged: two, planned: [.breakfast, .lunch, .dinner])]), health: known())[0]
        #expect(withMenu.targetKcal == nil)
        #expect(withMenu.loggedMeals == 2)
        #expect(withMenu.progress == 2.0 / 3)
        #expect(diaryRings([lia], nutrition: nutrition(["lia": Food(logged: two, planned: [])]), health: known())[0].progress == 0.5)
    }

    @Test("[RF-INI-PAINEL-003] C01 próxima refeição em destaque")
    func nextMealOfToday() {
        #expect(states(19) == [.past, .past, .past, .next])
        #expect(states(12) == [.past, .next, .later, .later])
        // Before 4:00 the window is still the previous evening's: nothing of today has passed.
        #expect(states(2) == [.next, .later, .later, .later])
        // After the last meal of the day, the next one is tomorrow's.
        let late = todayMenu([menu(tuesday + [(today.adding(days: 1), .breakfast, "Panqueca")])], now: at(23))
        #expect(late?.meals.map(\.state) == [.past, .past, .past, .past])
        #expect(late?.next?.meal.recipeName == "Panqueca")
        #expect(late?.next?.tomorrow == true)
    }

    @Test("[RF-INI-PAINEL-003] C02 cardápio em rascunho")
    func draftMenu() {
        #expect(todayMenu([menu(tuesday, draft: true)], now: now)?.draft == true)
        #expect(todayMenu([menu(tuesday)], now: now)?.draft == false)
    }

    @Test("[RF-INI-PAINEL-003] C03 semana sem cardápio")
    func noMenu() {
        #expect(todayMenu([nil], now: now) == nil)
        // Next week's menu does not fill this week.
        #expect(todayMenu([nil, menu([], weekStart: monday.adding(days: 7))], now: now) == nil)
    }

    @Test("[RF-INI-PAINEL-004] C01 treino do dia por membro")
    func workoutsOfToday() throws {
        let summary = health(["guilherme": Training(state: .scheduled, time: "18:00", workout: "Treino A"), "marina": Training(state: .done, time: "07:00", workout: "Treino B"), "lia": Training(state: .rest)])
        let w = try #require(todayWorkouts(family, health: summary, me: "guilherme"))
        #expect(w.rows.map(\.state) == [.scheduled, .done, .rest])
        #expect(w.rows.map(\.time) == ["18:00", "07:00", nil])
        #expect(w.done == 1 && w.total == 2)
        #expect(w.inProgress == nil)
    }

    @Test("[RF-INI-PAINEL-004] C02 treino em andamento")
    func openWorkout() throws {
        let open = Training(state: .inProgress, workout: "Treino A")
        #expect(todayWorkouts(family, health: health(["guilherme": open]), me: "guilherme")?.inProgress == TodayWorkouts.OpenSession(workoutId: "W", sessionId: "S", here: false))
        // "Voltar ao treino" is only for one's own session.
        let others = try #require(todayWorkouts(family, health: health(["marina": open]), me: "guilherme"))
        #expect(others.inProgress == nil)
    }

    @Test("[RF-INI-PAINEL-004] C02 a sessão aberta neste aparelho só muda o treino de hoje de quem a abriu")
    func openHere() throws {
        func mine(_ training: Training, _ open: OpenWorkout?) -> TodayWorkouts? {
            let summary = health(["guilherme": training, "marina": Training(state: .scheduled)])
            return todayWorkouts(family, health: summary.withOpenWorkouts(open.map { ["guilherme": $0] } ?? [:]), me: "guilherme")
        }
        let today = Training(state: .scheduled, time: "18:00", workout: "Treino A")
        let open = try #require(mine(today, OpenWorkout(sessionId: "S-HERE", workoutId: "W")))
        #expect(open.inProgress == TodayWorkouts.OpenSession(workoutId: "W", sessionId: "S-HERE", here: true))
        #expect(open.rows.map(\.state) == [.inProgress, .scheduled])
        #expect(open.done == 0 && open.total == 2)
        // Nothing open, a free workout, another workout, one already done, a day off and no plan: today stays as it was.
        #expect(mine(today, OpenWorkout(sessionId: "S-HERE", workoutId: nil)) == mine(today, nil))
        #expect(mine(today, OpenWorkout(sessionId: "S-HERE", workoutId: "OTHER")) == mine(today, nil))
        for other in [Training(state: .done, workout: "Treino A"), Training(state: .rest), Training()] {
            #expect(mine(other, OpenWorkout(sessionId: "S-HERE", workoutId: "W")) == mine(other, nil))
        }
        #expect(mine(Training(state: .rest), OpenWorkout(sessionId: "S-HERE", workoutId: nil))?.rows.contains { $0.state == .inProgress } == false)
    }

    @Test("[RF-INI-PAINEL-004] C05 o próximo treino do ciclo, adiantado neste aparelho num dia de folga, aparece em andamento")
    func aheadOnRestDay() throws {
        let rest = health(["guilherme": Training(state: .rest, workout: "Treino B")])
        func mine(_ workoutId: String) -> TodayWorkouts? {
            todayWorkouts(family, health: rest.withOpenWorkouts(["guilherme": OpenWorkout(sessionId: "S-HERE", workoutId: workoutId)]), me: "guilherme")
        }
        let ahead = try #require(mine("W"))
        #expect(ahead.inProgress == TodayWorkouts.OpenSession(workoutId: "W", sessionId: "S-HERE", here: true))
        #expect(ahead.done == 0 && ahead.total == 1)
        // Another workout, on the same day off, is not the one of the plan.
        #expect(mine("OTHER") == todayWorkouts(family, health: rest, me: "guilherme"))
    }

    @Test("[RF-INI-PAINEL-004] C06 o treino aberto em outro celular continua no horário até ser salvo")
    func openElsewhere() throws {
        func marinas(_ training: Training) throws -> TodayWorkouts {
            try #require(todayWorkouts(family, health: health(["guilherme": Training(state: .rest), "marina": training]), me: "guilherme"))
        }
        // The service keeps the other member's workout as scheduled until it is saved.
        let open = try marinas(Training(state: .scheduled, time: "18:00", workout: "Treino B"))
        #expect(open.rows.map(\.state) == [.rest, .scheduled] && open.rows.map(\.time) == [nil, "18:00"])
        #expect(open.inProgress == nil)
        let saved = try marinas(Training(state: .done, time: "18:00", workout: "Treino B"))
        #expect(saved.done == 1 && saved.total == 1)
    }

    @Test("[RF-INI-PAINEL-004] C03 ninguém tem plano")
    func nobodyHasPlan() {
        #expect(todayWorkouts(family, health: health(["guilherme": Training(), "marina": Training()]), me: "guilherme") == nil)
        #expect(todayWorkouts(family, health: health(["guilherme": Training(), "marina": Training(state: .rest)]), me: "guilherme")?.rows.map(\.member) == [marina])
    }

    @Test("[RF-INI-PAINEL-004] C04 e C05 plano por estrutura no dia do treino e no dia de folga")
    func structuredPlan() throws {
        let training = try #require(todayWorkouts(family, health: health(["guilherme": Training(state: .scheduled, workout: "Treino B")]), me: "guilherme"))
        #expect(training.rows.map(\.state) == [.scheduled] && training.rows[0].time == nil)
        let rest = try #require(todayWorkouts(family, health: health(["guilherme": Training(state: .rest)]), me: "guilherme"))
        #expect(rest.done == 0 && rest.total == 0)
    }

    @Test("[RF-INI-PAINEL-005] C01 pontos da semana")
    func weekDots() {
        // The sessions of last week (2 days ago is Sunday) do not count.
        let week = trainingWeek(family, health: health(["guilherme": Training(sessions: [1: 1, 2: 1]), "marina": Training(sessions: [0: 1, 1: 1])]), today: today)
        #expect(week.total == 3)
        #expect(week.days.map(\.members) == [[guilherme, marina], [marina], [], [], [], [], []])
        #expect(week.days.first?.date == monday && week.days.last?.date == monday.adding(days: 6))
    }

    @Test("[RF-INI-PAINEL-005] C03 semana sem treinos")
    func weekWithoutWorkouts() {
        let week = trainingWeek(family, health: health(["guilherme": Training()]), today: today)
        #expect(week.total == 0 && week.days.count == 7)
        #expect(week.days.allSatisfy { $0.members.isEmpty })
    }

    @Test("[RF-INI-PAINEL-006] C01 a C03 objetivos")
    func goals() {
        let mine = Training(goal: ("Chegar a 80 kg", 60)), other = Training(goal: ("Correr 5 km", 35))
        #expect(goalWidget(family, health: health(["guilherme": mine]), me: "guilherme") == GoalWidget(member: guilherme, mine: true, title: "Chegar a 80 kg", percentComplete: 60, others: 0))
        #expect(goalWidget(family, health: health(["guilherme": Training(goal: ("Chegar a 80 kg", 60), goals: 3), "marina": other]), me: "guilherme")?.others == 1)
        // Without a goal of one's own, another member's, with their avatar.
        #expect(goalWidget(family, health: health(["guilherme": Training(), "marina": other]), me: "guilherme") == GoalWidget(member: marina, mine: false, title: "Correr 5 km", percentComplete: 35, others: 0))
        #expect(goalWidget(family, health: health(["guilherme": Training()]), me: "guilherme") == nil)
    }

    @Test("[RF-INI-PAINEL-007] C01 dia completo")
    func fullDay() {
        let food = Food(logged: [0: all]), done = Training(state: .done, asked: [0: true])
        #expect(progress(food, done) == day(5, 5, complete: true))
        func tick(_ health: HealthRead) -> Bool { diaryRings([marina], nutrition: nutrition(["marina": food]), health: health)[0].dayComplete }
        #expect(tick(known(["marina": done])))
        #expect(tick(.hidden))
        // Health did not answer: no tick on a day that may not be complete (INI-P-24).
        #expect(!tick(.unknown))
    }

    @Test("[RF-INI-PAINEL-007] C02 dia de folga conta")
    func restDay() {
        #expect(progress(Food(logged: [0: all]), Training(state: .rest)) == day(4, 4, complete: true))
    }

    @Test("[RF-INI-PAINEL-007] C03 o widget mostra o que falta")
    func missing() {
        #expect(progress(Food(logged: [0: Array(all.prefix(3))]), Training(state: .scheduled, asked: [0: false])) == day(3, 5, missing: [.dinner], workout: true, complete: false))
        // Without a menu, three meals; a meal outside the menu does not stand for one of it.
        #expect(progress(Food(logged: [0: [.lunch]], planned: [])) == day(1, 3, any: 2, complete: false))
        #expect(progress(Food(logged: [0: [.lunch, .lateSnack]], planned: [.lunch, .dinner])) == day(1, 2, missing: [.dinner], complete: false))
        // What is missing comes in the order of the day, whatever the order of the menu.
        #expect(progress(Food(planned: [.dinner, .breakfast])).missingMeals == [.breakfast, .dinner])
    }

    @Test("[RF-INI-PAINEL-007] C04 comemoração uma vez por dia")
    func celebration() {
        let full = todayOf(me: "guilherme", nutrition: nutrition(["guilherme": Food(logged: [0: all])]), health: known(["guilherme": Training(state: .rest)]))
        #expect(celebratesNow(full, today: today, lastCelebrated: nil))
        #expect(celebratesNow(full, today: today, lastCelebrated: today.adding(days: -1)))
        #expect(!celebratesNow(full, today: today, lastCelebrated: today))
        #expect(!celebratesNow(todayOf(me: "guilherme", nutrition: nutrition(["guilherme": Food()]), health: known()), today: today, lastCelebrated: nil))
    }

    @Test("[RF-INI-PAINEL-007] C05 e C06 módulo sem resposta e Saúde escondida")
    func withoutHealth() {
        let full = nutrition(["guilherme": Food(logged: [0: all])])
        #expect(todayOf(me: "guilherme", nutrition: full, health: .unknown) == nil)
        #expect(todayOf(me: "guilherme", nutrition: nil, health: known()) == nil)
        #expect(!celebratesNow(nil, today: today, lastCelebrated: nil))
        #expect(todayOf(me: "guilherme", nutrition: full, health: .hidden) == day(4, 4, complete: true))
    }

    @Test("[RF-INI-PAINEL-008] C01 sequência em andamento, que continua no período anterior")
    func openStreak() {
        #expect(streak(completeFor(1, 2, 3, 4, 5, 6)) == Streak(days: 6, todayComplete: false, openEnded: false))
        // The whole period is complete: the days before it may count too.
        #expect(streak(completeFor(1, 2, 3, 4, 5, 6, 7)).openEnded)
        #expect(earlierRun(me: "guilherme", nutrition: nutrition(["guilherme": completeFor(0, 1, 2, 3, 4, 5, 6, 7)]), health: nil) == CompleteRun(days: 8, openEnded: true))
        #expect(earlierRun(me: "guilherme", nutrition: nutrition(["guilherme": completeFor(0, 1)]), health: nil) == CompleteRun(days: 2, openEnded: false))
        #expect(earlierRun(me: "guilherme", nutrition: nutrition(["marina": Food()]), health: nil) == CompleteRun(days: 0, openEnded: false))
    }

    @Test("[RF-INI-PAINEL-008] C02 sequência cresce no dia feito")
    func streakGrows() {
        #expect(streak(completeFor(0, 1, 2, 3, 4, 5, 6)) == Streak(days: 7, todayComplete: true, openEnded: false))
    }

    @Test("[RF-INI-PAINEL-008] C03 dia perdido zera a sequência")
    func missedDay() {
        #expect(streak(completeFor(2, 3, 4)).days == 0)
        #expect(streak(completeFor(1, 2, 3), Training(asked: [1: false])).days == 0)
    }

    @Test("[RF-INI-PAINEL-008] C04 a semana da família")
    func familyDays() {
        func week(_ other: Food) -> Int { familyWeek(family, nutrition: nutrition(["guilherme": completeFor(0, 1, 2), "marina": other, "lia": Food()]), health: health()) }
        #expect(week(completeFor(0, 1)) == 2)
        #expect(week(completeFor(1)) == 1)
    }

    @Test("[RF-INI-PAINEL-008] C05 e C06 registro atrasado refaz e mudar o plano não desfaz")
    func lateLog() {
        var logged = completeFor(2, 3, 4, 5, 6).logged
        logged[1] = Array(all.prefix(3))
        #expect(streak(Food(logged: logged)).days == 0)
        logged[1] = all
        #expect(streak(Food(logged: logged)).days == 6)
        // The service answers each day by the plan in force on it: the past rest day still asks for nothing.
        #expect(streak(completeFor(1, 2), Training(state: .scheduled, asked: [0: false])).days == 2)
    }

    @Test("[RF-INI-PAINEL-008] C07 o recorde é o maior entre os aparelhos")
    func best() {
        #expect(bestStreak(kept: 12, days: 6) == 12)
        #expect(bestStreak(kept: 4, days: 6) == 6)
        #expect(bestStreak(kept: nil, days: 6) == 6)
    }

    @Test("[RF-INI-PAINEL-009] C01 tudo vazio na família nova")
    func newFamily() {
        let food = nutrition(["guilherme": Food(planned: [])]), training = health(["guilherme": Training()])
        #expect(diaryIsEmpty(food))
        #expect(todayMenu([], now: now) == nil)
        #expect(todayWorkouts([guilherme], health: training, me: "guilherme") == nil)
        #expect(goalWidget([guilherme], health: training, me: "guilherme") == nil)
        #expect(menuWeek([], nutrition: food, me: "guilherme", today: today) == nil)
    }

    @Test("[RF-INI-PAINEL-009] C02 e C03 em andamento, e feito quando todos os adultos completaram")
    func doneByAdults() {
        let rest = known(["guilherme": Training(state: .rest), "marina": Training(state: .rest), "lia": Training(state: .rest)])
        let half = nutrition(["guilherme": Food(logged: [0: all]), "marina": Food(logged: [0: [.breakfast]]), "lia": Food()])
        #expect(!diaryIsEmpty(half))
        #expect(!diaryDone(diaryRings(family, nutrition: half, health: rest)))
        #expect(diaryDone(diaryRings(family, nutrition: nutrition(["guilherme": completeFor(0), "marina": completeFor(0), "lia": Food()]), health: rest)))
        #expect(!diaryDone([]))
    }

    @Test("[RF-INI-PAINEL-010] C01 a C03 membros ativos, com quem está usando primeiro")
    func members() {
        let list = [marina, lia, Self.person("ana", .adult, .pending), guilherme, Self.person("jose", .adult, .removed)]
        #expect(panelMembers(list, me: "guilherme").map(\.memberId) == ["guilherme", "marina", "lia"])
        #expect(panelMembers(list, me: "lia").map(\.memberId) == ["lia", "marina", "guilherme"])
    }

    @Test("[RF-INI-PAINEL-011] C01 a C04 resumo do dia só de quem está usando")
    func energy() {
        let food = nutrition(["guilherme": Food(kcal: 1240, target: 2100), "marina": Food(kcal: 1950, target: 1800), "lia": Food(kcal: 500)])
        #expect(energyToday(me: "guilherme", nutrition: food) == EnergyToday(consumedKcal: 1240, targetKcal: 2100, over: false, differenceKcal: 860))
        #expect(energyToday(me: "marina", nutrition: food) == EnergyToday(consumedKcal: 1950, targetKcal: 1800, over: true, differenceKcal: 150))
        #expect(energyToday(me: "lia", nutrition: food) == nil)
    }

    @Test("[RF-INI-PAINEL-012] C01, C02 e C04 cardápio da semana")
    func weekOfMenu() throws {
        let week = (0..<7).flatMap { i in all.map { slot -> Planned in (monday.adding(days: i), slot, "\(slot.rawValue) \(i)") } }
        let food = nutrition(["guilherme": Food(logged: [0: Array(all.prefix(3)), 1: all])])
        let w = try #require(menuWeek([menu(week)], nutrition: food, me: "guilherme", today: today))
        #expect(w.logged == 7 && w.total == 28 && w.days.count == 7)
        #expect(w.days.indices.filter { w.days[$0].today } == [1])
        #expect(w.days[1].meals.map(\.logged) == [true, true, true, false])
        #expect(w.tomorrowLunch == "lunch 2" && w.tomorrowDinner == "dinner 2")
        // On a Sunday tomorrow is in next week's menu.
        let next = monday.adding(days: 7)
        let sunday = try #require(menuWeek([menu(week), menu([(next, .dinner, "Sopa")], weekStart: next)], nutrition: food, me: "guilherme", today: monday.adding(days: 6)))
        #expect(sunday.tomorrowLunch == nil && sunday.tomorrowDinner == "Sopa")
        #expect(menuWeek([nil], nutrition: food, me: "guilherme", today: today) == nil)
    }

    @Test("o período de uma abertura cobre 92 dias, hoje incluído")
    func period() {
        let period = SummaryPeriod(today: today)
        #expect(period.date == today && period.from == LocalDate(2026, 9, 8))
        #expect(period.before.date == LocalDate(2026, 9, 7))
    }
}
