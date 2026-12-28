import Foundation
import MFPStorage

/// The Home on this device: the last state in the read cache, erased on sign-out (ADR-0038), and the day already
/// celebrated in `UserDefaults`, one per member.
public struct DeviceHomeStore: HomeStore, @unchecked Sendable {
    private static let key = "home.snapshot.v1"
    private let cache: any CacheStore
    private let defaults: UserDefaults

    public init(cache: any CacheStore, defaults: UserDefaults = .standard) { self.cache = cache; self.defaults = defaults }

    public func snapshot() async -> HomeSnapshot? {
        guard let data = await cache.value(forKey: Self.key) else { return nil }
        return try? JSONDecoder().decode(HomeSnapshot.self, from: data)
    }

    public func keep(_ snapshot: HomeSnapshot) async {
        if let data = try? JSONEncoder().encode(snapshot) { await cache.set(data, forKey: Self.key) }
    }

    /// The cache only erases everything at once: nothing readable is left under the key.
    public func erase() async { await cache.set(Data(), forKey: Self.key) }

    private static func celebratedKey(_ memberId: String) -> String { "mfp.home.celebrated.\(memberId)" }

    public func lastCelebrated(memberId: String) async -> LocalDate? {
        defaults.string(forKey: Self.celebratedKey(memberId)).flatMap(LocalDate.init(iso:))
    }

    public func celebrated(memberId: String, on date: LocalDate) async { defaults.set(date.iso, forKey: Self.celebratedKey(memberId)) }
}

/// Nothing kept between openings: previews and tests that do not care.
public actor InMemoryHomeStore: HomeStore {
    private var kept: HomeSnapshot?
    private var days: [String: LocalDate] = [:]
    public init(_ snapshot: HomeSnapshot? = nil) { kept = snapshot }
    public func snapshot() -> HomeSnapshot? { kept }
    public func keep(_ snapshot: HomeSnapshot) { kept = snapshot }
    public func erase() { kept = nil }
    public func lastCelebrated(memberId: String) -> LocalDate? { days[memberId] }
    public func celebrated(memberId: String, on date: LocalDate) { days[memberId] = date }
}
