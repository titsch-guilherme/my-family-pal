import Foundation
import MFPContracts

/// Read your own write in servico-alimentacao, where the aggregate is the document (`food/<id>`, `menu/<id>`; ADR-0078,
/// DEC-900). Every module that reads or writes nutrition goes through here, over the versions of the client they share.
extension APIClient {
    /// A query with the versions this run wrote of the kinds it reads (`NutritionReadScopes`), asked again while the
    /// projection is behind them. A query with no kind to wait for, of nutrition or of another service, is one plain read.
    public func queryNutrition<Response: Decodable & Sendable>(_ path: String, _ params: [String: String]) async throws -> Response {
        let kinds = NutritionReadScopes.kinds(ofPath: path)
        return try await written.readMany({ id in kinds.contains { id.hasPrefix($0 + "/") } }) { pending in
            let all = pending.isEmpty ? params : params.merging(["versions": ReadYourWrites.versionsParam(pending)]) { $1 }
            return try await self.send(.query(path, queryItems: all.sorted { $0.key < $1.key }.map { URLQueryItem(name: $0.key, value: $0.value) }))
        }
    }

    /// Sends a command and keeps the `versions` of its reply for the next reads.
    public func commandNutrition(_ path: String, body: Data) async throws -> Data {
        struct Reply: Decodable { let versions: [AggregateVersion]? }
        let reply = try await sendRaw(.command(path, body: body, idempotencyKey: UUID().uuidString.lowercased()))
        await written.record((try? JSONDecoder().decode(Reply.self, from: reply))?.versions)
        return reply
    }
}
