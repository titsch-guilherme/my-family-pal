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

@Suite struct RfSauProgresso007Tests {
    private func skinfolds3(_ chest: Double = 12.0, _ abd: Double = 22.5, _ thigh: Double = 15.0) -> AssessmentDraft {
        AssessmentDraft(memberId: g.guilherme, protocolId: MeasureCatalog.jp3Male, date: World.today,
                        values: ["skinfold-chest": chest, "skinfold-abdominal": abd, "skinfold-thigh": thigh], sex: .male, birthDate: Day(1996, 3, 14))
    }

    @Test("[RF-SAU-PROGRESSO-007] C01 Avaliação de 3 dobras") func threeSkinfolds() async throws {
        let w = World(seed: .waistWithoutGoal)
        let a = try await w.useCases.recordAssessment(try await w.load(), skinfolds3())
        #expect(a.entryIds.count == 4 && a.estimatedBodyFat == 14.9)
        let entries = try await w.load().entries.filter { $0.assessmentId == a.assessmentId }
        #expect(Set(entries.map(\.measure)) == [.catalog("skinfold-chest"), .catalog("skinfold-abdominal"), .catalog("skinfold-thigh"), .bodyFat])
        #expect(entries.allSatisfy { $0.date == World.today })
    }

    @Test("[RF-SAU-PROGRESSO-007] C02 7 dobras") func sevenSkinfolds() async throws {
        let w = World()
        let ids = try #require(MeasureCatalog.bundled.protocol(MeasureCatalog.jp7)).measures
        #expect(ids.count == 7)
        let draft = AssessmentDraft(memberId: g.guilherme, protocolId: MeasureCatalog.jp7, date: World.today,
                                    values: Dictionary(uniqueKeysWithValues: ids.map { ($0, 10.0) }), sex: .male, birthDate: Day(1996, 3, 14))
        let a = try await w.useCases.recordAssessment(try await w.load(), draft)
        #expect(a.entryIds.count == 8)
        #expect(a.estimatedBodyFat == BodyFat.estimate(protocolId: MeasureCatalog.jp7, sex: .male, age: 30, sum: 70))
    }

    @Test("[RF-SAU-PROGRESSO-007] C03 Circunferências") func circumferences() async throws {
        let w = World()
        let p = try #require(MeasureCatalog.bundled.protocol(MeasureCatalog.circumferencesFull))
        #expect(p.measures.count == 16)
        let draft = AssessmentDraft(memberId: g.guilherme, protocolId: p.id, date: World.today,
                                    values: Dictionary(uniqueKeysWithValues: p.measures.map { ($0, 40.0) }))
        let a = try await w.useCases.recordAssessment(try await w.load(), draft)
        // Sem estimativa de gordura fora das dobras.
        #expect(a.entryIds.count == 16 && a.estimatedBodyFat == nil)
    }

    @Test("[RF-SAU-PROGRESSO-007] C04 Protocolo incompleto") func incomplete() async throws {
        var draft = skinfolds3()
        draft.values["skinfold-thigh"] = nil
        let issues = AssessmentRules.issues(draft, catalog: .bundled, today: World.today)
        #expect(issues == [.missing("skinfold-thigh")])
        let w = World()
        #expect(await thrown { _ = try await w.useCases.recordAssessment(try await w.load(), draft) }?.kind == .validation)
        // Salvar como avaliação livre (sem protocolo) é aceito.
        draft.protocolId = nil
        #expect(AssessmentRules.issues(draft, catalog: .bundled, today: World.today).isEmpty)
        #expect(try await w.useCases.recordAssessment(try await w.load(), draft).estimatedBodyFat == nil)
    }

    @Test("[RF-SAU-PROGRESSO-007] C05 Medida fora do limite") func outOfRange() async throws {
        let issues = AssessmentRules.issues(skinfolds3(12, 95, 15), catalog: .bundled, today: World.today)
        #expect(issues == [.outOfRange("skinfold-abdominal", 2...80)])
        let circ = AssessmentDraft(memberId: g.guilherme, protocolId: nil, date: World.today, values: ["circumference-waist": 300])
        #expect(AssessmentRules.issues(circ, catalog: .bundled, today: World.today) == [.outOfRange("circumference-waist", 10...250)])
    }

    @Test("[RF-SAU-PROGRESSO-007] C06 Conta para os objetivos") func countsForGoals() async throws {
        let w = World()
        let draft = AssessmentDraft(memberId: g.guilherme, protocolId: nil, date: World.today, values: ["circumference-waist": 89.5])
        _ = try await w.useCases.recordAssessment(try await w.load(), draft)
        let goal = try await w.goal(g.waistGoal)
        #expect(goal.currentValue == 89.5 && abs(goal.remaining - 3.5) < 0.001)
    }
}
