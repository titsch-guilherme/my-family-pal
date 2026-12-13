import MFPNetworking
import SwiftUI

/// Composição do módulo: o app chama `makeRootView(section:sectionNav:onDepthChange:)` e injeta as portas.
public struct GoalsModule: Sendable {
    public let useCases: GoalsUseCases
    /// No default gateway: the app picks HTTP or the fake explicitly (the fake only with `MFPUseFakes`, DEC-082).
    public init(gateway: any GoalsGateway) { self.useCases = GoalsUseCases(gateway: gateway) }

    /// Serviço em memória com os dados dos protótipos (dev sem back-end, E2E).
    public static func fake(viewer: String = FakeGoalsGateway.guilherme) -> GoalsModule { GoalsModule(gateway: FakeGoalsGateway(viewer: viewer)) }

    /// Serviço real (contratos de Saúde).
    public static func live(client: APIClient) -> GoalsModule { GoalsModule(gateway: HTTPGoalsGateway(client: client)) }

    @MainActor public func makeRootView(section: GoalsRootView.Section = .goals, sectionNav: AnyView = AnyView(EmptyView()),
                                        onDepthChange: @escaping (Bool) -> Void = { _ in }) -> some View {
        GoalsRootView(useCases: useCases, section: section, sectionNav: sectionNav, onDepthChange: onDepthChange)
    }
}
