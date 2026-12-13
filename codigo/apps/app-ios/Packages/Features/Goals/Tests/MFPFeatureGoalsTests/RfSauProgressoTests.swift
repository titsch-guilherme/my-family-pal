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

@Suite struct RfSauProgresso001Tests {
    @Test("[RF-SAU-PROGRESSO-001] C01 Registro válido") func valid() async throws {
        let w = World()
        let result = try await w.useCases.record(try await w.load(), weight(80.9))
        #expect(result.goalIds == [g.weightGoal] && !result.suggestCreateGoal)
        let goal = try await w.goal(g.weightGoal)
        #expect(goal.currentValue == 80.9 && goal.percentComplete == 64 && goal.remaining == 2.9)
        let entry = try #require(try await w.load().history(of: goal).first)
        #expect(entry.entryId == result.entryId && entry.createdBy == g.guilherme)
    }

    @Test("[RF-SAU-PROGRESSO-001] C02 Data futura") func futureDate() async throws {
        let w = World()
        let error = await thrown { _ = try await w.useCases.record(try await w.load(), weight(80.9, Day(2026, 12, 11))) }
        #expect(error == .futureDate)
        #expect(try await w.goal(g.weightGoal).currentValue == 81.4)
    }

    @Test("[RF-SAU-PROGRESSO-001] C03 Valor inválido") func invalidValue() async throws {
        let w = World()
        let data = try await w.load()
        for v in [nil, 0, -1, 80.123, 100_001] as [Double?] {
            #expect(await thrown { _ = try await w.useCases.record(data, weight(v)) } == .invalidValue)
        }
        #expect(await thrown { _ = try await w.useCases.record(data, weight(80, note: String(repeating: "a", count: 201))) }?.kind == .validation)
    }

    @Test("[RF-SAU-PROGRESSO-001] C04 Registro em data anterior") func pastDate() async throws {
        let w = World()
        let data = try await w.load()
        _ = try await w.useCases.record(data, weight(79.0, Day(2026, 11, 30)))
        let after = try await w.load()
        let goal = try #require(after.goal(g.weightGoal))
        // Entra no histórico pela data e não muda o atual (o de 8 dez continua o mais recente).
        #expect(goal.currentValue == 81.4)
        let dates = after.history(of: goal).map(\.date)
        #expect(dates == dates.sorted(by: >))
        #expect(after.history(of: goal).contains { $0.value == 79.0 && $0.date == Day(2026, 11, 30) })
    }

    @Test("[RF-SAU-PROGRESSO-001] C05 Alvo atingido") func reached() async throws {
        let w = World()
        _ = try await w.useCases.record(try await w.load(), weight(77.8))
        let goal = try await w.goal(g.weightGoal)
        // O app oferece concluir; o objetivo continua ativo.
        #expect(goal.targetReached && goal.status == .active && goal.percentComplete == 100 && goal.remaining == 0)
    }
}

@Suite struct RfSauProgresso002Tests {
    @Test("[RF-SAU-PROGRESSO-002] C01 Gráfico") func chart() async throws {
        let data = try await World().load()
        let goal = try #require(data.goal(g.weightGoal))
        let points = ProgressRules.chartPoints(data.history(of: goal), period: .twoMonths, today: data.today)
        #expect(points.map(\.value) == [85.4, 85.1, 84.3, 84.0, 83.2, 82.9, 82.1, 81.6, 81.4])
        #expect(ProgressRules.chartPoints(data.history(of: goal), period: .all, today: data.today).count == 10)
        #expect(ChartPeriod.allCases.count == 4)
    }

    @Test("[RF-SAU-PROGRESSO-002] C02 Lista") func list() async throws {
        let data = try await World().load()
        let goal = try #require(data.goal(g.weightGoal))
        let history = data.history(of: goal)
        #expect(history.count == 10)
        let listed = ProgressRules.listed(history)
        #expect(listed.map(\.value) == [81.4, 81.6, 82.1, 82.9, 86.0])
        #expect(listed[1].createdBy == g.marina)
        #expect(listed[3].note == "depois do feriado")
        #expect(listed.last?.isGoalInitial == true)
    }

    @Test("[RF-SAU-PROGRESSO-002] C03 Poucos dados") func fewData() async throws {
        let data = try await World(seed: .singleEntry).load()
        let goal = try #require(data.goal(g.weightGoal))
        let points = ProgressRules.chartPoints(data.history(of: goal), period: .twoMonths, today: data.today)
        #expect(points.count == 1 && points[0].value == 85.4)
    }
}

@Suite struct RfSauProgresso003Tests {
    @Test("[RF-SAU-PROGRESSO-003] C01 Correção") func correction() async throws {
        let w = World()
        let data = try await w.load()
        let entry = try #require(data.entries.first { $0.entryId == g.marinaEntry })
        try await w.useCases.editEntry(data, entry, value: 81.5, date: Day(2026, 12, 1), note: "corrigido")
        let after = try #require(try await w.load().entries.first { $0.entryId == g.marinaEntry })
        // Guarda o autor e a criação; registra quem corrigiu.
        #expect(after.value == 81.5 && after.note == "corrigido" && after.createdBy == g.marina && after.editedBy == g.guilherme)
        #expect(after.createdAt == entry.createdAt)
        #expect(await thrown { try await w.useCases.editEntry(data, entry, value: 81.5, date: Day(2026, 12, 12), note: "") } == .futureDate)
    }

    @Test("[RF-SAU-PROGRESSO-003] C02 Dependente com conta vinculada") func dependentCannotEdit() async throws {
        let w = World(viewer: g.theo)
        let data = try await w.load()
        #expect(!data.canEditEntries)
        let entry = try #require(data.entries.first)
        #expect(await thrown { try await w.useCases.editEntry(data, entry, value: 36, date: entry.date, note: "") } == .forbidden)
        #expect(await thrown { _ = try await w.gateway.updateEntry(g.familyId, entryId: entry.entryId, value: 36, date: entry.date, note: "") } == .forbidden)
    }
}

@Suite struct RfSauProgresso004Tests {
    @Test("[RF-SAU-PROGRESSO-004] C01 Exclusão confirmada") func delete() async throws {
        let w = World()
        let data = try await w.load()
        let entry = try #require(data.entries.first { $0.entryId == g.marinaEntry })
        try await w.useCases.deleteEntry(data, entry)
        let after = try await w.load()
        #expect(!after.entries.contains { $0.entryId == g.marinaEntry })
        #expect(after.goal(g.weightGoal)?.entryCount == 9)
        #expect(after.goal(g.weightGoal)?.currentValue == 81.4)
    }

    @Test("[RF-SAU-PROGRESSO-004] C02 Registro inicial") func initial() async throws {
        let w = World()
        let data = try await w.load()
        let entry = try #require(data.entries.first { $0.entryId == g.initialWeightEntry })
        #expect(!ProgressRules.canDelete(entry))
        #expect(await thrown { try await w.useCases.deleteEntry(data, entry) } == .initialEntry)
        #expect(await thrown { try await w.gateway.deleteEntry(g.familyId, entryId: entry.entryId) } == .initialEntry)
        // Pode corrigir o valor.
        try await w.useCases.editEntry(data, entry, value: 85.9, date: entry.date, note: "")
        #expect(try await w.load().entries.first { $0.entryId == g.initialWeightEntry }?.value == 85.9)
    }
}

@Suite struct RfSauProgresso005Tests {
    @Test("[RF-SAU-PROGRESSO-005] C01 Registro só no histórico") func noGoal() async throws {
        let w = World(seed: .waistWithoutGoal)
        let result = try await w.useCases.record(try await w.load(),
                                                 EntryDraft(memberId: g.guilherme, measure: waist, unit: "cm", value: 90.0, date: World.today))
        #expect(result.goalIds.isEmpty && result.suggestCreateGoal)
        // "Agora não": o registro fica.
        #expect(try await w.load().history(of: waist).first?.value == 90.0)
    }

    @Test("[RF-SAU-PROGRESSO-005] C02 Objetivo criado depois") func goalLater() async throws {
        let w = World(seed: .waistWithoutGoal)
        let data = try await w.load()
        let latest = try #require(ProgressRules.current(data.history(of: waist)))
        let id = try await w.useCases.createGoal(data, GoalDraft(memberId: g.guilherme, type: .bodyMeasure, measure: waist, unit: "cm",
                                                                 initialValue: latest.value, targetValue: 88, title: "Cintura em 88 cm"))
        let after = try await w.load()
        let goal = try #require(after.goal(id))
        #expect(goal.initialValue == 90.5)
        #expect(after.history(of: goal).map(\.value) == [90.5, 90.5, 91.2, 92.0])
    }

    @Test("[RF-SAU-PROGRESSO-005] C03 Com objetivo ativo da mesma medida") func countsForAllGoals() async throws {
        let w = World()
        let data = try await w.load()
        let second = try await w.useCases.createGoal(data, GoalDraft(memberId: g.guilherme, type: .bodyWeight, measure: .bodyWeight, unit: "kg",
                                                                     initialValue: 81.4, targetValue: 80, title: "Chegar a 80 kg"))
        let result = try await w.useCases.record(try await w.load(), weight(80.9))
        #expect(Set(result.goalIds) == [g.weightGoal, second])
        #expect(try await w.goal(second).currentValue == 80.9)
        // O concluído não recebe.
        #expect(try await w.goal(g.completedGoal).currentValue == 81.9)
    }
}

@Suite struct RfSauProgresso006Tests {
    @Test("[RF-SAU-PROGRESSO-006] C01 Responsável registra") func guardian() async throws {
        let w = World()
        let data = try await w.load(g.theo)
        let result = try await w.useCases.record(data, EntryDraft(memberId: g.theo, measure: .performance("Nado contínuo"), unit: "m",
                                                                  value: 40, date: World.today))
        #expect(result.goalIds == [g.theoGoal])
        let entry = try #require(try await w.load(g.theo).entries.first { $0.entryId == result.entryId })
        #expect(entry.createdBy == g.guilherme)
        #expect(try await w.goal(g.theoGoal, of: g.theo).percentComplete == 60)
    }

    @Test("[RF-SAU-PROGRESSO-006] C02 Dependente com conta registra o próprio") func dependentOwn() async throws {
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

    @Test("[RF-SAU-PROGRESSO-006] C04 Adulto sem relação") func unrelatedAdult() async throws {
        let w = World(viewer: g.marina)
        let theo = EntryDraft(memberId: g.theo, measure: .performance("Nado contínuo"), unit: "m", value: 40, date: World.today)
        #expect(await thrown { _ = try await w.gateway.recordProgress(g.familyId, theo) } == .forbidden)
        // Mas registra o de outro adulto (RN-SAU-OBJETIVO-008).
        #expect(try await w.useCases.record(try await w.load(g.guilherme), weight(81.0)).goalIds == [g.weightGoal])
    }
}

@Suite struct RfSauProgresso007Tests {
    private func skinfolds3(_ chest: Double = 12.0, _ abd: Double = 22.5, _ thigh: Double = 15.0) -> AssessmentDraft {
        AssessmentDraft(memberId: g.guilherme, protocolId: MeasureCatalog.jp3Male, date: World.today,
                        values: ["skinfold-chest": chest, "skinfold-abdominal": abd, "skinfold-thigh": thigh], sex: .male, ageYears: 30)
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
                                    values: Dictionary(uniqueKeysWithValues: ids.map { ($0, 10.0) }), sex: .male, ageYears: 30)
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

@Suite struct RfSauProgresso008Tests {
    @Test("[RF-SAU-PROGRESSO-008] C01 Estimativa a partir de 3 dobras") func estimate() {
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

@Suite struct MeasureCatalogTests {
    @Test func bundledCatalogMatchesArtifact() throws {
        var url = URL(fileURLWithPath: #filePath)
        for _ in 0..<8 { url.deleteLastPathComponent() }  // …/codigo
        let artifact = url.deletingLastPathComponent()
            .appending(path: "01-requisitos-funcionais/_artefatos/catalogo-de-medidas/catalogo-de-medidas.json")
        let bundled = try #require(Bundle.module.url(forResource: "catalogo-de-medidas", withExtension: "json"))
        #expect(try Data(contentsOf: bundled) == Data(contentsOf: artifact))
        #expect(MeasureCatalog.bundled.measures.count == 25)
        #expect(MeasureCatalog.bundled.measure("skinfold-chest")?.unit == "mm")
    }
}
