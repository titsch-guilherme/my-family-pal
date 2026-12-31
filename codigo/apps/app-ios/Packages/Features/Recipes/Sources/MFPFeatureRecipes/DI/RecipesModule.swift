import Foundation
import MFPNetworking
import SwiftUI

/// Composition of the Recipes module: each app variant picks the gateway (ADR-0051: HTTP in Dev and Prod, the in-memory
/// one of `MFPFeatureRecipesFakes` only in Mock). The module keeps the navigation inside Receitas, so leaving to register
/// a food and coming back finds the recipe being written (RF-ALI-RECEITA-003 C05).
public final class RecipesModule: Sendable {
    public let useCases: RecipesUseCases
    public let changes = RecipesChanges()
    public let flow = RecipesFlow()

    public init(gateway: any RecipesGateway) { useCases = RecipesUseCases(gateway: gateway) }

    /// Real service: HTTP over the `nutrition` contracts.
    public convenience init(client: APIClient) { self.init(gateway: HTTPRecipesGateway(client: client)) }

    /// The food registered from the recipe being written, or found by its barcode: its form opens on how much of it
    /// (RF-ALI-RECEITA-003 C05, RF-ALI-RECEITA-013).
    @MainActor public func useCreatedFood(_ foodId: String) { changes.createdFood = foodId }

    /// The person left the account: the recipe being written and the screens open leave with them (RN-IDF-AUTH-007).
    @MainActor public func signedOut() {
        changes.signedOut()
        flow.stack = []
    }

    /// Food → Receitas; `initial` opens screens over the list (Nova receita from the menu).
    @MainActor public func makeRootView(sectionNav: AnyView? = nil, shoppingList: ShoppingListScreen? = nil, onLog: ((String) -> Void)? = nil, onCreateFood: (() -> Void)? = nil,
                                        onReadBarcode: (() -> Void)? = nil,
                                        initial: [RecipesScreen] = [], meal: String? = nil, onDepthChange: @escaping (Bool) -> Void = { _ in }) -> some View {
        RecipesRootView(useCases: useCases, changes: changes, flow: flow, sectionNav: sectionNav, shoppingList: shoppingList, onLog: onLog, onCreateFood: onCreateFood, onReadBarcode: onReadBarcode,
                        initial: initial, meal: meal, onDepthChange: onDepthChange)
    }
}
