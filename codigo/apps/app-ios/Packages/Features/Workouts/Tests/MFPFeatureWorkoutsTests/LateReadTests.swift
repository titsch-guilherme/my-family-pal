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
