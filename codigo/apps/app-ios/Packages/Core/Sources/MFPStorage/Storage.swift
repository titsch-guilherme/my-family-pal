import Foundation

/// Cache local de leitura (MVP). O adaptador SwiftData entra depois; limpeza no logout.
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
