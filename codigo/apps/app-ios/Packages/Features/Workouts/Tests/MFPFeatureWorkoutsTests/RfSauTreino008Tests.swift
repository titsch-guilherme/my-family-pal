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

    @Test("[RF-SAU-TREINO-008] C02 Membro adulto também é responsável")
    func adultMemberIsGuardian() async throws {
        // DIV-015 (RN-IDF-MEMBRO-004): every active adult is a guardian (admin or not), so Marina manages Theo's workouts.
        let marina = await World(viewer: World.m)
        let theo = try await marina.member(World.t)
        #expect(WorkoutAccess.canManage(theo, viewer: try await marina.viewer()))
        let created = try await marina.uc.createWorkout(name: "Corpo todo C", items: [WorkoutRules.newItem(id: "a", exercise: ex("goblet-squat"))],
                                                        for: theo, viewer: marina.viewer())
        #expect(created.memberId == World.t)
        #expect(created.createdBy == World.m)
    }

    @Test("[RF-SAU-TREINO-008] C03 Quem não é responsável")
    func notGuardian() async throws {
        // Only someone who is not an adult of the family is refused: a dependent with an account, for another dependent.
        let w = await World(viewer: World.lia, withLia: true)
        let other = try await w.member(World.t)
        await #expect(throws: WorkoutsError(.forbidden)) {
            _ = try await w.uc.createWorkout(name: "X", items: [WorkoutRules.newItem(id: "a", exercise: ex("push-up"))], for: other, viewer: w.viewer())
        }
        await #expect(throws: WorkoutsError(.forbidden)) { _ = try await w.uc.overview(memberId: World.t) }
    }
}
