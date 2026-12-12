import Foundation

/// Cache local de leitura; limpeza no logout. `SwiftDataCacheStore` no app, `InMemoryCacheStore` em testes.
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

/// Cache no aparelho com SwiftData (ADR-0038): último estado conhecido de cada tela (RF-APP-DADOS-001), apagado no
/// logout com `removeAll()`. `inMemory` serve aos testes.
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
