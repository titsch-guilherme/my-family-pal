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

    @Test("[RF-SAU-TREINO-015] C01 Descanso padrão na tela")
    func defaultRestOnScreen() async throws {
        let w = await World()
        let (view, _) = await day3(w)
        #expect(try texts(view).contains { $0.hasSuffix("descanso padrão 1:30") })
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
