import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauTreino002Tests {
    @Test("[RF-SAU-TREINO-002] C01 Detalhe")
    func detail() async throws {
        let w = await World()
        let legs = await w.workout("w-legs1")
        #expect(legs.estimatedMinutes == 62)
        let blocks = WorkoutRules.blocks(legs.items)
        #expect(blocks.count == 6)
        guard case .superset(_, let group) = blocks[4] else { Issue.record("superset esperado"); return }
        #expect(group.map(\.exercise.id) == ["barbell-hip-thrust", "reverse-crunch"])
        #expect(WorkoutRules.supersetRest(group) == 180)
        #expect(legs.items[0].sets.map(\.reps) == [10, 8, 8, 6])
        #expect(legs.items[0].sets.map(\.loadKg) == [60, 70, 75, 80])
        #expect(legs.items.allSatisfy { $0.restSeconds == 90 })
    }
}
