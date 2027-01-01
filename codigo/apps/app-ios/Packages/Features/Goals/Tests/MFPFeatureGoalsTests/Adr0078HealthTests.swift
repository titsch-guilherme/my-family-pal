import Foundation
import MFPContracts
import MFPNetworking
import Testing
@testable import MFPFeatureGoals

/// ADR-0078, DEC-900 (DIV-241, DIV-243, DIV-245): the screens of Objetivos and Medidas read again right after a command,
/// and the read waits for what the command wrote instead of showing what the projection had before it.
@Suite @MainActor struct Adr0078HealthTests {
    /// servico-saude with a projection that only copies the last command after `lag` reads that wait for it.
    actor Service: HTTPTransport {
        /// `versions` of every health read, in order.
        private(set) var asked: [String] = []
        private var goals: [String], entries: [String]
        private var pending: (goals: [String], entries: [String])?
        private var lag = 0
        /// How many reads of the goals come before this service knows who joined the family.
        private var refusals: Int

        static let goal = #"{"goalId":"g-1","memberId":"m-1","type":"body_weight","measureId":"body-weight","unit":"kg","title":"Chegar a 78 kg","initialValue":86,"targetValue":78,"currentValue":86,"status":"active","entryCount":1,"createdAt":"2026-12-19T10:00:00Z"}"#
        static func entry(_ id: String, _ value: Double, initial: Bool = false) -> String {
            #"{"entryId":"\#(id)","date":"2026-12-19","value":\#(value),"unit":"kg","measureId":"body-weight","source":"manual","isGoalInitial":\#(initial),"createdBy":"m-1","createdAt":"2026-12-19T1\#(id.suffix(1)):00:00Z"}"#
        }

        init(goals: [String], entries: [String], refusals: Int = 0) { self.goals = goals; self.entries = entries; self.refusals = refusals }

        nonisolated func useCases() -> GoalsUseCases {
            let client = APIClient(baseURL: URL(string: "https://api.example.test")!, transport: self, written: ReadYourWrites(wait: { _ in }))
            return GoalsUseCases(gateway: HTTPGoalsGateway(client: client, now: { Date(timeIntervalSince1970: 1_797_681_600) }))
        }

        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            let name = request.url!.lastPathComponent
            func answer(_ body: String, _ status: Int = 200) -> (Data, HTTPURLResponse) {
                (Data(body.utf8), HTTPURLResponse(url: request.url!, statusCode: status, httpVersion: nil,
                                                  headerFields: ["Content-Type": status == 200 ? "application/json" : "application/problem+json"])!)
            }
            func accepted(_ versions: String, _ result: String = "{}") -> (Data, HTTPURLResponse) {
                answer(#"{"commandId":"c-1","status":"completed","versions":[\#(versions)],"result":\#(result)}"#)
            }
            switch name {
            case "GetMyContext":
                return answer(#"{"userId":"u-1","displayName":"G","family":{"familyId":"f-1","memberId":"m-1","kind":"adult","name":"F","role":"admin"},"guardianOf":[]}"#)
            case "ListFamilyMembers":
                return answer(#"{"items":[{"memberId":"m-1","displayName":"Guilherme","kind":"adult","role":"admin","status":"active"}]}"#)
            case "DeleteGoal":
                pending = ([], []); lag = 2
                return accepted(#"{"aggregateId":"goal/g-1","version":2},{"aggregateId":"entry/e-1","version":2}"#)
            case "RecordProgress":
                pending = (goals, entries + [Self.entry("e-2", 84)]); lag = 2
                return accepted(#"{"aggregateId":"entry/e-2","version":1}"#, #"{"entryId":"e-2","goalIds":[],"suggestCreateGoal":true}"#)
            default: break
            }
            let versions = URLComponents(url: request.url!, resolvingAgainstBaseURL: false)?.queryItems?.first { $0.name == "versions" }?.value
            asked.append(versions ?? "")
            if name == "ListGoals", refusals > 0 {
                refusals -= 1
                return answer(#"{"type":"https://my-family-pal.com/errors/not-a-family-member","title":"Forbidden","status":403,"code":"not-a-family-member"}"#, 403)
            }
            if versions != nil, let next = pending {
                if lag > 0 {
                    lag -= 1
                    return answer(#"{"type":"https://my-family-pal.com/errors/projection-behind","title":"Conflict","status":409,"code":"projection-behind"}"#, 409)
                }
                (goals, entries) = next
                pending = nil
            }
            switch name {
            case "ListGoals": return answer(#"{"items":[\#(goals.joined(separator: ","))]}"#)
            case "GetProgressHistory": return answer(#"{"items":[\#(entries.joined(separator: ","))]}"#)
            default: return answer(#"{"items":[]}"#)
            }
        }
    }

    @Test("[RF-SAU-OBJETIVO-006] C01 DIV-245: o objetivo excluído some da lista assim que o comando termina")
    func deletedGoalLeaves() async throws {
        let service = Service(goals: [Service.goal], entries: [Service.entry("e-1", 86, initial: true)])
        let model = GoalsListModel(useCases: service.useCases(), session: GoalsSession())
        await model.refresh()
        let goal = try #require(model.goals.first)
        #expect(await model.delete(goal))
        #expect(model.goals.isEmpty)
        #expect(await service.asked.contains("goal/g-1:2,entry/e-1:2"))
    }

    @Test("[RF-APP-DADOS-006] C04 DIV-2761: depois de um convite aceito no Safari, Objetivos espera a Saúde saber da família")
    func justJoinedTheFamily() async throws {
        let service = Service(goals: [Service.goal], entries: [], refusals: 2)
        let model = GoalsListModel(useCases: service.useCases(), session: GoalsSession())
        await model.refresh()
        #expect(model.goals.count == 1)
    }

    @Test("[RF-SAU-PROGRESSO-005] C01 DIV-241: o registro aparece na página da medida assim que é salvo")
    func entryShows() async throws {
        let service = Service(goals: [], entries: [])
        let model = ProgressModel(useCases: service.useCases(), session: GoalsSession(), subject: .measure(.bodyWeight))
        await model.refresh()
        #expect(!model.suggestsGoal)
        model.openNew()
        model.form?.valueText = "84"
        #expect(await model.saveForm())
        #expect(model.history.map(\.value) == [84])
        #expect(model.suggestsGoal)
        #expect(await service.asked.contains("entry/e-2:1"))
    }

    @Test("[RF-SAU-OBJETIVO-003] C01 DIV-243, DIV-245: o detalhe do objetivo mostra o andamento logo depois do registro")
    func goalMoves() async throws {
        let service = Service(goals: [Service.goal], entries: [Service.entry("e-1", 86, initial: true)])
        let model = ProgressModel(useCases: service.useCases(), session: GoalsSession(), subject: .goal("g-1"))
        await model.refresh()
        model.openNew()
        model.form?.valueText = "84"
        #expect(await model.saveForm())
        #expect(model.goal?.currentValue == 84)
        #expect(model.goal?.percentComplete == 25)
        #expect(model.history.count == 2)
    }

    @Test("[RF-SAU-PROGRESSO-005] C02 DIV-241: criar o objetivo a partir da medida já traz o último registro como valor de partida")
    func startsAtTheLatest() async throws {
        let service = Service(goals: [], entries: [Service.entry("e-1", 80)])
        // As GoalsRootView opens it from "Criar objetivo de peso": straight on the values, before the data is read.
        let form = GoalFormModel(useCases: service.useCases(), session: GoalsSession())
        form.type = .bodyWeight
        form.step = .values
        await form.refresh()
        #expect(form.initialText == "80,0")
        // A value the person cleared or typed is not filled again by the next read.
        form.initialText = ""
        await form.refresh()
        #expect(form.initialText.isEmpty)
    }
}
