import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExecucao007Tests {
    @Test("[RF-SAU-EXECUCAO-007] C01 Resumo")
    func summary() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        while SessionRules.logCurrentSet(&s, at: w.clock.now) {}
        w.clock.advance(58 * 60)
        let summary = SessionSummary(s, endedAt: w.clock.now)
        #expect(summary.durationMinutes == 58)
        #expect(summary.sets == 21)
        #expect(SessionRules.needsCompletionConfirmation(s) == nil)
        #expect(summary.primary.isSuperset(of: [.back, .biceps, .triceps]))
        #expect(summary.secondary.isDisjoint(with: summary.primary))
        #expect(summary.exercises.count == 7)
        let pullover = try #require(summary.exercises.first { $0.exercise.exercise.id == "dumbbell-pullover" })
        #expect(pullover.rows.map(\.oneRepMax) == [19.5, 19.5, 19.5])
        let pullUp = try #require(summary.exercises.first { $0.exercise.exercise.id == "pull-up" })
        #expect(pullUp.rows.allSatisfy { $0.oneRepMax == nil })
    }

    @Test("[RF-SAU-EXECUCAO-007] C02 Recordes em destaque")
    func records() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.go(&s, to: s.index(of: "dumbbell-pullover"))
        SessionRules.logCurrentSet(&s, value: LoggedSet(loadKg: 15, reps: 12), at: w.clock.now)
        SessionRules.go(&s, to: s.index(of: "barbell-curl"))
        SessionRules.logCurrentSet(&s, value: LoggedSet(loadKg: 27.5, reps: 10), at: w.clock.now)
        let summary = SessionSummary(s, endedAt: w.clock.now)
        #expect(summary.records == 2)
        #expect(summary.exercises.flatMap(\.rows).filter(\.set.record).count == 2)
    }

    @Test("[RF-SAU-EXECUCAO-007] C03 Séries não feitas")
    func missingSets() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        for _ in 0..<18 { SessionRules.logCurrentSet(&s, at: w.clock.now) }
        let pending = try #require(SessionRules.needsCompletionConfirmation(s))
        #expect(pending.done == 18 && pending.total == 21)
    }

    @Test("[RF-SAU-EXECUCAO-007] C04 Volume com halteres")
    func dumbbellVolume() {
        let sets = Array(repeating: LoggedSet(loadKg: 14, reps: 12), count: 3)
        #expect(Records.volume(sets, equipment: .dumbbellPair) == 1_008)
        #expect(Records.volume(sets, equipment: .dumbbellSingle) == 504)
    }
}

/// Resumo pelo deslizar e "Salvar treino" com séries faltando (mockado: modelos sobre os repositórios em memória).
@MainActor @Suite struct RfSauExecucao007ScreenTests {
    @Test("[RF-SAU-EXECUCAO-007] C03 Séries não feitas na tela")
    @MainActor func incompleteScreen() async throws {
        let w = await World()
        let f = WorkoutsFlow(memberId: World.g)
        f.stack = [.session]
        f.session = try await w.start("w-pull1")
        let m = SessionModel(useCases: w.uc, flow: f)
        m.logCurrentSet()
        m.finish()
        let summary = SummaryModel(useCases: w.uc, flow: f)
        // Abrir o resumo não pergunta; "Salvar treino" pergunta e não salva.
        #expect(summary.dialog == nil)
        #expect(await summary.requestSave() == false)
        guard case .incomplete(let done, let total)? = summary.dialog else { Issue.record("sem a pergunta"); return }
        #expect(done == 1 && T.summaryIncompleteTitle(done, total) == "Concluir com 1 de \(total) séries?")
        #expect(T.summarySaveAnyway == "Salvar assim" && T.summaryBackToWorkout == "Voltar ao treino")
        summary.backToWorkout()
        #expect(f.screen == .session && f.session?.exercises[0].doneCount == 1)
    }

    @Test("[RF-SAU-EXECUCAO-007] C05 Ir ao resumo e voltar na tela")
    @MainActor func summaryAndBack() async throws {
        let w = await World()
        let f = WorkoutsFlow(memberId: World.g)
        f.stack = [.session]
        f.session = try await w.start("w-pull1")
        let m = SessionModel(useCases: w.uc, flow: f)
        m.logCurrentSet()
        m.skipRest()
        let last = try #require(f.session?.exercises.count) - 1
        m.go(to: last)
        // Deslizar para a esquerda no último exercício leva ao resumo; para a direita, de volta, sem perder nada.
        m.goNext()
        #expect(f.screen == .summary)
        SummaryModel(useCases: w.uc, flow: f).backToWorkout()
        #expect(f.screen == .session && f.session?.currentIndex == last && f.session?.exercises[0].doneCount == 1)
    }
}

extension RfSauExecucao007ScreenTests {
    @Test("[RF-SAU-EXECUCAO-007] C01 Resumo na tela")
    @MainActor func lastSetOpensSummary() async throws {
        let w = await World()
        let f = WorkoutsFlow(memberId: World.g)
        f.stack = [.session]
        f.session = try await w.start("w-pull1")
        let m = SessionModel(useCases: w.uc, flow: f)
        // Cada série feita leva adiante; só a última do treino abre o resumo, sem descanso.
        var guardCount = 0
        while f.screen == .session, guardCount < 60 {
            m.logCurrentSet(); m.skipRest(); guardCount += 1
        }
        #expect(f.screen == .summary)
        let s = try #require(f.session)
        #expect(s.exercises.allSatisfy(\.isComplete) && s.rest == nil && s.endedAt != nil)
    }
}

extension RfSauExecucao007ScreenTests {
    @MainActor func summaryScreen(_ log: (SessionModel, WorkoutsFlow) -> Void) async throws -> (SummaryModel, SessionSummary) {
        let w = await World()
        let f = WorkoutsFlow(memberId: World.g)
        f.stack = [.session]
        f.session = try await w.start("w-pull1")
        let m = SessionModel(useCases: w.uc, flow: f)
        log(m, f)
        m.finish()
        let summary = SummaryModel(useCases: w.uc, flow: f)
        return (summary, try #require(summary.summary))
    }

    @Test("[RF-SAU-EXECUCAO-007] C02 Recordes em destaque na tela")
    @MainActor func recordsScreen() async throws {
        let (_, s) = try await summaryScreen { m, f in
            m.go(to: f.session!.index(of: "dumbbell-pullover"))
            m.logCurrentSet(LoggedSet(loadKg: 15, reps: 12))
            m.skipRest()
            m.go(to: f.session!.index(of: "barbell-curl"))
            m.logCurrentSet(LoggedSet(loadKg: 27.5, reps: 10))
        }
        // O resumo conta os dois recordes e marca as duas séries.
        #expect(s.records == 2)
        #expect(s.exercises.flatMap(\.rows).filter(\.set.record).count == 2)
    }

    @Test("[RF-SAU-EXECUCAO-007] C04 Volume com halteres na tela")
    @MainActor func dumbbellVolumeScreen() async throws {
        let (_, s) = try await summaryScreen { m, f in
            m.go(to: f.session!.index(of: "dumbbell-pullover"))
            for _ in 0..<3 { m.logCurrentSet(LoggedSet(loadKg: 14, reps: 12)); m.skipRest() }
        }
        // Só o pullover foi feito: halter em par conta as duas mãos, 3 × 12 × 14 × 2.
        #expect(s.exercises.map(\.exercise.exercise.id) == ["dumbbell-pullover"])
        #expect(s.volumeKg == 1_008)
    }
}

