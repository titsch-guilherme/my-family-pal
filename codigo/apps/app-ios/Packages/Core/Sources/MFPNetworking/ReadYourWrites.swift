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

    private var written: [String: Int] = [:]
    private let wait: @Sendable (Duration) async throws -> Void

    public init(wait: @escaping @Sendable (Duration) async throws -> Void = { try await Task.sleep(for: $0) }) {
        self.wait = wait
    }

    /// Keeps the highest version of each aggregate; true when the reply had any.
    @discardableResult
    public func record(_ versions: [AggregateVersion]?) -> Bool {
        guard let versions, !versions.isEmpty else { return false }
        for v in versions where v.version > (written[v.aggregateId] ?? 0) { written[v.aggregateId] = v.version }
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

    private func forget(_ aggregateId: String, _ version: Int) {
        // A command that wrote a newer version meanwhile keeps its own wait.
        if written[aggregateId] == version { written[aggregateId] = nil }
    }

    public static func isProjectionBehind(_ error: APIError) -> Bool {
        if case .problem(let p) = error { return p.status == 409 && p.code == "projection-behind" }
        return false
    }
}
