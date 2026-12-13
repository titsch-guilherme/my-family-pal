import Foundation
import Testing
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

// Cenários Gherkin da capacidade `objetivos` (RF-SAU-OBJETIVO-001 a -007) no iOS, com a família dos protótipos no
// serviço em memória. As regras vêm do domínio; o que o serviço recusa vem do `FakeGoalsGateway`.

private let g = FakeGoalsGateway.self

@Suite struct RfSauObjetivo006Tests {
    @Test("[RF-SAU-OBJETIVO-006] C01 Objetivo sem registros além do inicial") func simple() async throws {
        let w = World()
        let data = try await w.load()
        let id = try await w.useCases.createGoal(data, GoalDraft(memberId: g.guilherme, type: .bodyMeasure, measure: .catalog("circumference-hips"),
                                                                 unit: "cm", initialValue: 100, targetValue: 96, title: "Quadril em 96 cm"))
        let goal = try await w.goal(id)
        #expect(!GoalRules.needsReinforcedDeleteConfirmation(goal))
        try await w.useCases.deleteGoal(try await w.load(), goal)
        let after = try await w.load()
        #expect(after.goal(id) == nil)
        #expect(after.history(of: .catalog("circumference-hips")).isEmpty)
    }

    @Test("[RF-SAU-OBJETIVO-006] C02 Objetivo com histórico") func reinforced() async throws {
        let w = World()
        let data = try await w.load()
        let goal = try #require(data.goal(g.weightGoal))
        #expect(goal.entryCount == 10)
        #expect(GoalRules.needsReinforcedDeleteConfirmation(goal))
        try await w.useCases.deleteGoal(data, goal)
        let after = try await w.load()
        #expect(after.goal(g.weightGoal) == nil)
        #expect(!after.history(of: .bodyWeight).contains { $0.date >= Day(2026, 10, 6) })
    }
}
