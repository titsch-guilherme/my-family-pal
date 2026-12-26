import Foundation
import Testing
@testable import MFPFeatureWorkouts

/// Exemplos do C03 (estrutura e tamanho do ciclo), fora do @Test para o nome do cenário ficar legível pela auditoria.
private let cycleSizes: [(String, Int)] = [
    ("A B C folga A B C folga", 8), ("A B C D folga A B C D folga", 10), ("A B C D E", 5),
]

@Suite struct RfSauTreino010Tests {
    static let abc: [CycleSlot] = [.workout("A"), .workout("B"), .workout("C"), .rest, .workout("A"), .workout("B"), .workout("C"), .rest]

    @Test("[RF-SAU-TREINO-010] C01 Plano por estrutura com folgas")
    func cycleWithRests() async throws {
        let w = await World()
        let overview = try await w.uc.overview(memberId: nil)
        let plan = try #require(overview.plan)
        #expect(plan.name == "Empurrar, puxar e pernas")
        #expect(PlanRules.counts(plan.cycle) == (8, 6, 2))
        #expect(overview.days.map { $0.workout?.name ?? "Folga" } == ["Empurrar 1", "Puxar 1", "Pernas 1", "Folga", "Empurrar 2", "Puxar 2", "Pernas 2", "Folga"])
        for day in overview.days where !day.isRest {
            #expect(day.workout!.estimatedMinutes > 0 && day.workout!.exerciseCount > 0 && day.workout!.lastSessionAt != nil)
        }
        #expect(overview.next?.workout?.name == "Puxar 1")
        #expect(overview.next?.position == 1)
        #expect(overview.days.last?.isLast == true)
    }

    @Test("[RF-SAU-TREINO-010] C02 Exemplos de estrutura")
    func structures() {
        let ids = ["A": "A", "B": "B", "C": "C"]
        #expect(PlanRules.cycle(from: "A B C folga A B C folga", workouts: ids, restWord: "folga") == Self.abc)
    }

    @Test("[RF-SAU-TREINO-010] C03 ciclo de <tamanho> dias", arguments: cycleSizes)
    func cycleSize(structure: String, size: Int) {
        #expect(PlanRules.cycle(from: structure, workouts: [:], restWord: "folga").count == size)
    }

    @Test("[RF-SAU-TREINO-010] C04 Próximo treino pula a folga")
    func nextSkipsRest() async throws {
        let next = try #require(PlanRules.next(Self.abc, lastDone: 2))
        #expect(next.position == 4)
        #expect(next.suggestedRests == [3])
        // "Iniciar treino" abre o próximo.
        let w = await World()
        var plan = try #require(await w.gateway.planOf(World.g))
        plan.lastDonePosition = 2
        try await w.uc.savePlan(plan, member: w.member(World.g), viewer: w.viewer())
        let overview = try await w.uc.overview(memberId: nil)
        #expect(overview.next?.workout?.name == "Empurrar 2")
        #expect(overview.days[3].isSuggestedRest)
    }

    @Test("[RF-SAU-TREINO-010] C05 Dias livres")
    func freeDays() async throws {
        let w = await World()
        let before = try await w.uc.overview(memberId: nil).next?.position
        w.clock.advance(3 * 86_400)
        #expect(try await w.uc.overview(memberId: nil).next?.position == before)
    }

    @Test("[RF-SAU-TREINO-010] C06 Volta ao início")
    func wrapsAround() throws {
        let next = try #require(PlanRules.next(Self.abc, lastDone: 6))
        #expect(next.position == 0)
        #expect(next.suggestedRests == [7])
        #expect(PlanRules.next(Self.abc, lastDone: nil)?.position == 0)
    }

    @Test("[RF-SAU-TREINO-010] C07 Reordenar o ciclo")
    func reorder() async throws {
        let moved = PlanRules.move(Self.abc, from: 3, to: 1)
        #expect(moved == [.workout("A"), .rest, .workout("B"), .workout("C"), .workout("A"), .workout("B"), .workout("C"), .rest])
        let w = await World()
        let history = try await w.gateway.history(memberId: World.g, exerciseId: "dumbbell-pullover")
        var plan = try #require(await w.gateway.planOf(World.g))
        plan.model = .cycle(PlanRules.move(plan.cycle, from: 3, to: 1))
        try await w.uc.savePlan(plan, member: w.member(World.g), viewer: w.viewer())
        #expect(try await w.gateway.history(memberId: World.g, exerciseId: "dumbbell-pullover") == history)
    }

    @Test("[RF-SAU-TREINO-010] C08 Trocar o modelo do plano")
    func switchModel() async throws {
        let w = await World()
        let plan = try #require(await w.gateway.planOf(World.g))
        let switched = PlanRules.toWeekly(plan)
        #expect(!switched.plan.isCycle)
        #expect(switched.toAssign == ["w-push1", "w-pull1", "w-legs1", "w-push2", "w-pull2", "w-legs2"])
        // A week without any workout is refused; with one it is saved.
        await #expect(throws: WorkoutsError(.validation)) {
            try await w.uc.savePlan(switched.plan, member: w.member(World.g), viewer: w.viewer())
        }
        var assigned = switched.plan
        assigned.model = .weekly(PlanRules.weekly([.mon: switched.toAssign[0]]))
        try await w.uc.savePlan(assigned, member: w.member(World.g), viewer: w.viewer())
        #expect(try await w.gateway.workouts(memberId: World.g).count == 6)
    }
}
