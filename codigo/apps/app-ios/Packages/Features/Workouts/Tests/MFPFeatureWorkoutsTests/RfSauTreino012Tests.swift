import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauTreino012Tests {
    func ids(_ items: [WorkoutItem]) -> [String] { items.map(\.exercise.id) }

    @Test("[RF-SAU-TREINO-012] C01 Arrastar")
    func drag() async {
        let legs = await World().workout("w-legs1")
        let moved = WorkoutRules.move(legs.items, itemId: legs.items[3].id, before: legs.items[1].id)
        #expect(ids(moved) == ["back-squat", "lying-leg-curl", "leg-press-45", "leg-extension", "barbell-hip-thrust", "reverse-crunch", "standing-calf-raise"])
    }

    @Test("[RF-SAU-TREINO-012] C02 Reordenar sem arrastar (acessibilidade)")
    func moveUpDown() async {
        let legs = await World().workout("w-legs1")
        let up = WorkoutRules.move(legs.items, itemId: legs.items[1].id, by: -1)
        #expect(ids(up).prefix(2) == ["leg-press-45", "back-squat"])
        let down = WorkoutRules.move(legs.items, itemId: legs.items[6].id, by: 1)
        #expect(ids(down) == ids(legs.items))
    }

    @Test("[RF-SAU-TREINO-012] C03 Superset se move junto")
    func supersetMovesTogether() async {
        let legs = await World().workout("w-legs1")
        let up = WorkoutRules.move(legs.items, itemId: legs.items[5].id, by: -1)
        #expect(ids(up) == ["back-squat", "leg-press-45", "leg-extension", "barbell-hip-thrust", "reverse-crunch", "lying-leg-curl", "standing-calf-raise"])
        #expect(up[3].supersetId == up[4].supersetId)
    }
}
