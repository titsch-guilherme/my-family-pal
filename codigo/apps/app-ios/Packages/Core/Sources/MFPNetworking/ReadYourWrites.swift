import Foundation
import MFPContracts

/// Read your own write by aggregate version (ADR-0078, DEC-801). A command of a service that adopted it answers with
/// `versions`: each aggregate it changed and the version it reached. The next read of that aggregate sends the version
/// as `minVersion`; while the projection is behind, the service answers 409 `projection-behind` and the read is asked
/// again after 1, 2, 4 and 8 s. After the last wait it is asked without `minVersion` and shows what comes: a delay
/// never becomes an error on screen. The version is forgotten on the first read that answers. Kept in memory only.
public actor ReadYourWrites {
    /// Waits before each new read while the projection is behind the version (ADR-0078 §4).
    public static let delays: [Duration] = [.seconds(1), .seconds(2), .seconds(4), .seconds(8)]

    /// Most pairs one read carries (the health contracts cap `versions` at 50).
    public static let maxVersionsPerRead = 50

    private var written: [String: Int] = [:]
    /// The aggregates in `written`, oldest write first: `readMany` takes the newest ones.
    private var order: [String] = []
    private let wait: @Sendable (Duration) async throws -> Void

    public init(wait: @escaping @Sendable (Duration) async throws -> Void = { try await Task.sleep(for: $0) }) {
        self.wait = wait
    }

    /// Keeps the highest version of each aggregate; true when the reply had any.
    @discardableResult
    public func record(_ versions: [AggregateVersion]?) -> Bool {
        guard let versions, !versions.isEmpty else { return false }
        for v in versions where v.version > (written[v.aggregateId] ?? 0) {
            written[v.aggregateId] = v.version
            order.removeAll { $0 == v.aggregateId }
            order.append(v.aggregateId)
        }
        return true
    }

    /// The version a read of the aggregate waits for, if a command of this run wrote it and no read has caught up.
    public func minVersion(_ aggregateId: String?) -> Int? { aggregateId.flatMap { written[$0] } }

    /// Reads the aggregate with its `minVersion` (nil: no wait) until the projection has it.
    public func read<T: Sendable>(_ aggregateId: String?, _ read: @Sendable (Int?) async throws -> T) async throws -> T {
        guard let aggregateId, let version = written[aggregateId] else { return try await read(nil) }
        for delay in [Duration.zero] + Self.delays {
            if delay > .zero { try await wait(delay) }
            do {
                let answer = try await read(version)
                forget(aggregateId, version)
                return answer
            } catch let error as APIError where Self.isProjectionBehind(error) {
                continue
            }
        }
        // Never hold the screen: after the last wait, whatever the projection has (ADR-0078 §5).
        forget(aggregateId, version)
        return try await read(nil)
    }

    /// Reads a list or a document that holds several aggregates (DEC-900): `read` gets the pending versions of the
    /// aggregates `select` keeps (the newest 50) and is asked again while the projection is behind any of them, as `read`.
    public func readMany<T: Sendable>(_ select: @Sendable (String) -> Bool, _ read: @Sendable ([AggregateVersion]) async throws -> T) async throws -> T {
        let pending = order.filter(select).suffix(Self.maxVersionsPerRead).compactMap { id in written[id].map { AggregateVersion(aggregateId: id, version: $0) } }
        guard !pending.isEmpty else { return try await read([]) }
        for delay in [Duration.zero] + Self.delays {
            if delay > .zero { try await wait(delay) }
            do {
                let answer = try await read(pending)
                pending.forEach { forget($0.aggregateId, $0.version) }
                return answer
            } catch let error as APIError where Self.isProjectionBehind(error) {
                continue
            }
        }
        pending.forEach { forget($0.aggregateId, $0.version) }
        return try await read([])
    }

    /// `versions` of a query: `<aggregateId>:<version>` pairs separated by commas (DEC-900).
    public static func versionsParam(_ versions: [AggregateVersion]) -> String {
        versions.map { "\($0.aggregateId):\($0.version)" }.joined(separator: ",")
    }

    private func forget(_ aggregateId: String, _ version: Int) {
        // A command that wrote a newer version meanwhile keeps its own wait.
        if written[aggregateId] == version {
            written[aggregateId] = nil
            order.removeAll { $0 == aggregateId }
        }
    }

    public static func isProjectionBehind(_ error: APIError) -> Bool {
        if case .problem(let p) = error { return p.status == 409 && p.code == "projection-behind" }
        return false
    }
}
