import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauTreino005Tests {
    @Test("[RF-SAU-TREINO-005] C01 Exclusão")
    func delete() async throws {
        let w = await World()
        let history = try await w.gateway.history(memberId: World.g, exerciseId: "dumbbell-pullover")
        try await w.uc.deleteWorkout(w.workout("w-push2"), member: w.member(World.g), viewer: w.viewer())
        #expect(await w.gateway.workout("w-push2") == nil)
        let plan = try #require(await w.gateway.planOf(World.g))
        #expect(!plan.cycle.contains(.workout("w-push2")))
        #expect(PlanRules.counts(plan.cycle) == (7, 5, 2))
        #expect(try await w.gateway.history(memberId: World.g, exerciseId: "dumbbell-pullover") == history)
    }
}
