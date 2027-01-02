import Foundation
import MFPContracts
import MFPNetworking
import MFPTesting
import Testing
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

/// Requests of the HTTP gateway against `codigo/contratos/health` (PR 68 review, strategy 1) and the X-Time-Zone header
/// (DEC-120). The domain objects come from the prototype family of the in-memory service.
@Suite struct HTTPWorkoutsGatewayContractTests {
    final class RoutedTransport: HTTPTransport, @unchecked Sendable {
        private let lock = NSLock()
        private let routes: [String: String]
        private var _requests: [URLRequest] = []
        init(_ routes: [String: String]) { self.routes = routes }
        var requests: [URLRequest] { lock.withLock { _requests } }
        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            lock.withLock { _requests.append(request) }
            let body = routes.first { request.url!.path.hasSuffix($0.key) }?.value
            let response = HTTPURLResponse(url: request.url!, statusCode: body == nil ? 404 : 200, httpVersion: nil,
                                           headerFields: ["Content-Type": "application/json"])!
            return (Data((body ?? "{}").utf8), response)
        }
    }

    static func routes(existingWorkout: String? = nil) -> [String: String] {
        let list = existingWorkout.map {
            #"{"items":[{"workoutId":"\#($0)","name":"A","exerciseCount":0,"estimatedMinutes":10,"lastSessionAt":null,"inActivePlan":false}],"nextToken":null}"#
        } ?? #"{"items":[],"nextToken":null}"#
        return [
            "/GetMyContext": #"{"userId":"u-1","displayName":"G","family":{"familyId":"f-1","name":"F","memberId":"m-guilherme","kind":"adult","role":"member"},"guardianOf":[]}"#,
            "/ListFamilyMembers": #"{"items":[{"memberId":"m-guilherme","displayName":"G","kind":"adult","status":"active"}],"nextToken":null}"#,
            "/SearchExercises": #"{"items":[],"nextToken":null}"#,
            "/GetTrainingDefaults": #"{"sets":4,"reps":10,"durationSeconds":45,"restSeconds":120,"updatedAt":null}"#,
            "/GetWorkoutPlan": #"{"active":null,"next":null,"inactivePlans":[]}"#,
            "/ListWorkouts": list,
            "/GetWorkout": #"{"workoutId":"\#(existingWorkout ?? "w-x")","memberId":"m-guilherme","name":"A","estimatedMinutes":10,"estimatedMinutesSource":"calculated","exercises":[],"copiedFrom":null,"updatedAt":"2026-12-08T10:00:00Z"}"#,
            "/CreateCustomExercise": #"{"commandId":"c","status":"completed","aggregateId":"fam-1"}"#,
            "/UpdateCustomExercise": #"{"commandId":"c","status":"completed"}"#,
            "/DeleteCustomExercise": #"{"commandId":"c","status":"completed"}"#,
            "/GetExercise": #"{"exerciseId":"fam-1","origin":"family","name":"A","primaryMuscles":["back"],"secondaryMuscles":[],"equipment":"other","logType":"weight_reps","status":"active","createdBy":"m-lia","video":{"url":"https://youtu.be/abc123XYZ_0","addedBy":"m-marina","addedAt":"2026-12-07T12:00:00Z"}}"#,
            "/SetExerciseVideo": #"{"commandId":"c","status":"completed"}"#,
            "/CreateWorkout": #"{"commandId":"c","status":"completed","aggregateId":"w-new"}"#,
            "/UpdateWorkout": #"{"commandId":"c","status":"completed","aggregateId":"w-1"}"#,
            "/DeleteWorkout": #"{"commandId":"c","status":"completed"}"#,
            "/SetWorkoutPlan": #"{"commandId":"c","status":"completed","aggregateId":"p-1"}"#,
            "/ListWorkoutPlans": #"{"active":null,"saved":[],"freeWorkouts":[]}"#,
            "/RemoveWorkoutFromPlan": #"{"commandId":"c","status":"completed"}"#,
            "/ArchiveWorkoutPlan": #"{"commandId":"c","status":"completed"}"#,
            "/ChooseWorkoutPlan": #"{"commandId":"c","status":"completed","aggregateId":"p-1"}"#,
            "/DeleteWorkoutPlan": #"{"commandId":"c","status":"completed"}"#,
            "/CopyWorkout": #"{"commandId":"c","status":"completed","aggregateId":"w-2","result":{"workoutIds":["w-2"],"planId":null}}"#,
            "/FinishWorkoutSession": #"{"commandId":"c","status":"completed","aggregateId":"s-1","result":{"nextWorkoutId":null,"createdWorkoutId":null}}"#,
            "/DiscardWorkoutSession": #"{"commandId":"c","status":"completed"}"#,
            "/LogWorkoutSession": #"{"commandId":"c","status":"completed","aggregateId":"s-quick"}"#,
            "/UpdateWorkoutFromSession": #"{"commandId":"c","status":"completed","aggregateId":"w-1","result":{"workoutId":"w-1","createdWorkoutId":null}}"#,
        ]
    }

    private func gateway(_ routes: [String: String], timeZone: String = "America/Sao_Paulo") -> (HTTPWorkoutsGateway, RoutedTransport) {
        let t = RoutedTransport(routes)
        return (HTTPWorkoutsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t),
                                    timeZone: { TimeZone(identifier: timeZone)! }), t)
    }

    @Test("[RF-SAU-TREINO-006][RF-SAU-TREINO-010] GetWorkoutPlan diz quem montou o plano, nos dois modelos", arguments: [
        #""model":"cycle","cycle":[{"workoutId":"w-1"}]"#, #""model":"weekly","days":[{"weekday":"mon","workoutId":"w-1","time":null}]"#,
    ])
    func planAuthor(model: String) async throws {
        var routes = Self.routes()
        routes["/GetWorkoutPlan"] = #"{"active":{"planId":"p-1","name":"A",\#(model),"createdBy":"m-marina"},"next":null,"inactivePlans":[]}"#
        #expect(try await gateway(routes).0.plan(memberId: "m-guilherme")?.createdBy == "m-marina")
        // A service that does not send the author yet.
        routes["/GetWorkoutPlan"] = #"{"active":{"planId":"p-1","name":"A",\#(model)},"next":null,"inactivePlans":[]}"#
        let old = try #require(try await gateway(routes).0.plan(memberId: "m-guilherme"))
        #expect(old.createdBy == nil)
    }

    /// Calls every command the iOS sends, with domain data from the prototype family.
    private func callEverything(_ gw: HTTPWorkoutsGateway, updating: HTTPWorkoutsGateway) async throws {
        let w = await World()
        let workouts = try await w.gateway.workouts(memberId: World.g)
        let workout = try #require(workouts.first { !$0.items.isEmpty })
        _ = try await gw.createCustomExercise(FakeWorkoutsGateway.boxStepUp)
        try await gw.updateCustomExercise(FakeWorkoutsGateway.boxStepUp)
        try await gw.deleteCustomExercise(id: "fam-box-step-up")
        _ = try await gw.setVideo(exerciseId: "fam-1", url: "https://youtu.be/abc123XYZ_0")
        _ = try await gw.setVideo(exerciseId: "fam-1", url: nil)
        _ = try await gw.saveWorkout(workout)
        _ = try await updating.saveWorkout(Workout(id: "w-1", memberId: World.g, name: workout.name, manualMinutes: 45, items: workout.items))
        try await gw.deleteWorkout(id: workout.id)
        let cycle = try #require(try await w.gateway.plan(memberId: World.g))
        _ = try await gw.savePlan(cycle)
        _ = try await gw.savePlan(WorkoutPlan(id: "p-2", memberId: World.g, name: "Semana",
                                              model: .weekly(PlanRules.weekly([.mon: workout.id], times: [.mon: "18:00"]))))
        _ = try await gw.createPlan(cycle)
        _ = try await gw.createWorkout(workout, placement: .cycleEnd)
        _ = try await gw.createWorkout(workout, placement: .weekday(.tue))
        try await gw.removeFromPlan(cycle, position: 2)
        try await gw.removeFromPlan(WorkoutPlan(id: "p-2", memberId: World.g, name: "Semana", model: .weekly([:])), position: 0)
        try await gw.archivePlan(id: cycle.id)
        try await gw.choosePlan(id: cycle.id, memberId: World.g)
        try await gw.deletePlan(id: cycle.id)
        _ = try await gw.copyPlan(cycle.id, to: World.m)
        _ = try await gw.copyWorkout(workout.id, to: World.m)
        var session = try await w.start(workout.id)
        session.exercises[0].sets[0].done = true
        session.exercises[0].note = "leve"
        session.endedAt = session.startedAt.addingTimeInterval(1800)
        _ = try await gw.finishSession(session, options: SaveOptions(updateWorkout: true, useTodayLoads: true))
        _ = try await gw.finishSession(session, options: SaveOptions(newWorkoutName: "Novo"))
        try await gw.discardSession(id: session.id)
        // "Registrar como feito" (RF-SAU-TREINO-007 C04): no sets; without a duration the field is left out.
        for minutes in [62, nil] {
            try await gw.logSession(QuickLog(sessionId: "s-quick", memberId: World.g, workoutId: workout.id, performedAt: at(12, 8, 8, 14), durationMinutes: minutes))
        }
        _ = try await gw.takeToWorkout(sessionId: "s-1", options: SaveOptions(updateWorkout: true, useTodayLoads: true), key: "k-1")
        _ = try await gw.takeToWorkout(sessionId: "s-1", options: SaveOptions(newWorkoutName: "Novo"), key: "k-2")
    }

    @Test("SetWorkoutPlan writes rest days and rest positions as workoutId null (required by the contract)")
    func restSlotsAreNull() throws {
        let body = WorkoutPlanBodyDTO(name: "P", model: "cycle", days: nil, cycle: [PlanCycleSlotDTO(workoutId: nil)])
        let json = String(decoding: try JSONEncoder().encode(body), as: UTF8.self)
        #expect(json.contains(#""cycle":[{"workoutId":null}]"#))
        let day = String(decoding: try JSONEncoder().encode(PlanDayDTO(weekday: "mon", workoutId: nil, time: nil)), as: UTF8.self)
        #expect(day.contains(#""workoutId":null"#) && !day.contains("time"))
    }

    @Test("B5 every command body the workouts gateway sends conforms to codigo/contratos/health/commands")
    func commandBodiesMatchContracts() async throws {
        let (gw, t) = gateway(Self.routes())
        let (updating, t2) = gateway(Self.routes(existingWorkout: "w-1"))
        try await callEverything(gw, updating: updating)
        var checked: Set<String> = []
        for request in t.requests + t2.requests where request.url!.path.contains("/api/health/v1/commands/") {
            let name = request.url!.lastPathComponent
            let schema = try ContractSchema.load("health", "commands", name)
            let body = try #require(request.httpBody)
            let violations = ContractSchema.violations(of: body, against: schema)
            #expect(violations.isEmpty, "\(name): \(violations)")
            checked.insert(name)
        }
        #expect(checked == ["CreateCustomExercise", "UpdateCustomExercise", "DeleteCustomExercise", "SetExerciseVideo", "CreateWorkout", "UpdateWorkout",
                            "DeleteWorkout", "SetWorkoutPlan", "CopyWorkout", "FinishWorkoutSession", "DiscardWorkoutSession",
                            "LogWorkoutSession", "RemoveWorkoutFromPlan", "ArchiveWorkoutPlan", "ChooseWorkoutPlan", "DeleteWorkoutPlan",
                            "UpdateWorkoutFromSession"])
    }

    @Test("[RF-SAU-TREINO-007] C04 the quick log sent again does not reuse the session id as the idempotency key")
    func quickLogKeys() async throws {
        let t = RoutedTransport(Self.routes())
        let client = APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t, middlewares: [IdempotencyKeyMiddleware()])
        let gw = HTTPWorkoutsGateway(client: client, timeZone: { TimeZone(identifier: "America/Sao_Paulo")! })
        for minutes in [62, 40] {
            try await gw.logSession(QuickLog(sessionId: "s-quick", memberId: World.g, workoutId: "w-1", performedAt: at(12, 8, 8, 14), durationMinutes: minutes))
        }
        let keys = t.requests.filter { $0.url!.lastPathComponent == "LogWorkoutSession" }
            .compactMap { $0.value(forHTTPHeaderField: "Idempotency-Key") }
        // The same key with another duration would be refused (409) for good, although the workout was already logged.
        #expect(keys.count == 2 && Set(keys).count == 2 && !keys.contains("s-quick"))
    }

    /// Answers everything, but the first call of `lost` arrives at the service and its answer does not come back.
    final class LosingTransport: HTTPTransport, @unchecked Sendable {
        private let inner = RoutedTransport(HTTPWorkoutsGatewayContractTests.routes())
        private let lock = NSLock()
        private var lost: String?
        init(_ lost: String) { self.lost = lost }
        func keys(_ command: String) -> [String?] {
            inner.requests.filter { $0.url!.lastPathComponent == command }.map { $0.value(forHTTPHeaderField: "Idempotency-Key") }
        }
        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            let answer = try await inner.send(request)
            let loses = lock.withLock { () -> Bool in
                guard request.url!.lastPathComponent == lost else { return false }
                lost = nil
                return true
            }
            if loses { throw URLError(.timedOut) }
            return answer
        }
    }

    @Test("[RF-SAU-TREINO-010] C09 O plano novo sem resposta vai de novo com a mesma chave (DIV-2155)")
    func planKeepsItsKey() async throws {
        let t = LosingTransport("SetWorkoutPlan")
        let gw = HTTPWorkoutsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t, middlewares: [IdempotencyKeyMiddleware()]))
        // The app makes another provisional id each time: what is sent is the same.
        func plan(_ id: String) -> WorkoutPlan { WorkoutPlan(id: id, memberId: "m-guilherme", name: "P", model: .cycle([.workout("w-1")]), createdBy: nil) }
        await #expect(throws: WorkoutsError.self) { try await gw.createPlan(plan("a")) }
        try await gw.createPlan(plan("b"))
        try await gw.createPlan(plan("c"))
        let keys = t.keys("SetWorkoutPlan")
        #expect(keys.count == 3 && keys[0] != nil)
        #expect(keys[0] == keys[1])
        #expect(keys[2] != keys[1], "answered, the same plan again is another plan")
    }

    @Test("[RF-SAU-TREINO-016] A cópia sem resposta vai de novo com a mesma chave (DIV-2155)")
    func copyKeepsItsKey() async throws {
        let t = LosingTransport("CopyWorkout")
        let gw = HTTPWorkoutsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t, middlewares: [IdempotencyKeyMiddleware()]))
        await #expect(throws: WorkoutsError.self) { try await gw.copyWorkout("w-1", to: "m-guilherme") }
        try await gw.copyWorkout("w-1", to: "m-guilherme")
        try await gw.copyWorkout("w-1", to: "m-guilherme")
        try await gw.copyPlan("w-1", to: "m-guilherme")
        let keys = t.keys("CopyWorkout")
        #expect(keys[0] != nil && keys[0] == keys[1])
        #expect(Set(keys).count == 3)
    }

    @Test("[RF-SAU-TREINO-017] C01 Tirar do plano de novo depois de uma resposta perdida leva a mesma chave; no plano já sem o dia, outra (DIV-2184)")
    func removalKeepsItsKey() async throws {
        let t = LosingTransport("RemoveWorkoutFromPlan")
        let gw = HTTPWorkoutsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t, middlewares: [IdempotencyKeyMiddleware()]))
        func plan(_ ids: [String]) -> WorkoutPlan {
            WorkoutPlan(id: "p-1", memberId: "m-guilherme", name: "P", model: .cycle(ids.map { .workout($0) }), createdBy: nil)
        }
        await #expect(throws: WorkoutsError.self) { try await gw.removeFromPlan(plan(["w-1", "w-2", "w-3"]), position: 0) }
        // The screen was read again and shows the plan without the day: taking the first one away is another wish.
        try await gw.removeFromPlan(plan(["w-2", "w-3"]), position: 0)
        let keys = t.keys("RemoveWorkoutFromPlan")
        #expect(keys.count == 2 && keys[0] != nil && keys[0] != keys[1])

        let again = LosingTransport("RemoveWorkoutFromPlan")
        let other = HTTPWorkoutsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: again, middlewares: [IdempotencyKeyMiddleware()]))
        await #expect(throws: WorkoutsError.self) { try await other.removeFromPlan(plan(["w-1", "w-2"]), position: 0) }
        try await other.removeFromPlan(plan(["w-1", "w-2"]), position: 0)
        let same = again.keys("RemoveWorkoutFromPlan")
        #expect(same.count == 2 && same[0] != nil && same[0] == same[1])
    }

    @Test("[RF-SAU-TREINO-017] C02 Tirar outro treino posto no mesmo dia da semana, depois de uma resposta perdida, é outro pedido (DIV-2184)")
    func weekdayWithAnotherWorkout() async throws {
        let t = LosingTransport("RemoveWorkoutFromPlan")
        let gw = HTTPWorkoutsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t, middlewares: [IdempotencyKeyMiddleware()]))
        func plan(_ monday: String) -> WorkoutPlan {
            WorkoutPlan(id: "p-1", memberId: "m-guilherme", name: "P",
                        model: .weekly([.mon: WeeklySlot(workoutId: monday), .wed: WeeklySlot(workoutId: "w-3")]), createdBy: nil)
        }
        await #expect(throws: WorkoutsError.self) { try await gw.removeFromPlan(plan("w-1"), position: 0) }
        // Put there on another device: this one kept the key of the first removal.
        try await gw.removeFromPlan(plan("w-2"), position: 0)
        let keys = t.keys("RemoveWorkoutFromPlan")
        #expect(keys.count == 2 && keys[0] != nil && keys[0] != keys[1])
    }

    @Test("[RF-SAU-TREINO-018] C04 Escolher de novo o plano de outra pessoa depois de uma resposta perdida leva a mesma chave (DIV-2184)")
    func choiceKeepsItsKey() async throws {
        let t = LosingTransport("ChooseWorkoutPlan")
        let gw = HTTPWorkoutsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t, middlewares: [IdempotencyKeyMiddleware()]))
        await #expect(throws: WorkoutsError.self) { try await gw.choosePlan(id: "p-2", memberId: "m-guilherme") }
        try await gw.choosePlan(id: "p-2", memberId: "m-guilherme")
        try await gw.choosePlan(id: "p-2", memberId: "m-guilherme")
        let keys = t.keys("ChooseWorkoutPlan")
        #expect(keys.count == 3 && keys[0] != nil && keys[0] == keys[1] && keys[2] != keys[1])
    }

    @Test("[RF-SAU-TREINO-018] C01 ListWorkoutPlans: active, saved and free workouts")
    func plansAreRead() async throws {
        var routes = Self.routes()
        let week = #"{"planId":"p-2","memberId":"m-marina1","name":"Corpo todo","model":"weekly","days":7,"workouts":1,"rests":6,"updatedAt":"2026-09-20T12:00:00Z","positions":[{"weekday":"mon","workoutId":"w-1","workoutName":"A","exerciseCount":6},{"weekday":"tue","workoutId":null}]}"#
        routes["/ListWorkoutPlans"] = #"{"active":null,"saved":[\#(week)],"freeWorkouts":[{"workoutId":"w-2","name":"B","exerciseCount":5,"estimatedMinutes":20,"lastSessionAt":null}]}"#
        let (gw, _) = gateway(routes)
        let shelf = try await gw.plans(memberId: World.g)
        #expect(shelf.active == nil)
        #expect(shelf.saved.first?.weekly == true && shelf.saved.first?.memberId == "m-marina1")
        #expect(shelf.saved.first?.slots == [PlanSlot(weekday: .mon, workoutName: "A", exerciseCount: 6), PlanSlot(weekday: .tue, workoutName: nil)])
        #expect(shelf.free == [FreeWorkout(id: "w-2", name: "B", exerciseCount: 5, minutes: 20, lastSessionAt: nil)])
    }

    @Test("[RF-SAU-EXERCICIO-004] C01 the change goes with how the time is counted, and stays over a library still with the old name")
    func editedStaysOverTheOldLibrary() async throws {
        var routes = Self.routes()
        routes["/SearchExercises"] = #"{"items":[{"exerciseId":"fam-1","origin":"family","name":"Antigo","primaryMuscles":["back"],"equipment":"other","logType":"duration","timerMode":"countdown"}],"nextToken":null}"#
        let (gw, t) = gateway(routes)
        var e = try #require(try await gw.exercises().first)
        #expect(try await gw.familySide(exerciseId: "fam-1").createdBy == "m-lia")
        e.names = .init("Novo")
        e.stopwatch = true
        try await gw.updateCustomExercise(e)
        let body = String(decoding: try #require(t.requests.last?.httpBody), as: UTF8.self)
        #expect(body.contains(#""timerMode":"stopwatch""#), "\(body)")
        #expect(try await gw.exercises().map { $0.name(.ptBR) } == ["Novo"])
        // Deleted, it does not come back either; and the next account sees what the service says.
        try await gw.deleteCustomExercise(id: "fam-1")
        #expect(try await gw.exercises().isEmpty)
        let account: any WorkoutsGateway = gw
        await account.signedOut()
        #expect(try await gw.exercises().map { $0.name(.ptBR) } == ["Antigo"])
    }

    private func body(_ t: RoutedTransport) -> String { String(decoding: t.requests.last { $0.httpBody != nil }?.httpBody ?? Data(), as: UTF8.self) }

    @Test("[RF-SAU-EXERCICIO-003] C01 the new exercise is in the library even while the service does not list it yet")
    func createdIsListed() async throws {
        let (gw, _) = gateway(Self.routes())
        var e = FakeWorkoutsGateway.boxStepUp
        e.names = .init("Remada nova")
        #expect(try await gw.createCustomExercise(e).id == "fam-1")
        #expect(try await gw.exercises().map { $0.name(.ptBR) } == ["Remada nova"])
    }

    @Test("[RF-SAU-EXERCICIO-003] C05 the way the time is counted goes in the command and comes back in the queries")
    func timerMode() async throws {
        var routes = Self.routes()
        routes["/SearchExercises"] = #"{"items":[{"exerciseId":"fam-9","origin":"family","name":"Corrida na areia","primaryMuscles":[],"equipment":"other","logType":"duration","timerMode":"stopwatch","lastUsedAt":null}],"nextToken":null}"#
        let (gw, t) = gateway(routes)
        var e = try #require(try await gw.exercises().first)
        #expect(e.usesStopwatch)
        #expect(try await gw.createCustomExercise(e).usesStopwatch)
        #expect(body(t).contains(#""timerMode":"stopwatch""#))
        e.stopwatch = false
        try await gw.updateCustomExercise(e)
        #expect(body(t).contains(#""timerMode":"countdown""#))
        e.logType = .reps
        try await gw.updateCustomExercise(e)
        #expect(!body(t).contains("timerMode"))
    }

    @Test("[RF-SAU-EXERCICIO-007] the family video is read from GetExercise, and taking it away sends url null")
    func familyVideo() async throws {
        let (gw, t) = gateway(Self.routes())
        #expect(try await gw.familySide(exerciseId: "fam-1").video == ExerciseVideo(url: "https://youtu.be/abc123XYZ_0", addedBy: "m-marina", addedAt: HTTPWorkoutsGateway.date("2026-12-07T12:00:00Z")!))
        #expect(try await gw.setVideo(exerciseId: "fam-1", url: "https://youtu.be/abc123XYZ_0")?.addedBy == "m-guilherme")
        #expect(try await gw.setVideo(exerciseId: "fam-1", url: nil) == nil)
        let body = String(decoding: try #require(t.requests.last?.httpBody), as: UTF8.self)
        #expect(body.contains(#""url":null"#), "\(body)")
    }

    @Test("B3 B4 every health call of the workouts gateway carries X-Time-Zone; family calls don't")
    func timeZoneHeader() async throws {
        let (gw, t) = gateway(Self.routes(), timeZone: "Asia/Tokyo")
        let (updating, _) = gateway(Self.routes(existingWorkout: "w-1"), timeZone: "Asia/Tokyo")
        try await callEverything(gw, updating: updating)
        _ = try await gw.exercises()
        _ = try await gw.plan(memberId: World.g)
        let health = t.requests.filter { $0.url!.path.hasPrefix("/api/health/") }
        #expect(health.count >= 12)
        #expect(health.allSatisfy { $0.value(forHTTPHeaderField: "X-Time-Zone") == "Asia/Tokyo" })
        #expect(t.requests.filter { $0.url!.path.hasPrefix("/api/family/") }.allSatisfy { $0.value(forHTTPHeaderField: "X-Time-Zone") == nil })
    }

    @Test("[RF-SAU-TREINO-019] C04 the defaults are asked for the owner of the workout (GetTrainingDefaults v1)")
    func trainingDefaults() async throws {
        let (gw, t) = gateway(Self.routes())
        #expect(try await gw.trainingDefaults(memberId: World.m) == TrainingDefaults(sets: 4, reps: 10, durationSeconds: 45, restSeconds: 120))
        let url = try #require(t.requests.last?.url)
        #expect(url.path.hasSuffix("/api/health/v1/queries/GetTrainingDefaults"))
        let items = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems ?? []
        #expect(items.map { "\($0.name)=\($0.value ?? "")" } == ["familyId=f-1", "memberId=\(World.m)"])
    }

    @Test("[RF-SAU-EXERCICIO-003] C05 a family exercise by time with a stopwatch, read from the service, enters with 1 × 20 min and not 3 × 60 s",
          arguments: [("stopwatch", [1_200]), ("countdown", [60, 60, 60])])
    func timerModeSetsTheTarget(mode: String, seconds: [Int]) async throws {
        var routes = Self.routes(existingWorkout: "w-1")
        routes["/SearchExercises"] = #"{"items":[{"exerciseId":"fam-9","origin":"family","name":"Corrida na areia","primaryMuscles":[],"equipment":"other","logType":"duration","timerMode":"\#(mode)","lastUsedAt":null}],"nextToken":null}"#
        // A second one that the service does not have any more: only the workout says how its time is counted.
        routes["/GetExercise"] = nil
        routes["/GetWorkout"] = #"{"workoutId":"w-1","memberId":"m-guilherme","name":"A","estimatedMinutes":10,"estimatedMinutesSource":"calculated","exercises":[{"exerciseId":"fam-8","sets":[{"reps":null,"durationSeconds":60,"loadKg":null}],"restSeconds":90,"supersetGroup":null,"note":null,"exerciseName":"Pular corda","logType":"duration","equipment":"other","timerMode":"\#(mode)"}],"copiedFrom":null,"updatedAt":"2026-12-08T10:00:00Z"}"#
        let (gw, _) = gateway(routes)
        let listed = try #require(try await gw.exercises().first { $0.id == "fam-9" })
        let inWorkout = try #require(try await gw.workouts(memberId: "m-guilherme").first?.items.first?.exercise)
        for e in [listed, inWorkout] {
            #expect(WorkoutRules.newItem(id: "a", exercise: e).sets.map(\.durationSeconds) == seconds)
            #expect(WorkoutRules.newSessionItem(id: "a", exercise: e).sets.map(\.durationSeconds) == seconds)
        }
    }

    @Test("[RF-SAU-EXECUCAO-008] C07 the version of the workout comes from GetWorkout, and an older service does not say it (DIV-2349)")
    func workoutVersion() async throws {
        var routes = Self.routes(existingWorkout: "w-1")
        let (older, _) = gateway(routes)
        #expect(try await older.workouts(memberId: "m-guilherme").first?.version == nil)
        routes["/GetWorkout"] = routes["/GetWorkout"]?.replacingOccurrences(of: #""copiedFrom":null"#, with: #""copiedFrom":null,"version":7"#)
        let (newer, _) = gateway(routes)
        #expect(try await newer.workouts(memberId: "m-guilherme").first?.version == 7)
    }

    @Test("[RF-SAU-EXECUCAO-008] C07 the version of a changed workout comes in the answer of UpdateWorkout, once GetWorkout has said one (DIV-2349)",
          arguments: [true, false])
    func changedWorkoutVersion(newService: Bool) async throws {
        var routes = Self.routes(existingWorkout: "w-1")
        routes["/UpdateWorkout"] = #"{"commandId":"c","status":"completed","aggregateId":"w-1","versions":[{"aggregateId":"plan/w-1","version":2},{"aggregateId":"workout/w-1","version":8}]}"#
        if newService { routes["/GetWorkout"] = routes["/GetWorkout"]?.replacingOccurrences(of: #""copiedFrom":null"#, with: #""copiedFrom":null,"version":7"#) }
        let (gw, _) = gateway(routes)
        let item = WorkoutRules.newItem(id: "a", exercise: ex("plank"))
        let saved = try await gw.saveWorkout(Workout(id: "w-1", memberId: "m-guilherme", name: "A", items: [item]))
        // The commands of the service of before answer versions too, and it refuses `workoutVersion`.
        #expect(saved == SavedWorkout(id: "w-1", version: newService ? 8 : nil))
    }

    @Test("B4 by default the header is TimeZone.current")
    func timeZoneDefault() async throws {
        let t = RoutedTransport(Self.routes())
        let gw = HTTPWorkoutsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t, middlewares: [IdempotencyKeyMiddleware()]))
        _ = try await gw.exercises()
        let health = try #require(t.requests.first { $0.url!.path.hasPrefix("/api/health/") })
        #expect(health.value(forHTTPHeaderField: "X-Time-Zone") == TimeZone.current.identifier)
    }
}
