import Foundation
import MFPFeatureHome

/// Sample data of the InicioPainel prototype (ADR-0051: Mock variant and tests only), the same as the web-app's local build
/// and Android's: Tuesday, 8 December 2026; Guilherme is admin; Ana's invite expired and the menu of the week is a draft.
/// `state` is a prototype state; the numbers are those of `FakePanel`.
public struct FakeHomeGateway: HomeGateway {
    public struct Failure: Error {}

    private let state: String?
    private var panel: FakePanel { FakePanel(state: state) }

    public init(state: String? = nil) { self.state = state }

    public func myContext() async throws -> HomeContext {
        if state == "carregando" { try await Task.sleep(for: .seconds(3600)) }
        return HomeContext(displayName: "Guilherme", familyId: "F-SILVA", memberId: "M-GUILHERME", isAdmin: true)
    }

    public func weekMenu(familyId: String, weekStart: LocalDate) async throws -> WeekMenu? {
        panel.menu.flatMap { $0.weekStart == weekStart ? $0 : nil }
    }

    public func failedInvites(familyId: String) async throws -> [FailedInvite] {
        [nil, "andamento", "semConexao"].contains(state) ? [FailedInvite(inviteId: "I-ANA", invitedName: "Ana", targetMemberId: "m-ana3")] : []
    }

    public func members(familyId: String) async throws -> [PanelMember] { panel.members }
    public func nutritionSummary(familyId: String, period: SummaryPeriod) async throws -> HomeNutritionSummary { panel.nutrition(period) }

    public func healthSummary(familyId: String, period: SummaryPeriod) async throws -> HomeHealthSummary {
        if state == "erroSaude" { throw Failure() }
        return panel.health(period)
    }

    public func ownConversations() async throws -> Int? { ["vazio", "guiaAlimentacao", "guiaSaude"].contains(state) ? 0 : 1 }

    /// Device time of each prototype state on 8 December 2026.
    public static func timeOf(_ state: String?) -> LocalDateTime { FakePanel.timeOf(state) }

    /// Home shortcuts the member chose in a prototype state.
    public static let shortcuts: [String: [String]] = ["comAtalhos": ["nutrition/recipes", "health/measurements"]]
    /// Record of the streak, in the state that shows it.
    public static let bestStreak: [String: Int] = ["sequenciaZerada": 12]
}
