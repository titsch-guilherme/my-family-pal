import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExecucao008Tests {
    @Test("[RF-SAU-EXECUCAO-008] C01 Salvar")
    func save() async throws {
        let w = await World()
        var s = try await w.start("w-legs1")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(try await w.uc.save(s) == .saved)
        #expect(await w.uc.ongoing(memberId: World.g) == nil)
        // O plano avança: o próximo passa a ser o Dia 5 (Empurrar 2), com a folga sugerida no meio.
        let overview = try await w.uc.overview(memberId: nil)
        #expect(overview.next?.workout?.name == "Empurrar 2")
        #expect(await w.gateway.finished.first?.state == .completed)
    }

    @Test("[RF-SAU-EXECUCAO-008] C02 Atualizar o treino com as mudanças")
    func updateWorkout() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.go(&s, to: 1)
        SessionRules.swap(&s, to: ex("one-arm-dumbbell-row"), history: [])
        SessionRules.addSet(&s, exercise: 0)
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(SessionRules.structureChanged(s, original: await w.workout("w-pull1")))
        _ = try await w.uc.save(s, options: SaveOptions(updateWorkout: true))
        let updated = await w.workout("w-pull1")
        #expect(updated.items[1].exercise.id == "one-arm-dumbbell-row")
        #expect(updated.items[0].sets.count == 4)
    }

    @Test("[RF-SAU-EXECUCAO-008] C02 Atualizar o treino depois de trocar no meio: o novo toma o lugar com as séries do treino")
    func updateWorkoutAfterSwapHalfway() async throws {
        let w = await World()
        let original = await w.workout("w-pull1")
        var s = try await w.start("w-pull1")
        SessionRules.logSet(&s, exercise: 1, set: 0, at: w.clock.now)
        SessionRules.go(&s, to: 1)
        SessionRules.swap(&s, to: ex("one-arm-dumbbell-row"), history: [])
        #expect(SessionRules.swapToKeep(s)?.exercise.id == "one-arm-dumbbell-row" && SessionRules.structureChanged(s, original: original))
        let updated = SessionRules.updatedWorkout(original, from: s, applyChanges: true, useLoads: false)
        #expect(updated.items.count == original.items.count)
        #expect(updated.items[1].exercise.id == "one-arm-dumbbell-row" && updated.items[1].sets.count == original.items[1].sets.count)
    }

    @Test("[RF-SAU-EXECUCAO-008] C02 A troca pulada depois não vai para o treino (DEC-566)")
    func skippedSwapIsNotOffered() async throws {
        let w = await World()
        let original = await w.workout("w-pull1")
        var s = try await w.start("w-pull1")
        SessionRules.go(&s, to: 1)
        SessionRules.swap(&s, to: ex("one-arm-dumbbell-row"), history: [])
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        SessionRules.go(&s, to: 1)
        SessionRules.swap(&s, to: ex("plank"), history: [])
        SessionRules.skip(&s)
        #expect(SessionRules.swapToKeep(s) == nil && !SessionRules.structureChanged(s, original: original))
        let updated = SessionRules.updatedWorkout(original, from: s, applyChanges: true, useLoads: false)
        #expect(updated.items.map(\.exercise.id) == original.items.map(\.exercise.id) && updated.items.map(\.sets) == original.items.map(\.sets))
    }

    @Test("[RF-SAU-EXECUCAO-008] C03 Atualizar as cargas alvo")
    func updateLoads() async throws {
        let w = await World()
        var s = try await w.start("w-legs1")
        SessionRules.go(&s, to: 1)
        SessionRules.logCurrentSet(&s, value: LoggedSet(loadKg: 160, reps: 12), at: w.clock.now)
        _ = try await w.uc.save(s, options: SaveOptions(useTodayLoads: true))
        #expect(await w.workout("w-legs1").items[1].sets.map(\.loadKg) == [160, 150, 150])
    }

    @Test("[RF-SAU-EXECUCAO-008] C04 Descartar")
    func discard() async throws {
        let w = await World()
        var s = try await w.start("w-legs1")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        await w.uc.discard(s)
        #expect(await w.uc.ongoing(memberId: World.g) == nil)
        #expect(await w.gateway.finished.isEmpty)
        // A sessão nunca foi iniciada no serviço: o descarte não chama o serviço (cr01 SAU-011).
        #expect(await w.gateway.discarded.isEmpty)
        #expect(try await w.uc.overview(memberId: nil).next?.workout?.name == "Puxar 1")
    }

    @Test("[RF-SAU-EXECUCAO-008] C05 Sem séries")
    func noSets() async throws {
        let w = await World()
        let s = try await w.start("w-legs1")
        #expect(!s.canSave)
        await #expect(throws: WorkoutsError(.validation, "no-sets")) { _ = try await w.uc.save(s) }
        #expect(await w.gateway.finished.isEmpty)
    }
}
