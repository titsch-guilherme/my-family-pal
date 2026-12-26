import Foundation
import MFPContracts

/// Read your own write in servico-saude, where the aggregate is the document (`goal/<id>`, `entry/<id>`; ADR-0078,
/// DEC-900). Every module that reads or writes health goes through here, over the versions of the client they share.
extension APIClient {
    /// Health versions are kept under this mark: servico-alimentacao also has a kind `entry` (the diary), and a health
    /// read that waited for a diary entry would hold the screen for the whole 15 s.
    private static var healthMark: String { "health:" }

    /// A query with the versions this run wrote of the kinds it reads (`HealthReadScopes`), asked again while the
    /// projection is behind them. A query with no kind to wait for, of health or of another service, is one plain read.
    public func queryHealth<Response: Decodable & Sendable>(_ path: String, _ params: [String: String]) async throws -> Response {
        let kinds = HealthReadScopes.kinds(ofPath: path).map { "\(Self.healthMark)\($0)/" }
        return try await written.readMany({ id in kinds.contains { id.hasPrefix($0) } }) { pending in
            let own = pending.map { AggregateVersion(aggregateId: String($0.aggregateId.dropFirst(Self.healthMark.count)), version: $0.version) }
            let all = own.isEmpty ? params : params.merging(["versions": ReadYourWrites.versionsParam(own)]) { $1 }
            return try await self.send(.query(path, queryItems: all.sorted { $0.key < $1.key }.map { URLQueryItem(name: $0.key, value: $0.value) }))
        }
    }

    /// Sends a command and keeps the `versions` of its reply for the next reads.
    public func commandHealth(_ path: String, body: Data, idempotencyKey: String? = nil) async throws -> Data {
        struct Reply: Decodable { let versions: [AggregateVersion]? }
        let reply = try await sendRaw(.command(path, body: body, idempotencyKey: idempotencyKey))
        let versions = (try? JSONDecoder().decode(Reply.self, from: reply))?.versions ?? []
        await written.record(versions.map { AggregateVersion(aggregateId: Self.healthMark + $0.aggregateId, version: $0.version) })
        return reply
    }
}
