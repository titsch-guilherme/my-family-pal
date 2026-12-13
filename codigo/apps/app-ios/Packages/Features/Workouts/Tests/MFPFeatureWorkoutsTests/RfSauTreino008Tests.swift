import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauTreino008Tests {
    @Test("[RF-SAU-TREINO-008] C01 Responsável")
    func treino008Guardian() async throws {
        let w = await World()
        let theo = try await w.member(World.t)
        let created = try await w.uc.createWorkout(name: "Corpo todo C", items: [WorkoutRules.newItem(id: "a", exercise: ex("goblet-squat"))],
                                                   for: theo, viewer: w.viewer())
        #expect(created.memberId == World.t)
        #expect(created.createdBy == World.g)
        let overview = try await w.uc.overview(memberId: World.t)
        #expect(overview.plan?.name == "Corpo todo")
        #expect(overview.plan?.createdBy == World.g)
    }

    @Test("[RF-SAU-TREINO-008] C02 Não responsável")
    func notGuardian() async throws {
        let w = await World(viewer: World.m)
        let theo = try await w.member(World.t)
        await #expect(throws: WorkoutsError(.forbidden)) {
            _ = try await w.uc.createWorkout(name: "X", items: [WorkoutRules.newItem(id: "a", exercise: ex("push-up"))], for: theo, viewer: w.viewer())
        }
        await #expect(throws: WorkoutsError(.forbidden)) { _ = try await w.uc.overview(memberId: World.t) }
    }
}
