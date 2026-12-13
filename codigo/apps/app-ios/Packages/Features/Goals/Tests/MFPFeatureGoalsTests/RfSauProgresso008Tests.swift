import Foundation
import Testing
@testable import MFPFeatureGoals

// Cenários Gherkin da capacidade `progresso` (RF-SAU-PROGRESSO-001 a -008) no iOS, com a família dos protótipos no
// serviço em memória ("hoje" = 8 dez 2026).

private let g = FakeGoalsGateway.self
private let waist = MeasureKey.catalog("circumference-waist")

private func weight(_ value: Double?, _ date: Day = World.today, note: String = "", member: String = FakeGoalsGateway.guilherme) -> EntryDraft {
    EntryDraft(memberId: member, measure: .bodyWeight, unit: "kg", value: value, date: date, note: note)
}

@Suite struct RfSauProgresso008Tests {
    @Test("[RF-SAU-PROGRESSO-008] C01 Estimativa a partir de 3 dobras") func progresso008Estimate() {
        // Homem, 30 anos, soma 49,5 mm: densidade 1,06466 → 14,9% (Siri).
        #expect(BodyFat.estimate(protocolId: MeasureCatalog.jp3Male, sex: .male, age: 30, sum: 49.5) == 14.9)
        let d = BodyFat.density(protocolId: MeasureCatalog.jp3Female, sex: .female, age: 30, sum: 60)!
        #expect(BodyFat.estimate(protocolId: MeasureCatalog.jp3Female, sex: .female, age: 30, sum: 60) == (BodyFat.siri(d) * 10).rounded() / 10)
    }

    @Test("[RF-SAU-PROGRESSO-008] C02 Falta sexo ou idade") func missingInputs() async throws {
        let data = try await World().load()
        var draft = AssessmentDraft(memberId: g.guilherme, protocolId: MeasureCatalog.jp3Male, date: World.today,
                                    values: ["skinfold-chest": 12, "skinfold-abdominal": 22.5, "skinfold-thigh": 15])
        // O perfil de Guilherme não tem sexo nem nascimento: pergunta só para a conta.
        #expect(AssessmentRules.needsEstimateInputs(draft, member: data.member))
        #expect(AssessmentRules.estimate(draft, member: data.member, catalog: .bundled, today: World.today) == nil)
        draft.sex = .male; draft.ageYears = 30
        #expect(!AssessmentRules.needsEstimateInputs(draft, member: data.member))
        #expect(AssessmentRules.estimate(draft, member: data.member, catalog: .bundled, today: World.today) == 14.9)
    }

    @Test("[RF-SAU-PROGRESSO-008] C03 Dependente") func dependent() async throws {
        let w = World()
        let data = try await w.load(g.theo)
        let draft = AssessmentDraft(memberId: g.theo, protocolId: MeasureCatalog.jp3Male, date: World.today,
                                    values: ["skinfold-chest": 6, "skinfold-abdominal": 8, "skinfold-thigh": 9])
        #expect(!AssessmentRules.needsEstimateInputs(draft, member: data.member))
        let a = try await w.useCases.recordAssessment(data, draft)
        #expect(a.estimatedBodyFat == nil && a.entryIds.count == 3)
    }

    @Test("[RF-SAU-PROGRESSO-008] C04 Sempre estimado") func alwaysEstimated() async throws {
        let data = try await World().load()
        let fat = try #require(data.entries.first { $0.measure == .bodyFat })
        #expect(fat.source == .estimatedFromSkinfolds && fat.value == 14.9)
    }
}
