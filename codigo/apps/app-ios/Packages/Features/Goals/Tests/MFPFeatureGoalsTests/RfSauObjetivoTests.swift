import Foundation
import Testing
@testable import MFPFeatureGoals

// Cenários Gherkin da capacidade `objetivos` (RF-SAU-OBJETIVO-001 a -007) no iOS, com a família dos protótipos no
// serviço em memória. As regras vêm do domínio; o que o serviço recusa vem do `FakeGoalsGateway`.

private let g = FakeGoalsGateway.self

@Suite struct RfSauObjetivo001Tests {
    @Test("[RF-SAU-OBJETIVO-001] C01 Lista") func list() async throws {
        let data = try await World().load()
        let active = data.goals(.active)
        #expect(active.map(\.title) == ["Chegar a 78 kg", "Nadar 1.500 m em 30 min", "Reduzir a cintura para 86 cm", "Nadar 2 km contínuos"])
        let weight = try #require(data.goal(g.weightGoal))
        #expect(weight.currentValue == 81.4)
        #expect(weight.percentComplete == 58)
        #expect(weight.remaining == 3.4)
        #expect(weight.deadline == Day(2027, 3, 31))
        #expect(data.goals(.completed).map(\.title) == ["Chegar a 82 kg"])
        #expect(data.goals(.archived).map(\.title) == ["Supino com 80 kg"])
    }

    @Test("[RF-SAU-OBJETIVO-001] C02 Sem objetivos") func empty() async throws {
        let data = try await World().load(g.marina)
        #expect(data.goals.isEmpty)
        #expect(data.canManage)
    }

    @Test("[RF-SAU-OBJETIVO-001] C03 Outro adulto") func otherAdult() async throws {
        let w = World(viewer: g.marina)
        let data = try await w.load(g.guilherme)
        #expect(data.goals(.active).count == 4)
        #expect(data.canManage)
        // Marina não é responsável pelo Theo: não vê os dele.
        #expect(data.members.map(\.memberId) == [g.marina, g.guilherme])
        #expect(await thrown { _ = try await w.load(g.theo) } == .forbidden)
    }
}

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

    @Test("[RF-SAU-OBJETIVO-002] C05 Dependente com conta vinculada") func dependentOwn() async throws {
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

@Suite struct RfSauObjetivo005Tests {
    @Test("[RF-SAU-OBJETIVO-005] C01 Alvo atingido") func reached() async throws {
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
