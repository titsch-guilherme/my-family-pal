import Foundation

/// Use cases of the shopping list (RF-ALI-COMPRAS-001 to -007) over the `ShoppingGateway` port and the copy on the device.
public struct ShoppingUseCases: Sendable {
    let gateway: any ShoppingGateway
    let snapshots: any ShoppingSnapshots
    let now: @Sendable () -> Date

    public init(gateway: any ShoppingGateway, snapshots: any ShoppingSnapshots, now: @escaping @Sendable () -> Date = { Date() }) {
        self.gateway = gateway; self.snapshots = snapshots; self.now = now
    }

    /// The moment of a change, as the service writes it.
    public func instant() -> String { now().formatted(.iso8601) }

    /// What the device has of the last read (RF-ALI-COMPRAS-001 C05).
    public func stored() async -> ShoppingSnapshot? { await snapshots.read() }

    /// Without a family, the copy on the device is of one the person has left: it must not open again without a connection.
    public func forget() async { await snapshots.forget() }

    /// Reads the list of the member's family; one that does not exist yet is prepared first (RN-ALI-COMPRAS-003).
    public func read() async throws -> ShoppingSnapshot {
        guard let context = try await gateway.context() else { throw MenuError.noFamily }
        var list = try await gateway.shoppingList(familyId: context.familyId)
        if !list.ready {
            try await gateway.prepareShoppingList(familyId: context.familyId)
            list = try await gateway.shoppingList(familyId: context.familyId)
        }
        let snapshot = ShoppingSnapshot(familyId: context.familyId, list: list, savedAt: now())
        await snapshots.write(snapshot)
        return snapshot
    }

    public func add(_ familyId: String, _ text: String) async throws -> [String] { try await gateway.addShoppingItems(familyId: familyId, texts: [text]) }
    public func change(_ familyId: String, _ itemId: String, _ change: ShoppingChange) async throws {
        try await gateway.updateShoppingItem(familyId: familyId, itemId: itemId, change: change)
    }
    public func check(_ familyId: String, _ itemId: String, _ checked: Bool) async throws {
        try await gateway.setShoppingItemsChecked(familyId: familyId, itemIds: [itemId], checked: checked)
    }
    public func remove(_ familyId: String, _ itemId: String) async throws { try await gateway.removeShoppingItem(familyId: familyId, itemId: itemId) }
    public func clear(_ familyId: String) async throws -> [String] { try await gateway.clearCheckedShoppingItems(familyId: familyId) }
    public func restore(_ familyId: String, _ itemIds: [String]) async throws { try await gateway.restoreShoppingItems(familyId: familyId, itemIds: itemIds) }
}
