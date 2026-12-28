import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

/// RF-SAU-TREINO-017 and -018: taking a workout out of the plan, and the plans screen (TRE-09 to TRE-12).
@MainActor @Suite(.serialized) struct PlansTests {
    init() {
        T.portuguese = true
        Fmt.timeZone = FakeWorkoutsGateway.calendar.timeZone
    }

    private func training(_ w: World, member: String = World.g) async -> TrainingModel {
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: member))
        await m.refresh()
        return m
    }

    private func plans(_ w: World, member: String = World.g) async -> PlansModel {
        await w.gateway.seedSavedPlans()
        let t = await training(w, member: member)
        t.flow.push(.plans)
        let m = PlansModel(training: t)
        await m.refresh()
        return m
    }

    private func saved(_ m: PlansModel, _ id: String) throws -> PlanSummary { try #require(m.state.value?.saved.first { $0.id == id }) }
    private func texts(_ v: some View) throws -> [String] { try v.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() } }

    @Test("[RF-SAU-TREINO-017] C01 Tirar do plano por estrutura")
    func outOfCycle() async throws {
        let w = await World()
        let m = await training(w)
        m.tab = .day(2)
        m.askRemoveFromPlan()
        #expect(m.sheet == .removeFromPlan(position: 2))
        await m.removeFromPlan(position: 2)
        #expect(await w.gateway.planOf(World.g)?.cycle.map(\.workoutId) == ["w-push1", "w-pull1", nil, "w-push2", "w-pull2", "w-legs2", nil])
        #expect(m.data?.others.map(\.id) == ["w-legs1"])
        #expect(m.flow.flash == .removedFromPlan(workout: "Pernas 1") && m.tab == .overview)
        let shown = try texts(TrainingView(model: m, sectionNav: AnyView(EmptyView())))
        // With a plan, the free workouts are only on "Planos de treino" (RF-SAU-TREINO-003 C08, DIV-2440).
        #expect(!shown.contains("Pernas 1") && !shown.contains("Treinos livres") && shown.contains("Empurrar 1"))
    }

    @Test("[RF-SAU-TREINO-017] C02 Tirar do plano semanal")
    func outOfWeek() async throws {
        let w = await World()
        let m = await training(w, member: World.m)
        m.tab = .day(2)
        m.askRemoveFromPlan()
        await m.removeFromPlan(position: 2)
        #expect(await w.gateway.planOf(World.m).map(PlanRules.weeklyWorkoutIds) == ["w-marina-a", "w-marina-c"])
        #expect(await w.gateway.workout("w-marina-b") != nil)
    }

    @Test("[RF-SAU-TREINO-017] C03 Último treino do ciclo")
    func lastWorkout() async throws {
        let w = await World()
        var plan = try #require(await w.gateway.planOf(World.g))
        plan.model = .cycle([.workout("w-push1"), .rest])
        plan.lastDonePosition = nil
        try await w.gateway.savePlan(plan)
        let m = await training(w)
        m.tab = .day(0)
        m.askRemoveFromPlan()
        #expect(m.sheet == .planNeedsWorkout)
        #expect(await w.gateway.planOf(World.g)?.cycle.count == 2)
        await m.archivePlan()
        #expect(await w.gateway.planOf(World.g) == nil)
        #expect(try texts(TrainingView(model: m, sectionNav: AnyView(EmptyView()))).contains("Empurrar 1"))
    }

    @Test("[RF-SAU-TREINO-017] C04 O próximo continua certo")
    func nextStaysRight() {
        func last(_ last: Int?, removing: Int) -> Int? {
            let p = WorkoutPlan(id: "p", memberId: "m", name: "P", model: .cycle([.workout("a"), .workout("b"), .workout("c"), .rest]), lastDonePosition: last)
            return PlanRules.removingDay(removing, from: p)?.lastDonePosition
        }
        #expect(last(1, removing: 0) == 0, "the last done moves with its workout")
        #expect(last(1, removing: 2) == 1)
        #expect(last(1, removing: 1) == 0, "the removed one was the last done: the one before")
        #expect(last(0, removing: 0) == 2, "the first one: the end of the cycle")
        #expect(last(nil, removing: 0) == nil)
        #expect(PlanRules.removingDay(0, from: WorkoutPlan(id: "p", memberId: "m", name: "P", model: .cycle([.workout("a"), .rest]))) == nil)
    }

    @Test("[RF-SAU-TREINO-018] C01 Tela de planos de treino")
    func screen() async throws {
        let w = await World()
        let m = await plans(w)
        let shelf = try #require(m.state.value)
        #expect(shelf.active?.name == "Empurrar, puxar e pernas" && shelf.saved.map(\.name) == ["Força em 5 dias", "Corpo todo 3 vezes"])
        #expect(shelf.free.first?.name == "Mobilidade de quadril")
        // The list items break the meta after the dot, with a no-break space before it.
        let shown = try texts(PlansView(model: m, onBack: {})).map { $0.replacingOccurrences(of: "\u{00A0}", with: " ") }
        #expect(shown.contains("Por estrutura · Ciclo de 8 dias · 6 treinos, 2 folgas"))
        #expect(shown.contains { $0.hasPrefix("Você · Por estrutura · Ciclo de 6 dias · 5 treinos, 1 folga · guardado em 2 de nov") })
        #expect(shown.contains { $0.hasPrefix("Marina · Por dia da semana · 3 treinos · guardado em 20 de set") })
        #expect(shown.contains("5 exercícios · cerca de 20 min · há 9 dias"))
    }

    @Test("[RF-SAU-TREINO-018] C02 Arquivar o plano ativo")
    func archive() async throws {
        let w = await World()
        let m = await plans(w)
        await m.archive(try #require(m.state.value?.active))
        #expect(await w.gateway.planOf(World.g) == nil)
        #expect(m.training.flow.screen == .plan && m.training.flow.flash == .archived(plan: "Empurrar, puxar e pernas"))
        let shown = try texts(TrainingView(model: m.training, sectionNav: AnyView(EmptyView())))
        for text in ["Sem plano de treino", "Criar plano de treino", "Escolher plano de treino", "Empurrar 1"] { #expect(shown.contains(text), "\(text)") }
    }

    @Test("[RF-SAU-TREINO-018] C03 Escolher um plano guardado próprio")
    func chooseOwn() async throws {
        let w = await World()
        let m = await plans(w)
        let plan = try saved(m, FakeWorkoutsGateway.strengthPlan)
        #expect(m.own(plan))
        await m.choose(plan)
        #expect(await w.gateway.planOf(World.g)?.id == FakeWorkoutsGateway.strengthPlan)
        #expect(await w.gateway.savedPlans.map(\.plan.name).contains("Empurrar, puxar e pernas"))
        #expect(m.training.flow.screen == .plan && m.training.data?.plan?.name == "Força em 5 dias")
    }

    @Test("[RF-SAU-TREINO-018] C04 Escolher o plano guardado de outra pessoa")
    func chooseOther() async throws {
        let w = await World()
        let m = await plans(w)
        let plan = try saved(m, FakeWorkoutsGateway.wholeBodyPlan)
        #expect(!m.own(plan), "not theirs: a copy, and no deletion")
        await m.choose(plan)
        let mine = try #require(await w.gateway.planOf(World.g))
        #expect(mine.name == "Corpo todo 3 vezes" && mine.id != plan.id)
        #expect(await w.gateway.savedPlans.contains { $0.plan.id == plan.id }, "the original does not change")
        for id in PlanRules.weeklyWorkoutIds(mine) { #expect(await w.workout(id).memberId == World.g) }
    }

    @Test("[RF-SAU-TREINO-018] C05 Excluir um plano guardado")
    func delete() async throws {
        let w = await World()
        let m = await plans(w)
        await m.delete(try saved(m, FakeWorkoutsGateway.strengthPlan))
        #expect(m.state.value?.saved.map(\.id) == [FakeWorkoutsGateway.wholeBodyPlan])
        #expect(await w.gateway.workout("w-f-1") != nil)
        #expect(m.state.value?.free.contains { $0.name == "Supino e ombros" } == true)
    }

    @Test("[RF-SAU-TREINO-018] C06 Dependente só vê os próprios planos")
    func dependent() async throws {
        let w = await World(viewer: World.lia, withLia: true)
        let m = await plans(w, member: World.lia)
        #expect(m.state.value?.saved.isEmpty == true)
    }

    @Test("[RF-SAU-TREINO-018] Sem rede, o plano fica e a tela avisa")
    func offline() async throws {
        let w = await World()
        let m = await plans(w)
        await w.gateway.setOffline(true)
        await m.archive(try #require(m.state.value?.active))
        #expect(m.notSaved && m.training.flow.screen == .plans)
    }
}
