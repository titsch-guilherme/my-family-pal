import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauTreino012Tests {
    func ids(_ items: [WorkoutItem]) -> [String] { items.map(\.exercise.id) }

    @Test("[RF-SAU-TREINO-012] C01 Arrastar")
    func drag() async {
        let legs = await World().workout("w-legs1")
        let moved = WorkoutRules.move(legs.items, itemId: legs.items[3].id, before: legs.items[1].id)
        #expect(ids(moved) == ["back-squat", "lying-leg-curl", "leg-press-45", "leg-extension", "barbell-hip-thrust", "crunch", "standing-calf-raise"])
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
        #expect(ids(up) == ["back-squat", "leg-press-45", "leg-extension", "barbell-hip-thrust", "crunch", "lying-leg-curl", "standing-calf-raise"])
        #expect(up[3].supersetId == up[4].supersetId)
    }
}

/// Arrastar pela alça no iPhone (TRE-01): a lista muda na hora e o serviço guarda a ordem nova.
@MainActor
@Suite struct RfSauTreino012DragTests {
    func ids(_ items: [WorkoutItem]) -> [String] { items.map(\.exercise.id) }

    @Test("[RF-SAU-TREINO-012] C01 Arrastar pela alça muda a ordem do treino e não muda a duração")
    func dragByHandle() async throws {
        let w = await World()
        let training = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await training.refresh()
        training.tab = .day(2)
        let before = try #require(training.selectedDay?.workout)
        // Blocos do Dia 3: agachamento, leg press, extensora, flexora, (elevação pélvica + abdominal), panturrilha.
        await training.moveBlock(from: 0, to: 2)
        let after = try #require(training.selectedDay?.workout)
        #expect(ids(after.items).prefix(3) == ["leg-press-45", "leg-extension", "back-squat"])
        #expect(after.estimatedMinutes == before.estimatedMinutes)
        #expect(ids(await w.workout("w-legs1").items) == ids(after.items))
    }

    @Test("[RF-SAU-TREINO-012] C03 O superset arrastado se move junto")
    func dragSuperset() async throws {
        let w = await World()
        let training = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await training.refresh()
        training.tab = .day(2)
        await training.moveBlock(from: 4, to: 0)
        let saved = await w.workout("w-legs1").items
        #expect(ids(saved).prefix(2) == ["barbell-hip-thrust", "crunch"])
        #expect(saved[0].supersetId != nil && saved[0].supersetId == saved[1].supersetId)
    }

    @Test("[RF-SAU-TREINO-012] C01 Soltar no mesmo lugar não grava nada")
    func dropInPlace() {
        let order = DragOrder()
        for i in 0..<3 { order.place(i, top: CGFloat(i) * 73, height: 73) }
        order.start(1)
        order.by(10)
        #expect(order.preview(3) == [0, 1, 2])
        #expect(order.drop(3) == nil)
        order.start(0)
        order.by(160)
        #expect(order.preview(3) == [1, 2, 0])
        #expect(order.drop(3) == 2)
    }
}
