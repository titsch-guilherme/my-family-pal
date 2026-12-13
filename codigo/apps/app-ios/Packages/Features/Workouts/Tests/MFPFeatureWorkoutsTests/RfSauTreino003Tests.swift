import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauTreino003Tests {
    @Test("[RF-SAU-TREINO-003] C01 Treino válido")
    func treino003Valid() async throws {
        let w = await World()
        let items = [WorkoutItem(id: "a", exercise: ex("barbell-bench-press"), sets: Array(repeating: SetTarget(reps: 10, loadKg: 60), count: 3))]
        let created = try await w.uc.createWorkout(name: "Treino A", items: items, for: w.member(World.g), viewer: w.viewer())
        #expect(try await w.gateway.workouts(memberId: World.g).contains { $0.id == created.id && $0.name == "Treino A" })
    }

    @Test("[RF-SAU-TREINO-003] C02 Exercício por duração")
    func byDuration() async throws {
        let w = await World()
        let plank = WorkoutItem(id: "p", exercise: ex("plank"), sets: Array(repeating: SetTarget(durationSeconds: 45), count: 3))
        let created = try await w.uc.createWorkout(name: "Core", items: [plank], for: w.member(World.g), viewer: w.viewer())
        #expect(created.items[0].sets.allSatisfy { $0.durationSeconds == 45 && $0.reps == nil })
        #expect(ex("plank").logType == .duration)
    }

    @Test("[RF-SAU-TREINO-003] C03 Treino sem exercícios")
    func noExercises() async throws {
        let w = await World()
        await #expect(throws: WorkoutsError(.validation, "noExercises")) {
            _ = try await w.uc.createWorkout(name: "Vazio", items: [], for: w.member(World.g), viewer: w.viewer())
        }
        #expect(try await w.gateway.workouts(memberId: World.g).count == 6)
    }

    @Test("[RF-SAU-TREINO-003] C04 Dependente com conta vinculada")
    func treino003DependentWithAccount() async throws {
        let w = await World(withLia: true)
        await w.gateway.setViewer(World.lia)
        let lia = try await w.viewer()
        let items = [WorkoutRules.newItem(id: "a", exercise: ex("push-up"))]
        _ = try await w.uc.createWorkout(name: "Meu treino", items: items, for: w.member(World.lia), viewer: lia)
        await #expect(throws: WorkoutsError(.forbidden)) {
            _ = try await w.uc.createWorkout(name: "Do pai", items: items, for: w.member(World.g), viewer: lia)
        }
    }
}
