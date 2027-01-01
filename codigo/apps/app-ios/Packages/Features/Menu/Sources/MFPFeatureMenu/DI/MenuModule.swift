import Foundation
import MFPNetworking
import MFPStorage
import SwiftUI

/// Composition of the Menu module: each app variant picks the gateway (ADR-0051: HTTP in Dev and Prod, the in-memory one
/// of `MFPFeatureMenuFakes` only in Mock) and the clock (the Mock's "today" is 12/12/2026, as the prototypes).
public final class MenuModule: Sendable {
    public let useCases: MenuUseCases
    public let shopping: ShoppingUseCases
    public let changes = MenuChanges()
    public let flow = MenuFlow()

    /// `cache`: where the last shopping list and the menu being made step by step stay on the device.
    public init(gateway: any MenuGateway & ShoppingGateway, clock: any MenuClock = SystemMenuClock(), cache: any CacheStore = InMemoryCacheStore()) {
        useCases = MenuUseCases(gateway: gateway, plans: MenuPlanStore(cache: cache), clock: clock)
        shopping = ShoppingUseCases(gateway: gateway, snapshots: ShoppingSnapshotStore(cache: cache))
    }

    /// Real service: HTTP over the `nutrition` contracts.
    public convenience init(client: APIClient, cache: any CacheStore) { self.init(gateway: HTTPMenuGateway(client: client), cache: cache) }

    /// The person left the account: the screens open and the message still to show leave with them (RN-IDF-AUTH-007).
    @MainActor public func signedOut() {
        flow.stack = []
        changes.notice = nil
        changes.changed()
    }

    /// Food → Cardápio. `search`: the Diary's, for the items of a meal (RF-ALI-CARDAPIO-021).
    @MainActor public func makeRootView(connectivity: any ConnectivityMonitor, search: @escaping MenuSearchScreen, sectionNav: AnyView? = nil, onLink: ((MenuLink) -> Void)? = nil,
                                        onDepthChange: @escaping (Bool) -> Void = { _ in }) -> some View {
        MenuRootView(useCases: useCases, shopping: shopping, connectivity: connectivity, changes: changes, flow: flow, search: search, sectionNav: sectionNav, onLink: onLink, onDepthChange: onDepthChange)
    }

    /// The shopping list over another section of Alimentação (RF-ALI-COMPRAS-008). `onOpenMenu` leads to Cardápio, always on the week.
    @MainActor public func makeShoppingList(connectivity: any ConnectivityMonitor, onBack: @escaping () -> Void, onOpenMenu: @escaping () -> Void) -> some View {
        ShoppingListRootView(useCases: shopping, connectivity: connectivity, onBack: onBack, onViewMenu: { [flow] in
            flow.stack = []
            onBack()
            onOpenMenu()
        })
    }
}
