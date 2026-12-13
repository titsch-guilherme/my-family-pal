import Foundation
import Testing
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

// Cenários Gherkin da capacidade `objetivos` (RF-SAU-OBJETIVO-001 a -007) no iOS, com a família dos protótipos no
// serviço em memória. As regras vêm do domínio; o que o serviço recusa vem do `FakeGoalsGateway`.

private let g = FakeGoalsGateway.self

@Suite struct RfSauObjetivo004Tests {
    @Test("[RF-SAU-OBJETIVO-004] C01 Alterar alvo") func changeTarget() async throws {
        let w = World()
        let data = try await w.load()
        let goal = try #require(data.goal(g.weightGoal))
        try await w.useCases.updateGoal(data, goal, GoalChange(targetValue: 80, deadline: .some(nil), title: "Chegar a 80 kg"))
        let after = try await w.goal(g.weightGoal)
        #expect(after.targetValue == 80 && after.deadline == nil && after.title == "Chegar a 80 kg")
        #expect(after.percentComplete == 77)
        #expect(after.remaining == 1.4)
        #expect(after.initialValue == 86)
        let same = await thrown { try await w.useCases.updateGoal(data, goal, GoalChange(targetValue: 86)) }
        #expect(same == .targetEqualsInitial)
    }

    @Test("[RF-SAU-OBJETIVO-004] C02 Tipo e unidade") func typeAndUnit() async throws {
        let w = World()
        let data = try await w.load()
        let goal = try #require(data.goal(g.weightGoal))
        // A alteração só leva alvo, prazo, título e estado: tipo, medida, unidade e valor inicial ficam.
        try await w.useCases.updateGoal(data, goal, GoalChange(targetValue: 79))
        let after = try await w.goal(g.weightGoal)
        #expect(after.type == .bodyWeight && after.measure == .bodyWeight && after.unit == "kg" && after.initialValue == 86)
    }
}
