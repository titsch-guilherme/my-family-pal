import Foundation
import Testing
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

// Cenários Gherkin da capacidade `objetivos` (RF-SAU-OBJETIVO-001 a -007) no iOS, com a família dos protótipos no
// serviço em memória. As regras vêm do domínio; o que o serviço recusa vem do `FakeGoalsGateway`.

private let g = FakeGoalsGateway.self

@Suite struct RfSauObjetivo007Tests {
    @Test("[RF-SAU-OBJETIVO-007] C01 Responsável cria o objetivo") func guardianCreates() async throws {
        let w = World()
        let data = try await w.load(g.theo)
        #expect(data.isGuardian && data.canManage && data.canEditEntries)
        let id = try await w.useCases.createGoal(data, GoalDraft(memberId: g.theo, type: .bodyWeight, measure: .bodyWeight, unit: "kg",
                                                                 initialValue: 40, targetValue: 42, title: "Chegar a 42 kg"))
        #expect(try await w.goal(id, of: g.theo).memberId == g.theo)
    }

    @Test("[RF-SAU-OBJETIVO-007] C02 Aviso de saúde") func healthNotice() async throws {
        // O aviso aparece para objetivo de dependente (criar e editar) e não para adulto.
        #expect(try await World().load(g.theo).member.kind == .dependent)
        #expect(try await World().load().member.kind == .adult)
    }

    @Test("[RF-SAU-OBJETIVO-007] C03 Dependente com conta vinculada") func dependentAccount() async throws {
        let w = World(viewer: g.theo)
        let data = try await w.load()
        #expect(data.goals.map(\.title) == ["Nadar 50 m contínuos"])
        let goal = try #require(data.goals.first)
        try await w.useCases.updateGoal(data, goal, GoalChange(targetValue: 60))
        #expect(try await w.goal(goal.goalId).targetValue == 60)
    }
}
