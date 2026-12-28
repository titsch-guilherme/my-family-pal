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

    @Test("[RF-SAU-TREINO-012] C01 Duas mudanças seguidas valem as duas, na ordem em que foram feitas (DIV-2105)")
    func quickChanges() async throws {
        let w = await World()
        let training = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await training.refresh()
        training.tab = .day(2)
        let first = try #require(training.selectedDay?.workout?.items.first)
        // As três saem antes de a primeira ser gravada, como em toques rápidos.
        let sets = Task { await training.saveSets(itemId: first.id, sets: Array(first.sets.prefix(1)), rest: 45) }
        let drag = Task { await training.moveBlock(from: 0, to: 2) }
        let back = Task { await training.moveBlock(from: 0, to: 1) }
        _ = await (sets.value, drag.value, back.value)
        let saved = await w.workout("w-legs1").items
        #expect(ids(saved).prefix(3) == ["leg-extension", "leg-press-45", "back-squat"])
        #expect(saved.first { $0.id == first.id }?.restSeconds == 45 && saved.first { $0.id == first.id }?.sets.count == 1)
        #expect(training.selectedDay?.workout?.items == saved && training.actionError == nil)
    }

    @Test("[RF-SAU-TREINO-013] C01 O superset feito enquanto um exercício sai não o traz de volta (DIV-2151)")
    func supersetWhileRemoving() async throws {
        let w = await World()
        let training = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await training.refresh()
        training.tab = .day(2)
        let items = try #require(training.selectedDay?.workout?.items)
        let out = Task { await training.remove(itemId: items[0].id) }
        let group = Task { await training.superset(itemId: items[2].id) }
        _ = await (out.value, group.value)
        let saved = await w.workout("w-legs1").items
        #expect(saved.map(\.id) == items.dropFirst().map(\.id))
        #expect(saved[1].supersetId != nil && saved[1].supersetId == saved[2].supersetId)
    }

    @Test("[RF-SAU-TREINO-012] C01 A mudança gravada fica, mesmo que a leitura depois dela falhe (DIV-2151)")
    func readFailsAfterSaving() async throws {
        let w = await World()
        let training = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await training.refresh()
        training.tab = .day(2)
        let items = try #require(training.selectedDay?.workout?.items)
        await w.gateway.dropAfterNextWrite()
        await training.remove(itemId: items[0].id)
        #expect(training.selectedDay?.workout?.items.map(\.id) == items.dropFirst().map(\.id))
        await w.gateway.setOffline(false)
        await training.saveSets(itemId: items[1].id, sets: items[1].sets, rest: 45)
        #expect(await w.workout("w-legs1").items.map(\.id) == items.dropFirst().map(\.id))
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

    /// Three places of 73 pt; the second is a superset of two rows. The text of each row starts after the handle, at 40 pt.
    private func held(_ index: Int, slides: CGFloat = 0) -> DragOrder {
        let order = DragOrder()
        for (i, top) in [0, 73, 219].enumerated() { order.place(i, top: CGFloat(top), height: i == 1 ? 146 : 73) }
        for (i, id) in ["a", "b", "c", "d"].enumerated() { order.row(id, frame: CGRect(x: 40, y: CGFloat(i) * 73, width: 260, height: 73)) }
        order.start(index)
        order.by(slides)
        return order
    }

    @Test("[RF-SAU-TREINO-012] C01 Segurar um exercício e soltar sem arrastar abre esse exercício (DIV-2335)")
    func holdWithoutDragging() {
        #expect(held(0).release(3, at: CGPoint(x: 100, y: 30), slid: .zero) == .opens("a"))
        #expect(held(0, slides: 6).release(3, at: CGPoint(x: 100, y: 30), slid: CGSize(width: 3, height: 6)) == .opens("a"))
        // In a superset, the exercise under the finger and not the first of the group.
        #expect(held(1).release(3, at: CGPoint(x: 100, y: 170), slid: .zero) == .opens("c"))
    }

    @Test("[RF-SAU-TREINO-012] C01 Arrastar não abre o exercício, e segurar a alça também não")
    func dragOpensNothing() {
        #expect(held(0, slides: 200).release(3, at: CGPoint(x: 100, y: 30), slid: CGSize(width: 0, height: 200)) == .moves(to: 2))
        #expect(held(0, slides: 20).release(3, at: CGPoint(x: 100, y: 30), slid: CGSize(width: 0, height: 20)) == .stays)
        #expect(held(0).release(3, at: CGPoint(x: 10, y: 30), slid: .zero) == .stays)
        #expect(held(0).release(3, at: nil, slid: .zero) == .stays)
    }
}
