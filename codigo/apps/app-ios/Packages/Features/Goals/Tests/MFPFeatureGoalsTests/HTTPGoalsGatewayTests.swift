import Foundation
import MFPContracts
import MFPNetworking
import MFPTesting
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
        private var _requests: [URLRequest] = []
        init(_ routes: [String: String]) { self.routes = routes }
        var requests: [URLRequest] { lock.withLock { _requests } }
        var paths: [String] { requests.map { $0.url!.path } }
        /// Body of the last request to a path ending in `suffix`.
        func body(_ suffix: String) -> Data? { requests.last { $0.url!.path.hasSuffix(suffix) }?.httpBody }
        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            let path = request.url!.path
            lock.withLock { _requests.append(request) }
            let body = routes.first { path.hasSuffix($0.key) }?.value
            let response = HTTPURLResponse(url: request.url!, statusCode: body == nil ? 404 : 200, httpVersion: nil,
                                           headerFields: ["Content-Type": "application/json"])!
            return (Data((body ?? "{}").utf8), response)
        }
    }

    private func gateway(_ routes: [String: String], timeZone: String = "America/Sao_Paulo") -> (HTTPGoalsGateway, RoutedTransport) {
        let t = RoutedTransport(routes)
        // A bare client (no middlewares): the gateway itself adds X-Time-Zone.
        return (HTTPGoalsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t),
                                 timeZone: { TimeZone(identifier: timeZone)! }), t)
    }

    /// The first call of `lost` arrives at the service and its answer does not come back.
    final class LosingTransport: HTTPTransport, @unchecked Sendable {
        private let inner: RoutedTransport
        private let lock = NSLock()
        private var lost: String?
        init(_ lost: String, _ routes: [String: String]) { self.lost = lost; inner = RoutedTransport(routes) }
        func requests(_ command: String) -> [URLRequest] { inner.requests.filter { $0.url!.lastPathComponent == command } }
        func keys(_ command: String) -> [String?] { requests(command).map { $0.value(forHTTPHeaderField: "Idempotency-Key") } }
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

    private func losing(_ command: String, _ answer: String) -> (HTTPGoalsGateway, LosingTransport) {
        let t = LosingTransport(command, ["/\(command)": answer, "/UpdateHealthProfile": #"{"commandId":"c","status":"completed"}"#])
        return (HTTPGoalsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t, middlewares: [IdempotencyKeyMiddleware()])), t)
    }

    private func expectKept(_ keys: [String?]) {
        #expect(keys.count == 3 && keys.first != .some(nil))
        guard keys.count == 3 else { return }
        #expect(keys[0] == keys[1])
        #expect(keys[2] != keys[1], "answered, the same again is another one")
    }

    @Test("[RF-SAU-OBJETIVO-002] O objetivo sem resposta vai de novo com a mesma chave (DIV-2156)")
    func goalKeepsItsKey() async throws {
        let (gw, t) = losing("CreateGoal", #"{"commandId":"c-1","status":"completed","aggregateId":"goal-9","result":{"goalId":"goal-9","initialEntryId":"e-1","status":"active"}}"#)
        let draft = GoalDraft(memberId: "m-1", type: .bodyWeight, measure: .bodyWeight, unit: "kg", initialValue: 85.4, targetValue: 78, deadline: nil, title: "Chegar a 78 kg")
        await #expect(throws: GoalsError.self) { _ = try await gw.createGoal("f-1", draft) }
        for _ in 0..<2 { _ = try await gw.createGoal("f-1", draft) }
        expectKept(t.keys("CreateGoal"))
    }

    @Test("[RF-SAU-PROGRESSO-001] O registro sem resposta vai de novo com a mesma chave (DIV-2156)")
    func entryKeepsItsKey() async throws {
        let (gw, t) = losing("RecordProgress", #"{"commandId":"c-2","status":"completed","aggregateId":"entry-7","result":{"entryId":"entry-7","goalIds":[],"reachedGoalIds":[],"suggestCreateGoal":false}}"#)
        let draft = EntryDraft(memberId: "m-1", measure: .bodyWeight, unit: "kg", value: 80.9, date: Day(2026, 12, 8), note: "")
        await #expect(throws: GoalsError.self) { _ = try await gw.recordProgress("f-1", draft) }
        for _ in 0..<2 { _ = try await gw.recordProgress("f-1", draft) }
        expectKept(t.keys("RecordProgress"))
    }

    @Test("[RF-SAU-PROGRESSO-003] Depois de editar o registro, o valor original de novo é outro registro (DIV-2156)")
    func editedEntryIsNotSentAgain() async throws {
        let t = LosingTransport("RecordProgress", [
            "/RecordProgress": #"{"commandId":"c-2","status":"completed","aggregateId":"entry-7","result":{"entryId":"entry-7","goalIds":[],"reachedGoalIds":[],"suggestCreateGoal":false}}"#,
            "/UpdateProgressEntry": #"{"commandId":"c-4","status":"completed","aggregateId":"entry-7","result":{"reachedGoalIds":[]}}"#])
        let gw = HTTPGoalsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t, middlewares: [IdempotencyKeyMiddleware()]))
        let draft = EntryDraft(memberId: "m-1", measure: .bodyWeight, unit: "kg", value: 80.9, date: Day(2026, 12, 8), note: "")
        await #expect(throws: GoalsError.self) { _ = try await gw.recordProgress("f-1", draft) }
        _ = try await gw.updateEntry("f-1", entryId: "entry-7", value: 81.5, date: Day(2026, 12, 8), note: "")
        _ = try await gw.recordProgress("f-1", draft)
        let keys = t.keys("RecordProgress")
        #expect(keys.count == 2 && keys[0] != keys[1])
    }

    @Test("[RF-SAU-PROGRESSO-007] A avaliação sem resposta vai de novo com a mesma chave e o mesmo id, mesmo gravando o perfil antes (DIV-2156)")
    func assessmentKeepsItsKey() async throws {
        let (gw, t) = losing("RecordBodyAssessment", #"{"commandId":"c-3","status":"completed","result":{"entryIds":["e-1"],"estimatedBodyFatPercent":null,"reachedGoalIds":[],"missingProfile":[]}}"#)
        let draft = Self.skinfolds()
        let profile = HealthProfileChange(sex: .some(.male))
        try await gw.updateHealthProfile("f-1", memberId: "m-1", profile)
        await #expect(throws: GoalsError.self) { _ = try await gw.recordAssessment("f-1", draft) }
        try await gw.updateHealthProfile("f-1", memberId: "m-1", profile)
        _ = try await gw.recordAssessment("f-1", draft)
        _ = try await gw.recordAssessment("f-1", draft)
        expectKept(t.keys("RecordBodyAssessment"))
        let ids = try t.requests("RecordBodyAssessment").map {
            let body = try #require($0.httpBody)
            return (try JSONSerialization.jsonObject(with: body) as? [String: Any])?["assessmentId"] as? String
        }
        #expect(ids == t.keys("RecordBodyAssessment"))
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
    @MainActor func goalInstants() async throws {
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
    @MainActor func entryInstants() async throws {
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

    // MARK: Health profile (RN-SAU-PROGRESSO-011, DEC-121)

    @Test("[RF-SAU-PROGRESSO-008] C03 GetHealthProfile takes {familyId, memberId} and maps the stored sex and date of birth")
    func getHealthProfile() async throws {
        let (gw, t) = gateway(["/GetHealthProfile": """
            {"memberId":"m-1","sex":"male","birthDate":"1996-03-14","heightCm":178,"activityLevel":null,"restingEnergyKcal":null,
             "updatedAt":"2026-12-08T10:00:00Z"}
            """])
        let p = try await gw.healthProfile("f-1", memberId: "m-1")
        #expect(p.sex == .male && p.birthDate == Day(1996, 3, 14) && p.heightCm == 178 && p.activityLevel == nil && p.restingEnergyKcal == nil)
        let url = try #require(t.requests.first?.url)
        #expect(url.path == "/api/health/v1/queries/GetHealthProfile")
        let items = try #require(URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems)
        #expect(items == [URLQueryItem(name: "familyId", value: "f-1"), URLQueryItem(name: "memberId", value: "m-1")])
        // The params against the query contract (additionalProperties: false, required).
        let contract = try ContractSchema.load("health", "queries", "GetHealthProfile")
        let params = try #require((contract["properties"] as? [String: Any])?["params"] as? [String: Any])
        let json = try JSONSerialization.data(withJSONObject: Dictionary(uniqueKeysWithValues: items.map { ($0.name, $0.value ?? "") }))
        #expect(ContractSchema.violations(of: json, against: params).isEmpty)
    }

    @Test("[RF-SAU-PROGRESSO-008] C02 GetHealthProfile with nothing informed maps to an empty profile")
    func getEmptyHealthProfile() async throws {
        let (gw, _) = gateway(["/GetHealthProfile": """
            {"memberId":"m-1","sex":null,"birthDate":null,"heightCm":null,"activityLevel":null,"restingEnergyKcal":null,"updatedAt":null}
            """])
        #expect(try await gw.healthProfile("f-1", memberId: "m-1") == HealthProfile(memberId: "m-1"))
    }

    @Test("[RF-SAU-PROGRESSO-008] C04 a dependent's profile is a 422 dependent-no-health-profile")
    func dependentProfileError() {
        let p = ProblemDetails(title: "Unprocessable", status: 422, code: "dependent-no-health-profile")
        #expect(HTTPGoalsGateway.domainError(.problem(p)) == GoalsError.dependentNoHealthProfile)
        let adult = ProblemDetails(title: "Unprocessable", status: 422, code: "estimate-adult-only")
        #expect(HTTPGoalsGateway.domainError(.problem(adult)) == GoalsError.estimateAdultOnly)
    }

    @Test("[RF-SAU-PROGRESSO-008] C03 UpdateHealthProfile: absent field unchanged, null clears")
    func updateHealthProfileBody() async throws {
        let (gw, t) = gateway(["/UpdateHealthProfile": #"{"commandId":"c-9","status":"completed"}"#])
        try await gw.updateHealthProfile("f-1", memberId: "m-1", HealthProfileChange(sex: .some(.female), birthDate: .some(nil)))
        let body = try #require(t.body("/UpdateHealthProfile"))
        let json = try #require(try JSONSerialization.jsonObject(with: body) as? [String: Any])
        #expect(json["memberId"] as? String == "m-1" && json["sex"] as? String == "female" && json["birthDate"] is NSNull)
        #expect(Set(json.keys) == ["familyId", "memberId", "sex", "birthDate"])
    }

    @Test("[RF-SAU-PROGRESSO-008] C02 RecordBodyAssessment sends estimateInputs {sex, birthDate}, never ageYears")
    func estimateInputsBirthDate() async throws {
        let (gw, t) = gateway(["/RecordBodyAssessment": """
            {"commandId":"c-3","status":"completed","aggregateId":"a-1","result":{"entryIds":["e-1","e-2","e-3","e-4"],"estimatedBodyFatPercent":14.9,"reachedGoalIds":[],"missingProfile":[]}}
            """])
        _ = try await gw.recordAssessment("f-1", Self.skinfolds(sex: .male, birthDate: Day(1996, 3, 14)))
        let first = try #require(t.body("/RecordBodyAssessment"))
        let json = try #require(try JSONSerialization.jsonObject(with: first) as? [String: Any])
        let inputs = try #require(json["estimateInputs"] as? [String: Any])
        #expect(inputs["sex"] as? String == "male" && inputs["birthDate"] as? String == "1996-03-14" && inputs["ageYears"] == nil)
        // Only one of the two: no estimateInputs (the contract requires the pair).
        _ = try await gw.recordAssessment("f-1", Self.skinfolds(sex: .male))
        let secondBody = try #require(t.body("/RecordBodyAssessment"))
        let second = try #require(try JSONSerialization.jsonObject(with: secondBody) as? [String: Any])
        #expect(second["estimateInputs"] == nil)
    }

    @Test("[RF-SAU-PROGRESSO-008] C02 the result says which profile fields were missing (missingProfile)")
    func missingProfileResult() async throws {
        let (gw, _) = gateway(["/RecordBodyAssessment": """
            {"commandId":"c-3","status":"completed","aggregateId":"a-1","result":{"entryIds":["e-1","e-2","e-3"],"estimatedBodyFatPercent":null,"reachedGoalIds":[],"missingProfile":["sex","birthDate"]}}
            """])
        let a = try await gw.recordAssessment("f-1", Self.skinfolds())
        #expect(a.estimatedBodyFat == nil && a.missingProfile == ["sex", "birthDate"])
    }

    // MARK: X-Time-Zone (DEC-120)

    @Test("B3 every health call carries X-Time-Zone with the device IANA zone; family calls don't")
    func timeZoneHeader() async throws {
        let (gw, t) = gateway(Self.allRoutes, timeZone: "Asia/Tokyo")
        try await Self.callEverything(gw)
        let health = t.requests.filter { $0.url!.path.hasPrefix("/api/health/") }
        #expect(health.count >= 12)
        #expect(health.allSatisfy { $0.value(forHTTPHeaderField: "X-Time-Zone") == "Asia/Tokyo" })
        #expect(t.requests.filter { $0.url!.path.hasPrefix("/api/family/") }.allSatisfy { $0.value(forHTTPHeaderField: "X-Time-Zone") == nil })
    }

    @Test("B3 by default the header is TimeZone.current")
    func timeZoneDefault() async throws {
        let t = RoutedTransport(["/ListGoals": #"{"items":[]}"#])
        let gw = HTTPGoalsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t))
        _ = try await gw.listGoals("f-1", memberId: "m-1")
        #expect(t.requests.first?.value(forHTTPHeaderField: "X-Time-Zone") == TimeZone.current.identifier)
    }

    // MARK: Contract test (PR 68 review, strategy 1)

    @Test("B5 B10 every command body the gateway sends conforms to codigo/contratos/health/commands (required, additionalProperties, enums)")
    func commandBodiesMatchContracts() async throws {
        let (gw, t) = gateway(Self.allRoutes)
        try await Self.callEverything(gw)
        var checked: Set<String> = []
        for request in t.requests where request.url!.path.contains("/api/health/v1/commands/") {
            let name = request.url!.lastPathComponent
            let schema = try Self.commandSchema(name)
            let body = try #require(request.httpBody)
            let violations = ContractSchema.violations(of: body, against: schema)
            #expect(violations.isEmpty, "\(name): \(violations)")
            checked.insert(name)
        }
        #expect(checked == ["CreateGoal", "UpdateGoal", "DeleteGoal", "RecordProgress", "UpdateProgressEntry", "DeleteProgressEntry",
                            "RecordBodyAssessment", "DeleteBodyAssessment", "UpdateHealthProfile"])
    }

    @Test("B5 B10 the contract check catches what the service refuses")
    func contractCheckCatchesBadBodies() throws {
        let schema = try Self.commandSchema("RecordBodyAssessment")
        let base = #""familyId":"f","memberId":"m","assessmentId":"a","date":"2026-12-08","measures":[{"measureId":"skinfold-chest","value":12}]"#
        // B5: a free assessment with "custom" instead of null.
        #expect(!ContractSchema.violations(of: Data("{\(base),\"protocolId\":\"custom\"}".utf8), against: schema).isEmpty)
        // B10: the old ageYears (and a decimal age) is not accepted any more.
        let old = "{\(base),\"protocolId\":\"jackson-pollock-3-male\",\"estimateInputs\":{\"sex\":\"male\",\"ageYears\":35.5}}"
        #expect(!ContractSchema.violations(of: Data(old.utf8), against: schema).isEmpty)
        #expect(ContractSchema.violations(of: Data("{\(base),\"protocolId\":null}".utf8), against: schema).isEmpty)
    }

    // MARK: Helpers

    static func skinfolds(sex: Sex? = nil, birthDate: Day? = nil) -> AssessmentDraft {
        AssessmentDraft(memberId: "m-1", protocolId: MeasureCatalog.jp3Male, date: Day(2026, 12, 8),
                        values: ["skinfold-chest": 12, "skinfold-abdominal": 22.5, "skinfold-thigh": 15], sex: sex, birthDate: birthDate)
    }

    static let allRoutes: [String: String] = [
        "/GetMyContext": #"{"userId":"u-1","displayName":"G","family":{"familyId":"f-1","name":"F","memberId":"m-1","kind":"adult","role":"member"},"guardianOf":[]}"#,
        "/ListFamilyMembers": #"{"items":[{"memberId":"m-1","displayName":"G","kind":"adult","status":"active"}],"nextToken":null}"#,
        "/ListGoals": #"{"items":[]}"#,
        "/GetProgressHistory": #"{"items":[],"targetValue":null}"#,
        "/ListBodyAssessments": #"{"items":[]}"#,
        "/GetHealthProfile": #"{"memberId":"m-1","sex":null,"birthDate":null,"heightCm":null,"activityLevel":null,"restingEnergyKcal":null,"updatedAt":null}"#,
        "/CreateGoal": #"{"commandId":"c","status":"completed","aggregateId":"g-1","result":{"goalId":"g-1","initialEntryId":"e-0","status":"active"}}"#,
        "/UpdateGoal": #"{"commandId":"c","status":"completed","aggregateId":"g-1","result":{"status":"active","targetReached":false}}"#,
        "/DeleteGoal": #"{"commandId":"c","status":"completed"}"#,
        "/RecordProgress": #"{"commandId":"c","status":"completed","aggregateId":"e-1","result":{"entryId":"e-1","goalIds":[],"reachedGoalIds":[],"suggestCreateGoal":true}}"#,
        "/UpdateProgressEntry": #"{"commandId":"c","status":"completed","result":{"reachedGoalIds":[]}}"#,
        "/DeleteProgressEntry": #"{"commandId":"c","status":"completed"}"#,
        "/RecordBodyAssessment": #"{"commandId":"c","status":"completed","aggregateId":"a-1","result":{"entryIds":["e-1"],"estimatedBodyFatPercent":null,"reachedGoalIds":[]}}"#,
        "/DeleteBodyAssessment": #"{"commandId":"c","status":"completed"}"#,
        "/UpdateHealthProfile": #"{"commandId":"c","status":"completed"}"#,
    ]

    /// Calls every query and command of the gateway, with the variants that matter to the contract.
    static func callEverything(_ gw: HTTPGoalsGateway) async throws {
        _ = try await gw.viewer()
        _ = try await gw.members("f-1")
        _ = try await gw.listGoals("f-1", memberId: "m-1")
        _ = try await gw.progressHistory("f-1", memberId: "m-1")
        _ = try await gw.assessments("f-1", memberId: "m-1")
        _ = try await gw.healthProfile("f-1", memberId: "m-1")
        _ = try await gw.createGoal("f-1", GoalDraft(memberId: "m-1", type: .bodyWeight, measure: .bodyWeight, unit: "kg", initialValue: 85.4,
                                                     targetValue: 78, deadline: Day(2027, 3, 31), title: "Chegar a 78 kg"))
        _ = try await gw.createGoal("f-1", GoalDraft(memberId: "m-1", type: .performance, measure: .performance("Supino"), unit: "kg",
                                                     initialValue: 60, targetValue: 80, deadline: nil, title: "Supino com 80 kg"))
        _ = try await gw.updateGoal("f-1", goalId: "g-1", GoalChange(targetValue: 77, title: "Chegar a 77 kg"))
        _ = try await gw.updateGoal("f-1", goalId: "g-1", GoalChange(deadline: .some(nil), status: .archived))
        try await gw.deleteGoal("f-1", goalId: "g-1")
        _ = try await gw.recordProgress("f-1", EntryDraft(memberId: "m-1", measure: .bodyWeight, unit: "kg", value: 80.9, date: Day(2026, 12, 8), note: "ok"))
        _ = try await gw.updateEntry("f-1", entryId: "e-1", value: 80.5, date: Day(2026, 12, 8), note: "")
        try await gw.deleteEntry("f-1", entryId: "e-1")
        _ = try await gw.recordAssessment("f-1", skinfolds(sex: .female, birthDate: Day(1990, 1, 31)))
        _ = try await gw.recordAssessment("f-1", AssessmentDraft(memberId: "m-1", protocolId: nil, date: Day(2026, 12, 8),
                                                                 values: ["body-weight": 81.4, "circumference-waist": 90.5]))
        try await gw.deleteAssessment("f-1", assessmentId: "a-1")
        try await gw.updateHealthProfile("f-1", memberId: "m-1", HealthProfileChange(sex: .some(.male), birthDate: .some(Day(1996, 3, 14)),
                                                                                     heightCm: .some(nil), restingEnergyKcal: .some(1800)))
    }

    /// The command's JSON Schema from `codigo/contratos/health/commands` (DEC-121 contracts, commit 53c49ab8).
    static func commandSchema(_ name: String) throws -> [String: Any] { try ContractSchema.load("health", "commands", name) }

}
