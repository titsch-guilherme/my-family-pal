import Foundation

/// Local read cache; cleared on logout. `SwiftDataCacheStore` in the app, `InMemoryCacheStore` in tests.
public protocol CacheStore: Sendable {
    func value(forKey key: String) async -> Data?
    func set(_ value: Data, forKey key: String) async
    func removeAll() async
}

public actor InMemoryCacheStore: CacheStore {
    private var storage: [String: Data] = [:]
    public init() {}
    public func value(forKey key: String) async -> Data? { storage[key] }
    public func set(_ value: Data, forKey key: String) async { storage[key] = value }
    public func removeAll() async { storage.removeAll() }
}

// MARK: - SwiftData (ADR-0038)

import SwiftData

@Model
final class CacheEntry {
    @Attribute(.unique) var key: String
    var value: Data
    init(key: String, value: Data) { self.key = key; self.value = value }
}

/// On-device cache with SwiftData (ADR-0038): last known state of each screen (RF-APP-DADOS-001), deleted on
/// logout with `removeAll()`. `inMemory` is for tests.
@ModelActor
public actor SwiftDataCacheStore: CacheStore {
    public static func make(inMemory: Bool = false) throws -> SwiftDataCacheStore {
        let config = ModelConfiguration("mfp-cache", isStoredInMemoryOnly: inMemory)
        return SwiftDataCacheStore(modelContainer: try ModelContainer(for: CacheEntry.self, configurations: config))
    }

    public func value(forKey key: String) async -> Data? {
        let d = FetchDescriptor<CacheEntry>(predicate: #Predicate { $0.key == key })
        return (try? modelContext.fetch(d))?.first?.value
    }

    public func set(_ value: Data, forKey key: String) async {
        let d = FetchDescriptor<CacheEntry>(predicate: #Predicate { $0.key == key })
        if let existing = (try? modelContext.fetch(d))?.first { existing.value = value } else { modelContext.insert(CacheEntry(key: key, value: value)) }
        try? modelContext.save()
    }

    public func removeAll() async {
        try? modelContext.delete(model: CacheEntry.self)
        try? modelContext.save()
    }
}
