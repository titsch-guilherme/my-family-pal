import MFPFeatureMenu

// The shopping list of the fake service, as the web's and the Android's: any member with an account changes it
// (RN-ALI-COMPRAS-013).

private func food(_ foodId: String, _ name: String, _ value: Double, liquid: Bool = false, measure: ShoppingMeasure? = nil) -> ShoppingItem {
    ShoppingItem(foodId, .menu(foodId: foodId, name: name, amount: ShoppingAmount(value, liquid: liquid, measure: measure)))
}

/// The family's list of the prototype ListaDeCompras: what the approved week needs, and two written items.
public let fakeShoppingList = ShoppingList(
    toBuy: [
        .written("parmesao", "Parmesão"),
        .written("papel-toalha", "Papel-toalha"),
        food("cebola", "Cebola", 262.5, measure: ShoppingMeasure(1.75, "medida-grande", "large")),
        food("arroz-branco-cru", "Arroz branco cru", 323.75),
        food("creme-de-leite", "Creme de leite", 350),
        food("peito-de-frango", "Peito de frango", 875),
        food("azeite", "Azeite", 23.33),
        food("curry-em-po", "Curry em pó", 14),
        food("leite-de-coco", "Leite de coco", 350, liquid: true),
    ],
    checked: [
        .written("ovos", "Ovos", checkedAt: "2026-12-12T15:00:00Z"),
        .written("limao", "Limão", checkedAt: "2026-12-12T14:00:00Z"),
        .written("extrato-de-baunilha", "Extrato de baunilha", checkedAt: "2026-12-12T13:00:00Z"),
        .written("tortilha", "Tortilha", checkedAt: "2026-12-12T12:00:00Z"),
    ])

extension FakeMenuGateway: ShoppingGateway {
    private func known(_ itemId: String) throws {
        if !(state.shopping.toBuy + state.shopping.checked).contains(where: { $0.itemId == itemId }) { throw refuse("shopping-item-not-found") }
    }

    public func shoppingList(familyId: String) async throws -> ShoppingList {
        try check()
        return state.shopping
    }

    public func prepareShoppingList(familyId: String) async throws {
        try check()
        state.shopping.ready = true
    }

    public func addShoppingItems(familyId: String, texts: [String]) async throws -> [String] {
        try check()
        if state.shopping.toBuy.count + texts.count > ShoppingList.maxToBuy { throw refuse("shopping-list-full") }
        let items = texts.map { text in
            state.seq += 1
            return ShoppingItem.written("item-\(state.seq)", text)
        }
        state.shopping = state.shopping.adding(items)
        return items.map(\.itemId)
    }

    public func updateShoppingItem(familyId: String, itemId: String, change: ShoppingChange) async throws {
        try check()
        try known(itemId)
        state.shopping = switch change {
        case .text(let text): state.shopping.settingText(itemId, text)
        case .place(let before): state.shopping.moving(itemId, before: before)
        }
    }

    public func setShoppingItemsChecked(familyId: String, itemIds: [String], checked: Bool) async throws {
        try check()
        for id in itemIds { try known(id) }
        for id in itemIds { state.shopping = state.shopping.settingChecked(id, checked, at: "\(today.iso)T16:10:00Z") }
    }

    public func removeShoppingItem(familyId: String, itemId: String) async throws {
        try check()
        try known(itemId)
        state.shoppingBefore = state.shopping
        state.shopping = state.shopping.removing(itemId)
    }

    public func clearCheckedShoppingItems(familyId: String) async throws -> [String] {
        try check()
        state.shoppingBefore = state.shopping
        state.shopping = state.shopping.clearingChecked()
        return state.shoppingBefore?.checked.map(\.itemId) ?? []
    }

    public func restoreShoppingItems(familyId: String, itemIds: [String]) async throws {
        try check()
        state.shopping = state.shoppingBefore ?? state.shopping
    }
}
