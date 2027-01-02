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

    public init(gateway: any FoodsGateway, clock: any MFPClock = SystemClock(), timeZone: TimeZone = .autoupdatingCurrent) {
        useCases = FoodsUseCases(gateway: gateway, clock: clock, timeZone: timeZone)
    }

    /// Real service: HTTP over the `nutrition` contracts.
    public convenience init(client: APIClient) { self.init(gateway: HTTPFoodsGateway(client: client)) }

    /// The person left the account: the diary's member and day and the target being adjusted leave with them (RN-IDF-AUTH-007).
    @MainActor public func signedOut() { changes.signedOut() }

    /// Food → Alimentos (the catalog); `initial` opens screens over the list (Cadastrar alimento from a recipe), and
    /// `onCreateDone` goes back to who opened the form, with the food registered.
    @MainActor public func makeRootView(sectionNav: AnyView? = nil, shoppingList: ShoppingListScreen? = nil, initial: [FoodsScreen] = [],
                                        onDepthChange: @escaping (Bool) -> Void = { _ in }, onCreateDone: ((String?) -> Void)? = nil) -> some View {
        FoodsRootView(useCases: useCases, changes: changes, flow: FoodsFlow(stack: initial), sectionNav: sectionNav, shoppingList: shoppingList, onDepthChange: onDepthChange,
                      onCreateDone: onCreateDone)
    }

    /// Food → Diário (the day of a member).
    /// `connectivity` makes the diary read only offline (RN-ALI-DIARIO-019).
    @MainActor public func makeDiaryView(sectionNav: AnyView? = nil, shoppingList: ShoppingListScreen? = nil, navigator: (any Navigator)? = nil, initial: [FoodsScreen] = [],
                                         connectivity: (any ConnectivityMonitor)? = nil,
                                         onDepthChange: @escaping (Bool) -> Void = { _ in }) -> some View {
        DiaryRootView(useCases: useCases, changes: changes, flow: FoodsFlow(stack: initial), sectionNav: sectionNav, shoppingList: shoppingList, navigator: navigator,
                      connectivity: connectivity, onDepthChange: onDepthChange)
    }

    /// The search of the diary over the menu: what is picked for the meal goes to `onPicked` (RF-ALI-CARDAPIO-021).
    @MainActor public func makeMenuSearch(_ search: MenuMealSearch, navigator: (any Navigator)? = nil, onPicked: @escaping ([Chosen]) -> Void,
                                          onBack: @escaping () -> Void) -> some View {
        MenuSearchView(useCases: useCases, changes: changes, search: search, navigator: navigator, onPicked: onPicked, onBack: onBack)
    }
}
