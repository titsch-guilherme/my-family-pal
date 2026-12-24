import Foundation
import MFPNetworking
import MFPStorage
import MFPTesting
import Testing
@testable import MFPFeatureHome
@testable import MFPFeatureHomeFakes

/// The Home over HTTP: the two summaries with the contract's own shapes, and every page of the members.
@Suite struct HTTPHomeGatewayTests {
    /// Answers each query by its name, one body per call, and keeps the requests.
    private final class Routes: HTTPTransport, @unchecked Sendable {
        private let lock = NSLock()
        private var bodies: [String: [String]]
        private var _requests: [URLRequest] = []
        init(_ bodies: [String: [String]]) { self.bodies = bodies }
        var requests: [URLRequest] { lock.withLock { _requests } }
        func query(_ i: Int) -> [String: String] {
            let items = URLComponents(url: requests[i].url!, resolvingAgainstBaseURL: false)?.queryItems ?? []
            return Dictionary(uniqueKeysWithValues: items.map { ($0.name, $0.value ?? "") })
        }
        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            let name = request.url!.lastPathComponent
            let body: String? = lock.withLock {
                _requests.append(request)
                guard var left = bodies[name], !left.isEmpty else { return nil }
                let next = left.removeFirst(); bodies[name] = left
                return next
            }
            return (Data((body ?? "{}").utf8), HTTPURLResponse(url: request.url!, statusCode: body == nil ? 404 : 200, httpVersion: nil,
                                                               headerFields: ["Content-Type": "application/json"])!)
        }
    }

    private func gateway(_ bodies: [String: [String]]) -> (HTTPHomeGateway, Routes) {
        let t = Routes(bodies)
        return (HTTPHomeGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t)), t)
    }

    /// The sample answer is one the contract allows.
    private func conforms(_ body: String, _ service: String, _ query: String, at: SourceLocation = #_sourceLocation) throws {
        let schema = try ContractSchema.load(service, "queries", query)
        let result = try #require((schema["properties"] as? [String: Any])?["result"] as? [String: Any])
        #expect(ContractSchema.violations(of: Data(body.utf8), against: result) == [], sourceLocation: at)
    }

    private let period = SummaryPeriod(today: LocalDate(2026, 12, 8))

    @Test("[RF-INI-PAINEL-002] o resumo de Alimentação pelo contrato")
    func nutrition() async throws {
        let body = """
        {"date":"2026-12-08","from":"2026-09-08","members":[{"memberId":"M-1",
          "today":{"consumedKcal":1240.5,"targetKcal":null,"carbs":{"consumedG":120.5,"targetG":210},"protein":{"consumedG":80,"targetG":null},"fat":{"consumedG":40,"targetG":70}},
          "days":[{"date":"2026-12-08","plannedMeals":["breakfast","dinner"],"loggedMeals":["breakfast"],"mealsComplete":false}]}],
         "setup":{"adultsWithTargets":1,"adults":2,"recipesReady":4,"recipesRequired":7,"everHadMenu":true,"loggedAnyMeal":false}}
        """
        try conforms(body, "nutrition", "GetHomeNutritionSummary")
        let (gw, t) = gateway(["GetHomeNutritionSummary": [body]])
        let s = try await gw.nutritionSummary(familyId: "F-1", period: period)
        #expect(t.query(0) == ["familyId": "F-1", "date": "2026-12-08", "from": "2026-09-08"])
        #expect(s.date == LocalDate(2026, 12, 8))
        #expect(s.members.first?.today.consumedKcal == 1240.5)
        #expect(s.members.first?.today.targetKcal == nil)
        #expect(s.members.first?.today.carbs.targetG == 210)
        #expect(s.members.first?.days.first?.plannedMeals == [.breakfast, .dinner])
        #expect(s.setup.recipesReady == 4)
    }

    @Test("[RF-INI-PAINEL-004] o resumo de Saúde pelo contrato, em cada situação do treino")
    func health() async throws {
        for (raw, state) in [("no_plan", WorkoutState.noPlan), ("rest", .rest), ("scheduled", .scheduled), ("in_progress", .inProgress), ("done", .done)] {
            let body = """
            {"date":"2026-12-08","from":"2026-09-08","members":[{"memberId":"M-1",
              "today":{"state":"\(raw)","workoutId":null,"workoutName":null,"time":"18:00","sessionId":null},
              "days":[{"date":"2026-12-08","sessions":1,"workoutRequired":true,"workoutComplete":true}],"topGoal":null,"activeGoals":0}],
             "setup":{"workouts":2,"hasPlan":true,"everHadGoal":false,"hasProgress":false}}
            """
            try conforms(body, "health", "GetHomeHealthSummary")
            let s = try await gateway(["GetHomeHealthSummary": [body]]).0.healthSummary(familyId: "F-1", period: period)
            #expect(s.members.first?.today.state == state)
            #expect(s.members.first?.days.first?.workoutComplete == true)
        }
    }

    @Test("[RF-INI-PAINEL-010] os membros vêm de todas as páginas")
    func members() async throws {
        func page(_ id: String, next: String) -> String {
            #"{"items":[{"memberId":"\#(id)","displayName":"Ana","kind":"adult","role":"member","status":"active"}],"nextToken":\#(next)}"#
        }
        let (gw, t) = gateway(["ListFamilyMembers": [page("M-1", next: #""t-2""#), page("M-2", next: "null")]])
        #expect(try await gw.members(familyId: "F-1").map(\.memberId) == ["M-1", "M-2"])
        #expect(t.requests.count == 2)
        #expect(t.query(1)["nextToken"] == "t-2")
    }

    @Test("[RF-INI-RESUMO-007] C03 o que o aparelho guarda volta igual, e sair da conta apaga")
    func snapshot() async throws {
        let cache = InMemoryCacheStore(), store = DeviceHomeStore(cache: cache), panel = FakePanel()
        #expect(await store.snapshot() == nil)
        let kept = HomeSnapshot(context: HomeContext(displayName: "Guilherme", familyId: "F-1", memberId: "M-1", isAdmin: true), members: panel.members,
                                menus: panel.menu.map { [$0] }, nutrition: panel.nutrition(period), health: panel.health(period),
                                invites: [FailedInvite(inviteId: "I-1", invitedName: "Ana", targetMemberId: "M-2")], earlierDays: 3,
                                savedAt: Date(timeIntervalSince1970: 1_796_731_200))
        await store.keep(kept)
        #expect(await store.snapshot() == kept)
        await cache.removeAll()
        #expect(await store.snapshot() == nil)
    }
}
