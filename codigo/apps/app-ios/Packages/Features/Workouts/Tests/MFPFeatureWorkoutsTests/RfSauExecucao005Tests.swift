import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExecucao005Tests {
    @Test("[RF-SAU-EXECUCAO-005] C01 Ir para outro exercício")
    func goTo() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        SessionRules.go(&s, to: 3)
        #expect(s.current?.exercise.id == "dumbbell-pullover")
        #expect(s.exercises[0].doneCount == 1)
        SessionRules.go(&s, to: 0)
        #expect(s.current?.currentSetIndex == 1)
    }

    @Test("[RF-SAU-EXECUCAO-005] C02 Trocar na hora")
    func swapNow() async throws {
        let w = await World()
        let original = await w.workout("w-pull1")
        var s = try await w.start("w-pull1")
        SessionRules.go(&s, to: s.index(of: "barbell-bent-over-row"))
        let suggestions = try await w.uc.swapSuggestions(for: ex("barbell-bent-over-row"), language: .ptBR)
        let row = try #require(suggestions.first { $0.id == "one-arm-dumbbell-row" })
        SessionRules.swap(&s, to: row, history: [])
        #expect(s.current?.exercise.id == "one-arm-dumbbell-row")
        #expect(s.current?.swappedFrom?.id == "barbell-bent-over-row")
        #expect(s.current?.sets.map(\.target.reps) == [13, 9, 11, 11])
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        _ = try await w.uc.save(s)
        #expect(await w.workout("w-pull1").items == original.items)
    }

    @Test("[RF-SAU-EXECUCAO-005] C03 Adicionar exercício na hora")
    func addNow() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.go(&s, to: 2)
        SessionRules.addExercise(&s, ex("dumbbell-shrug"), id: "added", history: [])
        #expect(s.exercises[3].exercise.name(.ptBR) == "Encolhimento com halteres")
        #expect(s.exercises[3].sets.count == 3 && s.exercises[3].addedToday)
        #expect(s.currentIndex == 3 && s.exercises.count == 8)
    }

    @Test("[RF-SAU-EXECUCAO-005] C04 Pular exercício")
    func skip() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.skip(&s)
        #expect(s.exercises[0].skipped)
        #expect(s.currentIndex == 1)
        #expect(s.totalSets == 24 - 4)
    }
}
