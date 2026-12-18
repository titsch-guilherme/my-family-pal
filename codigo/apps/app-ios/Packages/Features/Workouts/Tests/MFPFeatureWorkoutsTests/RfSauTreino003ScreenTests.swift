import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-TREINO-003, mocked layer (DEC-261, DEC-291): "Novo treino" with no workout opens the library; the chosen
// exercises become a new workout from the dock (DIV-211: the iPhone showed no button to go on).
@MainActor @Suite(.serialized) struct RfSauTreino003ScreenTests {
    init() { T.portuguese = true }

    @Test("[RF-SAU-TREINO-003] C01 Treino válido pela biblioteca do Novo treino")
    func newWorkoutFromLibrary() async throws {
        let w = await World(seed: .empty)
        let training = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await training.refresh()
        #expect(training.data?.workouts.isEmpty == true)
        let model = LibraryModel(purpose: .newWorkout, useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await model.refresh()
        var done = false
        let view = LibraryView(model: model, training: training, onBack: {}, onOpen: { _ in }, onDone: { done = true })
        model.toggle("barbell-bench-press")
        model.toggle("push-up")
        try view.inspect().find(ViewType.Button.self, where: { button in
            button.findAll(ViewType.Text.self).contains { (try? $0.string()) == "Adicionar 2" }
        }).tap()
        for _ in 0..<400 where !done { try? await Task.sleep(for: .milliseconds(5)) }
        #expect(done)
        let created = try #require(training.data?.workouts.first)
        #expect(created.name == "Novo treino")
        #expect(created.items.map(\.exercise.id) == ["barbell-bench-press", "push-up"])
        #expect(model.selected.isEmpty)
    }
}
