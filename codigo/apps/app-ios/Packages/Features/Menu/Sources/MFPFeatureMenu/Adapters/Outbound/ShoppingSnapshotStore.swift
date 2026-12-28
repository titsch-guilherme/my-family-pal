import Foundation
import MFPContracts
import MFPStorage

/// The last shopping list read, stored on the device (SwiftData through `CacheStore`, ADR-0038) to be seen in the shop
/// without a connection (RN-ALI-COMPRAS-015). Deleted with the rest of the cache when the session ends or the person leaves the family.
public struct ShoppingSnapshotStore: ShoppingSnapshots {
    static let key = "shopping.snapshot.v1"
    let cache: any CacheStore
    public init(cache: any CacheStore) { self.cache = cache }

    private struct Stored: Codable { let familyId: String, list: ShoppingListDTO, savedAt: Date }

    public func read() async -> ShoppingSnapshot? {
        guard let data = await cache.value(forKey: Self.key), let s = try? JSONDecoder().decode(Stored.self, from: data) else { return nil }
        return ShoppingSnapshot(familyId: s.familyId, list: ShoppingList(s.list), savedAt: s.savedAt)
    }

    public func write(_ snapshot: ShoppingSnapshot) async {
        guard let data = try? JSONEncoder().encode(Stored(familyId: snapshot.familyId, list: snapshot.list.dto, savedAt: snapshot.savedAt)) else { return }
        await cache.set(data, forKey: Self.key)
    }

    /// Everything stored is of the family that is not theirs anymore, so all of it goes.
    public func forget() async { await cache.removeAll() }
}
