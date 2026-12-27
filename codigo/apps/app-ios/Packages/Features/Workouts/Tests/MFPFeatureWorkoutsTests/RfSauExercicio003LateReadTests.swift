import Foundation
import MFPNetworking
import Testing
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

/// DIV-2303: the read side of the service lists a new family exercise a little after the command, and the library is kept
/// for a minute (ADR-0076). The exercise created here must not disappear from the list meanwhile, nor from the workout.
@Suite struct RfSauExercicio003LateReadTests {
    final class LateLibrary: HTTPTransport, @unchecked Sendable {
        private let lock = NSLock()
        private var listed: [(id: String, name: String)] = [("x-1", "Supino")]
        private var offline = false
        func list(_ id: String, _ name: String) { lock.withLock { listed.append((id, name)) } }
        func disconnect() { lock.withLock { offline = true } }

        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            if lock.withLock({ offline }) { throw URLError(.notConnectedToInternet) }
            let body = switch request.url!.lastPathComponent {
            case "SearchExercises":
                #"{"items":["# + lock.withLock { listed }.map {
                    #"{"exerciseId":"\#($0.id)","origin":"family","name":"\#($0.name)","primaryMuscles":[],"equipment":"other","logType":"duration","timerMode":"countdown","lastUsedAt":null}"#
                }.joined(separator: ",") + #"],"nextToken":null}"#
            case "CreateCustomExercise": #"{"commandId":"c","status":"completed","aggregateId":"x-new"}"#
            case "UpdateCustomExercise", "DeleteCustomExercise": #"{"commandId":"c","status":"completed"}"#
            default: #"{"userId":"u-1","displayName":"G","family":{"familyId":"f-1","name":"F","memberId":"m-1","kind":"adult","role":"admin"},"guardianOf":[]}"#
            }
            return (Data(body.utf8), HTTPURLResponse(url: request.url!, statusCode: 200, httpVersion: nil, headerFields: ["Content-Type": "application/json"])!)
        }
    }

    private func world() async -> (WorkoutsUseCases, HTTPWorkoutsGateway, LateLibrary) {
        let t = LateLibrary()
        let gateway = HTTPWorkoutsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t))
        let w = await World()
        return (WorkoutsUseCases(gateway: gateway, store: w.uc.store, alerts: w.uc.alerts, clock: w.uc.clock, ids: w.uc.ids), gateway, t)
    }

    private func create(_ useCases: WorkoutsUseCases) async throws -> Exercise {
        try await useCases.createCustomExercise(name: "Cadeirinha da varanda", primary: [], equipment: .other, logType: .duration,
                                                stopwatch: false, createdBy: "m-1")
    }

    @Test("[RF-SAU-EXERCICIO-003] C01 Criar: o exercício aparece na busca antes de o serviço o listar, e uma vez só depois")
    func listedBeforeTheService() async throws {
        let (useCases, gateway, service) = await world()
        #expect(try await create(useCases).id == "x-new")
        #expect(try await useCases.search("cadeirinha", filter: .init(), language: .ptBR, memberId: "m-1").map(\.id) == ["x-new"])
        #expect(try await gateway.exercises().map(\.id) == ["x-1", "x-new"])
        // The service lists it now; the next command drops the copy of the library.
        service.list("x-new", "Cadeirinha da varanda")
        service.list("x-2", "Remada")
        try await gateway.deleteCustomExercise(id: "x-9")
        #expect(try await gateway.exercises().map(\.id) == ["x-1", "x-new", "x-2"])
    }

    @Test("[RF-SAU-EXERCICIO-003] C01 Criar: o que foi renomeado ou excluído logo depois não volta como era")
    func changedRightAfter() async throws {
        let (useCases, gateway, _) = await world()
        var e = try await create(useCases)
        e.names = .init("Cadeirinha na parede")
        try await gateway.updateCustomExercise(e)
        #expect(try await gateway.exercises().last?.names.pt == "Cadeirinha na parede")
        try await gateway.deleteCustomExercise(id: e.id)
        #expect(try await gateway.exercises().map(\.id) == ["x-1"])
    }

    @Test("[RF-SAU-EXERCICIO-003] C01 Criar: quem entra depois no aparelho não vê o exercício da outra conta")
    func leavesWithTheAccount() async throws {
        let (useCases, gateway, _) = await world()
        _ = try await create(useCases)
        await useCases.signedOut()
        #expect(try await gateway.exercises().map(\.id) == ["x-1"])
    }

    @Test("[RF-SAU-EXERCICIO-003] C01 Criar: na tela, o criado fica à mostra, escolhido, e entra no treino")
    @MainActor func screen() async throws {
        let (useCases, _, service) = await world()
        let m = LibraryModel(purpose: .browse, useCases: useCases, flow: WorkoutsFlow())
        m.query = "cadeirinha"
        await m.refresh()
        #expect(m.nothingFound)
        #expect(await m.create(name: "Cadeirinha da varanda", primary: [], equipment: .other, logType: .duration, stopwatch: false)?.id == "x-new")
        // The search is over once the exercise is created (DIV-2330), and the list shows the new one with the others.
        #expect(!m.nothingFound && m.picked.map(\.id) == ["x-new"] && m.query.isEmpty)
        #expect(Set(m.results.map(\.id)) == ["x-1", "x-new"])
        #expect(await m.selectedExercises.map(\.id) == ["x-new"])
        // Without a connection the chosen ones are still the chosen ones.
        await useCases.signedOut()
        service.disconnect()
        #expect(await m.selectedExercises.map(\.id) == ["x-new"])
    }
}
