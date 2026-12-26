import Foundation
import MFPContracts
import Testing
@testable import MFPNetworking

/// ADR-0078 (DEC-801): the next read of an aggregate a command wrote waits for its version, the newest one (DIV-552).
@Suite struct ReadYourWritesTests {
    private static let behind = APIError.problem(ProblemDetails(type: "https://my-family-pal.com/errors/projection-behind", title: "Conflict", status: 409, code: "projection-behind"))

    /// The versions each read asked for, and the version the projection has.
    private actor Service {
        private(set) var asked: [Int?] = []
        private(set) var projected = 0
        func project(_ version: Int) { projected = version }
        @discardableResult func ask(_ version: Int?) -> Int { asked.append(version); return asked.count }
    }

    /// Reads that stay open until the test answers them.
    private actor SlowReads {
        private var open: [CheckedContinuation<String, Never>] = []
        private(set) var count = 0
        func read() async -> String { count += 1; return await withCheckedContinuation { open.append($0) } }
        func answer(_ value: String) { open.forEach { $0.resume(returning: value) }; open = [] }
    }

    private static func wrote(_ version: Int) -> [AggregateVersion] { [AggregateVersion(aggregateId: "f-1", version: version)] }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: a resposta pedida antes de outra leitura alcançar a versão pode ser antiga (DIV-1999)")
    func answerOlderThanAWrite() async throws {
        let written = ReadYourWrites(wait: { _ in })
        let nothing = await written.mark()
        #expect(await !written.mayBeOld("f-1", since: nothing), "nothing was written")
        await written.record(Self.wrote(2))
        #expect(await written.mayBeOld("f-1", since: nothing), "written after the read left")
        let waiting = await written.mark()
        _ = try await written.read("f-1") { _ in }
        #expect(await written.minVersion("f-1") == nil)
        #expect(await written.mayBeOld("f-1", since: waiting), "another read forgot it meanwhile")
        let caughtUp = await written.mark()
        #expect(await !written.mayBeOld("f-1", since: caughtUp), "the projection already had it")
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: um command enviado enquanto a leitura espera: a próxima pede a versão mais nova (DIV-552)")
    func commandWhileWaiting() async throws {
        let service = Service()
        let box = Box()
        let versions = ReadYourWrites(wait: { delay in
            // The rename lands during the first wait: the projection has the creation, not the rename yet.
            if delay == .seconds(1) { await box.versions?.record(Self.wrote(2)); await service.project(1) } else { await service.project(2) }
        })
        await box.set(versions)
        await versions.record(Self.wrote(1))
        let answer = try await versions.read("f-1") { minVersion in
            await service.ask(minVersion)
            let projected = await service.projected
            guard projected >= minVersion ?? 0 else { throw Self.behind }
            return "v\(projected)"
        }
        #expect(answer == "v2")
        #expect(await service.asked == [1, 2, 2])
        #expect(await versions.minVersion("f-1") == nil)
    }

    private actor Box {
        private(set) var versions: ReadYourWrites?
        func set(_ v: ReadYourWrites) { versions = v }
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: um command que chega enquanto a leitura viaja deixa a resposta velha (DIV-552)", arguments: [1, nil])
    func commandWhileTravelling(first: Int?) async throws {
        let service = Service()
        let versions = ReadYourWrites(wait: { _ in })
        if let first { await versions.record(Self.wrote(first)) }
        let answer = try await versions.read("f-1") { minVersion in
            await service.ask(minVersion)
            if minVersion == 2 { return "new" }
            await versions.record(Self.wrote(2))
            return "old"
        }
        #expect(answer == "new")
        #expect(await service.asked == [first, 2])
        #expect(await versions.minVersion("f-1") == nil)
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: a resposta também é velha quando outra leitura já esperou a versão nova e a esqueceu (DIV-552)")
    func forgottenByAnotherRead() async throws {
        let versions = ReadYourWrites(wait: { _ in })
        await versions.record(Self.wrote(1))
        let slow = SlowReads()
        let one = Task { try await versions.read("f-1") { _ in await slow.read() } }
        while await slow.count < 1 { await Task.yield() }
        await versions.record(Self.wrote(2))
        #expect(try await versions.read("f-1") { _ in "members" } == "members")
        #expect(await versions.minVersion("f-1") == nil)
        await slow.answer("old")
        // Without the fix the read ends with "old" and never asks again.
        let ended = Task { try await one.value }
        for _ in 0..<10_000 { if await slow.count == 2 { break }; await Task.yield() }
        #expect(await slow.count == 2)
        await slow.answer("new")
        #expect(try await ended.value == "new")
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: outro erro não é esperado e a versão continua pendente")
    func otherErrors() async {
        let versions = ReadYourWrites(wait: { _ in Issue.record("waited") })
        await versions.record(Self.wrote(2))
        await #expect(throws: APIError.unexpectedStatus(403)) {
            try await versions.read("f-1") { _ -> String in throw APIError.unexpectedStatus(403) }
        }
        #expect(await versions.minVersion("f-1") == 2)
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: os módulos compartilham as versões pelo cliente, mesmo com cabeçalhos a mais (DIV-373)")
    func sharedByTheClient() async {
        let client = APIClient(baseURL: URL(string: "https://api.example.test")!)
        await client.adding([]).written.record(Self.wrote(3))
        #expect(await client.written.minVersion("f-1") == 3)
    }
}
