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

    @Test("[RF-SAU-EXECUCAO-005] C04 Pular exercício: passar por ele não tira a marca, fazer uma série tira")
    func skippedStaysSkipped() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        SessionRules.skip(&s)
        // A série feita antes de pular conta; as que faltavam, não.
        #expect(s.doneSets == 1 && s.totalSets == 21 - 2)
        SessionRules.go(&s, to: 0)
        #expect(s.currentIndex == 0 && s.exercises[0].skipped && s.totalSets == 21 - 2)
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(!s.exercises[0].skipped && s.doneSets == 2 && s.totalSets == 21)
    }

    /// Um treino livre só com o exercício e 3 séries, com as `done` primeiras feitas.
    private func free(_ w: World, _ id: String = "crunch", done: Int) -> WorkoutSession {
        var s = WorkoutSession(id: "s-1", memberId: World.g, recordedBy: World.g, workoutId: "w", workoutName: "A", startedAt: w.clock.now,
                               exercises: [SessionRules.sessionExercise(id: "a", item: WorkoutRules.newSessionItem(id: "a", exercise: ex(id)), history: [])])
        for _ in 0..<done { SessionRules.go(&s, to: 0); SessionRules.logCurrentSet(&s, at: w.clock.now) }
        SessionRules.go(&s, to: 0)
        return s
    }

    /// "exercício: feitas/total", na ordem da sessão.
    private func shape(_ s: WorkoutSession) -> [String] { s.exercises.map { "\($0.exercise.id) \($0.doneCount)/\($0.sets.count)" } }

    @Test("[RF-SAU-EXECUCAO-005] C09 Trocar com séries já feitas: ficam com quem as fez", arguments: ["plank", "seated-cable-row"])
    func swapWithSetsDone(to: String) async throws {
        var s = free(await World(), done: 1)
        let before = s.exercises[0]
        SessionRules.swap(&s, to: ex(to), history: nil)
        #expect(shape(s) == ["crunch 1/1", "\(to) 0/2"] && s.currentIndex == 1)
        #expect(s.exercises[0].isReplaced && s.exercises[0].isComplete && s.exercises[0].sets[0] == before.sets[0])
        #expect(s.exercises[1].swappedFrom?.id == "crunch" && s.exercises[1].id != s.exercises[0].id)
        // Sem última sessão, o padrão: 60 s ou 12 repetições.
        #expect(s.exercises[1].sets.allSatisfy { to == "plank" ? $0.target == SetTarget(durationSeconds: 60) : $0.target == SetTarget(reps: 12) })
        #expect(s.doneSets == 1 && s.totalSets == 3)
    }

    @Test("[RF-SAU-EXECUCAO-005] C09 Trocar com séries já feitas: o histórico que chega depois traz a última sessão")
    func swapThenHistory() async throws {
        let w = await World()
        var s = free(w, done: 1)
        SessionRules.swap(&s, to: ex("seated-cable-row"), history: nil)
        s.exercises[1].sets[1].value.reps = 7
        SessionRules.withHistory(&s, exerciseId: "seated-cable-row",
                                 [ExerciseHistoryEntry(sessionId: "h", date: w.clock.now, workoutName: "A", sets: [LoggedSet(loadKg: 40, reps: 9)])])
        // O que a pessoa mudou enquanto isso fica; o resto vem da última vez.
        #expect(s.exercises[1].sets.map(\.value) == [LoggedSet(loadKg: 40, reps: 9), LoggedSet(loadKg: 40, reps: 7)])
    }

    @Test("[RF-SAU-EXECUCAO-005] C09 Trocar sem nenhuma série feita só toma o lugar")
    func swapWithNothingDone() async throws {
        var s = free(await World(), done: 0)
        SessionRules.swap(&s, to: ex("plank"), history: nil)
        #expect(shape(s) == ["plank 0/3"] && !s.exercises[0].isReplaced)
    }

    @Test("[RF-SAU-EXECUCAO-005] C09 O que vai para o serviço: o antigo com replaced e só as feitas, o novo com o exercício do treino")
    func swapSent() async throws {
        let w = await World()
        var s = free(w, done: 1)
        SessionRules.swap(&s, to: ex("plank"), history: nil)
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        SessionRules.go(&s, to: 1)
        SessionRules.swap(&s, to: ex("seated-cable-row"), history: nil)
        let sent = HTTPWorkoutsGateway.finishRequest(s, familyId: "f-1", options: .init()).exercises
        #expect(sent.map(\.exerciseId) == ["crunch", "plank", "seated-cable-row"])
        #expect(sent.map(\.replaced) == [true, true, nil])
        #expect(sent.map(\.replacesExerciseId) == [nil, .some("crunch"), .some("crunch")])
        #expect(sent.map { $0.sets.map { $0.completedAt != nil } } == [[true], [true], [false]])
        // Cada série feita tem o valor que o tipo de registro pede.
        #expect(sent[0].sets[0].reps != nil && sent[1].sets[0].durationSeconds != nil && sent[1].sets[0].reps == nil)
    }

    @Test("[RF-SAU-EXECUCAO-005] C09 O acrescentado hoje, trocado com séries feitas, continua acrescentado")
    func swapAddedWithSetsDone() async throws {
        let w = await World()
        var s = free(w, done: 0)
        SessionRules.addExercise(&s, ex("plank"), id: "novo", history: nil)
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        SessionRules.go(&s, to: 1)
        SessionRules.swap(&s, to: ex("seated-cable-row"), history: nil)
        #expect(shape(s) == ["crunch 0/3", "plank 1/1", "seated-cable-row 0/2"] && s.exercises[2].addedToday && s.exercises[2].swappedFrom == nil)
        let sent = HTTPWorkoutsGateway.finishRequest(s, familyId: "f-1", options: .init()).exercises
        #expect(sent.map(\.replacesExerciseId) == [nil, .some(nil), .some(nil)])
    }

    @Test("[RF-SAU-EXECUCAO-005] C10 Trocar com todas as séries feitas: o novo entra com uma")
    func swapWithEverySetDone() async throws {
        var s = free(await World(), done: 3)
        SessionRules.swap(&s, to: ex("plank"), history: nil)
        #expect(shape(s) == ["crunch 3/3", "plank 0/1"] && s.currentIndex == 1)
        // Voltar não traz a série que só existia para o novo.
        SessionRules.swap(&s, to: ex("crunch"), history: nil)
        #expect(shape(s) == ["crunch 3/3"] && !s.exercises[0].isReplaced)
    }

    @Test("[RF-SAU-EXECUCAO-005] C11 Voltar ao exercício trocado: um só, com a feita e as que faltam")
    func swapBack() async throws {
        let w = await World()
        var s = free(w, done: 1)
        let done = s.exercises[0].sets[0]
        SessionRules.swap(&s, to: ex("plank"), history: nil)
        #expect(!SessionRules.swapExcluded(s).contains("crunch") && SessionRules.swapExcluded(s).contains("plank"))
        SessionRules.swap(&s, to: ex("crunch"), history: nil)
        #expect(shape(s) == ["crunch 1/3"] && s.currentIndex == 0 && s.exercises[0].sets[0] == done)
        #expect(!s.exercises[0].isReplaced && s.exercises[0].swappedFrom == nil)
        // Com série feita no novo, o antigo não é mais oferecido.
        SessionRules.swap(&s, to: ex("plank"), history: nil)
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        SessionRules.go(&s, to: 1)
        #expect(SessionRules.swapExcluded(s).contains("crunch"))
    }

    @Test("[RF-SAU-EXECUCAO-005] C11 Voltar depois de duas trocas: o lugar continua com as séries que tinha")
    func swapBackInAChain() async throws {
        let w = await World()
        var s = free(w, done: 1)
        SessionRules.swap(&s, to: ex("plank"), history: nil)
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        SessionRules.go(&s, to: 1)
        SessionRules.swap(&s, to: ex("seated-cable-row"), history: nil)
        #expect(shape(s) == ["crunch 1/1", "plank 1/1", "seated-cable-row 0/1"])
        SessionRules.swap(&s, to: ex("plank"), history: nil)
        #expect(shape(s) == ["crunch 1/1", "plank 1/2"] && s.totalSets == 3)
    }

    @Test("[RF-SAU-EXECUCAO-005] C11 Voltar com uma série adicionada ou removida hoje não traz outra a mais", arguments: [4, 2])
    func swapBackAfterChangingSets(count: Int) async throws {
        let w = await World()
        var s = free(w, done: 0)
        if count == 4 { SessionRules.addSet(&s, exercise: 0) } else { _ = SessionRules.removeSet(&s, exercise: 0, set: 2) }
        for _ in 0..<count { SessionRules.logCurrentSet(&s, at: w.clock.now) }
        SessionRules.swap(&s, to: ex("plank"), history: nil)
        SessionRules.swap(&s, to: ex("crunch"), history: nil)
        #expect(shape(s) == ["crunch \(count)/\(count)"])
    }

    @Test("[RF-SAU-EXECUCAO-005] C11 O descanso acompanha o lugar na troca e na volta")
    func restFollowsThePlace() async throws {
        var s = free(await World(), done: 1)
        #expect(s.rest?.from == 0)
        SessionRules.swap(&s, to: ex("plank"), history: nil)
        #expect(s.rest?.from == 1)
        SessionRules.adjustRest(&s, by: 15, at: s.lastActivityAt)
        SessionRules.keepRest(&s, at: s.lastActivityAt)
        #expect(s.exercises[1].restChanged == true && s.exercises[0].restChanged != true)
        let rest = s.exercises[1].restSeconds
        SessionRules.swap(&s, to: ex("crunch"), history: nil)
        #expect(s.rest?.from == 0 && s.exercises[0].restSeconds == rest && s.exercises[0].restChanged == true)
    }

    @Test("[RF-SAU-EXECUCAO-005] C12 O trocado que ficou não aceita série, pular nem trocar")
    func replacedIsClosed() async throws {
        var s = free(await World(), done: 1)
        SessionRules.swap(&s, to: ex("plank"), history: nil)
        SessionRules.go(&s, to: 0)
        let before = s
        SessionRules.addSet(&s, exercise: 0)
        SessionRules.skip(&s)
        SessionRules.swap(&s, to: ex("seated-cable-row"), history: nil)
        #expect(s == before)
        // Adicionar a partir dele entra depois de quem tomou o lugar.
        SessionRules.addExercise(&s, ex("seated-cable-row"), id: "novo", history: nil)
        #expect(shape(s) == ["crunch 1/1", "plank 0/2", "seated-cable-row 0/3"] && s.currentIndex == 2)
    }

    @Test("[RF-SAU-EXECUCAO-005] C12 No superset fica quem tomou o lugar: o antigo não conta no limite nem no descanso")
    func replacedLeavesTheSuperset() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        for i in s.exercises.indices { s.exercises[i].supersetId = nil }
        let now = w.clock.now
        for i in 0..<3 { SessionRules.linkSuperset(&s, exercise: i, at: now) }
        SessionRules.go(&s, to: 1)
        SessionRules.logSet(&s, exercise: 1, set: 0, at: now)
        SessionRules.go(&s, to: 1)
        SessionRules.swap(&s, to: ex("plank"), history: nil)
        #expect(SessionRules.group(of: 0, in: s) == [0, 2, 3, 4] && SessionRules.group(of: 1, in: s) == [1])
        #expect(!SessionRules.canLinkSuperset(s, exercise: 1) && !SessionRules.canLinkSuperset(s, exercise: 4))
        // A última da rodada: a soma é dos quatro, sem o antigo.
        SessionRules.logSet(&s, exercise: 4, set: 0, at: now)
        #expect(s.rest?.totalSeconds == [0, 2, 3, 4].reduce(0) { $0 + s.exercises[$1].restSeconds })
        // Para o serviço o grupo é um só, sem buraco (RN-SAU-TREINO-013).
        let sent = HTTPWorkoutsGateway.finishRequest(s, familyId: "f-1", options: .init()).exercises
        #expect(Set(sent[0...4].map(\.supersetGroup)) == [1] && sent.dropFirst(5).allSatisfy { $0.supersetGroup == nil })
    }

    @Test("[RF-SAU-EXECUCAO-005] C12 Ligar o de antes ao seguinte pula o trocado que está entre eles")
    func linkOverTheReplaced() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        for i in s.exercises.indices { s.exercises[i].supersetId = nil }
        SessionRules.logSet(&s, exercise: 1, set: 0, at: w.clock.now)
        SessionRules.go(&s, to: 1)
        SessionRules.swap(&s, to: ex("plank"), history: nil)
        SessionRules.linkSuperset(&s, exercise: 0, at: w.clock.now)
        #expect(SessionRules.group(of: 0, in: s) == [0, 2])
        // Um exercício no meio corta o superset: sobram o antigo e o novo, que não são dois.
        SessionRules.go(&s, to: 0)
        SessionRules.addExercise(&s, ex("seated-cable-row"), id: "novo", history: nil)
        #expect(s.exercises.allSatisfy { $0.supersetId == nil })
    }

    @Test("[RF-SAU-EXECUCAO-005] C02 Trocar na hora entre repetição e tempo: vale a última sessão, senão o padrão")
    func swapBetweenRepsAndTimeValues() async throws {
        let w = await World()
        let start = try await w.start("w-pull1")
        func swapped(_ from: String, _ to: String, _ last: LoggedSet?) -> [LoggedSet] {
            var s = start
            SessionRules.addExercise(&s, ex(from), id: "troca", history: nil)
            let history = last.map { [ExerciseHistoryEntry(sessionId: "h", date: w.clock.now, workoutName: "A", sets: [$0])] }
            SessionRules.swap(&s, to: ex(to), history: history)
            return s.current?.sets.map(\.value) ?? []
        }
        #expect(swapped("barbell-bent-over-row", "plank", nil).map(\.durationSeconds) == [60, 60, 60])
        #expect(swapped("barbell-bent-over-row", "plank", LoggedSet(durationSeconds: 40)).map(\.durationSeconds) == [40, 40, 40])
        #expect(swapped("plank", "barbell-bent-over-row", nil).map(\.reps) == [12, 12, 12])
        #expect(swapped("plank", "barbell-bent-over-row", LoggedSet(loadKg: 30, reps: 8)) == Array(repeating: LoggedSet(loadKg: 30, reps: 8), count: 3))
    }

    @Test("[RF-SAU-EXECUCAO-005] C03 Trocar o exercício adicionado hoje: continua como adicionado")
    func swapOfAnAddedExerciseStaysAdded() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.addExercise(&s, ex("barbell-bent-over-row"), id: "novo", history: nil)
        SessionRules.swap(&s, to: ex("one-arm-dumbbell-row"), history: nil)
        #expect(s.current?.id == "novo" && s.current?.exercise.id == "one-arm-dumbbell-row")
        #expect(s.current?.addedToday == true && s.current?.swappedFrom == nil)
    }
}

/// Ir, trocar, adicionar e pular na tela da execução (mockado: SessionModel sobre os repositórios em memória).
@MainActor @Suite struct RfSauExecucao005SheetTests {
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

    @Test("[RF-SAU-EXECUCAO-005] C09 Trocar com séries já feitas na tela: os campos são do novo")
    @MainActor func swapWithSetsDoneScreen() async throws {
        let (_, m) = try await screen()
        let first = try #require(m.session?.current?.exercise.id)
        #expect(m.logTyped())
        m.go(to: 0)
        await m.openSwap()
        guard case .swap(let list)? = m.sheet else { Issue.record("sem folha"); return }
        await m.swap(to: try #require(list.first))
        m.syncFields()
        let s = try #require(m.session)
        #expect(s.exercises[0].exercise.id == first && s.exercises[0].isReplaced && s.exercises[0].sets.count == 1)
        #expect(s.currentIndex == 1 && s.exercises[1].exercise.id == list.first?.id && s.exercises[1].sets.count == 2 && s.exercises[1].doneCount == 0)
        #expect(m.repsText == s.exercises[1].sets[0].value.reps.map(String.init))
    }

    @Test("[RF-SAU-EXECUCAO-005] C11 Voltar ao exercício trocado na tela: ele vem primeiro na folha e a busca o acha")
    @MainActor func swapBackScreen() async throws {
        let (_, m) = try await screen()
        let first = try #require(m.session?.current?.exercise)
        m.logCurrentSet()
        m.go(to: 0)
        await m.swap(to: ex("seated-cable-row"))
        await m.openSwap()
        guard case .swap(let list)? = m.sheet else { Issue.record("sem folha"); return }
        #expect(list.first?.id == first.id && list.filter { $0.id == first.id }.count == 1)
        m.swapSearching = true
        m.query = first.name(.ptBR)
        await m.search()
        #expect(m.found.contains { $0.id == first.id } && !m.alreadyThere.contains(first.id))
        await m.swap(to: first)
        #expect(m.session?.exercises[0].exercise.id == first.id && m.session?.exercises[0].sets.count == 3 && m.session?.currentIndex == 0)
        // O que já está no treino aparece na busca da troca, sem poder escolher (C15).
        let other = try #require(m.session?.exercises[2].exercise)
        m.swapSearching = true
        m.query = other.name(.ptBR)
        await m.search()
        #expect(m.found.contains { $0.id == other.id } && m.alreadyThere.contains(other.id))
    }

    @Test("[RF-SAU-EXECUCAO-005] C14 Busca sem resultado durante o treino", arguments: [true, false])
    @MainActor func nothingFound(swap: Bool) async throws {
        let (w, m) = try await screen()
        let before = m.session
        if swap { await m.openSwap(); m.swapSearching = true } else { m.openAdd() }
        #expect(!m.nothingFound)
        m.query = "trampolim"
        // Before the answer, nothing is said.
        #expect(!m.nothingFound)
        await m.search()
        #expect(m.found.isEmpty && m.nothingFound && m.session == before)
        // Other words: the message of the ones before goes away at once.
        m.query = "supino"
        #expect(!m.nothingFound)
        await m.search()
        #expect(!m.found.isEmpty && !m.nothingFound)
        // A search that failed found nothing out.
        await w.gateway.setOffline(true)
        m.query = "trampolim"
        await m.search()
        #expect(!m.nothingFound)
        m.query = " "
        await m.search()
        #expect(m.found.isEmpty && !m.nothingFound)
    }

    @Test("[RF-SAU-EXECUCAO-005] C12 Exercício trocado que ficou na sessão: a tela não abre a troca nem o superset")
    @MainActor func replacedScreen() async throws {
        let (_, m) = try await screen()
        m.logCurrentSet()
        m.go(to: 0)
        await m.swap(to: ex("seated-cable-row"))
        m.go(to: 0)
        let before = m.session
        await m.openSwap()
        m.addSet()
        m.skipExercise()
        #expect(m.sheet == nil && !m.inSuperset && !m.canSupersetNext)
        #expect(m.session?.exercises == before?.exercises && m.session?.currentIndex == 0)
    }

    @Test("[RF-SAU-EXECUCAO-005] C12 Desfazer a série removida não volta depois da troca")
    @MainActor func undoAfterSwap() async throws {
        let (_, m) = try await screen()
        m.logCurrentSet()
        m.go(to: 0)
        m.removeSet(2)
        await m.swap(to: ex("seated-cable-row"))
        let before = m.session?.exercises
        m.undoRemoveSet()
        #expect(m.session?.exercises == before)
    }

    @Test("[RF-SAU-EXECUCAO-005] C02 Trocar na hora leva os campos ao exercício novo")
    @MainActor func swapMovesFields() async throws {
        let w = await World()
        let f = WorkoutsFlow(memberId: World.g)
        var s = try await w.start("w-pull1")
        let i = s.index(of: "dumbbell-pullover")
        SessionRules.go(&s, to: i)
        f.session = s
        let m = SessionModel(useCases: w.uc, flow: f)
        m.syncFields()
        #expect(m.loadText == "14")
        // Outro equipamento: a carga alvo fica em branco (RN-SAU-TREINO-014), e os 14 kg do halter não podem ficar no campo.
        SessionRules.swap(&s, to: ex("seated-cable-row"), history: [])
        f.session = s
        m.syncFields()
        #expect(m.session?.exercises[i].sets[0].value.loadKg == nil && m.loadText == "")
        #expect(!m.logTyped())
    }
}
