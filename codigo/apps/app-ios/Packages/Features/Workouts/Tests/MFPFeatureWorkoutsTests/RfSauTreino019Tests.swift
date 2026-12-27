import Foundation
import Testing
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-TREINO-019: what an exercise that enters a workout takes from the training defaults of the workout's owner.
// Changing them (Preferências and the dependent's profile) is in the Family package, same file name.

private let mine = TrainingDefaults(sets: 4, reps: 10, durationSeconds: 45, restSeconds: 120)

@Suite struct RfSauTreino019Tests {
    @Test("[RF-SAU-TREINO-019] C01 Mudar os padrões: séries, repetições e descanso do membro no exercício novo")
    func sets() {
        let e = WorkoutRules.newItem(id: "a", exercise: ex("back-squat"), defaults: mine)
        #expect(e.sets == Array(repeating: SetTarget(reps: 10), count: 4))
        #expect(e.restSeconds == 120)
    }

    @Test("[RF-SAU-TREINO-019] C02 Exercício por tempo usa o tempo por série")
    func byTime() {
        let e = WorkoutRules.newItem(id: "a", exercise: ex("plank"), defaults: mine)
        #expect(e.sets == Array(repeating: SetTarget(durationSeconds: 45), count: 4))
    }

    @Test("[RF-SAU-TREINO-019] C08 Exercício com cronômetro entra com 1 × 20:00 e só o descanso dos padrões",
          arguments: ["running", "elliptical-trainer"])
    func stopwatch(_ id: String) {
        // Distance and duration, and by duration with the stopwatch mode of the catalog.
        let e = WorkoutRules.newItem(id: "a", exercise: ex(id), defaults: mine)
        #expect(e.sets == [SetTarget(durationSeconds: 1_200)])
        #expect(e.restSeconds == 120)
    }

    @Test("[RF-SAU-TREINO-019] C01 um exercício adicionado durante a execução continua com os valores de sempre")
    func session() {
        let e = WorkoutRules.newSessionItem(id: "a", exercise: ex("back-squat"))
        #expect(e.sets == Array(repeating: SetTarget(reps: 12), count: 3) && e.restSeconds == 90)
        // With a stopwatch, one set of 20 min here too (SAU-P-34).
        #expect(WorkoutRules.newSessionItem(id: "a", exercise: ex("running")).sets == [SetTarget(durationSeconds: 1_200)])
    }
}

/// Mocked layer (DEC-261): the exercises chosen in the library enter the workout over the in-memory service.
@MainActor @Suite(.serialized) struct RfSauTreino019ScreenTests {
    init() { T.portuguese = true }

    /// "Novo treino" of `member` with the exercises picked in the library.
    private func new(_ w: World, member: String = World.g, _ picked: [String]) async throws -> [WorkoutItem]? {
        let training = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: member))
        await training.refresh()
        let before = Set(training.data?.workouts.map(\.id) ?? [])
        let model = LibraryModel(purpose: .newWorkout(NewWorkoutDraft(name: "Treino A")), useCases: w.uc, flow: WorkoutsFlow(memberId: member))
        await model.refresh()
        for id in picked { model.toggle(id) }
        guard await model.createWorkout(in: training) else {
            #expect(model.actionError?.kind == .network && model.selected == picked)
            return nil
        }
        return training.data?.workouts.first { !before.contains($0.id) }?.items
    }

    private func targets(_ items: [WorkoutItem]?) -> [String] {
        (items ?? []).map { Fmt.target($0.sets, stopwatch: $0.exercise.usesStopwatch).replacingOccurrences(of: "\u{00A0}", with: " ") }
    }

    @Test("[RF-SAU-TREINO-019] C01 Mudar os padrões: o próximo exercício entra com 4 × 10 e 2:00, e os que já estavam não mudam")
    func addToDay() async throws {
        let w = await World()
        await w.gateway.setTrainingDefaults(memberId: World.g, mine)
        let training = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await training.refresh()
        let day = try #require(training.data?.days.first { $0.workout?.id == "w-legs1" })
        let before = await w.workout("w-legs1").items
        let model = LibraryModel(purpose: .addToDay(position: day.position), useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await model.refresh()
        model.toggle("barbell-bent-over-row")
        #expect(await model.addSelected(to: training))
        let after = await w.workout("w-legs1").items
        #expect(Array(after.dropLast()) == before)
        #expect(targets(after.suffix(1)) == ["4 × 10"])
        #expect(after.last?.restSeconds == 120)
    }

    @Test("[RF-SAU-TREINO-019] C02 C08 Prancha entra com 4 × 45 s e Corrida com 1 × 20:00")
    func byTimeAndStopwatch() async throws {
        let w = await World()
        await w.gateway.setTrainingDefaults(memberId: World.g, mine)
        #expect(targets(try await new(w, ["plank", "running"])) == ["4 × 45 s", "1 × 20:00"])
    }

    @Test("[RF-SAU-TREINO-019] C03 Sem preferência: 3 × 12, 3 × 60 s por tempo e descanso de 1:30")
    func appDefaults() async throws {
        let items = try await new(await World(), ["barbell-bench-press", "plank"])
        #expect(targets(items) == ["3 × 12", "3 × 60 s"])
        #expect(items?.map(\.restSeconds) == [90, 90])
    }

    @Test("[RF-SAU-TREINO-019] C04 Padrões de quem monta para outro: o treino da Marina usa os da Marina")
    func forAnother() async throws {
        let w = await World()
        await w.gateway.setTrainingDefaults(memberId: World.g, mine)
        await w.gateway.setTrainingDefaults(memberId: World.m, TrainingDefaults(sets: 5, reps: 8, durationSeconds: 30, restSeconds: 60))
        let items = try await new(w, member: World.m, ["barbell-bench-press", "plank"])
        #expect(targets(items) == ["5 × 8", "5 × 30 s"])
        #expect(items?.map(\.restSeconds) == [60, 60])
    }

    @Test("[RF-SAU-TREINO-019] C05 Responsável define os do dependente: o treino do Theo entra com 2 séries")
    func dependent() async throws {
        let w = await World()
        await w.gateway.setTrainingDefaults(memberId: World.t, TrainingDefaults(sets: 2, reps: 12, durationSeconds: 60, restSeconds: 90))
        #expect(targets(try await new(w, member: World.t, ["barbell-bench-press"])) == ["2 × 12"])
    }

    @Test("[RF-SAU-TREINO-019] C01 sem conseguir ler os padrões nada entra com outro valor, e a escolha fica para tentar de novo")
    func unreadable() async throws {
        let w = await World()
        await w.gateway.setTrainingDefaults(memberId: World.g, mine)
        await w.gateway.setDefaultsFail(true)
        let count = try await w.gateway.workouts(memberId: World.g).count
        #expect(try await new(w, ["plank"]) == nil)
        #expect(try await w.gateway.workouts(memberId: World.g).count == count)
        await w.gateway.setDefaultsFail(false)
        #expect(targets(try await new(w, ["plank"])) == ["4 × 45 s"])
    }
}
