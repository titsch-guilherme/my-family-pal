import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauTreino005Tests {
    @Test("[RF-SAU-TREINO-005] C01 Exclusão")
    func treino005Delete() async throws {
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

@Suite struct RfSauTreino005EditTests {
    @Test("[RF-SAU-TREINO-004][RF-SAU-TREINO-005] Editar e excluir pela tela do plano")
    @MainActor func editAndDelete() async throws {
        let w = await World()
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await m.refresh()
        m.tab = .day(2)
        #expect(await m.rename(workoutId: "w-legs1", to: " Pernas A "))
        #expect(await w.workout("w-legs1").name == "Pernas A")
        #expect(!(await m.rename(workoutId: "w-legs1", to: "  ")))
        // Two quick taps on "Salvar": only one of them closes the screen.
        async let first = m.rename(workoutId: "w-legs1", to: "Pernas B")
        async let second = m.rename(workoutId: "w-legs1", to: "Pernas B")
        let closed = await [first, second]
        #expect(closed.filter { $0 }.count == 1)
        #expect(await m.deleteWorkout("w-legs1"))
        #expect(await w.gateway.workout("w-legs1") == nil)
        #expect(m.tab == .overview)
        #expect(m.data?.days.contains { $0.workout?.id == "w-legs1" } == false)
    }
}
