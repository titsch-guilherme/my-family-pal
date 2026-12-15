import Foundation
import MFPFeatureHome

/// Sample data of the Inicio prototype (ADR-0051: Mock variant and tests only), the same as the web-app's local build and
/// Android's: Tuesday, 8 December 2026; Guilherme is admin; Ana's invite expired; the menu of the week is a draft with
/// lunch and dinner on Tuesday; the plan has "Treino A — Peito e tríceps" on Wednesday at 18:00. `state` is a prototype
/// state.
public struct FakeHomeGateway: HomeGateway {
    public struct Failure: Error {}

    private let state: String?
    private var isNew: Bool { Self.newFamily.contains(state ?? "") }
    private let week = LocalDate(2026, 12, 7)
    private let today = LocalDate(2026, 12, 8)

    public init(state: String? = nil) { self.state = state }

    public func myContext() async throws -> HomeContext {
        if state == "carregando" { try await Task.sleep(for: .seconds(3600)) }
        return HomeContext(displayName: "Guilherme", familyId: "F-SILVA", memberId: "M-GUILHERME", isAdmin: true)
    }

    public func weekMenu(familyId: String, weekStart: LocalDate) async throws -> WeekMenu? {
        if isNew || weekStart != week { return nil }
        let meals = state == "lancheDaNoite"
            ? [MenuMeal(date: today, slot: .lateSnack, recipeId: "R-IOGURTE", recipeName: "Iogurte com granola")]
            : [MenuMeal(date: today, slot: .lunch, recipeId: "R-CURRY", recipeName: "Frango ao curry com arroz"),
               MenuMeal(date: today, slot: .dinner, recipeId: "R-GRAO", recipeName: "Salada de grão-de-bico")]
        return WeekMenu(menuId: "MENU-2026-12-07", weekStart: week, draft: state != "nadaPendente", meals: meals)
    }

    public func failedInvites(familyId: String) async throws -> [FailedInvite] {
        !isNew && !["avisoDispensado", "nadaPendente", "lancheDaNoite"].contains(state ?? "")
            ? [FailedInvite(inviteId: "I-ANA", invitedName: "Ana", targetMemberId: "m-ana3")] : []
    }

    public func workoutPlan(familyId: String, memberId: String) async throws -> WorkoutPlanView? {
        if state == "erroTreino" { throw Failure() }
        if isNew { return nil }
        let days = (1...7).map { d in PlanDay(weekday: d, workoutId: d == 3 ? "W-TREINO-A" : nil, time: d == 3 ? "18:00" : nil) }
        return WorkoutPlanView(days: days, next: .init(weekday: 3, workoutId: "W-TREINO-A", workoutName: "Treino A — Peito e tríceps"))
    }

    public func otherMembers(familyId: String, memberId: String) async throws -> Int { isNew ? 0 : 3 }
    public func recipes(familyId: String) async throws -> Int { isNew && state != "passoFeito" ? 0 : 12 }
    public func ownWorkouts(familyId: String, memberId: String) async throws -> Int { isNew ? 0 : 2 }
    public func ownConversations() async throws -> Int? { isNew ? 0 : 1 }

    private static let newFamily: Set<String> = ["familiaNova", "passoFeito", "acaoSemConexao"]

    /// Device time of each prototype state on 8 December 2026 (19:30 otherwise).
    public static func timeOf(_ state: String?) -> LocalDateTime {
        let (h, m) = switch state {
        case "familiaNova", "passoFeito", "acaoSemConexao": (9, 0)
        case "nadaPendente": (12, 30)
        case "lancheDaNoite": (23, 0)
        default: (19, 30)
        }
        return LocalDateTime(date: LocalDate(2026, 12, 8), hour: h, minute: m)
    }

    /// Home shortcuts the member chose in a prototype state.
    public static let shortcuts: [String: [String]] = ["comAtalhos": ["nutrition/recipes", "health/measurements"]]
}
