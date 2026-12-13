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
