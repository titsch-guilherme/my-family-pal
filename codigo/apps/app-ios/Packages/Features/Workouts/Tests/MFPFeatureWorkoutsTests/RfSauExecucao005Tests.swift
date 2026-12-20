import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExecucao005Tests {
    @Test("[RF-SAU-EXECUCAO-005] C06 Exercício com registro e não concluído")
    func partial() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        let i = s.index(of: "dumbbell-pullover")
        SessionRules.go(&s, to: i)
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        SessionRules.go(&s, to: 0)
        #expect(s.exercises.indices.filter { s.exercises[$0].isPartial } == [i])
        #expect(!s.exercises[i].isComplete && !s.exercises[i].skipped)
    }

    @Test("[RF-SAU-EXECUCAO-005] C07 Mudar o superset na sessão")
    func supersetNow() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        for i in s.exercises.indices { s.exercises[i].supersetId = nil }
        let pullover = s.index(of: "dumbbell-pullover")
        SessionRules.linkSuperset(&s, exercise: pullover, at: w.clock.now)
        SessionRules.go(&s, to: pullover)
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(s.rest == nil && s.currentIndex == pullover + 1)
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(s.rest != nil)
        #expect(s.regrouped == true)
        // No máximo 4 no grupo (RN-SAU-TREINO-013); desfazer solta o grupo todo.
        SessionRules.linkSuperset(&s, exercise: pullover + 1, at: w.clock.now)
        SessionRules.linkSuperset(&s, exercise: pullover + 2, at: w.clock.now)
        #expect(SessionRules.group(of: pullover, in: s).count == 4 && !SessionRules.canLinkSuperset(s, exercise: pullover + 3))
        SessionRules.unlinkSuperset(&s, exercise: pullover, at: w.clock.now)
        #expect(SessionRules.group(of: pullover, in: s) == [pullover])
    }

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

    @Test("[RF-SAU-EXECUCAO-005] C05 Deslizar entre exercícios na tela")
    @MainActor func swipeScreen() async throws {
        let (_, m) = try await screen()
        m.go(to: 3)
        m.goNext()
        #expect(m.session?.currentIndex == 4)
        m.goPrevious()
        #expect(m.session?.currentIndex == 3 && m.canGoPrevious)
        m.go(to: 0)
        #expect(!m.canGoPrevious)
        m.goPrevious()
        #expect(m.session?.currentIndex == 0)
        // No último, "próximo" é o resumo do treino.
        let last = try #require(m.session?.exercises.count) - 1
        m.go(to: last)
        #expect(m.isLastExercise)
    }

    @Test("[RF-SAU-EXECUCAO-005] C06 Exercício com registro e não concluído na tela")
    @MainActor func partialScreen() async throws {
        let (_, m) = try await screen()
        m.logCurrentSet()
        m.skipRest()
        m.goNext()
        let s = try #require(m.session)
        #expect(s.exercises[0].isPartial && s.currentIndex == 1)
        #expect(T.sessionStepPartial(s.exercises[0].doneCount, s.exercises[0].sets.count) == "1 de 3 séries feitas")
    }

    @Test("[RF-SAU-EXECUCAO-005] C07 Mudar o superset na sessão na tela")
    @MainActor func supersetScreen() async throws {
        let (_, m) = try await screen()
        let pullover = try #require(m.session?.index(of: "dumbbell-pullover"))
        m.go(to: pullover)
        #expect(!m.inSuperset && m.canSupersetNext)
        m.toggleSuperset()
        #expect(m.inSuperset && m.sheet == nil)
        m.logCurrentSet()
        #expect(m.session?.rest == nil && m.session?.currentIndex == pullover + 1)
        m.go(to: pullover)
        m.toggleSuperset()
        #expect(!m.inSuperset)
    }

    @Test("[RF-SAU-EXECUCAO-005] C08 Ver o detalhe do exercício na tela")
    @MainActor func detailScreen() async throws {
        // O toque no nome empilha o detalhe sobre a execução; a sessão e o descanso continuam no fluxo.
        let (w, m) = try await screen()
        m.logCurrentSet()
        let rest = try #require(m.session?.rest)
        let id = try #require(m.session?.current?.exercise.id)
        m.flow.stack = [.session]
        m.flow.push(.exercise(id))
        #expect(m.flow.screen == .exercise(id))
        w.clock.advance(5)
        #expect(m.session?.rest == rest && rest.remaining(at: w.clock.now) == rest.totalSeconds - 5)
        m.flow.pop()
        #expect(m.flow.screen == .session && m.session?.current?.currentSetIndex == 1)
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

/// Resumo pelo deslizar e "Salvar treino" com séries faltando (mockado: modelos sobre os repositórios em memória).
@Suite struct RfSauExecucao007ScreenTests {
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
