import Foundation
import MFPNetworking
import MFPTesting
import Testing
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

/// DIV-1617: the module lives as long as the app, so what it knows of a person leaves with their account. Before, the next
/// account on the device saw "Você" as the previous member, with that member's workouts.
@Suite struct AccountSwitchTests {
    final class TwoAccountsTransport: HTTPTransport, @unchecked Sendable {
        private let lock = NSLock()
        private var member = "m-ana"
        private var held: [CheckedContinuation<Void, Never>] = []
        private var holding = false
        func enter(_ id: String) { lock.withLock { member = id } }
        func hold() { lock.withLock { holding = true } }
        var waiting: Int { lock.withLock { held.count } }
        func release() { let all = lock.withLock { holding = false; defer { held = [] }; return held }; all.forEach { $0.resume() } }

        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            let id = lock.withLock { member }
            if lock.withLock({ holding }) { await withCheckedContinuation { c in lock.withLock { held.append(c) } } }
            let body = #"{"userId":"u-\#(id)","displayName":"X","family":{"familyId":"f-\#(id)","name":"F","memberId":"\#(id)","kind":"adult","role":"member"},"guardianOf":[]}"#
            return (Data(body.utf8), HTTPURLResponse(url: request.url!, statusCode: 200, httpVersion: nil, headerFields: ["Content-Type": "application/json"])!)
        }
    }

    private func world() async -> (WorkoutsUseCases, HTTPWorkoutsGateway, TwoAccountsTransport) {
        let t = TwoAccountsTransport()
        let gateway = HTTPWorkoutsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t))
        let w = await World()
        return (WorkoutsUseCases(gateway: gateway, store: w.uc.store, alerts: w.uc.alerts, clock: w.uc.clock, ids: w.uc.ids), gateway, t)
    }

    @Test("(DIV-1617) Depois de sair, quem entra é visto como a própria pessoa, e não como a conta anterior")
    func nextAccountIsTheViewer() async throws {
        let (useCases, gateway, transport) = await world()
        #expect(try await gateway.viewer().memberId == "m-ana")
        await useCases.signedOut()
        transport.enter("m-bruno")
        #expect(try await gateway.viewer() == Viewer(familyId: "f-m-bruno", memberId: "m-bruno", kind: .adult, isAdmin: false))
    }

    @Test("(DIV-1617) A leitura que ainda estava a caminho ao sair não traz a conta anterior de volta")
    func lateAnswerIsNotKept() async throws {
        let (useCases, gateway, transport) = await world()
        transport.hold()
        let late = Task { try await gateway.viewer() }
        while transport.waiting == 0 { await Task.yield() }
        await useCases.signedOut()
        transport.enter("m-bruno")
        transport.release()
        _ = try await late.value
        #expect(try await gateway.viewer().memberId == "m-bruno")
    }
}
