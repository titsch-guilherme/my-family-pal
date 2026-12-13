import Foundation
import Testing
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

// Cenários Gherkin da capacidade `objetivos` (RF-SAU-OBJETIVO-001 a -007) no iOS, com a família dos protótipos no
// serviço em memória. As regras vêm do domínio; o que o serviço recusa vem do `FakeGoalsGateway`.

private let g = FakeGoalsGateway.self

@Suite struct RfSauObjetivo002Tests {
    @Test("[RF-SAU-OBJETIVO-002] C01 Objetivo de peso") func weight() async throws {
        let w = World(seed: .waistWithoutGoal)
        let data = try await w.load(g.marina)
        let id = try await w.useCases.createGoal(data, GoalDraft(memberId: g.marina, type: .bodyWeight, measure: .bodyWeight, unit: "kg",
                                                                 initialValue: 70, targetValue: 65, deadline: Day(2027, 6, 30), title: "Chegar a 65 kg"))
        let after = try await w.load(g.marina)
        let goal = try #require(after.goal(id))
        #expect(goal.direction == .decrease)
        #expect(goal.percentComplete == 0)
        #expect(goal.status == .active)
        // O valor inicial vira o primeiro registro.
        let first = try #require(after.history(of: goal).first)
        #expect(first.value == 70 && first.isGoalInitial && first.date == World.today)
    }

    @Test("[RF-SAU-OBJETIVO-002] C02 Medida corporal") func bodyMeasure() async throws {
        let w = World(seed: .waistWithoutGoal)
        let data = try await w.load()
        let waist = MeasureKey.catalog("circumference-waist")
        // O app sugere o último registro como valor de partida e mostra os anteriores no histórico.
        #expect(ProgressRules.current(data.history(of: waist))?.value == 90.5)
        let id = try await w.useCases.createGoal(data, GoalDraft(memberId: g.guilherme, type: .bodyMeasure, measure: waist, unit: "cm",
                                                                 initialValue: 90.5, targetValue: 88, deadline: Day(2027, 2, 28), title: "Cintura em 88 cm"))
        let after = try await w.load()
        let goal = try #require(after.goal(id))
        #expect(goal.unit == "cm" && goal.direction == .decrease)
        #expect(after.history(of: goal).count == 4)
        #expect(MeasureCatalog.bundled.measure("circumference-waist")?.unit == "cm")
    }

    @Test("[RF-SAU-OBJETIVO-002] C03 Desempenho") func performance() async throws {
        let w = World()
        let data = try await w.load()
        let id = try await w.useCases.createGoal(data, GoalDraft(memberId: g.guilherme, type: .performance, measure: .performance("  Correr   5 km "),
                                                                 unit: "min", initialValue: 32, targetValue: 28, title: "Correr 5 km em 28 min"))
        let goal = try await w.goal(id)
        #expect(goal.measure == .performance("Correr 5 km"))
        #expect(goal.direction == .decrease && goal.deadline == nil)
    }

    @Test("[RF-SAU-OBJETIVO-002] C04 Alvo igual ao valor atual") func targetEqualsInitial() async throws {
        let w = World()
        let data = try await w.load()
        let error = await thrown {
            _ = try await w.useCases.createGoal(data, GoalDraft(memberId: g.guilherme, type: .bodyWeight, measure: .bodyWeight, unit: "kg",
                                                                initialValue: 81.4, targetValue: 81.4, title: "Manter 81,4 kg"))
        }
        #expect(error == .targetEqualsInitial)
        #expect(try await w.load().goals.count == data.goals.count)
    }

    @Test("[RF-SAU-OBJETIVO-002] C05 Dependente com conta vinculada") func objetivo002DependentOwn() async throws {
        let w = World(viewer: g.theo)
        let data = try await w.load()
        #expect(data.member.memberId == g.theo && data.isOwnDependent && data.canManage)
        #expect(data.members.map(\.memberId) == [g.theo])
        let id = try await w.useCases.createGoal(data, GoalDraft(memberId: g.theo, type: .performance, measure: .performance("Nado contínuo"),
                                                                 unit: "m", initialValue: 35, targetValue: 100, title: "Nadar 100 m"))
        #expect(try await w.goal(id).memberId == g.theo)
        // Mas não cria para outro membro.
        let other = await thrown {
            _ = try await w.gateway.createGoal(g.familyId, GoalDraft(memberId: g.guilherme, type: .bodyWeight, measure: .bodyWeight, unit: "kg",
                                                                    initialValue: 80, targetValue: 78, title: "Chegar a 78 kg"))
        }
        #expect(other == .forbidden)
    }
}
