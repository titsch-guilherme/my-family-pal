import Foundation
import Testing
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

/// DIV-2293: the service names the items of a workout by their place. What is done after a change of order goes to the
/// exercise that was chosen, also when the workouts are read again with a sheet open.
@Suite("DIV-2293 A mudança vale para o exercício escolhido") @MainActor struct ItemIdsTests {
    private func legs(_ w: World) async -> TrainingModel {
        await w.gateway.nameItemsByPlace()
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await m.refresh()
        m.tab = .day(2)
        return m
    }

    private func item(_ m: TrainingModel, _ exercise: String) throws -> WorkoutItem {
        try #require(m.selectedDay?.workout?.items.first { $0.exercise.id == exercise })
    }

    private func saved(_ w: World) async -> [WorkoutItem] { await w.workout("w-legs1").items }

    /// The workouts are read again once the change just saved no longer counts over what is read.
    private func readLater(_ w: World, _ m: TrainingModel) async {
        w.clock.advance(20)
        await m.refresh()
    }

    @Test("[RF-SAU-TREINO-012] C02 Logo depois de mover, a remoção tira o exercício escolhido")
    func rightAfterTheMove() async throws {
        let w = await World()
        let m = await legs(w)
        await m.move(itemId: try item(m, "back-squat").id, by: 1)
        #expect(await saved(w).prefix(2).map(\.exercise.id) == ["leg-press-45", "back-squat"])
        await m.remove(itemId: try item(m, "leg-press-45").id)
        let left = await saved(w).map(\.exercise.id)
        #expect(left.first == "back-squat" && !left.contains("leg-press-45"))
    }

    @Test("[RF-SAU-TREINO-011] C01 Séries abertas depois de mover ficam com o exercício quando os treinos são lidos de novo")
    func setsSheetOpen() async throws {
        let w = await World()
        let m = await legs(w)
        await m.move(itemId: try item(m, "back-squat").id, by: 1)
        let press = try item(m, "leg-press-45"), squat = try item(m, "back-squat")
        m.sheet = .sets(itemId: press.id)
        await readLater(w, m)
        #expect(m.item(press.id)?.exercise.id == "leg-press-45")
        await m.saveSets(itemId: press.id, sets: [SetTarget(reps: 5, loadKg: 99)], rest: 45)
        let after = await saved(w)
        #expect(after.first { $0.exercise.id == "leg-press-45" }?.sets == [SetTarget(reps: 5, loadKg: 99)])
        #expect(after.first { $0.exercise.id == "back-squat" }?.sets == squat.sets)
    }

    @Test("[RF-SAU-TREINO-014] O exercício trocado é o escolhido, mesmo com outro aparelho mudando a ordem antes")
    func swapAfterAnotherDevice() async throws {
        let w = await World()
        let m = await legs(w)
        let squat = try item(m, "back-squat")
        m.sheet = .swap(itemId: squat.id, suggestions: [])
        var other = await w.workout("w-legs1")
        other.items = WorkoutRules.move(other.items, itemId: other.items[0].id, by: 1)
        try await w.gateway.saveWorkout(other)
        await readLater(w, m)
        await m.swap(itemId: squat.id, to: ex("push-up"))
        #expect(await saved(w).prefix(2).map(\.exercise.id) == ["leg-press-45", "push-up"])
    }

    @Test("[RF-SAU-TREINO-012] A remoção que esperava a vez tira o exercício escolhido, mesmo com outra pessoa escolhida antes")
    func removalWaitingWhileAnotherMemberIsChosen() async throws {
        let w = await World()
        let m = await legs(w)
        await m.move(itemId: try item(m, "back-squat").id, by: 1)
        let press = try item(m, "leg-press-45"), squat = try item(m, "back-squat")
        await w.gateway.holdNextSave()
        let saving = Task { await m.saveSets(itemId: press.id, sets: [SetTarget(reps: 5, loadKg: 99)], rest: 45) }
        var held = false
        for _ in 0..<500 where !held {
            held = await w.gateway.saveIsHeld
            if !held { try await Task.sleep(for: .milliseconds(10)) }
        }
        try #require(held)
        let removing = Task { await m.remove(itemId: squat.id) }
        // Time for the removal to get in line.
        try await Task.sleep(for: .milliseconds(200))
        await m.select(member: World.m)
        await w.gateway.releaseSave()
        await saving.value
        await removing.value
        let left = await saved(w).map(\.exercise.id)
        #expect(left.first == "leg-press-45" && !left.contains("back-squat"))
        #expect(m.data?.member.id == World.m)
    }

    @Test("[RF-SAU-TREINO-012] Desfazer depois de uma leitura não deixa dois exercícios com o mesmo id")
    func undoAfterReading() async throws {
        let w = await World()
        let m = await legs(w)
        let before = await saved(w).map(\.exercise.id)
        await m.remove(itemId: try item(m, "back-squat").id)
        await readLater(w, m)
        await m.undoRemove()
        #expect(await saved(w).map(\.exercise.id) == before)
        let shown = try #require(m.selectedDay?.workout?.items)
        #expect(Set(shown.map(\.id)).count == shown.count)
        await m.remove(itemId: try item(m, "back-squat").id)
        #expect(await saved(w).map(\.exercise.id) == Array(before.dropFirst()))
    }

    @Test("[RF-SAU-TREINO-014] Desfazer o superset vale também quando os treinos são lidos de novo entre a tela e o toque (DIV-2332)")
    func ungroupAfterReading() async throws {
        let w = await World()
        let m = await legs(w)
        for x in m.selectedDay?.workout?.items.compactMap(\.supersetId) ?? [] { await m.ungroup(x) }
        #expect(await saved(w).allSatisfy { $0.supersetId == nil })
        // A late read: the superset on the screen is still the one of this device, with its id.
        await w.gateway.lagReads(1)
        await m.superset(itemId: try item(m, "back-squat").id)
        let onScreen = try #require(try item(m, "back-squat").supersetId)
        await readLater(w, m)
        await m.ungroup(onScreen)
        #expect(await saved(w).allSatisfy { $0.supersetId == nil })
    }

    @Test("O superset guarda o id da tela, e um novo não repete o de outro")
    func keepingSupersets() {
        func it(_ id: String, _ e: String, _ s: String?) -> WorkoutItem { WorkoutItem(id: id, exercise: ex(e), sets: [], supersetId: s) }
        let shown = [it("a", "push-up", nil), it("b", "crunch", nil), it("c", "back-squat", "ss-1"), it("d", "leg-press-45", "ss-1")]
        let read = [it("w-0", "push-up", "ss-1"), it("w-1", "crunch", "ss-1"), it("w-2", "back-squat", "ss-2"), it("w-3", "leg-press-45", "ss-2")]
        #expect(WorkoutRules.keepingIds(read, of: shown).map(\.supersetId) == ["ss-1+", "ss-1+", "ss-1", "ss-1"])
    }

    @Test("Os ids seguem o exercício, também repetido no treino, e um novo nunca repete um id")
    func keepingIds() {
        func it(_ id: String, _ e: String) -> WorkoutItem { WorkoutItem(id: id, exercise: ex(e), sets: []) }
        let shown = [it("w-1", "push-up"), it("w-2", "crunch"), it("w-3", "push-up")]
        let read = [it("w-0", "crunch"), it("w-1", "push-up"), it("w-2", "back-squat"), it("w-3", "push-up")]
        let kept = WorkoutRules.keepingIds(read, of: shown)
        #expect(kept.map(\.exercise.id) == read.map(\.exercise.id))
        #expect(kept.map(\.id) == ["w-2", "w-1", "w-2+", "w-3"])
    }
}
