import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExecucao003Tests {
    @Test("[RF-SAU-EXECUCAO-003] C01 Acrescentar série")
    func addSet() async throws {
        let w = await World()
        var s = try await w.start("w-legs1")
        SessionRules.addSet(&s, exercise: 0)
        #expect(s.exercises[0].sets.count == 5)
        #expect(s.exercises[0].sets[4].value == s.exercises[0].sets[3].value)
    }

    @Test("[RF-SAU-EXECUCAO-003] C02 Remover série")
    func removeSet() async throws {
        let w = await World()
        var s = try await w.start("w-legs1")
        let removed = try #require(SessionRules.removeSet(&s, exercise: 0, set: 3))
        #expect(s.exercises[0].sets.count == 3)
        SessionRules.undoRemove(&s, exercise: 0, set: 3, removed)
        #expect(s.exercises[0].sets.count == 4 && s.exercises[0].sets[3] == removed)
        // Série já feita não sai sem querer.
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(SessionRules.removeSet(&s, exercise: 0, set: 0) == nil)
    }

    @Test("[RF-SAU-EXECUCAO-003] C03 O treino não muda sozinho")
    func workoutUnchanged() async throws {
        let w = await World()
        let original = await w.workout("w-legs1")
        var s = try await w.start("w-legs1")
        SessionRules.addSet(&s, exercise: 0)
        _ = SessionRules.removeSet(&s, exercise: 1, set: 2)
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        await w.uc.persist(s, language: .ptBR)
        #expect(SessionRules.structureChanged(s, original: original))
        _ = try await w.uc.save(s)
        #expect(await w.workout("w-legs1").items == original.items)
    }
}
