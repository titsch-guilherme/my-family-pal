import MFPNetworking
import SwiftUI

/// Composição do módulo: o app chama `makeRootView(section:sectionNav:onDepthChange:)` e injeta as portas.
public struct GoalsModule: Sendable {
    public let useCases: GoalsUseCases
    /// No default gateway: each app variant picks it (ADR-0051): HTTP in Dev and Prod, the in-memory one of
    /// `MFPFeatureGoalsFakes` only in Mock.
    public init(gateway: any GoalsGateway) { self.useCases = GoalsUseCases(gateway: gateway) }

    /// Serviço real (contratos de Saúde).
    public static func live(client: APIClient) -> GoalsModule { GoalsModule(gateway: HTTPGoalsGateway(client: client)) }

    @MainActor public func makeRootView(section: GoalsRootView.Section = .goals, sectionNav: AnyView = AnyView(EmptyView()),
                                        onDepthChange: @escaping (Bool) -> Void = { _ in },
                                        creating: Bool = false, onCreating: @escaping () -> Void = {}) -> some View {
        GoalsRootView(useCases: useCases, section: section, session: GoalsSession(destination: .shared, notices: .shared), sectionNav: sectionNav,
                      onDepthChange: onDepthChange, creating: creating, onCreating: onCreating)
    }
}
