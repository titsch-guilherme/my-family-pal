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

    /// Opens the library of "Novo treino" for `member` (as `viewer`), chooses `picked` and taps the dock button
    /// when there is one. Returns the training model and whether the button was there.
    private func newWorkout(viewer: String = World.g, member: String = World.g, withLia: Bool = false,
                            _ picked: [String]) async throws -> (TrainingModel, Bool) {
        let w = await World(viewer: viewer, seed: .empty, withLia: withLia)
        let training = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: member))
        await training.refresh()
        #expect(training.data?.workouts.isEmpty == true)
        let model = LibraryModel(purpose: .newWorkout(NewWorkoutDraft(name: "Treino A")), useCases: w.uc, flow: WorkoutsFlow(memberId: member))
        await model.refresh()
        var done = false
        let view = LibraryView(model: model, training: training, onBack: {}, onOpen: { _ in }, onDone: { done = true })
        for id in picked { model.toggle(id) }
        // Any "Adicionar N" in the dock (none at all without a choice).
        guard let button = try? view.inspect().find(ViewType.Button.self, where: { button in
            button.findAll(ViewType.Text.self).contains { (try? $0.string())?.hasPrefix("Adicionar ") == true }
        }) else { return (training, false) }
        #expect((try? button.find(text: T.exercisesAddCount(picked.count))) != nil)
        try button.tap()
        for _ in 0..<400 where !done { try? await Task.sleep(for: .milliseconds(5)) }
        #expect(done)
        #expect(model.selected.isEmpty)
        return (training, true)
    }

    @Test("[RF-SAU-TREINO-003] C01 Treino válido pela biblioteca do Novo treino")
    func newWorkoutFromLibrary() async throws {
        let (training, shown) = try await newWorkout(["barbell-bench-press", "push-up"])
        #expect(shown)
        let created = try #require(training.data?.workouts.first)
        #expect(created.name == "Treino A")
        #expect(created.items.map(\.exercise.id) == ["barbell-bench-press", "push-up"])
    }

    @Test("[RF-SAU-TREINO-003] C02 Exercício por duração pela biblioteca")
    func byDurationFromLibrary() async throws {
        let (training, _) = try await newWorkout(["plank"])
        let item = try #require(training.data?.workouts.first?.items.first)
        #expect(item.sets.allSatisfy { $0.durationSeconds != nil && $0.reps == nil })
    }

    @Test("[RF-SAU-TREINO-003] C03 Treino sem exercícios: sem escolha, não há botão para criar")
    func noExercisesNoButton() async throws {
        let (training, shown) = try await newWorkout([])
        #expect(!shown)
        #expect(training.data?.workouts.isEmpty == true)
    }

    @Test("[RF-SAU-TREINO-003] C04 Dependente com conta vinculada cria o próprio pela biblioteca")
    func dependentFromLibrary() async throws {
        let (training, shown) = try await newWorkout(viewer: World.lia, member: World.lia, withLia: true, ["push-up"])
        #expect(shown)
        #expect(training.data?.workouts.first?.memberId == World.lia)
    }
}
