import Foundation
import MFPContracts

/// Read your own write by aggregate version (ADR-0078, DEC-801). A command of a service that adopted it answers with
/// `versions`: each aggregate it changed and the version it reached. The next read of that aggregate sends the version
/// as `minVersion`; while the projection is behind, the service answers 409 `projection-behind` and the read is asked
/// again after 1, 2, 4 and 8 s. After the last wait it is asked without `minVersion` and shows what comes: a delay
/// never becomes an error on screen. The version is forgotten on the first read that answers. Kept in memory only,
/// one per `APIClient`.
public actor ReadYourWrites {
    /// Waits before each new read while the projection is behind the version (ADR-0078 §4).
    public static let delays: [Duration] = [.seconds(1), .seconds(2), .seconds(4), .seconds(8)]

    private var written: [String: Int] = [:]
    /// The aggregates of `written` in the order last written: `readMany` takes the newest writes.
    private var order: [String] = []
    /// The highest version ever written, never forgotten: when it moves while a read travels, that answer is old, even if
    /// another read has already waited for the new version and forgotten it.
    private var latest: [String: Int] = [:]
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
            latest[v.aggregateId] = max(v.version, latest[v.aggregateId] ?? 0)
        }
        return true
    }

    /// The version a read of the aggregate waits for, if a command of this run wrote it and no read has caught up.
    public func minVersion(_ aggregateId: String?) -> Int? { aggregateId.flatMap { written[$0] } }

    /// Reads the aggregate with its `minVersion` (nil: no wait) until the projection has it. Each new read asks for the
    /// newest version: a command sent while this read waits or travels makes its answer old, so it is asked again (DIV-552).
    public func read<T: Sendable>(_ aggregateId: String?, _ read: @Sendable (Int?) async throws -> T) async throws -> T {
        guard let aggregateId else { return try await read(nil) }
        var asked: Int?
        for delay in [Duration.zero] + Self.delays {
            if delay > .zero { try await wait(delay) }
            do {
                while true {
                    let before = latest[aggregateId]
                    asked = written[aggregateId]
                    let answer = try await read(asked)
                    guard latest[aggregateId] == before else { continue }
                    forget(aggregateId, asked)
                    return answer
                }
            } catch let error as APIError where Self.isProjectionBehind(error) {
                continue
            }
        }
        // Never hold the screen: after the last wait, whatever the projection has (ADR-0078 §5).
        forget(aggregateId, asked)
        return try await read(nil)
    }

    /// Most pairs one read carries (the contracts cap `versions` at 50 pairs).
    public static let maxVersionsPerRead = 50

    /// `versions` of a query: `<aggregateId>:<version>` pairs separated by commas (DEC-900).
    public static func versionsParam(_ versions: [AggregateVersion]) -> String {
        versions.map { "\($0.aggregateId):\($0.version)" }.joined(separator: ",")
    }

    /// The same for a read of many documents (a list), for services whose aggregate is the document (health and
    /// nutrition, DEC-900): the versions this run wrote of the aggregates `select` takes (at most `maxVersionsPerRead`, the
    /// newest writes) go in the read, and are forgotten on the first read that answers or when the waits run out. With
    /// none, one plain read (an empty list).
    public func readMany<T: Sendable>(_ select: @Sendable (String) -> Bool, _ read: @Sendable ([AggregateVersion]) async throws -> T) async throws -> T {
        let pending = Array(order.filter { select($0) }.compactMap { id in written[id].map { AggregateVersion(aggregateId: id, version: $0) } }
            .suffix(Self.maxVersionsPerRead))
        if pending.isEmpty { return try await read([]) }
        for delay in [Duration.zero] + Self.delays {
            if delay > .zero { try await wait(delay) }
            do {
                let answer = try await read(pending)
                for v in pending { forget(v.aggregateId, v.version) }
                return answer
            } catch let error as APIError where Self.isProjectionBehind(error) {
                continue
            }
        }
        // Never hold the screen: after the last wait, whatever the projection has (ADR-0078 §5).
        for v in pending { forget(v.aggregateId, v.version) }
        return try await read([])
    }

    private func forget(_ aggregateId: String, _ version: Int?) {
        // A command that wrote a newer version meanwhile keeps its own wait.
        if let version, written[aggregateId] == version {
            written[aggregateId] = nil
            order.removeAll { $0 == aggregateId }
        }
    }

    public static func isProjectionBehind(_ error: APIError) -> Bool {
        if case .problem(let p) = error { return p.status == 409 && p.code == "projection-behind" }
        return false
    }
}

extension [String: String] {
    /// The parameters of a query with its `minVersion`, when there is one to wait for.
    public func withMinVersion(_ minVersion: Int?) -> [String: String] {
        guard let minVersion else { return self }
        return merging(["minVersion": String(minVersion)]) { $1 }
    }
}
