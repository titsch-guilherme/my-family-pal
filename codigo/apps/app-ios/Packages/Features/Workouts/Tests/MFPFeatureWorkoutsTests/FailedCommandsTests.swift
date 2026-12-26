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
}
