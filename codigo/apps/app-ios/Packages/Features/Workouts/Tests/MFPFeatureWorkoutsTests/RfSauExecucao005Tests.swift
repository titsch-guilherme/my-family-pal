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
        #expect(s.current?.sets.map(\.target.reps) == [10, 10, 10])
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
        #expect(s.totalSets == 21 - 3)
    }
}

/// Ir, trocar, adicionar e pular na tela da execução (mockado: SessionModel sobre os repositórios em memória).
@Suite struct RfSauExecucao005SheetTests {
    @MainActor func screen() async throws -> (World, SessionModel) {
        let w = await World()
        let f = WorkoutsFlow(memberId: World.g)
        f.session = try await w.start("w-pull1")
        let m = SessionModel(useCases: w.uc, flow: f)
        m.syncFields()
        return (w, m)
    }

    @Test("[RF-SAU-EXECUCAO-005] C01 Ir para outro exercício na tela")
    @MainActor func goToScreen() async throws {
        let (_, m) = try await screen()
        #expect(m.logTyped())
        m.go(to: 3)
        m.syncFields()
        #expect(m.session?.current?.exercise.id == "dumbbell-pullover" && m.loadText == "14")
        m.go(to: 0)
        #expect(m.session?.current?.currentSetIndex == 1 && m.session?.exercises[0].doneCount == 1)
    }

    @Test("[RF-SAU-EXECUCAO-005] C04 Pular exercício na tela")
    @MainActor func skipScreen() async throws {
        let (_, m) = try await screen()
        m.skipExercise()
        let s = try #require(m.session)
        #expect(s.exercises[0].skipped && s.currentIndex == 1 && s.totalSets == 21 - 3 && m.sheet == nil)
    }

    @Test("[RF-SAU-EXECUCAO-005] C03 Adicionar depois deste pela busca na folha")
    @MainActor func addAfterBySearch() async throws {
        let w = await World()
        let f = WorkoutsFlow(memberId: World.g)
        var s = try await w.start("w-pull1")
        SessionRules.go(&s, to: s.index(of: "dumbbell-pullover"))
        f.session = s
        let m = SessionModel(useCases: w.uc, flow: f)
        m.openAdd()
        m.query = "encolhimento"
        await m.search()
        // O catálogo gerado tem outros encolhimentos (barra, cabo, máquina); o curado vem primeiro.
        #expect(m.found.first?.id == "dumbbell-shrug")
        await m.addAfterCurrent(m.found[0])
        let after = try #require(f.session)
        #expect(after.exercises[4].exercise.id == "dumbbell-shrug" && after.currentIndex == 4 && after.exercises[4].sets.count == 3)
        #expect(m.sheet == nil)
    }

    @Test("[RF-SAU-EXECUCAO-005] C02 Trocar só hoje sem repetir o que já está no treino")
    @MainActor func swapSkipsSessionExercises() async throws {
        let w = await World()
        let f = WorkoutsFlow(memberId: World.g)
        var s = try await w.start("w-pull1")
        SessionRules.go(&s, to: s.index(of: "dumbbell-pullover"))
        f.session = s
        let m = SessionModel(useCases: w.uc, flow: f)
        await m.openSwap()
        guard case .swap(let list)? = m.sheet else { Issue.record("sem folha"); return }
        let inSession = Set(s.exercises.map(\.exercise.id))
        #expect(!list.isEmpty && list.allSatisfy { !inSession.contains($0.id) })
    }
}
