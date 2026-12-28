import Foundation
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// DIV-2181: a command on a workout that fails closes what was open and says so, and nothing changes.
@MainActor @Suite(.serialized) struct FailedCommandsTests {
    init() { T.portuguese = true }

    private static let notice = "Não foi possível concluir. Verifique a conexão e tente de novo."

    /// The plan with the third day open and the service out of reach.
    private func offline(_ w: World) async -> TrainingModel {
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await m.refresh()
        m.tab = .day(2)
        await w.gateway.setOffline(true)
        return m
    }

    private func shown(_ m: TrainingModel, editing: String? = nil) throws -> [String] {
        try TrainingView(model: m, sectionNav: AnyView(EmptyView()), editing: editing).inspect().findAll(ViewType.Text.self).map { try $0.string() }
    }

    @Test("[RF-SAU-TREINO-005] Excluir o treino sem conexão: a confirmação fecha, o treino fica e o app avisa")
    func delete() async throws {
        let m = await offline(await World())
        let id = try #require(m.selectedDay?.workout?.id)
        m.sheet = .deleteWorkout
        #expect(await m.deleteWorkout(id) == false)
        #expect(m.sheet == nil && m.workout(id) != nil && m.tab == .day(2))
        #expect(m.flow.flash == .failed)
        #expect(try shown(m).contains(Self.notice))
    }

    @Test("[RF-SAU-TREINO-004] Salvar o treino sem conexão: o nome continua o de antes e \"Editar treino\" avisa")
    func rename() async throws {
        let m = await offline(await World())
        let w = try #require(m.selectedDay?.workout)
        #expect(await m.rename(workoutId: w.id, to: "Outro nome") == false)
        #expect(m.workout(w.id)?.name == w.name && m.flow.flash == .failed)
        #expect(try shown(m, editing: w.id).contains(Self.notice))
    }

    @Test("[RF-SAU-TREINO-004] Tirar um exercício e mudar as séries sem conexão: nada muda e o app avisa")
    func edit() async throws {
        let m = await offline(await World())
        let items = try #require(m.selectedDay?.workout?.items)
        await m.remove(itemId: items[0].id)
        #expect(m.flow.flash == .failed && m.selectedDay?.workout?.items == items)
        m.flow.flash = nil
        await m.saveSets(itemId: items[0].id, sets: [], rest: 30)
        #expect(m.flow.flash == .failed && m.selectedDay?.workout?.items == items)
    }

    @Test("[RF-SAU-TREINO-003] C03 Treino sem exercícios: o único exercício não sai, e o app pede ao menos um (DIV-2442)")
    func lastExercise() async throws {
        let w = await World()
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await m.refresh()
        m.tab = .day(2)
        for item in try #require(m.selectedDay?.workout?.items).dropFirst() { await m.remove(itemId: item.id) }
        let last = try #require(m.selectedDay?.workout?.items)
        #expect(last.count == 1 && m.flow.flash != .needsExercise)
        await m.remove(itemId: last[0].id)
        #expect(m.flow.flash == .needsExercise && m.selectedDay?.workout?.items == last)
        #expect(try shown(m).contains("Escolha ao menos um exercício."))
    }

    @Test("[RF-SAU-TREINO-016] Copiar o treino ou o plano para alguém sem conexão: a folha fecha e o app avisa")
    func copy() async throws {
        let m = await offline(await World())
        let target = try #require(m.copyTargets.first)
        await m.copyWorkout(to: target)
        #expect(m.sheet == nil && m.flow.flash == .failed)
        m.flow.flash = nil
        await m.copyPlan(to: target)
        #expect(m.sheet == nil && m.flow.flash == .failed)
    }

    // MARK: Asked twice (DIV-2183, DIV-2184)

    private func online(_ w: World) async -> TrainingModel {
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await m.refresh()
        m.tab = .day(2)
        return m
    }

    @Test("[RF-SAU-TREINO-005] O segundo toque em Excluir não diz que falhou")
    func deleteTwice() async throws {
        let m = await online(await World())
        let id = try #require(m.selectedDay?.workout?.id)
        async let first = m.deleteWorkout(id)
        async let second = m.deleteWorkout(id)
        let answers = await [first, second]
        #expect(answers.filter { $0 }.count == 1)
        #expect(m.workout(id) == nil && m.flow.flash == nil)
    }

    @Test("[RF-SAU-TREINO-005] Excluir de novo depois de uma resposta perdida termina a exclusão")
    func deleteAfterLostAnswer() async throws {
        let w = await World()
        let m = await online(w)
        let id = try #require(m.selectedDay?.workout?.id)
        await w.gateway.loseNextWriteAnswer()
        #expect(await m.deleteWorkout(id) == false)
        #expect(m.flow.flash == .failed)
        m.flow.flash = nil
        #expect(await m.deleteWorkout(id))
        #expect(m.workout(id) == nil && m.flow.flash == nil)
    }

    @Test("[RF-SAU-TREINO-017] C01 Tirar do plano de novo depois de uma resposta perdida, ou com dois toques, não tira o dia seguinte")
    func removeTwice() async throws {
        let left = ["w-push1", "w-pull1", nil, "w-push2", "w-pull2", "w-legs2", nil]
        let w = await World()
        let m = await online(w)
        await w.gateway.loseNextWriteAnswer()
        await m.removeFromPlan(position: 2)
        #expect(m.flow.flash == .notSaved)
        await m.removeFromPlan(position: 2)
        #expect(await w.gateway.planOf(World.g)?.cycle.map(\.workoutId) == left)
        #expect(m.flow.flash == .removedFromPlan(workout: "Pernas 1"))

        let other = await World()
        let twice = await online(other)
        async let first: Void = twice.removeFromPlan(position: 2)
        async let second: Void = twice.removeFromPlan(position: 2)
        _ = await (first, second)
        #expect(await other.gateway.planOf(World.g)?.cycle.map(\.workoutId) == left)
        #expect(twice.flow.flash == .removedFromPlan(workout: "Pernas 1"))
    }

    @Test("[RF-SAU-TREINO-018] C02 C05 Arquivar e excluir um plano de novo depois de uma resposta perdida termina o que foi pedido")
    func plansAfterLostAnswer() async throws {
        let w = await World()
        await w.gateway.seedSavedPlans()
        let training = await online(w)
        let m = PlansModel(training: training)
        await m.refresh()
        let plan = try #require(m.state.value?.saved.first { $0.id == FakeWorkoutsGateway.strengthPlan })
        await w.gateway.loseNextWriteAnswer()
        await m.delete(plan)
        #expect(m.notSaved)
        await m.delete(plan)
        #expect(!m.notSaved && m.state.value?.saved.contains { $0.id == plan.id } == false)

        let active = try #require(m.state.value?.active)
        await w.gateway.loseNextWriteAnswer()
        await m.archive(active)
        #expect(m.notSaved)
        await m.archive(active)
        #expect(!m.notSaved && training.data?.plan == nil && training.flow.flash == .archived(plan: active.name))
    }

    @Test("[RF-SAU-TREINO-010] C08 O segundo toque em Por estrutura não grava o plano outra vez")
    func structureTwice() async throws {
        let w = await World()
        let m = await online(w)
        m.openWeek()
        await m.saveWeek()
        #expect(await w.gateway.planOf(World.g)?.isCycle == false)
        await m.useStructure()
        let made = await w.gateway.planOf(World.g)
        // With a write that would fail, the second tap has nothing to say: it asks for nothing.
        await w.gateway.loseNextWriteAnswer()
        await m.useStructure()
        #expect(m.flow.flash == nil)
        #expect(await w.gateway.planOf(World.g) == made && made?.isCycle == true)
    }
}
