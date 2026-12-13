import Foundation
import Testing
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

// Cenários Gherkin da capacidade `progresso` (RF-SAU-PROGRESSO-001 a -008) no iOS, com a família dos protótipos no
// serviço em memória ("hoje" = 8 dez 2026).

private let g = FakeGoalsGateway.self
private let waist = MeasureKey.catalog("circumference-waist")

private func weight(_ value: Double?, _ date: Day = World.today, note: String = "", member: String = FakeGoalsGateway.guilherme) -> EntryDraft {
    EntryDraft(memberId: member, measure: .bodyWeight, unit: "kg", value: value, date: date, note: note)
}

@Suite struct RfSauProgresso006Tests {
    @Test("[RF-SAU-PROGRESSO-006] C01 Responsável registra") func progresso006Guardian() async throws {
        let w = World()
        let data = try await w.load(g.theo)
        let result = try await w.useCases.record(data, EntryDraft(memberId: g.theo, measure: .performance("Nado contínuo"), unit: "m",
                                                                  value: 40, date: World.today))
        #expect(result.goalIds == [g.theoGoal])
        let entry = try #require(try await w.load(g.theo).entries.first { $0.entryId == result.entryId })
        #expect(entry.createdBy == g.guilherme)
        #expect(try await w.goal(g.theoGoal, of: g.theo).percentComplete == 60)
    }

    @Test("[RF-SAU-PROGRESSO-006] C02 Dependente com conta registra o próprio") func progresso006DependentOwn() async throws {
        let w = World(viewer: g.theo)
        let result = try await w.useCases.record(try await w.load(), EntryDraft(memberId: g.theo, measure: .performance("Nado contínuo"),
                                                                                unit: "m", value: 38, date: World.today))
        #expect(result.goalIds == [g.theoGoal])
        #expect(try await w.load().entries.first { $0.entryId == result.entryId }?.createdBy == g.theo)
    }

    @Test("[RF-SAU-PROGRESSO-006] C03 Dependente não registra de outro") func dependentOther() async throws {
        let w = World(viewer: g.theo)
        #expect(await thrown { _ = try await w.gateway.recordProgress(g.familyId, weight(80)) } == .forbidden)
        #expect(await thrown { _ = try await w.load(g.guilherme) } == .forbidden)
    }

    @Test("[RF-SAU-PROGRESSO-006] C04 Quem não é da família") func unrelatedAdult() async throws {
        let w = World(viewer: g.marina)
        // DIV-015: every active adult of the family is a guardian (Marina logs Theo's); a member outside the family is refused.
        let pedro = EntryDraft(memberId: "pedro", measure: .performance("Nado contínuo"), unit: "m", value: 40, date: World.today)
        #expect(await thrown { _ = try await w.gateway.recordProgress(g.familyId, pedro) } != nil)
        let theo = EntryDraft(memberId: g.theo, measure: .performance("Nado contínuo"), unit: "m", value: 40, date: World.today)
        #expect(try await w.useCases.record(try await w.load(g.theo), theo).goalIds == [g.theoGoal])
        // Mas registra o de outro adulto (RN-SAU-OBJETIVO-008).
        #expect(try await w.useCases.record(try await w.load(g.guilherme), weight(81.0)).goalIds == [g.weightGoal])
    }
}
