import Foundation
import MFPNavigation
import MFPNetworking
import SwiftUI

/// Module composition: the app builds it with the variant's gateway (HTTP in Dev and Prod, in memory in Mock, ADR-0051)
/// and calls `makeRootView` with the navigation and the member's preferences.
public struct HomeModule: Sendable {
    private let gateway: any HomeGateway
    private let clock: @Sendable () -> LocalDateTime

    /// `clock`: the device's local time (fixed at the prototype's day in the Mock variant and the captures).
    public init(gateway: any HomeGateway, clock: @escaping @Sendable () -> LocalDateTime = { LocalDateTime(Date()) }) {
        self.gateway = gateway; self.clock = clock
    }

    /// The Home over HTTP (Dev and Prod).
    public static func live(client: APIClient) -> HomeModule { HomeModule(gateway: HTTPHomeGateway(client: client)) }

    @MainActor public func makeModel(preferences: MemberPreferencesStore, connectivity: (any ConnectivityMonitor)?) -> HomeModel {
        HomeModel(gateway: gateway, preferences: preferences, connectivity: connectivity, clock: clock)
    }

    /// `model` from `makeModel`, kept by the app so the Home keeps its data between destinations.
    @MainActor public func makeRootView(model: HomeModel, navigator: any Navigator, shortcuts: [ShortcutOption], launched: HomeLaunched,
                                        reselections: Int = 0) -> some View {
        HomeView(model: model, navigator: navigator, shortcuts: shortcuts, launched: launched, reselections: reselections)
    }
}
