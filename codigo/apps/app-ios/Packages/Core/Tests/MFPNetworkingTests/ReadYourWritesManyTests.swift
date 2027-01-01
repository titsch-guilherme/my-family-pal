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

    // MARK: Just joined a family (DIV-2761)

    private static func refused(_ code: String) -> APIError { .problem(ProblemDetails(type: "https://my-family-pal.com/errors/\(code)", title: "Forbidden", status: 403, code: code)) }

    /// The clock only goes on with the waits and with `pass`.
    private final class Clock: @unchecked Sendable {
        private let lock = NSLock()
        private var at = ContinuousClock.Instant.now
        private var waited: [Duration] = []
        func wait(_ duration: Duration) { lock.withLock { at += duration; waited.append(duration) } }
        func pass(_ duration: Duration) { lock.withLock { at += duration } }
        var now: ContinuousClock.Instant { lock.withLock { at } }
        var waits: [Duration] { lock.withLock { waited } }
        func versions() -> ReadYourWrites { ReadYourWrites(wait: { self.wait($0) }, now: { self.now }) }
    }

    private static func list(_ versions: ReadYourWrites, refusals: Int = .max, code: String = "not-a-family-member") async throws -> Int {
        let log = Log()
        return try await versions.readMany({ $0.hasPrefix("food/") }) { pending in
            let asked = await log.send(pending)
            if asked <= refusals { throw refused(code) }
            return asked
        }
    }

    @Test("[RNF-CQRS-CONS-001] DIV-2761: logo depois de entrar numa família, o serviço que ainda não a conhece é perguntado de novo")
    func waitsForTheServiceToKnowTheFamily() async throws {
        let clock = Clock(), versions = clock.versions()
        await versions.record(Self.wrote("f-1", 3) + Self.wrote("u-1", 2))
        #expect(try await Self.list(versions, refusals: 2) == 3)
        #expect(clock.waits == [.seconds(1), .seconds(2)])
    }

    @Test("[RNF-CQRS-CONS-001] DIV-2761: a recusa que continua depois das esperas é mostrada")
    func theRefusalStandsAfterTheWaits() async throws {
        let clock = Clock(), versions = clock.versions()
        await versions.record(Self.wrote("f-1", 3))
        await #expect(throws: APIError.self) { try await Self.list(versions) }
        #expect(clock.waits == ReadYourWrites.delays)
        // The next read does not wait again for it.
        await #expect(throws: APIError.self) { try await Self.list(versions) }
        #expect(clock.waits == ReadYourWrites.delays)
    }

    @Test("[RNF-CQRS-CONS-001] DIV-2761: convite aceito no Safari, a família vista pela primeira vez também espera")
    func aFamilySeenForTheFirstTime() async throws {
        let clock = Clock(), versions = clock.versions()
        await versions.accountRead("u-1", familyId: nil)
        await #expect(throws: APIError.self) { try await Self.list(versions) }
        #expect(clock.waits.isEmpty)
        await versions.accountRead("u-1", familyId: "f-1")
        #expect(try await Self.list(versions, refusals: 1) == 2)
        #expect(clock.waits == [.seconds(1)])
        // The same family read again opens no new wait.
        clock.pass(ReadYourWrites.joiningTime)
        await versions.accountRead("u-1", familyId: "f-1")
        await #expect(throws: APIError.self) { try await Self.list(versions) }
        #expect(clock.waits == [.seconds(1)])
        // Another account of the same family does.
        await versions.accountRead("u-2", familyId: "f-1")
        #expect(try await Self.list(versions, refusals: 1) == 2)
    }

    @Test("[RNF-CQRS-CONS-001] DIV-2761: sem ter entrado em família, um minuto depois ou com outra recusa, o erro aparece na hora")
    func theRefusalStandsAtOnce() async throws {
        let clock = Clock(), versions = clock.versions()
        await versions.record(Self.wrote("food/a", 1))
        await #expect(throws: APIError.self) { try await Self.list(versions) }
        await versions.record(Self.wrote("f-1", 3))
        await #expect(throws: APIError.self) { try await Self.list(versions, code: "dependent-own-data-only") }
        clock.pass(ReadYourWrites.joiningTime)
        await #expect(throws: APIError.self) { try await Self.list(versions) }
        #expect(clock.waits.isEmpty)
    }
}
