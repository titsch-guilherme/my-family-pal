import Foundation
import MFPContracts

// The shopping list over HTTP (RF-ALI-COMPRAS-001 to -007). Reading waits for the list this run changed (ADR-0078).
extension HTTPMenuGateway: ShoppingGateway {
    public func shoppingList(familyId: String) async throws -> ShoppingList {
        let r: ShoppingListDTO = try await query(NutritionContracts.getShoppingList, ["familyId": familyId])
        return ShoppingList(r)
    }

    public func prepareShoppingList(familyId: String) async throws {
        try await command(NutritionContracts.prepareShoppingList, ShoppingListBody(familyId: familyId))
    }

    public func addShoppingItems(familyId: String, texts: [String]) async throws -> [String] {
        itemIds(try await command(NutritionContracts.addShoppingItems, AddShoppingItemsBody(familyId: familyId, texts: texts)))
    }

    public func updateShoppingItem(familyId: String, itemId: String, change: ShoppingChange) async throws {
        let sent: UpdateShoppingItemBody.Change = switch change {
        case .text(let text): .text(text)
        case .place(let before): .before(before)
        }
        try await command(NutritionContracts.updateShoppingItem, UpdateShoppingItemBody(familyId: familyId, itemId: itemId, change: sent))
    }

    public func setShoppingItemsChecked(familyId: String, itemIds: [String], checked: Bool) async throws {
        try await command(NutritionContracts.setShoppingItemsChecked, SetShoppingItemsCheckedBody(familyId: familyId, itemIds: itemIds, checked: checked))
    }

    public func removeShoppingItem(familyId: String, itemId: String) async throws {
        try await command(NutritionContracts.removeShoppingItem, RemoveShoppingItemBody(familyId: familyId, itemId: itemId))
    }

    public func clearCheckedShoppingItems(familyId: String) async throws -> [String] {
        itemIds(try await command(NutritionContracts.clearCheckedShoppingItems, ShoppingListBody(familyId: familyId)))
    }

    public func restoreShoppingItems(familyId: String, itemIds: [String]) async throws {
        try await command(NutritionContracts.restoreShoppingItems, RestoreShoppingItemsBody(familyId: familyId, itemIds: itemIds))
    }

    private func itemIds(_ reply: Data) -> [String] {
        (try? JSONDecoder().decode(CommandReply<ShoppingItemIdsResult>.self, from: reply))?.result.itemIds ?? []
    }
}

extension ShoppingList {
    init(_ d: ShoppingListDTO) { self.init(ready: d.ready, toBuy: (d.toBuy ?? []).map(ShoppingItem.init), checked: (d.checked ?? []).map(ShoppingItem.init)) }
    var dto: ShoppingListDTO { ShoppingListDTO(ready: ready, toBuy: toBuy.map(\.dto), checked: checked.map(\.dto)) }
}

extension ShoppingItem {
    init(_ d: ShoppingItemDTO) {
        if d.kind == "menu", let food = d.food {
            let amount = d.amount.map { a in
                ShoppingAmount(a.value, liquid: a.unit == "mL", measure: a.measure.map { ShoppingMeasure($0.quantity, $0.measureId, $0.measureName) })
            }
            self.init(d.itemId, .menu(foodId: food.foodId, name: food.name, amount: amount), checkedAt: d.checkedAt)
        } else {
            self.init(d.itemId, .written(d.text ?? ""), checkedAt: d.checkedAt)
        }
    }

    var dto: ShoppingItemDTO {
        switch content {
        case .written(let text): ShoppingItemDTO(itemId: itemId, kind: "written", text: text, checkedAt: checkedAt)
        case let .menu(foodId, name, amount):
            ShoppingItemDTO(itemId: itemId, kind: "menu", food: ShoppingFoodDTO(foodId: foodId, name: name), amount: amount.map { a in
                ShoppingAmountDTO(value: a.value, unit: a.liquid ? "mL" : "g",
                                  measure: a.measure.map { ShoppingMeasureDTO(quantity: $0.quantity, measureId: $0.measureId, measureName: $0.measureName) })
            }, checkedAt: checkedAt)
        }
    }
}
