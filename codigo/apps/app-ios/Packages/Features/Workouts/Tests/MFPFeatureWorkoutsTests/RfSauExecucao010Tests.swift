import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExecucao010Tests {
    @Test("[RF-SAU-EXECUCAO-010] C01 Responsável conduz")
    func guardianLeads() async throws {
        let w = await World()
        var s = try await w.start("w-theo-a", member: World.t)
        #expect(s.memberId == World.t && s.recordedBy == World.g)
        #expect(s.workoutName == "Corpo todo A")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        _ = try await w.uc.save(s)
        let saved = try #require(await w.gateway.finished.first)
        #expect(saved.memberId == World.t && saved.recordedBy == World.g)
        let request = HTTPWorkoutsGateway.finishRequest(saved, familyId: "f-1", options: .init())
        #expect(request.recordedBy == World.g && request.memberId == World.t)
    }

    @Test("[RF-SAU-EXECUCAO-010] C02 Dependente com conta")
    func execucao010DependentWithAccount() async throws {
        let w = await World(withLia: true)
        await w.gateway.setViewer(World.lia)
        let lia = try await w.viewer()
        let wk = try await w.uc.createWorkout(name: "Meu treino", items: [WorkoutRules.newItem(id: "a", exercise: ex("push-up"))],
                                              for: w.member(World.lia), viewer: lia)
        var s = try await w.uc.start(workout: wk, member: w.member(World.lia), viewer: lia, freeName: "Treino livre")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(try await w.uc.save(s) == .saved)
        #expect(!WorkoutAccess.canDeleteSession(viewer: lia))
    }

    @Test("[RF-SAU-EXECUCAO-010] C03 Sessões simultâneas na família")
    func simultaneous() async throws {
        let w = await World()
        let mine = try await w.start("w-pull1")
        await w.gateway.setViewer(World.m)
        let hers = try await w.start("w-marina-a", member: World.m)
        #expect(await w.uc.ongoing(memberId: World.g)?.id == mine.id)
        #expect(await w.uc.ongoing(memberId: World.m)?.id == hers.id)
    }
}
