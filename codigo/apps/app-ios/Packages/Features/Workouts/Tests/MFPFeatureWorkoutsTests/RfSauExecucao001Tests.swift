import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExecucao001Tests {
    @Test("[RF-SAU-EXECUCAO-001] C01 Iniciar o próximo dia do plano")
    func startNext() async throws {
        let w = await World()
        let overview = try await w.uc.overview(memberId: nil)
        let next = try #require(overview.next?.workout)
        let s = try await w.uc.start(workout: next, member: overview.member, viewer: overview.viewer, freeName: "Treino livre")
        #expect(s.workoutName == "Pernas 1")
        #expect(s.currentIndex == 0)
        #expect(s.exercises.count == 7)
        #expect(await w.store.load(memberId: World.g)?.id == s.id)
    }

    @Test("[RF-SAU-EXECUCAO-001] C02 Iniciar outro treino")
    func startOther() async throws {
        let w = await World()
        let s = try await w.start("w-pull1")
        #expect(s.workoutName == "Puxar 1" && s.workoutId == "w-pull1")
        #expect(s.exercises.map(\.exercise.id).first == "pull-up")
    }

    @Test("[RF-SAU-EXECUCAO-001] C03 Treino livre")
    func free() async throws {
        let w = await World()
        let s = try await w.start(nil)
        #expect(s.isFree)
        #expect(s.exercises.isEmpty)
        #expect(s.workoutName == "Treino livre")
    }

    @Test("[RF-SAU-EXECUCAO-001] C04 Já há uma sessão em andamento")
    func alreadyRunning() async throws {
        let w = await World()
        let first = try await w.start("w-pull1")
        await #expect(throws: WorkoutsError(.conflict, first.id)) { _ = try await w.start("w-legs1") }
        // "Continuar a sessão" reabre a mesma; "Descartar e começar outra" troca.
        #expect(await w.uc.ongoing(memberId: World.g)?.id == first.id)
        let second = try await w.start("w-legs1", replacing: true)
        #expect(await w.uc.ongoing(memberId: World.g)?.id == second.id)
    }
}
