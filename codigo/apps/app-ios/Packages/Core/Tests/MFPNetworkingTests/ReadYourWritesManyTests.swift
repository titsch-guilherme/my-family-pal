import Foundation
import MFPContracts
import MFPNetworking
import Testing

/// ADR-0078 (DEC-900): a read of many aggregates carries the versions this run wrote of the kinds it reads.
@Suite struct ReadYourWritesManyTests {
    private actor Log {
        private(set) var sent: [String] = []
        private(set) var waits: [Duration] = []
        @discardableResult func send(_ versions: [AggregateVersion]) -> Int { sent.append(ReadYourWrites.versionsParam(versions)); return sent.count }
        func wait(_ duration: Duration) { waits.append(duration) }
    }

    private static let behind = APIError.problem(ProblemDetails(type: "https://my-family-pal.com/errors/projection-behind", title: "Conflict", status: 409, code: "projection-behind"))
    private static func wrote(_ id: String, _ version: Int) -> [AggregateVersion] { [AggregateVersion(aggregateId: id, version: version)] }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: uma lista leva as versões do que ela lê, repete enquanto a projeção está atrás e depois as esquece")
    func readsAgainWhileBehind() async throws {
        let log = Log(), versions = ReadYourWrites(wait: { await log.wait($0) })
        await versions.record(Self.wrote("food/a", 4) + Self.wrote("menu/m-1", 1))
        let read = try await versions.readMany({ $0.hasPrefix("food/") }) { pending in
            if await log.send(pending) == 1 { throw Self.behind }
            return "ok"
        }
        #expect(read == "ok")
        #expect(await log.sent == ["food/a:4", "food/a:4"])
        #expect(await log.waits == [.seconds(1)])
        _ = try await versions.readMany({ $0.hasPrefix("food/") }) { await log.send($0) }
        #expect(await log.sent.last == "")
        #expect(await versions.minVersion("menu/m-1") == 1)
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: depois da última espera a lista é lida sem versões, e o atraso nunca vira erro")
    func neverHoldsTheScreen() async throws {
        let log = Log(), versions = ReadYourWrites(wait: { await log.wait($0) })
        await versions.record(Self.wrote("food/a", 3))
        let read = try await versions.readMany({ _ in true }) { pending in
            await log.send(pending)
            if !pending.isEmpty { throw Self.behind }
            return 0
        }
        #expect(read == 0)
        #expect(await log.sent == Array(repeating: "food/a:3", count: 5) + [""])
        #expect(await log.waits == ReadYourWrites.delays)
        #expect(await versions.minVersion("food/a") == nil)
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: o que é gravado enquanto a lista viaja também é pedido (DIV-552)")
    func commandWhileTravelling() async throws {
        let log = Log(), versions = ReadYourWrites(wait: { _ in })
        _ = try await versions.readMany({ $0.hasPrefix("food/") }) { pending in
            if await log.send(pending) == 1 { await versions.record(Self.wrote("food/b", 1) + Self.wrote("menu/m-1", 1)) }
        }
        #expect(await log.sent == ["", "food/b:1"])
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: uma lista leva no máximo 50 versões, as gravadas por último")
    func atMostFifty() async throws {
        let versions = ReadYourWrites(wait: { _ in })
        for n in 1...51 { await versions.record(Self.wrote("food/\(n)", 1)) }
        await versions.record(Self.wrote("food/2", 2))
        let asked = try await versions.readMany({ _ in true }) { $0 }
        #expect(asked.count == 50)
        #expect(asked.last == AggregateVersion(aggregateId: "food/2", version: 2))
        #expect(!asked.contains { $0.aggregateId == "food/1" })
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: ao sair da conta, nenhuma versão gravada fica para a próxima")
    func forgetsAllOnSignOut() async throws {
        let log = Log(), versions = ReadYourWrites(wait: { _ in })
        await versions.record(Self.wrote("food/a", 3) + Self.wrote("f-1", 2))
        await versions.forgetAll()
        _ = try await versions.readMany({ _ in true }) { await log.send($0) }
        #expect(await log.sent == [""])
        #expect(await versions.minVersion("f-1") == nil)
        // The next account writes the same aggregate from a lower version.
        await versions.record(Self.wrote("f-1", 1))
        #expect(await versions.minVersion("f-1") == 1)
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: NutritionReadScopes é igual a codigo/contratos/nutrition/read-scopes.json")
    func sameTableAsTheContract() throws {
        struct Table: Decodable { struct Query: Decodable { let kinds: [String] }; let queries: [String: Query] }
        var root = URL(fileURLWithPath: #filePath)
        while root.path != "/", !FileManager.default.fileExists(atPath: root.appendingPathComponent("codigo/contratos").path) { root.deleteLastPathComponent() }
        let data = try Data(contentsOf: root.appendingPathComponent("codigo/contratos/nutrition/read-scopes.json"))
        #expect(NutritionReadScopes.kinds == (try JSONDecoder().decode(Table.self, from: data)).queries.mapValues(\.kinds))
        #expect(NutritionReadScopes.kinds(ofPath: NutritionContracts.getFood) == ["food", "foodmeals"])
        #expect(NutritionReadScopes.kinds(ofPath: FamilyContracts.getMyContextPath).isEmpty)
    }
}
