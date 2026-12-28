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
        // A barra de passos do resumo volta direto a um exercício.
        m.goNext()
        SummaryModel(useCases: w.uc, flow: f).backToExercise(2)
        #expect(f.screen == .session && f.session?.currentIndex == 2 && f.session?.exercises[0].doneCount == 1)
    }
}

extension RfSauExecucao007ScreenTests {
    @Test("[RF-SAU-EXECUCAO-007] C05 \"Concluir treino\" no rodapé do último exercício leva ao resumo")
    @MainActor func finishFromFooter() async throws {
        let w = await World()
        let f = WorkoutsFlow(memberId: World.g)
        f.stack = [.session]
        f.session = try await w.start("w-pull1")
        let m = SessionModel(useCases: w.uc, flow: f)
        #expect(m.mainAction == .logSet)
        let last = try #require(f.session?.exercises.count) - 1
        // O último está em superset com o anterior: a sessão alterna entre os dois, e o teste volta a ele a cada série.
        for _ in 0..<3 { m.go(to: last); m.logCurrentSet(); m.skipRest() }
        // Feito o último, a sessão vai ao que falta; de volta a ele, o rodapé conclui.
        m.go(to: last)
        #expect(m.mainAction == .finish)
        m.finish()
        #expect(f.screen == .summary)
    }

    @Test("[RF-SAU-EXECUCAO-007] C05 Num exercício feito no meio do treino, o rodapé leva ao que falta")
    @MainActor func nextFromFooter() async throws {
        let w = await World()
        let f = WorkoutsFlow(memberId: World.g)
        f.stack = [.session]
        f.session = try await w.start("w-pull1")
        let m = SessionModel(useCases: w.uc, flow: f)
        for _ in 0..<3 { m.logCurrentSet(); m.skipRest() }
        m.go(to: 0)
        #expect(m.mainAction == .nextExercise)
        m.goToPending()
        #expect(f.session?.currentIndex == 1 && m.mainAction == .logSet)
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

/// Corrigir uma série no resumo (RF-SAU-EXECUCAO-007 C06).
@Suite struct RfSauExecucao007EditTests {
    @Test("[RF-SAU-EXECUCAO-007] C06 Corrigir uma série no resumo")
    func correctRules() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        let e = s.index(of: "dumbbell-pullover")
        for i in 0..<3 { _ = SessionRules.logSet(&s, exercise: e, set: i, value: LoggedSet(loadKg: 14, reps: 12), at: w.clock.now) }
        let before = SessionSummary(s, endedAt: w.clock.now)
        #expect(before.volumeKg == 1_008 && before.records == 0)
        SessionRules.correct(&s, exercise: e, set: 0, value: LoggedSet(loadKg: 16, reps: 12))
        let after = SessionSummary(s, endedAt: w.clock.now)
        // Halter em par: 2 × 12 × (16 + 14 + 14).
        #expect(after.volumeKg == 1_056)
        #expect(after.records == 1 && after.exercises[0].rows[0].set.record)
    }

    @MainActor func open() async throws -> (World, WorkoutsFlow, SummaryModel, String) {
        let w = await World()
        let f = WorkoutsFlow(memberId: World.g)
        f.stack = [.session, .summary]
        var s = try await w.start("w-pull1")
        let e = s.index(of: "dumbbell-pullover")
        for i in 0..<3 { _ = SessionRules.logSet(&s, exercise: e, set: i, value: LoggedSet(loadKg: 14, reps: 12), at: w.clock.now) }
        f.session = s
        return (w, f, SummaryModel(useCases: w.uc, flow: f), s.exercises[e].id)
    }

    @Test("[RF-SAU-EXECUCAO-007] C06 Corrigir uma série no resumo na tela")
    @MainActor func correctScreen() async throws {
        let (w, f, m, id) = try await open()
        m.editSet(id, 0)
        #expect(m.edit == SummaryModel.Edit(exerciseId: id, set: 0, load: "14", reps: "12"))
        m.edit?.load = "16"
        m.finishEdit()
        #expect(m.edit == nil)
        let sum = try #require(m.summary)
        #expect(sum.volumeKg == 1_056 && sum.records == 1)
        // A correção fica guardada no aparelho e vai com o treino salvo.
        try await f.close {}
        let kept = try #require(await w.store.load(memberId: World.g))
        #expect(kept.exercises.first { $0.id == id }?.sets[0].value.loadKg == 16)
    }

    @Test("[RF-SAU-EXECUCAO-007] C06 Campo vazio não grava, e tocar de novo na série fecha a correção")
    @MainActor func incompleteEdit() async throws {
        let (_, f, m, id) = try await open()
        m.editSet(id, 1)
        m.edit?.load = ""
        #expect(m.editedValue == nil)
        m.finishEdit()
        #expect(m.edit != nil && f.session?.exercises.first { $0.id == id }?.sets[1].value.loadKg == 14)
        m.edit?.load = "14"; m.edit?.reps = "0"
        #expect(m.editedValue == nil)
        m.editSet(id, 1)
        #expect(m.edit == nil)
    }

    @Test("[RF-SAU-EXECUCAO-007] C06 Salvo sem rede, os campos da correção saem da tela")
    @MainActor func editClosesOnSave() async throws {
        let (w, _, m, id) = try await open()
        m.editSet(id, 0)
        await w.gateway.setOffline(true)
        #expect(!(await m.save()))
        #expect(m.savedOffline && m.edit == nil && !m.canCorrect)
        m.editSet(id, 0)
        #expect(m.edit == nil)
    }

    @Test("[RF-SAU-EXECUCAO-007] C05 A nota escrita no resumo fica ao voltar a um exercício")
    @MainActor func noteKept() async throws {
        let (w, f, m, _) = try await open()
        m.note = "Ombro incomodou"
        m.backToExercise(1)
        #expect(f.screen == .session && f.session?.note == "Ombro incomodou")
        // O resumo é refeito ao voltar a ele, e "Voltar ao treino" também guarda a nota.
        f.push(.summary)
        let again = SummaryModel(useCases: w.uc, flow: f)
        #expect(again.note == "Ombro incomodou")
        again.note = "Ombro melhor"
        again.backToWorkout()
        try await f.close {}
        #expect(await w.store.load(memberId: World.g)?.note == "Ombro melhor")
    }
}
