import Testing
@testable import MFPFeatureHome

/// Each widget of the panel loads or fails on its own (RN-INI-PAINEL-011) and none shows a partial number (INI-P-24).
@Suite struct PanelStateTests {
    private static let today = LocalDate(2026, 12, 8)
    private static let meals: [MealSlot] = [.breakfast, .lunch, .dinner]

    /// `complete`: days ago with every planned meal logged, out of three days read.
    private static func nutrition(_ complete: Int...) -> Load<HomeNutritionSummary> {
        let none = MacroToday(consumedG: 0, targetG: nil)
        let days = [2, 1, 0].map { ago in
            let all = complete.contains(ago)
            return NutritionDay(date: today.adding(days: -ago), plannedMeals: meals, loggedMeals: all ? meals : [], mealsComplete: all)
        }
        return .ready(HomeNutritionSummary(
            date: today, from: today.adding(days: -2),
            members: [MemberNutrition(memberId: "me", today: NutritionToday(consumedKcal: 0, targetKcal: nil, carbs: none, protein: none, fat: none), days: days)],
            setup: NutritionSetup(adultsWithTargets: 0, adults: 1, recipesReady: 0, recipesRequired: 7, everHadMenu: true, loggedAnyMeal: true)))
    }

    private static let health = HomeHealthSummary(
        date: today, from: today.adding(days: -2),
        members: [MemberHealth(memberId: "me", today: HealthToday(state: .noPlan, workoutId: nil, workoutName: nil, time: nil, sessionId: nil),
                               days: [2, 1, 0].map { HealthDay(date: today.adding(days: -$0), sessions: 0, workoutRequired: false, workoutComplete: true) }, topGoal: nil, activeGoals: 0)],
        setup: HealthSetup(workouts: 0, hasPlan: false, everHadGoal: false, hasProgress: false))

    private static var start: PanelState {
        PanelState(me: "me", now: LocalDateTime(date: today, hour: 19, minute: 30), order: panelOrder(diary: true, menu: true, workouts: true, goals: true))
    }

    private var ready: PanelState {
        var s = Self.start
        s.members = .ready([]); s.menus = .ready([]); s.nutrition = Self.nutrition(0, 1); s.health = .ready(Self.health)
        return s
    }

    private func with(_ change: (inout PanelState) -> Void) -> PanelState { var s = ready; change(&s); return s }
    private func slots(_ s: PanelState, _ answer: PanelState.Answer) -> [PanelSlot] { s.order.filter { s.answer($0) == answer } }

    @Test("tudo carregando no começo e tudo pronto no fim")
    func startAndEnd() {
        #expect(slots(Self.start, .loading) == PanelSlot.allCases)
        #expect(slots(ready, .ready) == PanelSlot.allCases)
    }

    @Test("[RF-INI-PAINEL-008] C08 a falha de Saúde fica nos widgets que dependem dela, sem sequência zerada")
    func healthFailed() {
        let failed = with { $0.health = .failed }
        #expect(slots(failed, .ready) == [.diary, .menuToday, .menuWeek])
        #expect(failed.today == nil)
        #expect(failed.streak == nil)
    }

    @Test("a falha do cardápio não derruba o diário nem os treinos")
    func menuFailed() { #expect(slots(with { $0.menus = .failed }, .failed) == [.menuToday, .menuWeek]) }

    @Test("o dia não mostra número parcial enquanto Saúde carrega")
    func neverPartial() {
        let waiting = with { $0.health = .loading }
        #expect(waiting.today == nil)
        #expect(waiting.answer(.fullDay) == .loading)
        #expect(waiting.answer(.diary) == .ready)
    }

    @Test("com Saúde escondida o dia conta só o diário")
    func healthHidden() {
        let alone = with { $0.health = nil; $0.order = panelOrder(diary: true, menu: true, workouts: false, goals: false) }
        #expect(slots(alone, .ready) == alone.order)
        #expect(alone.today?.complete == true)
        #expect(alone.streak?.days == 2)
    }

    @Test("a sequência que enche o período espera os dias anteriores")
    func earlierDays() {
        let full = with { $0.nutrition = Self.nutrition(0, 1, 2) }
        #expect(full.streak == nil)
        #expect(full.answer(.streak) == .loading)
        func read(_ earlier: Load<Int>, kept: Int? = nil) -> PanelState { var s = full; s.earlierDays = earlier; s.keptBest = kept; return s }
        #expect(read(.failed).answer(.streak) == .failed)
        #expect(read(.ready(10)).streak?.days == 13)
        #expect(read(.ready(10), kept: 20).best == 20)
    }

    @Test("os dias anteriores não atrapalham a sequência que cabe no período")
    func insidePeriod() {
        #expect(with { $0.earlierDays = .failed }.answer(.streak) == .ready)
        #expect(ready.streak?.days == 2)
    }

    @Test("[RF-INI-PAINEL-011] o resumo do dia some com o diário escondido ou com erro")
    func energy() {
        #expect(ready.energy == ready.nutrition)
        #expect(with { $0.nutrition = .failed }.energy == nil)
        #expect(with { $0.order = [.goals] }.energy == nil)
    }
}
