import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExercicio004Tests {
    @Test("[RF-SAU-EXERCICIO-004] C01 Editar")
    func edit() async throws {
        let w = await World()
        var legs = await w.workout("w-legs1")
        legs.items.append(WorkoutRules.newItem(id: "inv", exercise: ex("fam-inverted-row")))
        try await w.uc.updateWorkout(legs, member: w.member(World.g), viewer: w.viewer())
        var renamed = ex("fam-inverted-row")
        renamed.names = .init("Remada invertida")
        try await w.uc.updateCustomExercise(renamed, viewer: w.viewer())
        #expect(try await w.uc.exercise("fam-inverted-row").name(.ptBR) == "Remada invertida")
        #expect(await w.workout("w-legs1").items.last?.exercise.name(.ptBR) == "Remada invertida")
    }

    @Test("[RF-SAU-EXERCICIO-004] C02 Excluir em uso")
    func deleteInUse() async throws {
        let w = await World()
        let custom = ex("fam-inverted-row")
        for id in ["w-legs1", "w-pull1"] {
            var wk = await w.workout(id)
            wk.items.append(WorkoutRules.newItem(id: "inv-\(id)", exercise: custom))
            try await w.uc.updateWorkout(wk, member: w.member(World.g), viewer: w.viewer())
        }
        await w.gateway.setHistory(memberId: World.g, exerciseId: custom.id, [
            ExerciseHistoryEntry(sessionId: "s-old", date: at(12, 1), workoutName: "Puxar 1", sets: [LoggedSet(reps: 10)]),
        ])
        #expect(try await w.uc.deletionImpact(custom) == 2)
        try await w.uc.deleteCustomExercise(custom, viewer: w.viewer())
        #expect(!(await w.workout("w-legs1").items.contains { $0.exercise.id == custom.id }))
        #expect(!(await w.workout("w-pull1").items.contains { $0.exercise.id == custom.id }))
        // As sessões registradas ficam.
        #expect(try await w.gateway.history(memberId: World.g, exerciseId: custom.id).count == 1)
    }

    @Test("[RF-SAU-EXERCICIO-004] C03 Exercício base não é editável")
    func baseNotEditable() async throws {
        let w = await World()
        let base = ex("barbell-bench-press")
        #expect(!ExerciseRules.canEdit(base, viewer: try await w.viewer()))
        await #expect(throws: WorkoutsError(.forbidden)) { try await w.uc.updateCustomExercise(base, viewer: w.viewer()) }
        await #expect(throws: WorkoutsError(.forbidden)) { try await w.uc.deleteCustomExercise(base, viewer: w.viewer()) }
        // Dependente com conta só edita o que criou.
        let lia = Viewer(familyId: "f-1", memberId: World.lia, kind: .dependent, isAdmin: false)
        #expect(!ExerciseRules.canEdit(ex("fam-inverted-row"), viewer: lia))
        // O que criou ela edita, mas só um adulto exclui (RN-SAU-EXERCICIO-003).
        var own = ex("fam-inverted-row")
        own.createdBy = World.lia
        #expect(ExerciseRules.canEdit(own, viewer: lia) && !ExerciseRules.canDelete(own, viewer: lia))
        await #expect(throws: WorkoutsError(.forbidden)) { try await w.uc.deleteCustomExercise(own, viewer: lia) }
    }
}
