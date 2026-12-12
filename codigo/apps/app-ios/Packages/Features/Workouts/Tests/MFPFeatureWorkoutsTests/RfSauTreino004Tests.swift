import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauTreino004Tests {
    @Test("[RF-SAU-TREINO-004] C01 Atualizar carga")
    func updateLoad() async throws {
        let w = await World()
        let before = try await w.gateway.history(memberId: World.g, exerciseId: "barbell-curl")
        var pull = await w.workout("w-pull1")
        let curl = pull.items.firstIndex { $0.exercise.id == "barbell-curl" }!
        pull.items[curl].sets = pull.items[curl].sets.map { var s = $0; s.loadKg = 27.5; return s }
        try await w.uc.updateWorkout(pull, member: w.member(World.g), viewer: w.viewer())
        #expect(await w.workout("w-pull1").items[curl].sets.allSatisfy { $0.loadKg == 27.5 })
        // Sessões já registradas não mudam.
        #expect(try await w.gateway.history(memberId: World.g, exerciseId: "barbell-curl") == before)
    }
}
