import Foundation
import MFPCommon
import MFPNetworking
import MFPNavigation
import SwiftUI

/// Composition of the Foods module (catalog, diary, targets and restrictions): each app variant picks the gateway
/// (ADR-0051: HTTP in Dev and Prod, the in-memory one of `MFPFeatureFoodsFakes` only in Mock).
public final class FoodsModule: Sendable {
    public let useCases: FoodsUseCases
    /// What the Diary and Foods sections share (change counter, the next notice, the diary's member and day).
    public let changes = FoodsChanges()

    public init(gateway: any FoodsGateway, clock: any MFPClock = SystemClock(), timeZone: TimeZone = .current) {
        useCases = FoodsUseCases(gateway: gateway, clock: clock, timeZone: timeZone)
    }

    /// Real service: HTTP over the `nutrition` contracts.
    public convenience init(client: APIClient) { self.init(gateway: HTTPFoodsGateway(client: client)) }
    /// The app's connection: the diary shows "Sem conexão" and does not log while it is off.
    @MainActor public func use(connectivity: any ConnectivityMonitor) { changes.connectivity = connectivity }

    /// Food → Alimentos (the catalog); `initial` opens screens over the list (Cadastrar alimento from a recipe).
    @MainActor public func makeRootView(sectionNav: AnyView? = nil, initial: [FoodsScreen] = [],
                                        onDepthChange: @escaping (Bool) -> Void = { _ in }) -> some View {
        FoodsRootView(useCases: useCases, changes: changes, flow: FoodsFlow(stack: initial), sectionNav: sectionNav, onDepthChange: onDepthChange)
    }

    /// Food → Diário (the day of a member).
    @MainActor public func makeDiaryView(sectionNav: AnyView? = nil, navigator: (any Navigator)? = nil, initial: [FoodsScreen] = [],
                                         onDepthChange: @escaping (Bool) -> Void = { _ in }) -> some View {
        DiaryRootView(useCases: useCases, changes: changes, flow: FoodsFlow(stack: initial), sectionNav: sectionNav, navigator: navigator,
                      onDepthChange: onDepthChange)
    }
}
