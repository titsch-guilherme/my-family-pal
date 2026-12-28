import Foundation
import Testing
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

/// DIV-2292: a read of the workouts that answers late does not take back what was changed after it started.
@Suite("DIV-2292 Leitura que responde depois da mudança") @MainActor struct LateReadTests {
    private func legs(_ w: World) async -> TrainingModel {
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await m.refresh()
        m.tab = .day(2)
        return m
    }

    private func until(_ done: () async -> Bool) async throws {
        for _ in 0..<500 {
            if await done() { return }
            try await Task.sleep(for: .milliseconds(10))
        }
        Issue.record("It did not happen in 5 seconds.")
    }

    private func ids(_ m: TrainingModel) -> [String]? { m.selectedDay?.workout?.items.map(\.id) }

    @Test("[RF-SAU-TREINO-012] C02 A leitura que começou antes de mover não devolve a ordem antiga")
    func readFromBeforeTheMove() async throws {
        let w = await World()
        let m = await legs(w)
        let old = try #require(ids(m))
        await w.gateway.holdNextRead()
        let late = Task { await m.refresh() }
        try await until { await w.gateway.readIsHeld }
        await m.move(itemId: old[0], by: 1)
        let moved = await w.workout("w-legs1").items.map(\.id)
        #expect(moved != old && ids(m) == moved)
        await w.gateway.releaseRead()
        await late.value
        #expect(ids(m) == moved)
        // The next change starts from the new order, so it does not undo the first one.
        await m.remove(itemId: old[2])
        #expect(await w.workout("w-legs1").items.map(\.id) == moved.filter { $0 != old[2] })
    }

    @Test("[RF-SAU-TREINO-012] C01 A leitura feita enquanto a ordem nova é gravada não a tira da tela")
    func readWhileSaving() async throws {
        let w = await World()
        let m = await legs(w)
        let old = try #require(ids(m))
        await w.gateway.holdNextSave()
        let drag = Task { await m.moveBlock(from: 0, to: 2) }
        try await until { await w.gateway.saveIsHeld }
        let shown = try #require(ids(m))
        #expect(shown != old)
        await m.refresh()
        #expect(ids(m) == shown)
        await w.gateway.releaseSave()
        await drag.value
        #expect(ids(m) == shown)
        #expect(await w.workout("w-legs1").items.map(\.id) == shown)
    }

    @Test("[RF-SAU-TREINO-012] C01 Dois arrastos seguidos recusados: a tela volta à ordem gravada, não à do primeiro")
    func twoRefusedDrags() async throws {
        let w = await World()
        let m = await legs(w)
        let old = try #require(ids(m))
        await w.gateway.refuseSaves(WorkoutsError(.validation, "refused"))
        await w.gateway.holdNextSave()
        let first = Task { await m.moveBlock(from: 0, to: 2) }
        try await until { await w.gateway.saveIsHeld }
        let second = Task { await m.moveBlock(from: 0, to: 1) }
        let once = ids(m)
        try await until { ids(m) != once }
        await w.gateway.releaseSave()
        _ = await (first.value, second.value)
        #expect(await w.workout("w-legs1").items.map(\.id) == old)
        #expect(ids(m) == old)
        #expect(m.flow.flash == .failed)
    }

    @Test("[RF-SAU-TREINO-008] A leitura de quem estava na tela não volta depois de escolher outra pessoa")
    func readOfThePreviousMember() async throws {
        let w = await World()
        let m = await legs(w)
        await w.gateway.holdNextRead()
        let late = Task { await m.refresh() }
        try await until { await w.gateway.readIsHeld }
        await m.select(member: World.m)
        #expect(m.data?.member.id == World.m)
        await w.gateway.releaseRead()
        await late.value
        #expect(m.data?.member.id == World.m && m.flow.memberId == World.m)
    }
}

/// DIV-2188: "Adicionar N ao Dia" waits for the change that is being saved and starts from what it left.
@Suite("DIV-2188 Adicionar ao dia enquanto outra mudança é gravada") @MainActor struct AddingInTurnTests {
    private func until(_ done: () async -> Bool) async throws {
        for _ in 0..<500 {
            if await done() { return }
            try await Task.sleep(for: .milliseconds(10))
        }
        Issue.record("It did not happen in 5 seconds.")
    }

    private func legs(_ w: World) async -> (TrainingModel, LibraryModel) {
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await m.refresh()
        m.tab = .day(2)
        let library = LibraryModel(purpose: .addToDay(position: 2), useCases: w.uc, flow: m.flow)
        library.toggle("plank")
        return (m, library)
    }

    @Test("[RF-SAU-TREINO-004] Adicionar enquanto um exercício é removido guarda as duas mudanças")
    func whileRemoving() async throws {
        let w = await World()
        let (m, library) = await legs(w)
        let old = await w.workout("w-legs1").items.map(\.id)
        await w.gateway.holdNextSave()
        let removing = Task { await m.remove(itemId: old[0]) }
        try await until { await w.gateway.saveIsHeld }
        let adding = Task { await library.addSelected(to: m) }
        // Time for the addition to reach the service, if it did not wait.
        try await Task.sleep(for: .milliseconds(200))
        await w.gateway.releaseSave()
        await removing.value
        #expect(await adding.value)
        let items = await w.workout("w-legs1").items
        #expect(Array(items.map(\.id).dropLast()) == Array(old.dropFirst()))
        #expect(items.last?.exercise.id == "plank")
        #expect(m.selectedDay?.workout?.items.map(\.id) == items.map(\.id))
    }

    @Test("[RF-SAU-TREINO-004] O segundo toque em \"Adicionar 1 ao Dia 3\" não repete o exercício")
    func secondTap() async throws {
        let w = await World()
        let (m, library) = await legs(w)
        let before = await w.workout("w-legs1").items.count
        await w.gateway.holdNextSave()
        let first = Task { await library.addSelected(to: m) }
        try await until { await w.gateway.saveIsHeld }
        #expect(library.savingWorkout, "the button shows it is busy")
        #expect(await !library.addSelected(to: m))
        await w.gateway.releaseSave()
        #expect(await first.value)
        #expect(!library.savingWorkout)
        #expect(await w.workout("w-legs1").items.count == before + 1)
    }
}
