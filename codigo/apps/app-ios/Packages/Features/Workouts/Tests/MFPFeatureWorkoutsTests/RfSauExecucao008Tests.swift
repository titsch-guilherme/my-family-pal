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
