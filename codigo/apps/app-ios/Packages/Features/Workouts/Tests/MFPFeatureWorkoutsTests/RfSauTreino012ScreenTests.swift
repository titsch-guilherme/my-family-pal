import Foundation
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-TREINO-012 and RF-SAU-TREINO-015, mocked layer (DEC-261, DEC-291): the Treinos screen over the in-memory gateway,
// read and tapped with ViewInspector on the Mac. Dragging itself is in RfSauTreino012DragTests (the gesture does not run in
// the inspector) and in the `treinos-plano-arrastar` capture.
@MainActor @Suite(.serialized) struct RfSauTreino012ScreenTests {
    init() { T.portuguese = true }

    private func day3(_ w: World, actionsOn index: Int? = nil) async -> (TrainingView, TrainingModel) {
        let model = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await model.refresh()
        model.tab = .day(2)
        if let index { model.sheet = .actions(itemId: await w.workout("w-legs1").items[index].id) }
        return (TrainingView(model: model, sectionNav: AnyView(EmptyView())), model)
    }

    private func texts(_ view: some View) throws -> [String] {
        try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }

    private func until(_ done: () async -> Bool) async {
        for _ in 0..<400 where !(await done()) { try? await Task.sleep(for: .milliseconds(5)) }
    }

    @Test("[RF-SAU-TREINO-012] C02 Reordenar sem arrastar (acessibilidade) na tela")
    func moveDownFromTheMenu() async throws {
        let w = await World()
        let before = await w.workout("w-legs1").items.map(\.exercise.id)
        let (view, _) = await day3(w, actionsOn: 1)
        try view.inspect().find(ViewType.Button.self, where: { b in
            b.findAll(ViewType.Text.self).contains { (try? $0.string()) == T.workoutsMoveDown }
        }).tap()
        await until { await w.workout("w-legs1").items.map(\.exercise.id) != before }
        let after = await w.workout("w-legs1").items.map(\.exercise.id)
        #expect(after[1] == before[2])
        #expect(after[2] == before[1])
    }

    /// The card of the plan with another author ("montado por …"), as on the web (PR 801).
    private func planCard(member: String, author: String?) async throws -> String {
        let w = await World()
        var plan = try #require(await w.gateway.planOf(member))
        plan.createdBy = author
        try await w.gateway.savePlan(plan)
        let model = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: member))
        await model.refresh()
        model.tab = .overview
        let all = try texts(TrainingView(model: model, sectionNav: AnyView(EmptyView())))
        return try #require(all.first { $0.hasPrefix(T.workoutsWorkoutPlanByStructure) || $0.hasPrefix(T.workoutsPlanByWeekday) })
    }

    @Test("[RF-SAU-TREINO-010] C01 quem montou o plano por estrutura, na tela")
    func whoBuiltTheCycle() async throws {
        #expect(try await planCard(member: World.t, author: World.g).contains("montado por Guilherme"))
        #expect(try await planCard(member: World.g, author: WorkoutPlan.teamAuthor).contains("montado por Equipe My Family Pal"))
        // The member's own plan, and an author who left the family: no author, and never an id.
        #expect(try await !planCard(member: World.g, author: World.g).contains("montado por"))
        let left = try await planCard(member: World.t, author: "m-saiu")
        #expect(!left.contains("montado por") && !left.contains("m-saiu"))
    }

    @Test("[RF-SAU-TREINO-006] C05 quem montou o plano semanal, na tela")
    func whoBuiltTheWeek() async throws {
        #expect(try await planCard(member: World.m, author: WorkoutPlan.teamAuthor).contains("montado por Equipe My Family Pal"))
        #expect(try await !planCard(member: World.m, author: World.m).contains("montado por"))
    }

    @Test("[RF-SAU-TREINO-006] C02 O próximo treino da semana sem horário mostra só o dia", arguments: Weekday.allCases)
    func nextWithoutTime(_ day: Weekday) async throws {
        let w = await World()
        var plan = try #require(await w.gateway.planOf(World.g))
        plan.model = .weekly(PlanRules.weekly([day: "w-pull1"]))
        try await w.gateway.savePlan(plan)
        let model = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await model.refresh()
        model.tab = .overview
        let all = try texts(TrainingView(model: model, sectionNav: AnyView(EmptyView())))
        let card = try #require(all.first { $0.hasPrefix(T.workoutsPlanByWeekday) })
        #expect(card.hasPrefix("Por dia da semana · 1 treino · próximo: "))
        #expect(card.last?.isLetter == true && !card.contains("às"))
        #expect(!all.contains { $0.contains("  ") })
    }

    @Test("[RF-SAU-TREINO-015] C01 Descanso padrão na tela")
    func defaultRestOnScreen() async throws {
        let w = await World()
        let (view, _) = await day3(w)
        #expect(try texts(view).contains { $0.hasSuffix("descanso padrão 1:30") })
    }

    @Test("[RF-SAU-EXECUCAO-004] C10 O treino mostra o descanso novo dos exercícios")
    func usualRestOnScreen() async throws {
        let w = await World()
        var legs = await w.workout("w-legs1")
        for i in legs.items.indices { legs.items[i].restSeconds = 105 }
        try await w.gateway.saveWorkout(legs)
        let (view, _) = await day3(w)
        #expect(try texts(view).contains { $0.hasSuffix("descanso padrão 1:45") })
        #expect(WorkoutRules.usualRest([]) == WorkoutRules.defaultRestSeconds)
    }

    @Test("[RF-SAU-TREINO-015] C02 Duração estimada na tela")
    func estimateOnScreen() async throws {
        let w = await World()
        let minutes = await w.workout("w-legs1").estimatedMinutes
        let (view, _) = await day3(w)
        #expect(minutes == 62)
        #expect(try texts(view).contains { $0.hasPrefix("Cerca de 1 h 02 · 7 exercícios") })
    }
}
