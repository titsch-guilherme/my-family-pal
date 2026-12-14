import Foundation
import MFPNetworking
import SwiftUI

/// Composition of the Menu module: each app variant picks the gateway (ADR-0051: HTTP in Dev and Prod, the in-memory one
/// of `MFPFeatureMenuFakes` only in Mock) and the clock (the Mock's "today" is 12/12/2026, as the prototypes).
public final class MenuModule: Sendable {
    public let useCases: MenuUseCases
    public let changes = MenuChanges()
    public let flow = MenuFlow()

    public init(gateway: any MenuGateway, clock: any MenuClock = SystemMenuClock()) { useCases = MenuUseCases(gateway: gateway, clock: clock) }

    /// Real service: HTTP over the `nutrition` contracts.
    public convenience init(client: APIClient) { self.init(gateway: HTTPMenuGateway(client: client)) }

    /// Food → Cardápio.
    @MainActor public func makeRootView(sectionNav: AnyView? = nil, onLink: ((MenuLink) -> Void)? = nil,
                                        onDepthChange: @escaping (Bool) -> Void = { _ in }) -> some View {
        MenuRootView(useCases: useCases, changes: changes, flow: flow, sectionNav: sectionNav, onLink: onLink, onDepthChange: onDepthChange)
    }
}
