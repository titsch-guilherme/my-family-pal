import Foundation
import Testing
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

// Cenários Gherkin da capacidade `objetivos` (RF-SAU-OBJETIVO-001 a -007) no iOS, com a família dos protótipos no
// serviço em memória. As regras vêm do domínio; o que o serviço recusa vem do `FakeGoalsGateway`.

private let g = FakeGoalsGateway.self

@Suite struct RfSauObjetivo005Tests {
    @Test("[RF-SAU-OBJETIVO-005] C01 Alvo atingido") func objetivo005Reached() async throws {
        let w = World()
        let data = try await w.load()
        let goal = try #require(data.goal(g.reachedGoal))
        // Atingiu e continua ativo até alguém concluir.
        #expect(goal.targetReached && goal.status == .active && goal.percentComplete == 100)
        try await w.useCases.setStatus(data, goal, .completed)
        let after = try await w.goal(g.reachedGoal)
        #expect(after.status == .completed && after.statusChangedOn == World.today)
    }

    @Test("[RF-SAU-OBJETIVO-005] C02 Arquivar") func archive() async throws {
        let w = World()
        let data = try await w.load()
        let goal = try #require(data.goal(g.weightGoal))
        let entries = data.history(of: goal).count
        try await w.useCases.setStatus(data, goal, .archived)
        let after = try await w.load()
        #expect(after.goal(g.weightGoal)?.status == .archived)
        #expect(!after.goals(.active).contains { $0.goalId == g.weightGoal })
        #expect(after.history(of: goal).count == entries)
    }

    @Test("[RF-SAU-OBJETIVO-005] C03 Reativar") func reactivate() async throws {
        let w = World()
        let data = try await w.load()
        let goal = try #require(data.goal(g.archivedGoal))
        try await w.useCases.setStatus(data, goal, .active)
        let after = try await w.goal(g.archivedGoal)
        #expect(after.status == .active && after.statusChangedOn == nil)
        #expect(!GoalRules.canMove(.completed, to: .archived))
    }
}
