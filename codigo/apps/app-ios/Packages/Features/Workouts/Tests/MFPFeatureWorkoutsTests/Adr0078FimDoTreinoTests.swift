import Foundation
import MFPContracts
import MFPNetworking
import MFPTesting
import Testing
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

/// ADR-0078 in health on iOS (DEC-900, DEC-901): FinishWorkoutSession answers the versions it wrote, and the reads that
/// follow send back, in `versions`, the ones of the kinds they read (HealthReadScopes, copy of the contracts' table).
@Suite struct Adr0078FimDoTreinoTests {
    /// The routes of the contract tests; the plan is behind for the first read that carries versions.
    final class Service: HTTPTransport, @unchecked Sendable {
        private let lock = NSLock()
        private var _queries: [URLComponents] = []
        private var behind = 1
        var queries: [URLComponents] { lock.withLock { _queries } }
        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            let url = request.url!
            let parts = URLComponents(url: url, resolvingAgainstBaseURL: false)!
            if url.path.contains("/queries/") { lock.withLock { _queries.append(parts) } }
            let carries = parts.queryItems?.contains { $0.name == "versions" } ?? false
            if url.path.hasSuffix("/GetWorkoutPlan"), carries, lock.withLock({ behind > 0 ? { behind -= 1; return true }() : false }) {
                return (Data(#"{"type":"about:blank","title":"Conflict","status":409,"code":"projection-behind"}"#.utf8),
                        HTTPURLResponse(url: url, statusCode: 409, httpVersion: nil, headerFields: ["Content-Type": "application/problem+json"])!)
            }
            var routes = HTTPWorkoutsGatewayContractTests.routes()
            routes["/FinishWorkoutSession"] = #"{"commandId":"c","status":"completed","aggregateId":"s-1","result":{"nextWorkoutId":null,"createdWorkoutId":null},"versions":[{"aggregateId":"session/s-1","version":1},{"aggregateId":"plan/p-1","version":4},{"aggregateId":"goal/g-1","version":2}]}"#
            let body = routes.first { url.path.hasSuffix($0.key) }?.value
            return (Data((body ?? "{}").utf8), HTTPURLResponse(url: url, statusCode: body == nil ? 404 : 200, httpVersion: nil,
                                                                headerFields: ["Content-Type": "application/json"])!)
        }
    }

    private actor Waits {
        var all: [Duration] = []
        func add(_ d: Duration) { all.append(d) }
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: o plano lido depois de concluir o treino leva as versões dos tipos que lê e é lido de novo depois de 1 s")
    func planAfterFinish() async throws {
        let service = Service()
        let waits = Waits()
        let gw = HTTPWorkoutsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: service),
                                     versions: ReadYourWrites(wait: { await waits.add($0) }))
        let w = await World()
        let workout = try #require(try await w.gateway.workouts(memberId: World.g).first { !$0.items.isEmpty })
        var session = try await w.start(workout.id)
        session.exercises[0].sets[0].done = true
        session.endedAt = session.startedAt.addingTimeInterval(1800)
        _ = try await gw.finishSession(session, options: SaveOptions())

        _ = try await gw.plan(memberId: World.g)
        let plans = service.queries.filter { $0.path.hasSuffix("/GetWorkoutPlan") }
        let sent = plans.map { $0.queryItems?.first { $0.name == "versions" }?.value }
        // GetWorkoutPlan reads plan, workout, session and exercise: the goal is not its kind and keeps its own wait.
        #expect(sent == ["session/s-1:1,plan/p-1:4", "session/s-1:1,plan/p-1:4"])
        #expect(await waits.all == [.seconds(1)])
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: a tabela de tipos lidos do iOS é a dos contratos (read-scopes.json)")
    func tableMatchesContracts() throws {
        var url = URL(fileURLWithPath: #filePath)
        while url.lastPathComponent != "codigo" { url.deleteLastPathComponent() }
        let json = try JSONSerialization.jsonObject(with: Data(contentsOf: url.appending(path: "contratos/health/read-scopes.json"))) as! [String: Any]
        let queries = json["queries"] as! [String: [String: Any]]
        let contracts = queries.mapValues { $0["kinds"] as! [String] }
        #expect(HealthReadScopes.kinds == contracts)
    }
}
