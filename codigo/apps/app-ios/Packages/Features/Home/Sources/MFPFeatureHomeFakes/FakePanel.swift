import Foundation
import MFPFeatureHome

/// Sample data of the InicioPainel prototype (ADR-0051: Mock variant and tests only), the same as the web-app's local
/// build (`fake-panel.ts`) and Android's: Tuesday, 8 December 2026; Guilherme (admin), Marina and the dependent Lia; Ana
/// was invited and did not come in. `state` is a prototype state.
public struct FakePanel: Sendable {
    /// `isNew`: family still being set up. `noMenu`: it had menus before, and this week has none. `run`: complete days
    /// before today, for Guilherme. `trained`: days ago each member trained.
    private struct Sample {
        var isNew = false, noMenu = false
        var kcal = [1240, 1800], logged = [3, 4, 2]
        var today: [WorkoutState] = [.scheduled, .done, .rest]
        var run = 6, trained = [[1], [0, 1]], goal: Int? = 60

        func with(_ change: (inout Sample) -> Void) -> Sample { var s = self; change(&s); return s }
        static var new: Sample {
            Sample(isNew: true, kcal: [0, 0], logged: [0, 0, 0], today: [.noPlan, .noPlan, .noPlan], run: 0, trained: [], goal: nil)
        }
        static func of(_ state: String?) -> Sample {
            switch state {
            case "vazio": new
            case "acaoSemConexao": Sample().with { $0.noMenu = true; $0.logged = [3, 3, 2] }
            case "guiaAlimentacao": new.with { $0.kcal = [320, 0]; $0.logged = [1, 0, 0] }
            case "guiaSaude": new.with { $0.today = [.scheduled, .noPlan, .noPlan] }
            case "acimaDaMeta": Sample().with { $0.kcal = [2250, 1800]; $0.logged = [4, 4, 2] }
            case "treinoEmAndamento": Sample().with { $0.kcal = [1240, 1500]; $0.today = [.inProgress, .done, .rest] }
            case "feito":
                Sample().with { $0.kcal = [2050, 1790]; $0.logged = [4, 4, 4]; $0.today = [.done, .done, .rest]; $0.trained = [[0, 1], [0, 1]]; $0.goal = 62 }
            case "sequenciaZerada":
                Sample().with { $0.kcal = [620, 540]; $0.logged = [1, 1, 1]; $0.today = [.scheduled, .scheduled, .rest]; $0.run = 0; $0.trained = [[1], [1]] }
            default: Sample()
            }
        }
    }

    private let state: String?
    private var data: Sample { .of(state) }
    private var withoutMenu: Bool { data.isNew || data.noMenu }

    public init(state: String? = nil) { self.state = state }

    private static let week = LocalDate(2026, 12, 7)
    private static let slots: [MealSlot] = [.breakfast, .lunch, .afternoonSnack, .dinner]
    private static let ids = ["M-GUILHERME", "M-MARINA", "M-LIA"]
    private static let family = [
        PanelMember(memberId: "M-GUILHERME", displayName: "Guilherme", kind: .adult, status: .active),
        PanelMember(memberId: "M-MARINA", displayName: "Marina", kind: .adult, status: .active),
        PanelMember(memberId: "M-LIA", displayName: "Lia", kind: .dependent, status: .active),
        PanelMember(memberId: "M-ANA", displayName: "Ana", kind: .adult, status: .pending),
    ]
    private static let plans = [(id: "W-TREINO-A", name: "Treino A — Peito e tríceps", time: "18:00"), (id: "W-TREINO-B", name: "Treino B — Costas", time: "19:00")]
    private static let dishes = ["Iogurte com granola", "Frango ao curry com arroz", "Banana com aveia", "Salada de grão-de-bico"]
    private static let wednesdayDishes = ["Iogurte com granola", "Escondidinho de abóbora", "Banana com aveia", "Sopa de lentilha"]

    public var members: [PanelMember] { state == "vazio" ? Array(Self.family.prefix(1)) : Self.family }

    public var menu: WeekMenu? {
        if withoutMenu { return nil }
        let meals = (0..<7).flatMap { d -> [MenuMeal] in
            let date = Self.week.adding(days: d), names = d == 2 ? Self.wednesdayDishes : Self.dishes
            return zip(Self.slots, names).map { MenuMeal(date: date, slot: $0, recipeId: "R-\(date)-\($0.rawValue)", recipeName: $1) }
        }
        let draft = [nil, "andamento", "semConexao", "avisoDispensado"].contains(state)
        return WeekMenu(menuId: "MENU-2026-12-07", weekStart: Self.week, draft: draft, meals: meals)
    }

    public func nutrition(_ period: SummaryPeriod) -> HomeNutritionSummary {
        let targets: [Int?] = [state == "vazio" || state == "guiaSaude" ? nil : 2100, data.isNew ? nil : 1800, nil]
        let needed = withoutMenu ? 3 : 4
        let members = Self.ids.prefix(state == "vazio" ? 1 : 3).enumerated().map { i, id in
            let target = targets[i], kcal = i < data.kcal.count ? data.kcal[i] : 0
            let share = target.map { Double(kcal) / Double($0) } ?? 0
            func grams(_ g: Double, _ tilt: Double) -> MacroToday { MacroToday(consumedG: (g * share * tilt).rounded(), targetG: target == nil ? nil : g) }
            let days = Self.dates(period).map { date, ago in
                let count = ago == 0 ? data.logged[i] : past(member: i, ago: ago)
                return NutritionDay(date: date, plannedMeals: withoutMenu ? [] : Self.slots, loggedMeals: Array(Self.slots.prefix(count)), mealsComplete: count >= needed)
            }
            return MemberNutrition(memberId: id, today: NutritionToday(consumedKcal: Double(kcal), targetKcal: target.map(Double.init), carbs: grams(250, 1.04),
                                                                      protein: grams(140, 0.92), fat: grams(70, 1)), days: days)
        }
        let setup = data.isNew
            ? NutritionSetup(adultsWithTargets: 1, adults: 2, recipesReady: 4, recipesRequired: 7, everHadMenu: false, loggedAnyMeal: data.logged[0] > 0)
            : NutritionSetup(adultsWithTargets: 2, adults: 2, recipesReady: 7, recipesRequired: 7, everHadMenu: true, loggedAnyMeal: true)
        return HomeNutritionSummary(date: period.date, from: period.from, members: members, setup: setup)
    }

    /// Meals logged `ago` days ago. In "sequenciaZerada" Guilherme did not finish Monday: two meals of four.
    private func past(member: Int, ago: Int) -> Int {
        if data.isNew { return 0 }
        if member == 0 && ago > data.run { return state == "sequenciaZerada" && ago == 1 ? 2 : 0 }
        return member == 0 || ago == 1 ? 4 : 0
    }

    public func health(_ period: SummaryPeriod) -> HomeHealthSummary {
        let members = Self.ids.prefix(data.isNew ? 1 : 3).enumerated().map { i, id in
            let now = data.today[i]
            let plan = i < Self.plans.count && now != .rest && now != .noPlan ? Self.plans[i] : nil
            let goals = data.goal.map { [TopGoal(goalId: "G-PESO", title: "Chegar a 80 kg", percentComplete: $0), TopGoal(goalId: "G-CORRIDA", title: "Correr 5 km", percentComplete: 35)] } ?? []
            let trained = i < data.trained.count ? data.trained[i] : []
            let days = Self.dates(period).map { date, ago in
                let required = ago == 0 && plan != nil
                return HealthDay(date: date, sessions: trained.contains(ago) ? 1 : 0, workoutRequired: required, workoutComplete: !required || now == .done)
            }
            return MemberHealth(memberId: id, today: HealthToday(state: now, workoutId: plan?.id, workoutName: plan?.name, time: plan?.time,
                                                                 sessionId: now == .done || now == .inProgress ? "S-\(id)" : nil),
                                days: days, topGoal: i < goals.count ? goals[i] : nil, activeGoals: i < goals.count ? 1 : 0)
        }
        let planned = state == "guiaSaude"
        let setup = data.isNew ? HealthSetup(workouts: planned ? 1 : 0, hasPlan: planned, everHadGoal: false, hasProgress: false)
            : HealthSetup(workouts: 2, hasPlan: true, everHadGoal: true, hasProgress: true)
        return HomeHealthSummary(date: period.date, from: period.from, members: members, setup: setup)
    }

    /// The days of a period, the oldest first, with how many days ago each one was.
    private static func dates(_ period: SummaryPeriod) -> [(LocalDate, Int)] {
        var out: [(LocalDate, Int)] = [], date = period.date, ago = 0
        while date >= period.from { out.append((date, ago)); date = date.adding(days: -1); ago += 1 }
        return out.reversed()
    }

    /// Device time of each prototype state on 8 December 2026 (19:30 otherwise).
    public static func timeOf(_ state: String?) -> LocalDateTime {
        let (h, m) = switch state {
        case "vazio", "guiaAlimentacao", "guiaSaude": (9, 0)
        case "sequenciaZerada": (12, 0)
        case "nadaPendente": (12, 30)
        case "treinoEmAndamento": (18, 20)
        case "acimaDaMeta", "feito": (21, 30)
        default: (19, 30)
        }
        return LocalDateTime(date: LocalDate(2026, 12, 8), hour: h, minute: m)
    }

    /// The panel of the state with everything already read ("erroSaude": Health failed).
    /// The sessions open on this device, by member: one's own in "treinoEmAndamento".
    public var openWorkouts: [String: OpenWorkout] {
        state == "treinoEmAndamento" ? [Self.ids[0]: OpenWorkout(sessionId: "S-\(Self.ids[0])", workoutId: Self.plans[0].id)] : [:]
    }

    public func panel(me: String = "M-GUILHERME") -> PanelState {
        let period = SummaryPeriod(today: LocalDate(2026, 12, 8))
        var panel = PanelState(me: me, now: Self.timeOf(state), order: panelOrder(diary: true, menu: true, workouts: true, goals: true))
        panel.members = .ready(panelMembers(members, me: me))
        panel.menus = .ready([menu])
        panel.nutrition = .ready(nutrition(period))
        panel.health = state == "erroSaude" ? .failed : .ready(health(period).withOpenWorkouts(openWorkouts))
        panel.keptBest = state == "sequenciaZerada" ? 12 : nil
        panel.celebrating = state == "feito"
        return panel
    }
}
