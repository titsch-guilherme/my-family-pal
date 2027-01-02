import Foundation
import MFPNetworking
import MFPTesting
import Testing
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

/// DIV-2931: Treinos waited for the whole exercise library (one request for every 100 exercises, in a row) and then read each
/// workout in a row. DIV-2910: the notice of the open session came in only with the answer of the service.
@Suite struct FirstLoadOfTheWorkoutsTests {
    /// Two workouts with a base exercise, one of the family and one the service cannot answer about.
    final class Service: HTTPTransport, @unchecked Sendable {
        private let lock = NSLock()
        private var asked: [String] = []
        private var reading = 0, together = 0
        private let base: String
        private let failure: Int
        init(base: String, failure: Int) { self.base = base; self.failure = failure }
        func count(_ operation: String) -> Int { lock.withLock { asked.filter { $0.hasPrefix(operation) }.count } }
        var requests: [String] { lock.withLock { asked } }
        var mostTogether: Int { lock.withLock { together } }
        private var held = false
        /// While held, the library does not answer.
        func holdLibrary(_ hold: Bool) { lock.withLock { held = hold } }

        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            let operation = request.url!.lastPathComponent
            let items = URLComponents(url: request.url!, resolvingAgainstBaseURL: false)?.queryItems ?? []
            let id = items.first { $0.name == "exerciseId" || $0.name == "workoutId" }?.value ?? ""
            lock.withLock { asked.append("\(operation) \(id)") }
            if operation == "GetWorkout" {
                lock.withLock { reading += 1; together = max(together, reading) }
                try await Task.sleep(for: .milliseconds(20))
                lock.withLock { reading -= 1 }
            }
            if operation == "SearchExercises" { while lock.withLock({ held }) { try await Task.sleep(for: .milliseconds(5)) } }
            func exercise(_ id: String, _ name: String) -> String {
                #"{"exerciseId":"\#(id)","sets":[{"reps":10,"durationSeconds":null,"loadKg":null}],"restSeconds":60,"supersetGroup":null,"note":null,"exerciseName":"\#(name)","logType":"weight_reps","equipment":"cable"}"#
            }
            var status = 200
            let body: String
            switch operation {
            case "ListFamilyMembers": body = #"{"items":[{"memberId":"m-1","displayName":"G","kind":"adult","status":"active"}],"nextToken":null}"#
            case "GetWorkoutPlan": body = #"{"active":null,"next":null,"inactivePlans":[]}"#
            case "SearchExercises": body = #"{"items":[],"nextToken":null}"#
            case "ListWorkouts":
                body = #"{"items":["# + (1...12).map { #"{"workoutId":"w-\#($0)","name":"T\#($0)","exerciseCount":3,"estimatedMinutes":10,"lastSessionAt":null,"inActivePlan":false}"# }
                    .joined(separator: ",") + #"],"nextToken":null}"#
            case "GetWorkout":
                body = #"{"workoutId":"\#(id)","memberId":"m-1","name":"\#(id)","estimatedMinutes":10,"estimatedMinutesSource":"calculated","exercises":["#
                    + [exercise(base, "Base"), exercise("x-family", "Remada da garagem"), exercise("x-silent", "Puxada")].joined(separator: ",")
                    + #"],"copiedFrom":null,"updatedAt":"2026-12-08T10:00:00Z"}"#
            case "GetExercise" where id == "x-silent": status = failure; body = "{}"
            case "GetExercise":
                body = #"{"exerciseId":"\#(id)","origin":"family","name":"Remada da garagem","primaryMuscles":["back"],"secondaryMuscles":["biceps"],"equipment":"cable","logType":"weight_reps","status":"active"}"#
            default: body = #"{"userId":"u-1","displayName":"G","family":{"familyId":"f-1","name":"F","memberId":"m-1","kind":"adult","role":"admin"},"guardianOf":[]}"#
            }
            return (Data(body.utf8), HTTPURLResponse(url: request.url!, statusCode: status, httpVersion: nil, headerFields: ["Content-Type": "application/json"])!)
        }
    }

    private static let base = BaseExerciseCatalog.all.first { !$0.primary.isEmpty && !$0.secondary.isEmpty }!

    private func world(failure: Int = 404) async -> (WorkoutsUseCases, HTTPWorkoutsGateway, Service) {
        let t = Service(base: Self.base.id, failure: failure)
        let gateway = HTTPWorkoutsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t))
        let w = await World()
        return (WorkoutsUseCases(gateway: gateway, store: w.uc.store, alerts: w.uc.alerts, clock: w.uc.clock, ids: w.uc.ids), gateway, t)
    }

    @MainActor private func until(_ done: () -> Bool) async {
        for _ in 0..<400 where !done() { try? await Task.sleep(for: .milliseconds(5)) }
    }

    @Test("[RF-SAU-TREINO-001] C01 Lista: os músculos vêm do catálogo do app, e só os exercícios da família são pedidos (DIV-2931)")
    func withoutTheLibrary() async throws {
        let (_, gateway, service) = await world()
        let workouts = try await gateway.workouts(memberId: "m-1")
        #expect(workouts.map(\.id) == (1...12).map { "w-\($0)" })
        for w in workouts {
            #expect(w.items.map(\.exercise.primary) == [Self.base.primary, [.back], []])
            #expect(w.items.map(\.exercise.secondary) == [Self.base.secondary, [.biceps], []])
            #expect(w.items.map(\.exercise.names.pt) == [Self.base.names.pt, "Remada da garagem", "Puxada"])
        }
        #expect(service.count("SearchExercises") == 0)
        #expect(service.requests.filter { $0.hasPrefix("GetExercise") }.sorted() == ["GetExercise x-family", "GetExercise x-silent"])
    }

    @Test("[RF-SAU-TREINO-001] C01 Lista: os treinos são lidos juntos, poucos por vez (DIV-2931)")
    func togetherButNotAll() async throws {
        let (_, gateway, service) = await world()
        _ = try await gateway.workouts(memberId: "m-1")
        #expect(service.mostTogether > 1 && service.mostTogether <= 8)
    }

    @Test("[RF-SAU-TREINO-001] C01 Lista: o exercício que o serviço não tem não é pedido de novo; o que falhou, sim (DIV-2931)",
          arguments: [(404, 1), (503, 2)])
    func askedAgain(status: Int, times: Int) async throws {
        let (_, gateway, service) = await world(failure: status)
        _ = try await gateway.workouts(memberId: "m-1")
        _ = try await gateway.workouts(memberId: "m-1")
        #expect(service.count("GetExercise x-silent") == times)
        #expect(service.count("GetExercise x-family") == 1)
    }

    @Test("[RF-SAU-TREINO-001] C01 Lista: a biblioteca é baixada depois dos treinos, uma vez (DIV-2931)")
    @MainActor func libraryComesAfter() async throws {
        let (useCases, _, service) = await world()
        let m = TrainingModel(useCases: useCases, flow: WorkoutsFlow())
        await m.refresh()
        #expect(m.data?.workouts.count == 12)
        await until { service.count("SearchExercises") == 1 }
        let first = try #require(service.requests.firstIndex { $0.hasPrefix("SearchExercises") })
        let last = try #require(service.requests.lastIndex { $0.hasPrefix("GetWorkout w-") })
        #expect(first > last)
        await m.refresh()
        #expect(service.count("SearchExercises") == 1)
    }

    @Test("[RF-SAU-TREINO-001] C01 Lista: quem abre a busca com a biblioteca ainda baixando espera o mesmo download (DIV-2931)")
    @MainActor func searchWaitsForTheSameDownload() async throws {
        let (useCases, _, service) = await world()
        service.holdLibrary(true)
        let flow = WorkoutsFlow()
        let m = TrainingModel(useCases: useCases, flow: flow)
        await m.refresh()
        await until { service.count("SearchExercises") == 1 }
        let search = LibraryModel(purpose: .browse, useCases: useCases, flow: flow)
        let opening = Task { await search.refresh() }
        // Time for a second download to start, if there were one.
        try await Task.sleep(for: .milliseconds(100))
        service.holdLibrary(false)
        await opening.value
        #expect(service.count("SearchExercises") == 1)
    }

    @Test("[RF-SAU-TREINO-001] C01 Lista: o aviso \"Treino em andamento\" já está em Treinos quando a pessoa volta, sem esperar o serviço (DIV-2910)")
    @MainActor func noticeIsAlreadyThere() async throws {
        let w = await World()
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow())
        await m.refresh()
        #expect(m.data != nil && m.data?.ongoing == nil)
        let following = Task { await m.followOngoing() }
        defer { following.cancel() }
        let s = try await w.start("w-pull1")
        await w.gateway.setOffline(true)
        await until { m.data?.ongoing?.id == s.id }
        #expect(m.data?.ongoing?.id == s.id)
        // Closed on this device, it leaves the same way.
        await w.store.clear(memberId: World.g)
        await m.showOngoing()
        #expect(m.data != nil && m.data?.ongoing == nil)
    }
}
