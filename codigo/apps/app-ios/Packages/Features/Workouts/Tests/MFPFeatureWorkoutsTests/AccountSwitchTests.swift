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
        private var offline = false
        func disconnect() { lock.withLock { offline = true } }
        func hold() { lock.withLock { holding = true } }
        var waiting: Int { lock.withLock { held.count } }
        func release() { let all = lock.withLock { holding = false; defer { held = [] }; return held }; all.forEach { $0.resume() } }

        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            let id = lock.withLock { member }
            if lock.withLock({ offline }) { throw URLError(.notConnectedToInternet) }
            if lock.withLock({ holding }) { await withCheckedContinuation { c in lock.withLock { held.append(c) } } }
            let body = Self.answer(request.url!.lastPathComponent, member: id)
            return (Data(body.utf8), HTTPURLResponse(url: request.url!, statusCode: 200, httpVersion: nil, headerFields: ["Content-Type": "application/json"])!)
        }

        /// Each member has a family of their own, with one exercise of it ("x-<member>", chest) used in one workout.
        private static func answer(_ operation: String, member id: String) -> String {
            switch operation {
            case "SearchExercises":
                #"{"items":[{"exerciseId":"x-\#(id)","origin":"family","name":"X","primaryMuscles":["chest"],"equipment":"cable","logType":"weight_reps","lastUsedAt":null}],"nextToken":null}"#
            case "CreateCustomExercise":
                #"{"commandId":"c","status":"completed","aggregateId":"x-new"}"#
            case "ListWorkouts":
                #"{"items":[{"workoutId":"w-\#(id)","name":"A","exerciseCount":1,"estimatedMinutes":10,"lastSessionAt":null,"inActivePlan":false}],"nextToken":null}"#
            case "GetWorkout":
                #"{"workoutId":"w-\#(id)","memberId":"\#(id)","name":"A","estimatedMinutes":10,"estimatedMinutesSource":"calculated","exercises":[{"exerciseId":"x-\#(id)","sets":[],"restSeconds":60,"supersetGroup":null,"note":null,"exerciseName":"X","logType":"weight_reps","equipment":"cable"}],"copiedFrom":null,"updatedAt":"2026-12-08T10:00:00Z"}"#
            default:
                #"{"userId":"u-\#(id)","displayName":"X","family":{"familyId":"f-\#(id)","name":"F","memberId":"\#(id)","kind":"adult","role":"member"},"guardianOf":[]}"#
            }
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

    @Test("[RF-IDF-FAMILIA-008] C01 depois de sair da família, os treinos leem a família nova da pessoa (DIV-1998)")
    func nextFamilyIsRead() async throws {
        let (useCases, gateway, transport) = await world()
        #expect(try await gateway.viewer().familyId == "f-m-ana")
        await useCases.leftFamily()
        transport.enter("m-ana-nova")
        #expect(try await gateway.viewer().familyId == "f-m-ana-nova")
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

    /// Runs `ask` as Ana, signs her out before the answer arrives and enters as Bruno. The library is only read when
    /// nothing is kept: an exercise of Ana's left behind would leave Bruno's exercise without its muscles.
    private func exercisesOfNextAccount(after ask: @escaping @Sendable (HTTPWorkoutsGateway) async throws -> Void) async throws -> [Exercise] {
        let (useCases, gateway, transport) = await world()
        _ = try await gateway.viewer()
        transport.hold()
        let late = Task { try await ask(gateway) }
        while transport.waiting == 0 { await Task.yield() }
        await useCases.signedOut()
        transport.enter("m-bruno")
        transport.release()
        try await late.value
        return try await gateway.workouts(memberId: "m-bruno").flatMap { $0.items.map(\.exercise) }
    }

    @Test("(DIV-1617) A lista de exercícios que chega depois da saída não fica para a conta seguinte")
    func lateExercisesAreNotKept() async throws {
        let exercises = try await exercisesOfNextAccount { _ = try await $0.exercises() }
        #expect(exercises.map(\.id) == ["x-m-bruno"])
        #expect(exercises.map(\.primary) == [[.chest]])
    }

    @Test("(DIV-1617) O exercício criado cuja resposta chega depois da saída não fica para a conta seguinte")
    func lateCreatedExerciseIsNotKept() async throws {
        let exercises = try await exercisesOfNextAccount { _ = try await $0.createCustomExercise(FakeWorkoutsGateway.boxStepUp) }
        #expect(exercises.map(\.id) == ["x-m-bruno"])
        #expect(exercises.map(\.primary) == [[.chest]])
    }

    @Test("(DIV-2101) Quem troca de família por convite, sem sair da conta, vê a família nova, os membros e os exercícios dela")
    func anotherFamilyOnTheSameAccount() async throws {
        let (_, gateway, transport) = await world()
        #expect(try await gateway.viewer().familyId == "f-m-ana")
        #expect(try await gateway.exercises().map(\.id) == ["x-m-ana"])
        transport.enter("m-ana-2")
        #expect(try await gateway.viewer() == Viewer(familyId: "f-m-ana-2", memberId: "m-ana-2", kind: .adult, isAdmin: false))
        #expect(try await gateway.exercises().map(\.id) == ["x-m-ana-2"])
    }

    @Test("(DIV-2101) Sem rede, a pessoa já lida continua valendo; depois de sair da conta, não")
    func offlineKeepsThePerson() async throws {
        let (useCases, gateway, transport) = await world()
        _ = try await gateway.viewer()
        transport.disconnect()
        #expect(try await gateway.viewer().memberId == "m-ana")
        await useCases.signedOut()
        await #expect(throws: WorkoutsError.self) { try await gateway.viewer() }
    }
}
