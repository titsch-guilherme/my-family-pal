import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-EXERCICIO-002, mocked layer (DEC-261, DEC-291): the exercise detail over the in-memory gateway, read and tapped
// with ViewInspector on the Mac. The rule alone is in RfSauExercicio002Tests.
@MainActor @Suite(.serialized) struct RfSauExercicio002ScreenTests {
    init() { T.portuguese = true }

    private func texts(_ view: ExerciseView) throws -> [String] {
        try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }

    @Test("[RF-SAU-EXERCICIO-002] C01 Detalhe de um exercício base na tela")
    func baseDetailOnScreen() async throws {
        let w = await World()
        let model = ExerciseModel(exerciseId: "one-arm-dumbbell-row", useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await model.refresh()
        let e = try await w.uc.exercise("one-arm-dumbbell-row")
        let shown = try texts(ExerciseView(model: model, history: false, addLabel: T.exercisesAddToWorkout, onBack: {}))
        #expect(shown.contains("Remada unilateral com halter"))
        #expect(shown.contains(T.exercisesMuscles))
        #expect(shown.contains(T.exercisesHowTo))
        // Every step of the base exercise, in the app language.
        for step in e.steps(.ptBR) { #expect(shown.contains(step), "\(step)") }
    }

    @Test("[RF-SAU-EXERCICIO-002] C02 Atalho para o histórico na tela")
    func historyShortcutOnScreen() async throws {
        let w = await World()
        let model = ExerciseModel(exerciseId: "dumbbell-pullover", useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await model.refresh()
        var opened = false
        let view = ExerciseView(model: model, history: false, onBack: {}, onHistory: { opened = true })
        #expect(try texts(view).contains(T.exercisesLastTime))
        try view.inspect().find(ViewType.Button.self, where: { button in
            button.findAll(ViewType.Text.self).contains { (try? $0.string()) == T.exercisesViewHistoryRecords }
        }).tap()
        #expect(opened)
    }

    @Test("[RF-SAU-EXERCICIO-002] C03 Como o tempo é contado (proposta, 2026-12-24)")
    func howTimeIsCounted() async throws {
        let w = await World()
        for (name, counted) in [("Prancha", "Tempo com contagem regressiva"), ("Corrida", "Distância e tempo (cronômetro)")] {
            let e = try #require(try await w.gateway.exercises().first { $0.names.pt == name }, "\(name)")
            let model = ExerciseModel(exerciseId: e.id, useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
            await model.refresh()
            let shown = try texts(ExerciseView(model: model, history: false, onBack: {}))
            #expect(shown.contains(counted), "\(name): \(shown)")
        }
    }
}
