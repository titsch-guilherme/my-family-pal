import MFPNetworking
import SwiftUI

/// Composição do módulo: o app chama `makeRootView()` e injeta as portas.
public struct GoalsModule: Sendable {
    public let useCases: GoalsUseCases
    public init(gateway: any GoalsGateway = FakeGoalsGateway()) { self.useCases = GoalsUseCases(gateway: gateway) }

    /// Serviço em memória com os dados dos protótipos (dev sem back-end, E2E).
    public static func fake(viewer: String = FakeGoalsGateway.guilherme) -> GoalsModule { GoalsModule(gateway: FakeGoalsGateway(viewer: viewer)) }

    @MainActor public func makeRootView() -> some View {
        GoalsPlaceholderView(title: T.goalsTitle)
    }
}
