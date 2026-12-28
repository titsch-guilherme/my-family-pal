import Foundation
import SwiftUI
import Testing
import ViewInspector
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
        order.by(CGSize(width: 0, height: 10))
        #expect(order.preview(3) == [0, 1, 2])
        #expect(order.drop(3) == nil)
        order.start(0)
        order.by(CGSize(width: 0, height: 160))
        #expect(order.preview(3) == [1, 2, 0])
        #expect(order.drop(3) == 2)
    }

    /// Three places of 73 pt; the second is a superset of two rows. The text of each row starts after the handle, at 40 pt.
    /// `slides`: where the finger goes, one step after the other.
    private func held(_ index: Int, slides: CGSize..., before: (DragOrder) -> Void = { _ in }) -> DragOrder {
        let order = DragOrder()
        before(order)
        for (i, top) in [0, 73, 219].enumerated() { order.place(i, top: CGFloat(top), height: i == 1 ? 146 : 73) }
        for (i, id) in Self.ids.enumerated() { order.row(id, frame: Self.frame(i)) }
        order.start(index)
        for slide in slides { order.by(slide) }
        return order
    }

    private static let ids = ["a", "b", "c", "d"]
    private static func frame(_ row: Int) -> CGRect { CGRect(x: 40, y: CGFloat(row) * 73, width: 260, height: 73) }
    private static let onA = CGPoint(x: 100, y: 30)

    @Test("[RF-SAU-TREINO-012] C01 Segurar um exercício e soltar sem arrastar abre esse exercício (DIV-2335)")
    func holdWithoutDragging() {
        #expect(held(0).release(3, ids: Self.ids, at: Self.onA) == .opens("a"))
        #expect(held(0, slides: CGSize(width: 3, height: 6)).release(3, ids: Self.ids, at: Self.onA) == .opens("a"))
        // In a superset, the exercise under the finger and not the first of the group.
        #expect(held(1).release(3, ids: Self.ids, at: CGPoint(x: 100, y: 170)) == .opens("c"))
    }

    @Test("[RF-SAU-TREINO-012] C01 Arrastar não abre o exercício, nem devolver ao lugar o que foi arrastado, nem segurar a alça")
    func dragOpensNothing() {
        #expect(held(0, slides: CGSize(width: 0, height: 200)).release(3, ids: Self.ids, at: Self.onA) == .moves(to: 2))
        #expect(held(0, slides: CGSize(width: 0, height: 20)).release(3, ids: Self.ids, at: Self.onA) == .stays)
        #expect(held(0, slides: CGSize(width: 0, height: 200), CGSize(width: 0, height: 2)).release(3, ids: Self.ids, at: Self.onA) == .stays)
        #expect(held(0, slides: CGSize(width: 60, height: 0), .zero).release(3, ids: Self.ids, at: Self.onA) == .stays)
        #expect(held(0).release(3, ids: Self.ids, at: CGPoint(x: 10, y: 30)) == .stays)
        #expect(held(0).release(3, ids: Self.ids, at: nil) == .stays)
    }

    @Test("[RF-SAU-TREINO-012] C01 Depois de remover um exercício ou trocar de dia, segurar abre o que está à mostra (DIV-2335)")
    func forgetsWhatLeft() {
        // Many rows that left, all over "a": a search through every known row would find one of them.
        let order = held(0, before: { order in (0..<50).forEach { order.row("old-\($0)", frame: Self.frame(0)) } })
        #expect(order.release(3, ids: Self.ids, at: Self.onA) == .opens("a"))
    }

    @Test("[RF-SAU-TREINO-012] C02 Depois de mover pelo menu, segurar abre o exercício que veio para o lugar (DIV-2335)")
    func followsTheItemOfTheRow() async throws {
        let order = DragOrder(), shown = ShownItems()
        let view = DragRows(order: order, shown: shown)
        ViewHosting.host(view: view, size: CGSize(width: 300, height: 146))
        defer { ViewHosting.expel() }
        func opened(_ y: CGFloat) -> DragOrder.Release {
            order.start(0)
            return order.release(2, ids: shown.ids, at: CGPoint(x: 100, y: y))
        }
        try await eventually { opened(30) == .opens("a") && opened(100) == .opens("b") }
        // The rows stay where they are: only the items change places.
        shown.ids = ["b", "a"]
        try await eventually { opened(30) == .opens("b") && opened(100) == .opens("a") }
    }

    private func eventually(_ holds: () -> Bool) async throws {
        for _ in 0..<100 where !holds() { try await Task.sleep(for: .milliseconds(20)) }
        #expect(holds())
    }
}

@Observable @MainActor private final class ShownItems { var ids = ["a", "b"] }

/// Rows whose identity is the place, as in the list of the day.
private struct DragRows: View {
    let order: DragOrder
    let shown: ShownItems

    var body: some View {
        VStack(spacing: 0) {
            ForEach(shown.ids.indices, id: \.self) { i in Color.clear.frame(width: 300, height: 73).dragRow(order, id: shown.ids[i]) }
        }
        .coordinateSpace(.named(DragOrder.space))
    }
}
