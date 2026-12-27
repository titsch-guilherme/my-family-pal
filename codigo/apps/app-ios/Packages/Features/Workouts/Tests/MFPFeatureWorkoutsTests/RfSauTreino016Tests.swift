import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauTreino016Tests {
    @Test("[RF-SAU-TREINO-016] C01 Copiar para outro adulto")
    func toAdult() async throws {
        let w = await World()
        let members = try await w.gateway.members()
        let plan = try #require(await w.gateway.planOf(World.g))
        #expect(WorkoutAccess.copyTargets(members, viewer: try await w.viewer(), source: World.g).map(\.id) == [World.m, World.t])
        try await w.uc.copyPlan(plan, to: w.member(World.m), viewer: w.viewer(), members: members)
        let copy = try #require(await w.gateway.planOf(World.m))
        #expect(copy.name == plan.name && copy.cycle.count == 8)
        let marina = try await w.gateway.workouts(memberId: World.m)
        let legs = try #require(marina.first { $0.name == "Pernas 1" })
        #expect(legs.items[1].sets.allSatisfy { $0.loadKg == 150 })
        #expect(legs.copiedFrom == World.g && legs.lastSessionAt == nil)
    }

    @Test("[RF-SAU-TREINO-016] C02 Copiar para um dependente")
    func toDependent() async throws {
        let w = await World()
        try await w.uc.copyWorkout(w.workout("w-legs1"), to: w.member(World.t), viewer: w.viewer(), members: w.gateway.members())
        let copy = try #require(try await w.gateway.workouts(memberId: World.t).first { $0.name == "Pernas 1" })
        #expect(copy.items.flatMap(\.sets).allSatisfy { $0.loadKg == nil })
        #expect(copy.items[0].sets.map(\.reps) == [10, 8, 8, 6])
    }

    @Test("[RF-SAU-TREINO-016] C03 Cópia independente")
    func independent() async throws {
        let w = await World()
        try await w.uc.copyWorkout(w.workout("w-legs1"), to: w.member(World.m), viewer: w.viewer(), members: w.gateway.members())
        var source = await w.workout("w-legs1")
        source.items.removeLast()
        try await w.uc.updateWorkout(source, member: w.member(World.g), viewer: w.viewer())
        let copy = try #require(try await w.gateway.workouts(memberId: World.m).first { $0.name == "Pernas 1" })
        #expect(copy.items.count == 7)
    }

    @Test("[RF-SAU-TREINO-016] C04 Sem permissão")
    func noPermission() async throws {
        // DIV-015: Marina is a guardian of Theo too, so he is a copy target; a dependent only copies to themselves.
        let marina = await World(viewer: World.m)
        let all = try await marina.gateway.members()
        #expect(WorkoutAccess.copyTargets(all, viewer: try await marina.viewer(), source: World.m).contains { $0.id == World.t })
        let w = await World(viewer: World.lia, withLia: true)
        let members = try await w.gateway.members()
        for source in [World.m, World.lia] {
            #expect(WorkoutAccess.copyTargets(members, viewer: try await w.viewer(), source: source).map(\.id) == [World.lia], "from \(source) (DIV-2290)")
        }
        await #expect(throws: WorkoutsError(.forbidden)) {
            try await w.uc.copyWorkout(w.workout("w-marina-a"), to: w.member(World.t), viewer: w.viewer(), members: members)
        }
    }
}
