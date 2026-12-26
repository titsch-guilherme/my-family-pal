import Foundation

// The family's shopping list as the screen sees it (capability lista-de-compras; QRY-GetShoppingList). Pure: the shape and
// what each change does to it, so the screen shows the change before the service answers. As the web's `shopping.ts` and
// the Android `Shopping.kt`.

/// The measure of the food itself every recipe uses ("2 grandes").
public struct ShoppingMeasure: Equatable, Sendable {
    public let quantity: Double, measureId: String, measureName: String
    public init(_ quantity: Double, _ measureId: String, _ measureName: String) { self.quantity = quantity; self.measureId = measureId; self.measureName = measureName }
}

/// In g or mL (`liquid`), unrounded: rounding is only for display (RN-ALI-COMPRAS-006).
public struct ShoppingAmount: Equatable, Sendable {
    public let value: Double, liquid: Bool, measure: ShoppingMeasure?
    public init(_ value: Double, liquid: Bool = false, measure: ShoppingMeasure? = nil) { self.value = value; self.liquid = liquid; self.measure = measure }
}

public struct ShoppingItem: Equatable, Sendable {
    public enum Content: Equatable, Sendable {
        /// A free text of the person (RN-ALI-COMPRAS-002).
        case written(String)
        /// A food of the approved menus.
        case menu(foodId: String, name: String, amount: ShoppingAmount?)
    }

    public let itemId: String
    public var content: Content
    /// When it was bought (ISO instant); nil while it is to buy.
    public var checkedAt: String?

    public init(_ itemId: String, _ content: Content, checkedAt: String? = nil) { self.itemId = itemId; self.content = content; self.checkedAt = checkedAt }
    public static func written(_ itemId: String, _ text: String, checkedAt: String? = nil) -> ShoppingItem { ShoppingItem(itemId, .written(text), checkedAt: checkedAt) }

    public var name: String {
        switch content {
        case .written(let text): text
        case .menu(_, let name, _): name
        }
    }

    public var amount: ShoppingAmount? { if case .menu(_, _, let amount) = content { amount } else { nil } }
}

public struct ShoppingList: Equatable, Sendable {
    /// Most items to buy (RN-ALI-COMPRAS-016) and characters of a written item (RN-ALI-COMPRAS-002).
    public static let maxToBuy = 300
    public static let maxText = 120

    /// `false` until the family's list exists: opening it asks the service to prepare it (RN-ALI-COMPRAS-003).
    public var ready: Bool
    public var toBuy: [ShoppingItem]
    public var checked: [ShoppingItem]
    public init(ready: Bool = true, toBuy: [ShoppingItem] = [], checked: [ShoppingItem] = []) { self.ready = ready; self.toBuy = toBuy; self.checked = checked }

    public var isEmpty: Bool { toBuy.isEmpty && checked.isEmpty }

    private func with(_ change: (inout ShoppingList) -> Void) -> ShoppingList { var l = self; change(&l); return l }

    public func adding(_ items: [ShoppingItem]) -> ShoppingList { with { $0.toBuy += items } }

    /// The text of the person: an item of the menu becomes a written one in the same place (RN-ALI-COMPRAS-008).
    public func settingText(_ itemId: String, _ text: String) -> ShoppingList {
        with { $0.toBuy = toBuy.map { $0.itemId == itemId ? .written(itemId, text) : $0 } }
    }

    /// Bought goes to the top of `checked`, unchecked to the end of `toBuy` (RN-ALI-COMPRAS-010).
    public func settingChecked(_ itemId: String, _ bought: Bool, at: String) -> ShoppingList {
        guard var item = (bought ? toBuy : checked).first(where: { $0.itemId == itemId }) else { return self }
        item.checkedAt = bought ? at : nil
        return removing(itemId).with { if bought { $0.checked.insert(item, at: 0) } else { $0.toBuy.append(item) } }
    }

    public func removing(_ itemId: String) -> ShoppingList {
        with { $0.toBuy.removeAll { $0.itemId == itemId }; $0.checked.removeAll { $0.itemId == itemId } }
    }

    /// Moves an item to buy before another one, or to the end with nil (RN-ALI-COMPRAS-011).
    public func moving(_ itemId: String, before: String?) -> ShoppingList {
        guard let item = toBuy.first(where: { $0.itemId == itemId }) else { return self }
        var rest = toBuy.filter { $0.itemId != itemId }
        guard let at = before == nil ? rest.count : rest.firstIndex(where: { $0.itemId == before }) else { return self }
        rest.insert(item, at: at)
        return with { $0.toBuy = rest }
    }

    public func clearingChecked() -> ShoppingList { with { $0.checked = [] } }
}

/// The change of an item: its text, or its place (before another item; nil is the end of the list).
public enum ShoppingChange: Equatable, Sendable { case text(String), place(before: String?) }

/// The last list the service gave, kept on the device to be read without a connection (RN-ALI-COMPRAS-015).
public struct ShoppingSnapshot: Equatable, Sendable {
    public let familyId: String
    public var list: ShoppingList
    public let savedAt: Date
    public init(familyId: String, list: ShoppingList, savedAt: Date) { self.familyId = familyId; self.list = list; self.savedAt = savedAt }
}

/// Port of the copy on the device (SwiftData on the iPhone, ADR-0038).
public protocol ShoppingSnapshots: Sendable {
    func read() async -> ShoppingSnapshot?
    func write(_ snapshot: ShoppingSnapshot) async
    func forget() async
}

/// Outbound port of the shopping list. Any member with an account changes it (RN-ALI-COMPRAS-013). A refused command throws
/// `MenuError` with the `code` of the service (`shopping-list-full`, `shopping-item-not-found`).
public protocol ShoppingGateway: Sendable {
    func context() async throws -> MenuContext?
    func shoppingList(familyId: String) async throws -> ShoppingList
    func prepareShoppingList(familyId: String) async throws
    /// Returns the ids of the new items.
    func addShoppingItems(familyId: String, texts: [String]) async throws -> [String]
    func updateShoppingItem(familyId: String, itemId: String, change: ShoppingChange) async throws
    func setShoppingItemsChecked(familyId: String, itemIds: [String], checked: Bool) async throws
    func removeShoppingItem(familyId: String, itemId: String) async throws
    /// Returns the ids of the items deleted.
    func clearCheckedShoppingItems(familyId: String) async throws -> [String]
    func restoreShoppingItems(familyId: String, itemIds: [String]) async throws
}
