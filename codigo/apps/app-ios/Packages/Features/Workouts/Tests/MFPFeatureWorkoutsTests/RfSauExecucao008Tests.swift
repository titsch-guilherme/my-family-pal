import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExecucao008Tests {
    @Test("[RF-SAU-EXECUCAO-008] C01 Salvar")
    func save() async throws {
        let w = await World()
        var s = try await w.start("w-legs1")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(try await w.uc.save(s) == .saved)
        #expect(await w.uc.ongoing(memberId: World.g) == nil)
        // O plano avança: o próximo passa a ser o Dia 5 (Empurrar 2), com a folga sugerida no meio.
        let overview = try await w.uc.overview(memberId: nil)
        #expect(overview.next?.workout?.name == "Empurrar 2")
        #expect(await w.gateway.finished.first?.state == .completed)
    }

    @Test("[RF-SAU-EXECUCAO-008] C02 Atualizar o treino com as mudanças")
    func updateWorkout() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.go(&s, to: 1)
        SessionRules.swap(&s, to: ex("one-arm-dumbbell-row"), history: [])
        SessionRules.addSet(&s, exercise: 0)
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(SessionRules.structureChanged(s, original: await w.workout("w-pull1")))
        _ = try await w.uc.save(s, options: SaveOptions(updateWorkout: true))
        let updated = await w.workout("w-pull1")
        #expect(updated.items[1].exercise.id == "one-arm-dumbbell-row")
        #expect(updated.items[0].sets.count == 4)
    }

    @Test("[RF-SAU-EXECUCAO-008] C02 Atualizar o treino depois de trocar no meio: o novo toma o lugar com as séries do treino")
    func updateWorkoutAfterSwapHalfway() async throws {
        let w = await World()
        let original = await w.workout("w-pull1")
        var s = try await w.start("w-pull1")
        SessionRules.logSet(&s, exercise: 1, set: 0, at: w.clock.now)
        SessionRules.go(&s, to: 1)
        SessionRules.swap(&s, to: ex("one-arm-dumbbell-row"), history: [])
        #expect(SessionRules.swapToKeep(s)?.exercise.id == "one-arm-dumbbell-row" && SessionRules.structureChanged(s, original: original))
        let updated = SessionRules.updatedWorkout(original, from: s, applyChanges: true, useLoads: false)
        #expect(updated.items.count == original.items.count)
        #expect(updated.items[1].exercise.id == "one-arm-dumbbell-row" && updated.items[1].sets.count == original.items[1].sets.count)
    }

    @Test("[RF-SAU-EXECUCAO-008] C02 A troca pulada depois não vai para o treino (DEC-566)")
    func skippedSwapIsNotOffered() async throws {
        let w = await World()
        let original = await w.workout("w-pull1")
        var s = try await w.start("w-pull1")
        SessionRules.go(&s, to: 1)
        SessionRules.swap(&s, to: ex("one-arm-dumbbell-row"), history: [])
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        SessionRules.go(&s, to: 1)
        SessionRules.swap(&s, to: ex("plank"), history: [])
        SessionRules.skip(&s)
        #expect(SessionRules.swapToKeep(s) == nil && !SessionRules.structureChanged(s, original: original))
        let updated = SessionRules.updatedWorkout(original, from: s, applyChanges: true, useLoads: false)
        #expect(updated.items.map(\.exercise.id) == original.items.map(\.exercise.id) && updated.items.map(\.sets) == original.items.map(\.sets))
    }

    @Test("[RF-SAU-EXECUCAO-008] C02 A opção cita todas as trocas, os descansos e os supersets de hoje (RN-SAU-EXECUCAO-006)")
    @MainActor func everyChangeIsListed() async throws {
        let w = await World()
        let original = await w.workout("w-pull1")
        var s = try await w.start("w-pull1")
        let first = s.exercises[0].exercise, second = s.exercises[1].exercise
        let one = ex("one-arm-dumbbell-row"), two = ex("plank")
        SessionRules.go(&s, to: 0)
        SessionRules.swap(&s, to: one, history: [])
        SessionRules.go(&s, to: 1)
        SessionRules.swap(&s, to: two, history: [])
        s.exercises[2].restChanged = true
        s.exercises[2].restSeconds = 75
        SessionRules.unlinkSuperset(&s, exercise: 0, at: w.clock.now)
        SessionRules.linkSuperset(&s, exercise: 0, at: w.clock.now)
        let c = SessionRules.changes(s, original: original, language: .ptBR)
        #expect(c.swaps == [.init(from: first.name(.ptBR), to: one.name(.ptBR)), .init(from: second.name(.ptBR), to: two.name(.ptBR))])
        #expect(c.rests == [.init(exercise: s.exercises[2].exercise.name(.ptBR), seconds: 75)])
        // The superset of the arms is already in the workout, so it is not a change.
        #expect(c.supersets == [[one.name(.ptBR), two.name(.ptBR)]] && c.undone.isEmpty)
        #expect(SavedSummaryView.lines(c, workoutName: "Puxar 1")?.split(separator: "\n").count == 4)
    }

    @Test("[RF-SAU-EXECUCAO-008] C08 Uma linha para cada mudança (SAU-P-43)")
    @MainActor func oneLineForEachChange() async throws {
        let w = await World()
        let original = await w.workout("w-pull1")
        let plank = ex("plank").name(.ptBR), pullover = original.items[3].exercise.name(.ptBR)
        func lines(_ s: WorkoutSession) -> [String] {
            (SavedSummaryView.lines(SessionRules.changes(s, original: original, language: .ptBR), workoutName: "Puxar 1") ?? "").split(separator: "\n").map(String.init)
        }
        var s = try await w.start("w-pull1")
        #expect(lines(s).isEmpty)
        SessionRules.go(&s, to: 3)
        SessionRules.addSet(&s, exercise: 3)
        SessionRules.addSet(&s, exercise: 3)
        SessionRules.addExercise(&s, ex("plank"), id: "new", history: [])
        #expect(lines(s) == [T.summaryChangeAdded(plank, "Puxar 1"), T.healthJoinDot(pullover, T.healthCountSets(5))])
        // One set left is singular.
        for _ in 0..<4 { _ = SessionRules.removeSet(&s, exercise: 3, set: 0) }
        #expect(lines(s).last == T.healthJoinDot(pullover, T.healthCountSetsOne(1)))
        // Added and then skipped, it does not enter the workout.
        SessionRules.skip(&s)
        #expect(lines(s) == [T.healthJoinDot(pullover, T.healthCountSetsOne(1))])
    }

    @Test("[RF-SAU-EXECUCAO-008] C08 O exercício pulado só muda de séries no treino quando o serviço muda (SAU-P-43, DEC-566)")
    func skippedExerciseAndItsSets() async throws {
        let w = await World()
        let original = await w.workout("w-pull1"), count = original.items[0].sets.count
        let name = original.items[0].exercise.name(.ptBR)
        func check(_ s: WorkoutSession, sets: Int?) {
            #expect(SessionRules.changes(s, original: original, language: .ptBR).sets == (sets.map { [SavedChanges.Sets(exercise: name, count: $0)] } ?? []))
            #expect(SessionRules.structureChanged(s, original: original) == (sets != nil))
            #expect(SessionRules.updatedWorkout(original, from: s, applyChanges: true, useLoads: false).items[0].sets.count == sets ?? count)
        }
        // The last set removed, the others done and the exercise skipped: the workout keeps its sets.
        var s = try await w.start("w-pull1")
        _ = SessionRules.removeSet(&s, exercise: 0, set: count - 1)
        check(s, sets: count - 1)
        for i in s.exercises[0].sets.indices { s.exercises[0].sets[i].done = true }
        s.exercises[0].skipped = true
        check(s, sets: nil)
        // With one still to do, the list is whole and the workout follows it.
        s.exercises[0].sets[0].done = false
        check(s, sets: count - 1)
        // More sets done than the workout has go to it.
        s = try await World().start("w-pull1")
        SessionRules.addSet(&s, exercise: 0)
        for i in s.exercises[0].sets.indices { s.exercises[0].sets[i].done = true }
        s.exercises[0].skipped = true
        check(s, sets: count + 1)
    }

    @Test("[RF-SAU-EXECUCAO-008] C08 O superset desfeito e a nova ordem também têm a sua linha (SAU-P-43)")
    @MainActor func undoneSupersetAndOrder() async throws {
        let w = await World()
        let original = await w.workout("w-pull1")
        let arms = [original.items[5].exercise.name(.ptBR), original.items[6].exercise.name(.ptBR)]
        var s = try await w.start("w-pull1")
        SessionRules.unlinkSuperset(&s, exercise: 5, at: w.clock.now)
        var c = SessionRules.changes(s, original: original, language: .ptBR)
        #expect(c.undone == [arms] && c.supersets.isEmpty && !c.reordered)
        SessionRules.linkSuperset(&s, exercise: 5, at: w.clock.now)
        #expect(!SessionRules.changes(s, original: original, language: .ptBR).structure)
        // An exercise added between the two undoes it.
        SessionRules.go(&s, to: 5)
        SessionRules.addExercise(&s, ex("plank"), id: "new", history: [])
        c = SessionRules.changes(s, original: original, language: .ptBR)
        #expect(c.undone == [arms] && c.added.count == 1)
        let other = await World()
        s = try await other.start("w-legs1")
        s.exercises.swapAt(0, 1)
        c = SessionRules.changes(s, original: await other.workout("w-legs1"), language: .ptBR)
        #expect(c.reordered && c == SavedChanges(reordered: true))
    }

    @Test("[RF-SAU-EXECUCAO-008] C03 Atualizar as cargas alvo")
    func updateLoads() async throws {
        let w = await World()
        var s = try await w.start("w-legs1")
        SessionRules.go(&s, to: 1)
        SessionRules.logCurrentSet(&s, value: LoggedSet(loadKg: 160, reps: 12), at: w.clock.now)
        _ = try await w.uc.save(s, options: SaveOptions(useTodayLoads: true))
        #expect(await w.workout("w-legs1").items[1].sets.map(\.loadKg) == [160, 150, 150])
    }

    @Test("[RF-SAU-EXECUCAO-008] C04 Descartar")
    func discard() async throws {
        let w = await World()
        var s = try await w.start("w-legs1")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        await w.uc.discard(s)
        #expect(await w.uc.ongoing(memberId: World.g) == nil)
        #expect(await w.gateway.finished.isEmpty)
        // A sessão nunca foi iniciada no serviço: o descarte não chama o serviço (cr01 SAU-011).
        #expect(await w.gateway.discarded.isEmpty)
        #expect(try await w.uc.overview(memberId: nil).next?.workout?.name == "Puxar 1")
    }

    @Test("[RF-SAU-EXECUCAO-008] C05 Sem séries")
    func noSets() async throws {
        let w = await World()
        let s = try await w.start("w-legs1")
        #expect(!s.canSave)
        await #expect(throws: WorkoutsError(.validation, "no-sets")) { _ = try await w.uc.save(s) }
        #expect(await w.gateway.finished.isEmpty)
    }
}

/// Voltar depois de salvar (mockado: modelos sobre os repositórios em memória).
@Suite struct RfSauExecucao008ScreenTests {
    /// Resumo de um treino do plano, com o que a pessoa fez na execução.
    @MainActor private func summary(_ w: World, _ id: String, _ change: (inout WorkoutSession) -> Void) async throws -> SummaryModel {
        let f = WorkoutsFlow(memberId: World.g)
        var s = try await w.start(id)
        change(&s)
        f.session = s
        f.sessionWorkout = await w.workout(id)
        f.stack = [.session, .summary]
        return SummaryModel(useCases: w.uc, flow: f)
    }

    @Test("[RF-SAU-EXECUCAO-008] C01 Salvar na tela")
    @MainActor func saveScreen() async throws {
        let w = await World()
        let m = try await summary(w, "w-legs1") { SessionRules.logCurrentSet(&$0, at: w.clock.now) }
        // Faltam séries: pergunta antes, e "Concluir" salva.
        #expect(!(await m.requestSave()))
        guard case .incomplete(let done, let total)? = m.dialog else { Issue.record("sem a pergunta"); return }
        #expect(done == 1 && total > 1)
        #expect(await m.save())
        #expect(await w.gateway.finished.first?.state == .completed)
        // O aviso traz o próximo treino do plano, e o treino salvo já não está em andamento.
        guard case .saved(_, let next)? = m.flow.flash else { Issue.record("sem o aviso"); return }
        #expect(next == "Empurrar 2")
        #expect(await w.uc.ongoing(memberId: World.g) == nil)
    }

    @Test("[RF-SAU-EXECUCAO-008] C07 O treino mudou durante a sessão: o resumo não oferece atualizar e salva só a sessão")
    @MainActor func changedDuringSession() async throws {
        let w = await World()
        let m = try await summary(w, "w-pull1") { SessionRules.addSet(&$0, exercise: 0); SessionRules.logCurrentSet(&$0, at: w.clock.now) }
        await m.load()
        #expect(m.structureChanged && !m.workoutChanged)
        let started = try #require(m.flow.session?.startedAt)
        await w.gateway.edit("w-pull1", name: "Puxar A", at: started.addingTimeInterval(1))
        await m.load()
        #expect(m.workoutChanged && !m.structureChanged)
        #expect(await m.save())
        #expect(await w.gateway.finished.count == 1)
        #expect(await w.gateway.finishOptions.values.first == SaveOptions())
        #expect(await w.workout("w-pull1").name == "Puxar A")
        // Nothing was asked, so there is nothing to tell besides the saved session.
        guard case .saved? = m.flow.flash else { Issue.record("sem o aviso de salvo"); return }
    }

    @Test("[RF-SAU-EXECUCAO-008] C07 O treino mudou antes da sessão: as opções continuam")
    @MainActor func changedBeforeSession() async throws {
        let w = await World()
        let m = try await summary(w, "w-pull1") { SessionRules.addSet(&$0, exercise: 0) }
        await w.gateway.edit("w-pull1", name: "Puxar A", at: try #require(m.flow.session?.startedAt).addingTimeInterval(-1))
        await m.load()
        #expect(m.structureChanged && !m.workoutChanged)
    }

    @Test("[RF-SAU-EXECUCAO-008] C07 O treino mudou durante a sessão: vale a versão do treino, não o relógio do aparelho (DIV-2349)")
    @MainActor func versionAndNotClock() async throws {
        let w = await World()
        let now = w.clock.now, change: (inout WorkoutSession) -> Void = { SessionRules.addSet(&$0, exercise: 0); SessionRules.logCurrentSet(&$0, at: now) }
        // The device is behind: the workout saved before the start has a later hour, and it is the version the session copied.
        await w.gateway.setVersion("w-pull1", 3, updatedAt: now.addingTimeInterval(60))
        let behind = try await summary(w, "w-pull1", change)
        await behind.load()
        #expect(behind.flow.session?.workoutVersion == 3)
        #expect(behind.structureChanged && !behind.workoutChanged)
        // The device is ahead: the edit has an earlier hour than the start, and it is a newer version.
        await w.gateway.edit("w-pull1", name: "Puxar A", at: now.addingTimeInterval(-60))
        await behind.load()
        #expect(behind.workoutChanged && !behind.structureChanged)
    }

    @Test("[RF-SAU-EXECUCAO-008] C07 Sem a versão de um dos dois, valem as horas (DIV-2349)", arguments: [(nil, 4), (3, nil), (nil, nil)] as [(Int?, Int?)])
    func hoursWithoutVersion(copied: Int?, now: Int?) async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        s.workoutVersion = copied
        var workout = await w.workout("w-pull1")
        workout.version = now
        workout.updatedAt = s.startedAt.addingTimeInterval(-1)
        #expect(!SessionRules.edited(workout, since: s))
        workout.updatedAt = s.startedAt.addingTimeInterval(1)
        #expect(SessionRules.edited(workout, since: s))
    }

    @Test("[RF-SAU-EXECUCAO-008] C07 A edição chega com a opção já marcada: a sessão é salva, o treino não muda e o app avisa", arguments: [true, false])
    @MainActor func changedWithOptionMarked(known: Bool) async throws {
        let w = await World()
        let m = try await summary(w, "w-pull1") { SessionRules.addSet(&$0, exercise: 0); SessionRules.logCurrentSet(&$0, at: w.clock.now) }
        await m.load()
        m.updateWorkout = true
        let sets = await w.workout("w-pull1").items[0].sets.count
        await w.gateway.edit("w-pull1", name: "Puxar A", at: try #require(m.flow.session?.startedAt).addingTimeInterval(1))
        // Read again with the summary open, or found out only by the service.
        if known { await m.load() }
        #expect(await m.save())
        #expect(await w.gateway.finished.count == 1)
        #expect(await w.workout("w-pull1").items[0].sets.count == sets)
        #expect(m.flow.flash == .savedWorkoutChanged && m.flow.taken == nil)
    }

    @Test("[RF-SAU-EXECUCAO-008] C07 Salvo sem rede com a opção marcada e o treino editado: o app avisa em Treinos, uma vez", arguments: [true, false])
    @MainActor func changedWithOptionMarkedOffline(known: Bool) async throws {
        let w = await World()
        let m = try await summary(w, "w-pull1") { SessionRules.addSet(&$0, exercise: 0); SessionRules.logCurrentSet(&$0, at: w.clock.now) }
        await m.load()
        m.updateWorkout = true
        let sets = await w.workout("w-pull1").items[0].sets.count
        await w.gateway.edit("w-pull1", name: "Puxar A", at: try #require(m.flow.session?.startedAt).addingTimeInterval(1))
        if known { await m.load() }
        await w.gateway.setOffline(true)
        #expect(await !m.save() && m.savedOffline)
        await m.done()
        let training = TrainingModel(useCases: w.uc, flow: m.flow)
        await training.tellNotUpdated()
        // Known already, the person is told on leaving the summary; otherwise only the service can say it.
        #expect(m.flow.flash == (known ? .savedWorkoutChanged : nil))
        m.flow.flash = nil
        await w.gateway.setOffline(false)
        await w.uc.syncPending()
        #expect(await w.gateway.finished.count == 1)
        #expect(await w.workout("w-pull1").items[0].sets.count == sets)
        await training.tellNotUpdated()
        #expect(m.flow.flash == (known ? nil : .savedWorkoutChanged))
        m.flow.flash = nil
        await training.tellNotUpdated()
        #expect(m.flow.flash == nil)
    }

    @Test("[RF-SAU-EXECUCAO-008] C07 Salvo sem rede e o treino não mudou: nada a avisar")
    @MainActor func notChangedOffline() async throws {
        let w = await World()
        let m = try await summary(w, "w-pull1") { SessionRules.addSet(&$0, exercise: 0); SessionRules.logCurrentSet(&$0, at: w.clock.now) }
        await m.load()
        m.updateWorkout = true
        await w.gateway.setOffline(true)
        _ = await m.save()
        await m.done()
        await w.gateway.setOffline(false)
        await w.uc.syncPending()
        #expect(await w.workout("w-pull1").items[0].sets.count == 4)
        await TrainingModel(useCases: w.uc, flow: m.flow).tellNotUpdated()
        #expect(m.flow.flash == nil)
    }

    @Test("[RF-SAU-EXECUCAO-008] C07 O aviso espera com o app fechado e é só da conta que salvou")
    func noticeSurvivesRestart() async {
        let dir = FileManager.default.temporaryDirectory.appendingPathComponent("mfp-sessions-\(UUID().uuidString)")
        defer { try? FileManager.default.removeItem(at: dir) }
        await FileSessionStore(directory: dir).leaveNotUpdatedNotice(user: "u-1")
        let reopened = FileSessionStore(directory: dir)
        #expect(await !reopened.takeNotUpdatedNotice(user: "u-2"))
        #expect(await reopened.takeNotUpdatedNotice(user: "u-1"))
        #expect(await !FileSessionStore(directory: dir).takeNotUpdatedNotice(user: "u-1"))
    }

    @Test("[RF-SAU-EXECUCAO-008] C02 Atualizar o treino com as mudanças na tela")
    @MainActor func updateWorkoutScreen() async throws {
        let w = await World()
        let m = try await summary(w, "w-pull1") { SessionRules.logCurrentSet(&$0, at: w.clock.now) }
        // Sem mudança na estrutura, a opção não aparece.
        #expect(!m.structureChanged)
        var s = try #require(m.flow.session)
        SessionRules.addSet(&s, exercise: 0)
        m.flow.session = s
        #expect(m.structureChanged)
        m.updateWorkout = true
        #expect(await m.save())
        #expect(await w.workout("w-pull1").items[0].sets.count == 4)
    }

    @Test("[RF-SAU-EXECUCAO-008] C03 Atualizar as cargas alvo na tela")
    @MainActor func updateLoadsScreen() async throws {
        let w = await World()
        let m = try await summary(w, "w-legs1") {
            SessionRules.go(&$0, to: 1)
            SessionRules.logCurrentSet(&$0, value: LoggedSet(loadKg: 160, reps: 12), at: w.clock.now)
        }
        m.useTodayLoads = true
        #expect(await m.save())
        #expect(await w.workout("w-legs1").items[1].sets.map(\.loadKg) == [160, 150, 150])
    }

    @Test("[RF-SAU-EXECUCAO-008] C04 Descartar na tela")
    @MainActor func discardScreen() async throws {
        let w = await World()
        let m = try await summary(w, "w-legs1") { SessionRules.logCurrentSet(&$0, at: w.clock.now) }
        await m.load()
        #expect(m.discardDay != nil, "o diálogo diz o dia em que o plano continua")
        m.dialog = .discard
        await m.discard()
        #expect(m.dialog == nil && m.flow.session == nil && m.flow.stack.isEmpty)
        #expect(await w.gateway.finished.isEmpty)
        #expect(await w.uc.ongoing(memberId: World.g) == nil)
        // O plano não avança.
        #expect(try await w.uc.overview(memberId: nil).next?.position == m.discardDay.map { $0 - 1 })
    }

    @Test("[RF-SAU-EXECUCAO-008] C05 Sem séries na tela")
    @MainActor func noSetsScreen() async throws {
        let w = await World()
        let m = try await summary(w, "w-legs1") { _ in }
        #expect(m.flow.session?.canSave == false)
        #expect(!(await m.requestSave()))
        #expect(m.dialog == nil && m.flow.session != nil, "não pergunta nem fecha: só dá para voltar ou descartar")
        #expect(await w.gateway.finished.isEmpty)
    }

    @Test("[RF-SAU-EXECUCAO-008] C06 Voltar depois de salvar")
    @MainActor func backAfterSaving() async throws {
        let w = await World()
        let f = WorkoutsFlow(memberId: World.g)
        f.session = try await w.start("w-legs1")
        f.stack = [.session]
        let m = SessionModel(useCases: w.uc, flow: f)
        m.logCurrentSet()
        m.finish()
        #expect(f.screen == .summary)
        #expect(await SummaryModel(useCases: w.uc, flow: f).save())
        // Nem a execução nem o resumo ficam na pilha: "voltar" não os reabre, e não há sessão em andamento.
        #expect(f.stack.isEmpty && f.session == nil)
        f.pop()
        #expect(f.screen != .session && f.screen != .summary)
        #expect(await w.uc.ongoing(memberId: World.g) == nil)
    }
}

/// O treino levado pela sessão aparece no plano sem sair da tela, com a leitura do serviço ainda atrasada (DIV-2301).
@MainActor @Suite struct RfSauExecucao008LateReadTests {
    /// Plano aberto, sessão feita e resumo pronto para salvar. As duas leituras seguintes ainda trazem o treino antigo: a do
    /// próximo treino, ao salvar, e a do plano, ao voltar.
    private func plan(_ id: String, _ change: (inout WorkoutSession, Date) -> Void) async throws -> (World, TrainingModel, SummaryModel) {
        let w = await World()
        let f = WorkoutsFlow(memberId: World.g)
        let training = TrainingModel(useCases: w.uc, flow: f)
        await training.refresh()
        var s = try await w.start(id)
        change(&s, w.clock.now)
        f.session = s
        f.sessionWorkout = await w.workout(id)
        f.stack = [.session, .summary]
        await w.gateway.lagReads(2)
        return (w, training, SummaryModel(useCases: w.uc, flow: f))
    }

    private func until(_ done: () -> Bool) async {
        for _ in 0..<400 where !done() { try? await Task.sleep(for: .milliseconds(5)) }
    }

    private func shown(_ m: TrainingModel, _ id: String) throws -> Workout { try #require(m.data?.workouts.first { $0.id == id }) }

    @Test("[RF-SAU-EXECUCAO-008] C02 A troca levada para o treino aparece no plano ao voltar do resumo")
    func swapShows() async throws {
        let other = try #require(BaseExerciseCatalog.all.first { $0.names.pt == "Prancha" })
        let (w, training, summary) = try await plan("w-pull1") { s, at in
            SessionRules.swap(&s, to: other, history: nil)
            SessionRules.logCurrentSet(&s, value: LoggedSet(durationSeconds: 30), at: at)
        }
        let old = try shown(training, "w-pull1").items[0].exercise.id
        summary.updateWorkout = true
        #expect(await summary.save())
        await training.refresh()
        #expect(old != other.id)
        #expect(try shown(training, "w-pull1").items[0].exercise.id == other.id)
        #expect(training.data?.days.first { $0.workout?.id == "w-pull1" }?.workout?.items[0].exercise.id == other.id)
        // A leitura alcançou: vale o que o serviço responde.
        await training.refresh()
        let answered = await w.workout("w-pull1").items
        #expect(try shown(training, "w-pull1").items == answered)
    }

    /// Treinos open, of a service that says the version of the workout (3).
    private func versioned() async -> (World, TrainingModel, WorkoutsFlow) {
        let w = await World()
        await w.gateway.setVersion("w-pull1", 3)
        let f = WorkoutsFlow(memberId: World.g)
        let training = TrainingModel(useCases: w.uc, flow: f)
        await training.refresh()
        return (w, training, f)
    }

    @Test("[RF-SAU-EXECUCAO-008] C07 Mudar o treino e começar com a leitura ainda atrasada: a mudança não conta como edição feita durante a sessão (DIV-2349)")
    func ownChangeIsNotAnEdit() async throws {
        let (w, training, f) = await versioned()
        await w.gateway.lagReads(1)
        try await training.change("w-pull1") { old, _ in var new = old; new.items[0].restSeconds += 15; return new }
        // The clock of the service is ahead: by the hours, the change would be after the start.
        await w.gateway.setVersion("w-pull1", 4, updatedAt: w.clock.now.addingTimeInterval(60))
        #expect(await training.start())
        let s = try #require(f.session)
        #expect(s.workoutId == "w-pull1" && s.workoutVersion == 4)
        let saved = await w.workout("w-pull1")
        #expect(s.exercises[0].restSeconds == saved.items[0].restSeconds)
        SessionRules.addSet(&f.session!, exercise: 0)
        let summary = SummaryModel(useCases: w.uc, flow: f)
        await summary.load()
        #expect(summary.structureChanged && !summary.workoutChanged)
    }

    @Test("[RF-SAU-EXECUCAO-008] C07 Uma mudança sem resposta do serviço não leva a versão de antes dela (DIV-2349)")
    func unansweredChangeHasNoVersion() async throws {
        let (w, training, f) = await versioned()
        let position = try #require(training.data?.days.first { $0.workout?.id == "w-pull1" }?.position)
        training.tab = .day(position)
        let before = try shown(training, "w-pull1").items.map(\.id)
        await w.gateway.setOffline(true)
        await training.moveBlock(from: 0, to: 1)
        #expect(try shown(training, "w-pull1").items.map(\.id) != before)
        #expect(await training.start())
        #expect(f.session?.workoutId == "w-pull1" && f.session?.workoutVersion == nil)
    }

    @Test("[RF-SAU-EXECUCAO-008] C07 Mudança desfeita: a leitura com a versão de antes ainda está atrasada, mesmo com o conteúdo igual (DIV-2349)")
    func takenBackChange() async throws {
        let (w, training, _) = await versioned()
        await w.gateway.lagReads(2)
        for seconds in [15, -15] {
            try await training.change("w-pull1") { old, _ in var new = old; new.items[0].restSeconds += seconds; return new }
        }
        #expect(try shown(training, "w-pull1").version == 5)
    }

    @Test("[RF-SAU-EXECUCAO-008] C03 As cargas de hoje aparecem no treino ao voltar do resumo")
    func loadsShow() async throws {
        let (_, training, summary) = try await plan("w-legs1") { s, at in
            SessionRules.go(&s, to: 1)
            SessionRules.logCurrentSet(&s, value: LoggedSet(loadKg: 160, reps: 12), at: at)
        }
        summary.useTodayLoads = true
        #expect(await summary.save())
        await training.refresh()
        #expect(try shown(training, "w-legs1").items[1].sets.map(\.loadKg) == [160, 150, 150])
    }

    @Test("[RF-SAU-EXECUCAO-008] C02 Se o serviço levou outra coisa, vale o que ele responde")
    func serviceWins() async throws {
        let (w, training, summary) = try await plan("w-pull1") { s, at in
            SessionRules.addSet(&s, exercise: 0)
            SessionRules.logCurrentSet(&s, at: at)
        }
        summary.updateWorkout = true
        #expect(await summary.save())
        await training.refresh()
        #expect(try shown(training, "w-pull1").items[0].sets.count == 4)
        var answered = await w.workout("w-pull1")
        answered.items.removeLast()
        _ = try await w.gateway.saveWorkout(answered)
        await training.refresh()
        #expect(try shown(training, "w-pull1").items == answered.items)
    }

    @Test("[RF-SAU-EXECUCAO-008] C01 Sem opção marcada, o plano mostra o treino como está no serviço")
    func nothingTaken() async throws {
        let (_, training, summary) = try await plan("w-pull1") { s, at in
            SessionRules.addSet(&s, exercise: 0)
            SessionRules.logCurrentSet(&s, at: at)
        }
        let before = try shown(training, "w-pull1").items
        #expect(await summary.save())
        await training.refresh()
        #expect(try shown(training, "w-pull1").items == before)
    }

    @Test("[RF-SAU-EXECUCAO-008] O treino livre salvo como treino novo entra na lista sem sair da tela (DIV-2302)")
    func newWorkoutShows() async throws {
        let w = await World()
        let f = WorkoutsFlow(memberId: World.g)
        let training = TrainingModel(useCases: w.uc, flow: f)
        await training.refresh()
        var s = try await w.start(nil)
        SessionRules.addExercise(&s, try #require(BaseExerciseCatalog.all.first { $0.names.pt == "Prancha" }), id: "x1", history: nil)
        SessionRules.logCurrentSet(&s, value: LoggedSet(durationSeconds: 30), at: w.clock.now)
        f.session = s
        await w.gateway.lagReads(2)
        let summary = SummaryModel(useCases: w.uc, flow: f)
        summary.updateWorkout = true
        summary.newWorkoutName = "Core rápido"
        #expect(await summary.save())
        await training.refresh()
        await until { training.data?.workouts.contains { $0.name == "Core rápido" } == true }
        #expect(training.data?.workouts.contains { $0.name == "Core rápido" } == true)
    }

    /// O serviço não tem id de item: cada leitura os nomeia de novo. Alcançada a leitura, o treino guardado sai do caminho.
    @Test("[RF-SAU-EXERCICIO-001] C05 Os ids dos itens não prendem a tela no treino guardado (DIV-2301)")
    func itemIdsDoNotHold() async throws {
        let w = await World()
        let training = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await training.refresh()
        var kept = await w.workout("w-pull1")
        kept.items = kept.items.map { WorkoutItem(id: "local-\($0.id)", exercise: $0.exercise, sets: $0.sets, restSeconds: $0.restSeconds, supersetId: $0.supersetId.map { "local-\($0)" }) }
        training.remember(kept)
        await training.refresh()
        var renamed = await w.workout("w-pull1")
        renamed.name = "Costas"
        _ = try await w.gateway.saveWorkout(renamed)
        await training.refresh()
        #expect(try shown(training, "w-pull1").name == "Costas")
    }
}
