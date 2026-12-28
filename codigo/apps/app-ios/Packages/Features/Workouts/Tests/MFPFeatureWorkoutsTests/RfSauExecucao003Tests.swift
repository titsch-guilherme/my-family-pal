import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExecucao003Tests {
    @Test("[RF-SAU-EXECUCAO-003] C01 Acrescentar série")
    func addSet() async throws {
        let w = await World()
        var s = try await w.start("w-legs1")
        SessionRules.addSet(&s, exercise: 0)
        #expect(s.exercises[0].sets.count == 5)
        #expect(s.exercises[0].sets[4].value == s.exercises[0].sets[3].value)
    }

    @Test("[RF-SAU-EXECUCAO-003] C02 Remover série")
    func removeSet() async throws {
        let w = await World()
        var s = try await w.start("w-legs1")
        let removed = try #require(SessionRules.removeSet(&s, exercise: 0, set: 3))
        #expect(s.exercises[0].sets.count == 3)
        SessionRules.undoRemove(&s, from: s.exercises[0], set: 3, removed)
        #expect(s.exercises[0].sets.count == 4 && s.exercises[0].sets[3] == removed)
        // Série já feita não sai sem querer.
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(SessionRules.removeSet(&s, exercise: 0, set: 0) == nil)
    }

    @Test("[RF-SAU-EXECUCAO-003] C03 O treino não muda sozinho")
    func workoutUnchanged() async throws {
        let w = await World()
        let original = await w.workout("w-legs1")
        var s = try await w.start("w-legs1")
        SessionRules.addSet(&s, exercise: 0)
        _ = SessionRules.removeSet(&s, exercise: 1, set: 2)
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        await w.uc.persist(s, language: .ptBR)
        #expect(SessionRules.structureChanged(s, original: original))
        _ = try await w.uc.save(s)
        #expect(await w.workout("w-legs1").items == original.items)
    }
}

/// Acrescentar e remover série na tela da execução (mockado: SessionModel sobre os repositórios em memória).
@MainActor @Suite struct RfSauExecucao003ScreenTests {
    @MainActor func screen() async throws -> (World, SessionModel) {
        let w = await World()
        let f = WorkoutsFlow(memberId: World.g)
        f.session = try await w.start("w-pull1")
        let m = SessionModel(useCases: w.uc, flow: f)
        m.syncFields()
        return (w, m)
    }

    @Test("[RF-SAU-EXECUCAO-003] C01 Acrescentar série na tela")
    @MainActor func addScreen() async throws {
        let (_, m) = try await screen()
        let before = try #require(m.session?.current?.sets.count)
        m.addSet()
        #expect(m.session?.current?.sets.count == before + 1)
    }

    @Test("[RF-SAU-EXECUCAO-003] C02 Remover série na tela")
    @MainActor func removeScreen() async throws {
        let (_, m) = try await screen()
        m.logCurrentSet()
        m.skipRest()
        let e = try #require(m.session?.current)
        // Sai a última por fazer, sem confirmação; "Desfazer" a devolve no mesmo lugar.
        let r = try #require(e.removableSet)
        #expect(r == e.sets.count - 1)
        m.removeSet(r)
        #expect(m.session?.current?.sets.count == e.sets.count - 1)
        #expect(T.sessionSetRemoved(r + 1) == "Série \(r + 1) removida.")
        m.undoRemoveSet()
        #expect(m.session?.current?.sets == e.sets)
        // Com uma série só, não há o que remover.
        while let last = m.session?.current?.removableSet { m.removeSet(last) }
        #expect(m.session?.current?.sets.count == 1)
    }

    @Test("[RF-SAU-EXECUCAO-003] C03 O treino não muda sozinho na tela")
    @MainActor func workoutUnchangedScreen() async throws {
        let w = await World()
        let original = await w.workout("w-pull1")
        let f = WorkoutsFlow(memberId: World.g)
        f.stack = [.session]
        f.session = try await w.start("w-pull1")
        let m = SessionModel(useCases: w.uc, flow: f)
        m.syncFields()
        // Uma série a mais no primeiro exercício e uma a menos no segundo, só na sessão.
        m.addSet()
        m.go(to: 1)
        let r = try #require(m.session?.current?.removableSet)
        m.removeSet(r)
        m.go(to: 0)
        m.logCurrentSet()
        m.finish()
        // Salvar sem marcar "Atualizar o treino com essas mudanças" deixa o treino como era.
        let summary = SummaryModel(useCases: w.uc, flow: f)
        #expect(summary.updateWorkout == false)
        #expect(await summary.save())
        #expect(await w.workout("w-pull1").items == original.items)
    }
}
