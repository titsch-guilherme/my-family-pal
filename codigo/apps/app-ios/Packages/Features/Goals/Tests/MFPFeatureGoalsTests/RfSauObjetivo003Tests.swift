import Foundation
import Testing
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

// Cenários Gherkin da capacidade `objetivos` (RF-SAU-OBJETIVO-001 a -007) no iOS, com a família dos protótipos no
// serviço em memória. As regras vêm do domínio; o que o serviço recusa vem do `FakeGoalsGateway`.

private let g = FakeGoalsGateway.self

@Suite struct RfSauObjetivo003Tests {
    @Test("[RF-SAU-OBJETIVO-003] C01 Andamento") func progress() {
        #expect(GoalRules.percent(initial: 86, current: 82, target: 78) == 50)
        #expect(GoalRules.remaining(initial: 86, current: 82, target: 78) == 4)
        #expect(GoalRules.percent(initial: 25, current: 35, target: 50) == 40)
        #expect(GoalRules.remaining(initial: 25, current: 35, target: 50) == 15)
    }

    @Test("[RF-SAU-OBJETIVO-003] C02 Alvo ultrapassado") func overshoot() {
        #expect(GoalRules.percent(initial: 86, current: 77.5, target: 78) == 100)
        #expect(GoalRules.remaining(initial: 86, current: 77.5, target: 78) == 0)
        #expect(GoalRules.reached(initial: 86, current: 77.5, target: 78))
        // Para o outro lado, não fica negativo.
        #expect(GoalRules.percent(initial: 86, current: 87, target: 78) == 0)
    }

    @Test("[RF-SAU-OBJETIVO-003] C03 Prazo") func deadline() async throws {
        let goal = try await World().goal(g.weightGoal)
        #expect(GoalRules.daysLeft(try #require(goal.deadline), today: World.today) == 113)
        #expect(GoalRules.daysLeft(Day(2026, 12, 1), today: World.today) < 0)
    }
}
