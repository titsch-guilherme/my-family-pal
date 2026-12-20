import Foundation
import Testing
import MFPContracts
import MFPNetworking

/// ADR-0078 in health (DEC-900): a list reads with the pending versions of the kinds it shows.
@Suite struct ReadYourWritesManyTests {
    private actor Waits {
        var all: [Duration] = []
        func add(_ d: Duration) { all.append(d) }
    }
    private actor Asked {
        var all: [[AggregateVersion]] = []
        func add(_ v: [AggregateVersion]) { all.append(v) }
    }
    private static let behind = APIError.problem(ProblemDetails(title: "Conflict", status: 409, code: "projection-behind"))

    @Test("[RNF-CQRS-CONS-001] ADR-0078: a lista vai com as versões dos tipos que lê e é lida de novo depois de 1 s")
    func selectedVersionsAndRetry() async throws {
        let waits = Waits(), asked = Asked()
        let versions = ReadYourWrites(wait: { await waits.add($0) })
        await versions.record([AggregateVersion(aggregateId: "plan/p-1", version: 3), AggregateVersion(aggregateId: "goal/g-1", version: 2)])
        let answer: String = try await versions.readMany({ $0.hasPrefix("plan/") }) { pending in
            await asked.add(pending)
            if await asked.all.count == 1 { throw Self.behind }
            return "ok"
        }
        #expect(answer == "ok")
        #expect(await asked.all == [[AggregateVersion(aggregateId: "plan/p-1", version: 3)], [AggregateVersion(aggregateId: "plan/p-1", version: 3)]])
        #expect(await waits.all == [.seconds(1)])
        #expect(ReadYourWrites.versionsParam(await asked.all[0]) == "plan/p-1:3")
        // The goal was not read: it keeps its wait.
        _ = try await versions.readMany({ $0.hasPrefix("goal/") }) { pending in await asked.add(pending); return "ok" }
        #expect(await asked.all.last == [AggregateVersion(aggregateId: "goal/g-1", version: 2)])
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: nunca prende a tela: depois de 1, 2, 4 e 8 s lê sem versões")
    func neverHoldsTheScreen() async throws {
        let waits = Waits(), asked = Asked()
        let versions = ReadYourWrites(wait: { await waits.add($0) })
        await versions.record([AggregateVersion(aggregateId: "session/s-1", version: 1)])
        let answer: String = try await versions.readMany({ _ in true }) { pending in
            await asked.add(pending)
            if !pending.isEmpty { throw Self.behind }
            return "plain"
        }
        #expect(answer == "plain")
        #expect(await waits.all == [.seconds(1), .seconds(2), .seconds(4), .seconds(8)])
        #expect(await asked.all.last == [])
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: no máximo 50 pares, os mais novos, e uma versão nova vai para o fim")
    func newestFifty() async throws {
        let asked = Asked()
        let versions = ReadYourWrites(wait: { _ in })
        for i in 0..<55 { await versions.record([AggregateVersion(aggregateId: "workout/w-\(i)", version: 1)]) }
        await versions.record([AggregateVersion(aggregateId: "workout/w-0", version: 2)])
        _ = try await versions.readMany({ _ in true }) { pending in await asked.add(pending); return "ok" }
        let sent = await asked.all[0]
        #expect(sent.count == 50)
        #expect(sent.last == AggregateVersion(aggregateId: "workout/w-0", version: 2))
        #expect(sent.first == AggregateVersion(aggregateId: "workout/w-6", version: 1))
    }
}
