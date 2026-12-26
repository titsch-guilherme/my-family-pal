import Foundation

// The family's shopping list (capability lista-de-compras; `codigo/contratos/nutrition`, RF-ALI-COMPRAS-001 to -007).

public struct ShoppingFoodDTO: Codable, Equatable, Sendable {
    public let foodId: String, name: String
    public init(foodId: String, name: String) { self.foodId = foodId; self.name = name }
}
public struct ShoppingMeasureDTO: Codable, Equatable, Sendable {
    public let quantity: Double, measureId: String, measureName: String
    public init(quantity: Double, measureId: String, measureName: String) { self.quantity = quantity; self.measureId = measureId; self.measureName = measureName }
}
/// `unit`: `g` | `mL`.
public struct ShoppingAmountDTO: Codable, Equatable, Sendable {
    public let value: Double, unit: String, measure: ShoppingMeasureDTO?
    public init(value: Double, unit: String, measure: ShoppingMeasureDTO?) { self.value = value; self.unit = unit; self.measure = measure }
}
/// `kind`: `menu` (food and amount) | `written` (text).
public struct ShoppingItemDTO: Codable, Equatable, Sendable {
    public let itemId: String, kind: String, text: String?, food: ShoppingFoodDTO?, amount: ShoppingAmountDTO?, checkedAt: String?
    public init(itemId: String, kind: String, text: String? = nil, food: ShoppingFoodDTO? = nil, amount: ShoppingAmountDTO? = nil, checkedAt: String? = nil) {
        self.itemId = itemId; self.kind = kind; self.text = text; self.food = food; self.amount = amount; self.checkedAt = checkedAt
    }
}
/// QRY-GetShoppingList: `ready` is false until the family's list is prepared.
public struct ShoppingListDTO: Codable, Equatable, Sendable {
    public let ready: Bool, toBuy: [ShoppingItemDTO]?, checked: [ShoppingItemDTO]?
    public init(ready: Bool, toBuy: [ShoppingItemDTO]?, checked: [ShoppingItemDTO]?) { self.ready = ready; self.toBuy = toBuy; self.checked = checked }
}

/// Body of CMD-PrepareShoppingList and CMD-ClearCheckedShoppingItems.
public struct ShoppingListBody: Codable, Equatable, Sendable {
    public let familyId: String
    public init(familyId: String) { self.familyId = familyId }
}
public struct AddShoppingItemsBody: Codable, Equatable, Sendable {
    public let familyId: String, texts: [String]
    public init(familyId: String, texts: [String]) { self.familyId = familyId; self.texts = texts }
}
/// CMD-UpdateShoppingItem: the text, or the place. In the place, `null` is the end of the list, so it is written out.
public struct UpdateShoppingItemBody: Encodable, Equatable, Sendable {
    public enum Change: Equatable, Sendable { case text(String), before(String?) }
    public let familyId: String, itemId: String, change: Change
    public init(familyId: String, itemId: String, change: Change) { self.familyId = familyId; self.itemId = itemId; self.change = change }

    private enum CodingKeys: String, CodingKey { case familyId, itemId, text, beforeItemId }
    public func encode(to encoder: Encoder) throws {
        var c = encoder.container(keyedBy: CodingKeys.self)
        try c.encode(familyId, forKey: .familyId)
        try c.encode(itemId, forKey: .itemId)
        switch change {
        case .text(let text): try c.encode(text, forKey: .text)
        case .before(let id?): try c.encode(id, forKey: .beforeItemId)
        case .before(nil): try c.encodeNil(forKey: .beforeItemId)
        }
    }
}
public struct SetShoppingItemsCheckedBody: Codable, Equatable, Sendable {
    public let familyId: String, itemIds: [String], checked: Bool
    public init(familyId: String, itemIds: [String], checked: Bool) { self.familyId = familyId; self.itemIds = itemIds; self.checked = checked }
}
public struct RemoveShoppingItemBody: Codable, Equatable, Sendable {
    public let familyId: String, itemId: String
    public init(familyId: String, itemId: String) { self.familyId = familyId; self.itemId = itemId }
}
public struct RestoreShoppingItemsBody: Codable, Equatable, Sendable {
    public let familyId: String, itemIds: [String]
    public init(familyId: String, itemIds: [String]) { self.familyId = familyId; self.itemIds = itemIds }
}
/// Result of CMD-AddShoppingItems and CMD-ClearCheckedShoppingItems.
public struct ShoppingItemIdsResult: Codable, Equatable, Sendable { public let itemIds: [String]? }
