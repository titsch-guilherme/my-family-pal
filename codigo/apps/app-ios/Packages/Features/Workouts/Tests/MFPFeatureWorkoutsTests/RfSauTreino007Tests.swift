import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauTreino007Tests {
    @Test("[RF-SAU-TREINO-007] C01 Registrar sessão")
    func logSession() async throws {
        let w = await World()
        var s = try await w.start("w-push1")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        w.clock.advance(45 * 60)
        s.endedAt = w.clock.now
        #expect(try await w.uc.save(s) == .saved)
        let saved = try #require(await w.gateway.finished.first)
        #expect(saved.workoutId == "w-push1")
        #expect(SessionSummary(saved, endedAt: saved.endedAt!).durationMinutes == 45)
        #expect(await w.workout("w-push1").lastSessionAt == w.clock.now)
    }

    @Test("[RF-SAU-TREINO-007] C02 Sessão com ajustes")
    func withAdjustments() async throws {
        let w = await World()
        var s = try await w.start("w-push1")
        SessionRules.logCurrentSet(&s, value: LoggedSet(loadKg: 65, reps: 10), at: w.clock.now)
        _ = try await w.uc.save(s)
        #expect(try await w.gateway.history(memberId: World.g, exerciseId: "barbell-bench-press").last?.sets == [LoggedSet(loadKg: 65, reps: 10)])
        #expect(await w.workout("w-push1").items[0].sets.allSatisfy { $0.loadKg == 60 })
    }

    @Test("[RF-SAU-TREINO-007] C03 Dependente com conta vinculada")
    func treino007DependentWithAccount() async throws {
        let w = await World(withLia: true)
        await w.gateway.setViewer(World.lia)
        let lia = try await w.member(World.lia)
        let wk = try await w.uc.createWorkout(name: "Meu treino", items: [WorkoutRules.newItem(id: "a", exercise: ex("push-up"))], for: lia, viewer: w.viewer())
        var s = try await w.uc.start(workout: wk, member: lia, viewer: w.viewer(), freeName: "Treino livre")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(try await w.uc.save(s) == .saved)
        #expect(await w.gateway.finished.map(\.memberId) == [World.lia])
    }
}
