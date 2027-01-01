import Foundation
import MFPContracts

/// Read your own write by aggregate version (ADR-0078, DEC-801). A command of a service that adopted it answers with
/// `versions`: each aggregate it changed and the version it reached. The next read of that aggregate sends the version
/// as `minVersion`; while the projection is behind, the service answers 409 `projection-behind` and the read is asked
/// again after 1, 2, 4 and 8 s. After the last wait it is asked without `minVersion` and shows what comes: a delay
/// never becomes an error on screen. The version is forgotten on the first read that answers. Kept in memory only,
/// one per `APIClient`.
///
/// The other services learn of the family from its events, and no `minVersion` of theirs speaks of it: right after "Criar
/// família" or an accepted invite they may still answer 403 `not-a-family-member`. For `joiningTime` after this run wrote
/// an account or a family, or first read the account in a family (the invite can be accepted in Safari), that refusal is
/// waited for in the same way (DIV-2761); at any other time it stands at once.
public actor ReadYourWrites {
    /// Waits before each new read while the projection is behind the version (ADR-0078 §4).
    public static let delays: [Duration] = [.seconds(1), .seconds(2), .seconds(4), .seconds(8)]

    /// Most pairs one read carries (the contracts cap `versions` at 50).
    static let maxVersionsPerRead = 50

    private var written: [String: Int] = [:]
    /// The aggregates by their last write, so `readMany` takes the newest.
    private var order: [String] = []
    /// The highest version ever written, never forgotten: when it moves while a read travels, that answer is old, even if
    /// another read has already waited for the new version and forgotten it.
    private var latest: [String: Int] = [:]
    private let wait: @Sendable (Duration) async throws -> Void
    private let now: @Sendable () -> ContinuousClock.Instant

    /// How long after joining a family the other services may not know it yet.
    public static let joiningTime: Duration = .seconds(60)
    private var joinedAt: ContinuousClock.Instant?
    /// The account last read and its family.
    private var account: (userId: String, familyId: String?)?

    public init(wait: @escaping @Sendable (Duration) async throws -> Void = { try await Task.sleep(for: $0) },
                now: @escaping @Sendable () -> ContinuousClock.Instant = { .now }) {
        self.wait = wait
        self.now = now
    }

    /// Keeps the highest version of each aggregate; true when the reply had any.
    @discardableResult
    public func record(_ versions: [AggregateVersion]?) -> Bool {
        guard let versions, !versions.isEmpty else { return false }
        // Only an account and a family have no `<kind>/` before the id.
        if versions.contains(where: { !$0.aggregateId.contains("/") }) { joinedAt = now() }
        for v in versions where v.version > (written[v.aggregateId] ?? 0) {
            written[v.aggregateId] = v.version
            latest[v.aggregateId] = max(v.version, latest[v.aggregateId] ?? 0)
            order.removeAll { $0 == v.aggregateId }
            order.append(v.aggregateId)
        }
        return true
    }

    /// The account was read: in a family this run had not seen it in, the person may have just joined it somewhere else.
    public func accountRead(_ userId: String, familyId: String?) {
        if let familyId, account?.userId != userId || account?.familyId != familyId { joinedAt = now() }
        account = (userId, familyId)
    }

    private func isNotAMemberYet(_ error: APIError) -> Bool {
        guard let joinedAt, now() - joinedAt < Self.joiningTime, case .problem(let p) = error else { return false }
        return p.status == 403 && p.code == "not-a-family-member"
    }

    /// The version a read of the aggregate waits for, if a command of this run wrote it and no read has caught up.
    public func minVersion(_ aggregateId: String?) -> Int? { aggregateId.flatMap { written[$0] } }

    /// What was written when a read left, for a read that learns only from its answer which aggregate it is about.
    public struct Mark: Sendable {
        fileprivate let waiting: Set<String>
        fileprivate let latest: [String: Int]
    }

    public func mark() -> Mark { Mark(waiting: Set(written.keys), latest: latest) }

    /// Whether an answer asked for at `mark` can be older than what this run wrote: some version was still waited for
    /// then, even if another read caught up and forgot it meanwhile (DIV-1999), or a command wrote after it.
    public func mayBeOld(_ aggregateId: String, since mark: Mark) -> Bool {
        mark.waiting.contains(aggregateId) || latest[aggregateId] != mark.latest[aggregateId]
    }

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

    /// The same for a read of many aggregates, or of one the screen does not know the id of, in the services whose
    /// aggregate is the document (DEC-900): the versions this run wrote of the aggregates `select` takes go in the read,
    /// and are forgotten on the first one that answers or when the waits run out. With none, one plain read (an empty list).
    public func readMany<T: Sendable>(_ select: @Sendable (String) -> Bool, _ read: @Sendable ([AggregateVersion]) async throws -> T) async throws -> T {
        var asked: [AggregateVersion] = []
        for delay in [Duration.zero] + Self.delays {
            if delay > .zero { try await wait(delay) }
            do {
                while true {
                    let before = latest.filter { select($0.key) }
                    asked = order.filter(select).suffix(Self.maxVersionsPerRead)
                        .compactMap { id in written[id].map { AggregateVersion(aggregateId: id, version: $0) } }
                    let answer = try await read(asked)
                    guard latest.filter({ select($0.key) }) == before else { continue }
                    asked.forEach { forget($0.aggregateId, $0.version) }
                    return answer
                }
            } catch let error as APIError where Self.isProjectionBehind(error) || isNotAMemberYet(error) {
                continue
            }
        }
        asked.forEach { forget($0.aggregateId, $0.version) }
        do {
            return try await read([])
        } catch let error as APIError where isNotAMemberYet(error) {
            // No other read waits for a refusal that outlasted every wait.
            joinedAt = nil
            throw error
        }
    }

    /// `versions` of a query: `<aggregateId>:<version>` pairs separated by commas (DEC-900).
    public static func versionsParam(_ versions: [AggregateVersion]) -> String {
        versions.map { "\($0.aggregateId):\($0.version)" }.joined(separator: ",")
    }

    private func forget(_ aggregateId: String, _ version: Int?) {
        // A command that wrote a newer version meanwhile keeps its own wait.
        guard let version, written[aggregateId] == version else { return }
        written[aggregateId] = nil
        order.removeAll { $0 == aggregateId }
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
