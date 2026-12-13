import Foundation
import MFPNetworking
import Testing
@testable import MFPFeatureGoals

/// Adaptador HTTP com o contrato do servico-saude depois da DEC-050: `ListBodyAssessments`, o `aggregateId` de
/// `CommandAccepted` nos commands que criam, os instantes `createdAt`/`statusChangedAt`/`editedAt` e os `x-result` de
/// UpdateGoal (`{status, targetReached}`), RecordProgress, UpdateProgressEntry e RecordBodyAssessment (`reachedGoalIds`).
@Suite struct HTTPGoalsGatewayTests {
    /// Transporte que responde por caminho (`/api/health/v1/queries/ListGoals` → corpo) e guarda os pedidos.
    final class RoutedTransport: HTTPTransport, @unchecked Sendable {
        private let lock = NSLock()
        private let routes: [String: String]
        private var _paths: [String] = []
        init(_ routes: [String: String]) { self.routes = routes }
        var paths: [String] { lock.withLock { _paths } }
        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            let path = request.url!.path
            lock.withLock { _paths.append(path) }
            let body = routes.first { path.hasSuffix($0.key) }?.value
            let response = HTTPURLResponse(url: request.url!, statusCode: body == nil ? 404 : 200, httpVersion: nil,
                                           headerFields: ["Content-Type": "application/json"])!
            return (Data((body ?? "{}").utf8), response)
        }
    }

    private func gateway(_ routes: [String: String]) -> (HTTPGoalsGateway, RoutedTransport) {
        let t = RoutedTransport(routes)
        return (HTTPGoalsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t)), t)
    }

    @Test("[RF-SAU-PROGRESSO-007] Avaliações pela query ListBodyAssessments, da mais recente para a mais antiga")
    func listBodyAssessments() async throws {
        let (gw, t) = gateway(["/ListBodyAssessments": """
            {"items":[{"assessmentId":"a-2","date":"2026-12-08","protocolId":"jackson-pollock-3-male","measureCount":3,"estimatedBodyFatPercent":14.9},
                      {"assessmentId":"a-1","date":"2026-11-03","protocolId":null,"measureCount":5,"estimatedBodyFatPercent":null}]}
            """])
        let list = try await gw.assessments("f-1", memberId: "m-1")
        #expect(list.map(\.assessmentId) == ["a-2", "a-1"])
        #expect(list[0].protocolId == MeasureCatalog.jp3Male && list[0].measureCount == 3 && list[0].estimatedBodyFat == 14.9)
        #expect(list[0].date == Day(2026, 12, 8))
        #expect(list[1].protocolId == nil && list[1].measureCount == 5 && list[1].estimatedBodyFat == nil)
        // Não remonta as avaliações a partir do histórico.
        #expect(t.paths == ["/api/health/v1/queries/ListBodyAssessments"])
    }

    @Test("[RF-SAU-OBJETIVO-002] CreateGoal devolve o goalId no aggregateId de CommandAccepted")
    func createGoalAggregateId() async throws {
        let (gw, _) = gateway(["/CreateGoal": """
            {"commandId":"c-1","status":"completed","aggregateId":"goal-9","result":{"goalId":"goal-9","initialEntryId":"e-1","status":"active"}}
            """])
        let draft = GoalDraft(memberId: "m-1", type: .bodyWeight, measure: .bodyWeight, unit: "kg", initialValue: 85.4, targetValue: 78,
                              deadline: nil, title: "Chegar a 78 kg")
        #expect(try await gw.createGoal("f-1", draft) == "goal-9")
    }

    @Test("[RF-SAU-PROGRESSO-001] RecordProgress devolve o entryId no aggregateId e o result com os objetivos")
    func recordProgressAggregateId() async throws {
        let (gw, _) = gateway(["/RecordProgress": """
            {"commandId":"c-2","status":"completed","aggregateId":"entry-7","result":{"entryId":"entry-7","goalIds":["goal-1"],"reachedGoalIds":["goal-1"],"suggestCreateGoal":false}}
            """])
        let r = try await gw.recordProgress("f-1", EntryDraft(memberId: "m-1", measure: .bodyWeight, unit: "kg", value: 80.9,
                                                              date: Day(2026, 12, 8), note: ""))
        #expect(r.entryId == "entry-7" && r.goalIds == ["goal-1"] && !r.suggestCreateGoal)
        // x-result: o novo valor atingiu o alvo do objetivo (RN-SAU-OBJETIVO-005).
        #expect(r.reachedGoalIds == ["goal-1"])
    }

    @Test("[RF-SAU-PROGRESSO-007] RecordBodyAssessment devolve o assessmentId no aggregateId")
    func recordAssessmentAggregateId() async throws {
        let (gw, _) = gateway(["/RecordBodyAssessment": """
            {"commandId":"c-3","status":"completed","aggregateId":"assess-4","result":{"entryIds":["e-1","e-2","e-3","e-4"],"estimatedBodyFatPercent":14.9,"reachedGoalIds":["goal-fat"]}}
            """])
        let a = try await gw.recordAssessment("f-1", AssessmentDraft(memberId: "m-1", protocolId: MeasureCatalog.jp3Male, date: Day(2026, 12, 8),
                                                                     values: ["skinfold-chest": 12, "skinfold-abdominal": 22.5, "skinfold-thigh": 15]))
        #expect(a.assessmentId == "assess-4" && a.entryIds.count == 4 && a.estimatedBodyFat == 14.9 && a.measureCount == 3)
        #expect(a.reachedGoalIds == ["goal-fat"])
    }

    @Test("[RF-SAU-OBJETIVO-004] UpdateGoal devolve {status, targetReached} no result")
    func updateGoalResult() async throws {
        let (gw, _) = gateway(["/UpdateGoal": """
            {"commandId":"c-4","status":"completed","aggregateId":"goal-1","result":{"status":"active","targetReached":true}}
            """])
        let r = try await gw.updateGoal("f-1", goalId: "goal-1", GoalChange(targetValue: 82))
        #expect(r == GoalUpdateResult(status: .active, targetReached: true))
    }

    @Test("[RF-SAU-OBJETIVO-004] UpdateGoal sem o result do contrato é erro de rede, não um estado inventado")
    func updateGoalWithoutResult() async throws {
        let (gw, _) = gateway(["/UpdateGoal": #"{"commandId":"c-5","status":"completed"}"#])
        await #expect(throws: GoalsError.self) { try await gw.updateGoal("f-1", goalId: "goal-1", GoalChange(targetValue: 82)) }
    }

    @Test("[RF-SAU-PROGRESSO-003] UpdateProgressEntry devolve os objetivos atingidos (reachedGoalIds)")
    func updateEntryReached() async throws {
        let (gw, _) = gateway(["/UpdateProgressEntry": """
            {"commandId":"c-6","status":"completed","aggregateId":"entry-7","result":{"reachedGoalIds":["goal-1","goal-2"]}}
            """])
        #expect(try await gw.updateEntry("f-1", entryId: "entry-7", value: 77.9, date: Day(2026, 12, 8), note: "") == ["goal-1", "goal-2"])
    }

    @Test("[RF-SAU-OBJETIVO-005] ListGoals traz createdAt e statusChangedAt: \"arquivado em 2 out\" sai do statusChangedAt")
    func goalInstants() async throws {
        let (gw, t) = gateway(["/ListGoals": """
            {"items":[
              {"goalId":"g-1","memberId":"m-1","type":"performance","measureId":null,"performanceName":"Supino","unit":"kg","title":"Supino com 80 kg",
               "initialValue":60,"targetValue":80,"currentValue":70,"direction":"increase","percentComplete":50,"remaining":10,"deadline":null,
               "status":"archived","targetReached":false,"entryCount":3,"createdAt":"2026-08-01T12:00:00Z","statusChangedAt":"2026-10-02T14:30:00.250Z"},
              {"goalId":"g-2","memberId":"m-1","type":"body_weight","measureId":"body-weight","performanceName":null,"unit":"kg","title":"Chegar a 78 kg",
               "initialValue":86,"targetValue":78,"currentValue":81.4,"direction":"decrease","percentComplete":58,"remaining":3.4,"deadline":"2027-03-31",
               "status":"active","targetReached":false,"entryCount":10,"createdAt":"2026-10-06T10:00:00Z","statusChangedAt":"2026-10-06T10:00:00Z"}]}
            """])
        let goals = try await gw.listGoals("f-1", memberId: "m-1")
        let archived = try #require(goals.first { $0.goalId == "g-1" })
        #expect(archived.statusChangedOn == Day(2026, 10, 2) && archived.createdOn == Day(2026, 8, 1))
        let active = try #require(goals.first { $0.goalId == "g-2" })
        // Ativo: sem data de mudança de estado na tela; a criação vem do createdAt, sem buscar o histórico.
        #expect(active.statusChangedOn == nil && active.createdOn == Day(2026, 10, 6))
        #expect(t.paths == ["/api/health/v1/queries/ListGoals"])
        T.portuguese = true
        #expect(T.goalsArchivedOn(GFmt.day(try #require(archived.statusChangedOn))) == "arquivado em 2 out")
    }

    @Test("[RF-SAU-PROGRESSO-003] GetProgressHistory traz createdAt e editedAt: \"Registrado por Marina em 1 dez, 7:42\"")
    func entryInstants() async throws {
        let (gw, _) = gateway(["/GetProgressHistory": """
            {"items":[
              {"entryId":"e-2","measureId":"body-weight","performanceName":null,"value":81.6,"unit":"kg","date":"2026-12-01","source":"manual",
               "assessmentId":null,"isGoalInitial":false,"createdBy":"m-marina","editedBy":"m-g","createdAt":"2026-12-01T07:42:00Z","editedAt":"2026-12-02T09:00:00Z"},
              {"entryId":"e-1","measureId":"body-weight","performanceName":null,"value":82.1,"unit":"kg","date":"2026-12-01","source":"manual",
               "assessmentId":null,"isGoalInitial":false,"createdBy":"m-g","editedBy":null,"createdAt":"2026-12-01T06:10:00Z","editedAt":null}],
             "targetValue":78}
            """])
        let entries = try await gw.progressHistory("f-1", memberId: "m-1")
        let marina = try #require(entries.first { $0.entryId == "e-2" })
        #expect(marina.createdAt == Date(timeIntervalSince1970: 1_796_110_920))
        #expect(marina.editedAt == Date(timeIntervalSince1970: 1_796_202_000))
        #expect(entries.first { $0.entryId == "e-1" }?.editedAt == nil)
        // O instante desempata o mesmo dia (RN-SAU-PROGRESSO-003): o das 7:42 vem antes do das 6:10.
        #expect(ProgressRules.newestFirst(entries).map(\.entryId) == ["e-2", "e-1"])
        T.portuguese = true
        GFmt.timeZone = TimeZone(identifier: "UTC")!
        #expect(T.progressEntryMeta("Marina", GFmt.day(marina.date), GFmt.time(marina.createdAt)) == "Registrado por Marina em 1 dez, 7:42.")
    }
}
