import Foundation
import Testing
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// A sessão guiada com a rede lenta, ou sem rede (primeira rodada de feedbacks, etapa A: FB-EXE-03, FB-EXE-16, FB-DAD-03,
// FB-DAD-04 e o treino que não fechava): o que a pessoa faz aparece na hora e nunca se perde.
@MainActor @Suite struct SessionWithoutNetworkTests {
    /// Espera uma condição sem prender o teste quando ela não vem.
    func eventually(_ condition: () async -> Bool) async -> Bool {
        for _ in 0..<200 {
            if await condition() { return true }
            try? await Task.sleep(for: .milliseconds(5))
        }
        return false
    }

    func opened(_ w: World, at exercise: String = "dumbbell-pullover") async throws -> (SessionModel, WorkoutsFlow, Int) {
        var s = try await w.start("w-pull1")
        let i = s.index(of: exercise)
        SessionRules.go(&s, to: i)
        await w.store.save(s)
        let flow = WorkoutsFlow(memberId: World.g)
        flow.session = s
        flow.push(.session)
        return (SessionModel(useCases: w.uc, flow: flow), flow, i)
    }

    @Test("[RF-SAU-EXECUCAO-001] C01 Iniciar o próximo dia do plano, sem esperar o histórico")
    func startsBeforeHistory() async throws {
        let w = await World()
        let flow = WorkoutsFlow(memberId: World.g)
        let training = TrainingModel(useCases: w.uc, flow: flow)
        await training.refresh()
        await w.gateway.holdHistory()
        let starting = Task { await training.start() }
        #expect(await eventually { flow.session != nil }, "a sessão abre antes do histórico")
        await w.gateway.releaseHistory()
        _ = await starting.value
    }

    @Test("[RF-SAU-EXECUCAO-005] C02 Trocar na hora, sem esperar o histórico")
    func swapsBeforeHistory() async throws {
        let w = await World()
        let (model, flow, i) = try await opened(w)
        await w.gateway.holdHistory()
        let swapping = Task { await model.swap(to: ex("push-up")) }
        #expect(await eventually { flow.session?.exercises[i].exercise.id == "push-up" })
        await w.gateway.releaseHistory()
        await swapping.value
    }

    @Test("[RF-SAU-EXECUCAO-008] C01 Treino salvo não volta a ficar em andamento")
    func savedStaysClosed() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        _ = try await w.uc.save(s)
        // Uma gravação que já estava a caminho (série, descanso ou ação da Live Activity).
        await w.uc.persist(s, language: .ptBR)
        #expect(await w.uc.ongoing(memberId: World.g) == nil)
        #expect(await w.alerts.updates.isEmpty, "a Live Activity não volta")
    }

    @Test("[RF-SAU-EXECUCAO-009] C02 Enviado com o app fechado no meio: a sessão fecha no aparelho")
    func sentWhileClosing() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        // O app foi encerrado entre guardar na fila e receber a resposta.
        var done = s
        done.state = .completed
        done.endedAt = w.clock.now
        await w.store.enqueueUpload(done)
        await w.uc.syncPending()
        #expect(await w.gateway.finished.map(\.id) == [s.id])
        #expect(await w.uc.ongoing(memberId: World.g) == nil)
    }

    @Test("[RF-SAU-EXECUCAO-009] C02 Quem continuou o treino não perde as séries para a cópia antiga da fila")
    func oldCopyIsNotSent() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        await w.store.save(s)
        // The app was closed while saving: the copy is in the queue and the session is still open.
        var done = s
        done.state = .completed
        done.endedAt = w.clock.now
        await w.store.enqueueUpload(done)
        w.clock.advance(60)
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        s.lastActivityAt = w.clock.now
        await w.uc.persist(s, language: .ptBR)
        await w.uc.syncPending()
        #expect(await w.gateway.finished.isEmpty, "a cópia antiga não vai")
        #expect(await w.store.pendingUploads().isEmpty)
        #expect(await w.uc.ongoing(memberId: World.g)?.doneSets == 2)
        #expect(try await w.uc.save(s) == .saved)
        #expect(await w.gateway.finished.map(\.doneSets) == [2])
    }

    @Test("[RF-SAU-EXECUCAO-009] C02 O treino descartado depois de o app fechar ao salvar não é enviado", arguments: [false, true])
    func discardedIsNotSent(startAnother: Bool) async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        await w.store.save(s)
        var done = s
        done.state = .completed
        done.endedAt = w.clock.now
        await w.store.enqueueUpload(done)
        if startAnother { _ = try await w.start("w-legs1", replacing: true) } else { await w.uc.discard(s) }
        await w.uc.syncPending()
        #expect(await w.gateway.finished.isEmpty)
        #expect(await w.store.pendingUploads().isEmpty)
    }

    @Test("[RF-SAU-EXECUCAO-009] C02 Outra conta no aparelho não envia o treino de quem saiu")
    func queueHasAnOwner() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        await w.gateway.setOffline(true)
        #expect(try await w.uc.save(s) == .savedOffline)
        await w.gateway.setOffline(false)
        for other in ["u-2", nil] {
            w.account.user = other
            await w.uc.syncPending()
            #expect(await w.gateway.finished.isEmpty)
            #expect(await w.store.pendingUploads().count == 1, "espera por quem salvou")
        }
        w.account.user = "u-1"
        await w.uc.syncPending()
        #expect(await w.gateway.finished.map(\.id) == [s.id])
        #expect(await w.store.pendingUploads().isEmpty)
    }

    @Test("[RF-SAU-EXECUCAO-009] C01 App reaberto sem rede no treino de um dependente")
    func dependentReopenedOffline() async throws {
        let w = await World()
        let workout = try #require(try await w.gateway.workouts(memberId: World.t).first)
        let theo = try await w.start(workout.id, member: World.t)
        await w.gateway.setOffline(true)
        let flow = WorkoutsFlow()
        let training = TrainingModel(useCases: w.uc, flow: flow)
        await training.refresh()
        #expect(training.offlineSession?.id == theo.id)
        #expect(training.offlineSession?.member?.name == "Theo", "diz de quem é")
        await training.resume()
        #expect(flow.screen == .session)
        // Com o treino da própria pessoa também aberto, o dela vem primeiro.
        await w.gateway.setOffline(false)
        let own = try await w.start("w-pull1")
        #expect(await w.uc.ongoingOnDevice()?.id == own.id)
    }

    @Test("[RF-SAU-EXECUCAO-009] C01 Sessão e fila guardadas por uma versão anterior ainda abrem")
    func olderBuildFile() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        s.member = nil
        s.savedBy = nil
        s.workoutVersion = nil
        let json = try #require(String(data: JSONEncoder().encode(s), encoding: .utf8))
        #expect(!json.contains("\"member\"") && !json.contains("savedBy") && !json.contains("workoutVersion"), "o formato antigo não tem os campos")
        #expect(try JSONDecoder().decode(WorkoutSession.self, from: Data(json.utf8)) == s)
    }

    @Test("[RF-SAU-EXECUCAO-004] C06 Superset criado no treino com a sessão aberta")
    func supersetFollowsWorkout() async throws {
        let w = await World()
        let (model, flow, i) = try await opened(w)
        var wk = await w.workout("w-pull1")
        wk.items[i].supersetId = "novo"
        wk.items[i + 1].supersetId = "novo"
        try await w.gateway.saveWorkout(wk)
        let before = flow.session?.lastActivityAt
        await model.loadMembers()
        #expect(await eventually { flow.session?.exercises[i].supersetId == "novo" })
        #expect(flow.session?.lastActivityAt == before, "seguir o treino não é atividade da pessoa")
        model.logCurrentSet()
        #expect(flow.session?.currentIndex == i + 1)
        #expect(flow.session?.rest == nil)
    }

    @Test("[RF-SAU-EXECUCAO-002] C01 Valores sugeridos: chegam com o histórico, sem apagar o que foi feito")
    func historyFillsSession() async throws {
        let w = await World()
        let expected = try await w.start("w-pull1")
        let i = expected.index(of: "dumbbell-pullover")
        await w.uc.discard(expected)
        await w.gateway.holdHistory()
        let flow = WorkoutsFlow(memberId: World.g)
        flow.session = try await w.uc.start(workout: await w.workout("w-pull1"), member: w.member(World.g), viewer: w.viewer(), freeName: "")
        let model = SessionModel(useCases: w.uc, flow: flow)
        model.go(to: i)
        model.logCurrentSet(LoggedSet(loadKg: 30, reps: 12))
        #expect(flow.session?.exercises[i].sets[0].done == true)
        #expect(flow.session?.exercises[i].sets[0].record == false, "sem histórico não há recorde")
        await w.gateway.releaseHistory()
        await model.loadMembers()
        #expect(await eventually { flow.session.map { SessionRules.withoutHistory($0).isEmpty } ?? false })
        let e = try #require(flow.session?.exercises[i])
        #expect(e.sets[0].value.loadKg == 30 && e.sets[0].record)
        #expect(e.sets[1].value == expected.exercises[i].sets[1].value)
        #expect(await eventually { await w.store.load(memberId: World.g) == flow.session }, "e fica no aparelho")
    }

    @Test("[RF-SAU-EXECUCAO-009] C01 App fechado e reaberto sem rede")
    func reopenedOffline() async throws {
        let w = await World()
        let (_, _, i) = try await opened(w)
        await w.gateway.setOffline(true)
        // O app reabre: nada em memória, só o que está no aparelho.
        let flow = WorkoutsFlow()
        let training = TrainingModel(useCases: w.uc, flow: flow)
        await training.refresh()
        #expect(training.offlineSession != nil, "o treino em andamento aparece")
        await training.resume()
        #expect(flow.screen == .session)
        let model = SessionModel(useCases: w.uc, flow: flow)
        await model.loadMembers()
        model.logCurrentSet()
        #expect(flow.session?.exercises[i].sets[0].done == true)
        model.finish()
        let summary = SummaryModel(useCases: w.uc, flow: flow)
        _ = await summary.save()
        #expect(summary.savedOffline)
        #expect(await w.store.open().isEmpty, "o treino fechou")
        #expect(await w.store.pendingUploads().count == 1)
    }

    @Test("[RF-APP-DADOS-005] C03 Trabalho em andamento previsto em requisito: as séries sem conexão esperam no aparelho e vão quando ela volta")
    func setsWaitAndGo() async throws {
        let w = await World()
        let (model, flow, i) = try await opened(w)
        await w.gateway.setOffline(true)
        model.logCurrentSet()
        let id = try #require(flow.session?.id)
        #expect(await eventually { await w.store.load(memberId: World.g)?.exercises[i].sets[0].done == true }, "a série fica no aparelho")
        model.finish()
        let summary = SummaryModel(useCases: w.uc, flow: flow)
        _ = await summary.save()
        #expect(summary.savedOffline)
        #expect(await w.gateway.finished.isEmpty)
        await w.gateway.setOffline(false)
        await w.uc.syncPending()
        #expect(await w.gateway.finished.map(\.id) == [id])
        #expect(await w.gateway.finished.map(\.doneSets) == [1])
        #expect(await w.store.pendingUploads().isEmpty)
    }

    @Test("[RF-SAU-EXECUCAO-009] C01 Sessão de quem saiu da conta não abre para a conta seguinte")
    func signedOutSessionIsGone() async throws {
        let w = await World()
        let (_, flow, _) = try await opened(w)
        let left = try #require(flow.session)
        await w.uc.signedOut()
        await w.uc.persist(left, language: .ptBR) // a write that was already on its way
        await w.gateway.setOffline(true)
        let training = TrainingModel(useCases: w.uc, flow: WorkoutsFlow())
        await training.refresh()
        #expect(training.offlineSession == nil)
        #expect(await w.store.open().isEmpty)
        #expect(await w.alerts.ended == 1, "a Live Activity sai junto")
    }

    @Test("[RF-IDF-AUTH-012] C01 a blocked account leaves no session nor workout waiting to be sent on the device")
    func blockedAccountLeavesNothing() async throws {
        let w = await World()
        let (model, flow, _) = try await opened(w)
        await w.gateway.setOffline(true)
        model.logCurrentSet()
        model.finish()
        _ = await SummaryModel(useCases: w.uc, flow: flow).save()
        #expect(await !w.store.pendingUploads().isEmpty)
        await w.uc.accountBlocked()
        #expect(await w.store.pendingUploads().isEmpty)
        #expect(await w.store.open().isEmpty)
    }

    @Test("[RF-IDF-AUTH-012] C01 the block takes away the Live Activity of the workout in progress")
    func blockedAccountEndsLiveActivity() async throws {
        let w = await World()
        _ = try await opened(w)
        #expect(await w.alerts.ended == 0)
        await w.uc.accountBlocked()
        #expect(await w.alerts.ended > 0)
    }

    @Test("[RF-SAU-EXECUCAO-008] C01 Salvar recusado pelo serviço avisa e mantém a sessão")
    func refusedSaveKeepsSession() async throws {
        let w = await World()
        let (model, flow, i) = try await opened(w)
        model.logCurrentSet()
        model.finish()
        await w.gateway.refuseFinish(WorkoutsError(.validation, "invalid"))
        let summary = SummaryModel(useCases: w.uc, flow: flow)
        #expect(await summary.save() == false)
        #expect(summary.actionError != nil)
        #expect(await w.uc.ongoing(memberId: World.g)?.exercises[i].sets[0].done == true)
        // E a sessão continua aceitando mudanças.
        model.skipRest()
        model.logCurrentSet()
        #expect(flow.session?.doneSets == 2)
    }

    @Test("[RF-SAU-EXECUCAO-008] C04 Descartar não vale enquanto o treino é salvo (DIV-2106)")
    func noDiscardWhileSaving() async throws {
        let w = await World()
        let (model, flow, _) = try await opened(w)
        model.logCurrentSet()
        model.finish()
        let summary = SummaryModel(useCases: w.uc, flow: flow)
        #expect(summary.canDiscard)
        summary.dialog = .discard
        await w.gateway.holdFinish()
        let saving = Task { await summary.save() }
        #expect(await eventually { summary.busy })
        #expect(summary.dialog == nil, "a confirmação sai da tela")
        #expect(!summary.canDiscard)
        #expect(await summary.discard() == false)
        #expect(flow.session != nil, "o resumo continua aberto")
        await w.gateway.releaseFinish()
        #expect(await saving.value)
        #expect(await w.gateway.finished.count == 1)
        #expect(await summary.discard() == false)
    }

    @Test("[RF-SAU-EXECUCAO-008] C04 Descartar volta a valer quando salvar falha, e não vale para o treino salvo no aparelho (DIV-2106)")
    func discardAfterSaving() async throws {
        let w = await World()
        let (model, flow, _) = try await opened(w)
        model.logCurrentSet()
        model.finish()
        await w.gateway.refuseFinish(WorkoutsError(.validation, "invalid"))
        let refused = SummaryModel(useCases: w.uc, flow: flow)
        #expect(await refused.save() == false)
        #expect(refused.canDiscard)
        await w.gateway.refuseFinish(nil)
        await w.gateway.setOffline(true)
        let offline = SummaryModel(useCases: w.uc, flow: flow)
        _ = await offline.save()
        #expect(offline.savedOffline)
        #expect(await offline.discard() == false)
        #expect(await w.store.pendingUploads().count == 1, "o treino salvo continua no aparelho")
    }

    @Test("[RF-SAU-EXECUCAO-008] C04 Descartar duas vezes sai da tela uma vez só")
    func discardsOnce() async throws {
        let w = await World()
        let (model, flow, _) = try await opened(w)
        model.logCurrentSet()
        model.finish()
        let summary = SummaryModel(useCases: w.uc, flow: flow)
        #expect(await summary.discard())
        #expect(await summary.discard() == false)
        #expect(await w.gateway.finished.isEmpty)
        #expect(await w.store.open().isEmpty)
    }

    @Test("[RF-SAU-EXECUCAO-008] C04 Durante o descarte, nada do resumo guarda o treino de volta")
    func nothingWritesWhileDiscarding() async throws {
        let w = await World()
        let (model, flow, _) = try await opened(w)
        model.logCurrentSet()
        model.finish()
        let summary = SummaryModel(useCases: w.uc, flow: flow)
        let gate = AsyncStream<Void>.makeStream()
        flow.write { for await _ in gate.stream {} } // a write on its way holds the discard
        let discarding = Task { await summary.discard() }
        #expect(await eventually { flow.closing })
        #expect(!summary.canCorrect)
        summary.note = "Ombro melhor"
        summary.backToWorkout()
        gate.continuation.finish()
        #expect(await discarding.value)
        await flow.settled()
        #expect(await w.store.open().isEmpty)
    }

    @Test("[RF-SAU-EXECUCAO-008] C01 Salvar logo depois da última série fecha o treino")
    func saveRightAfterLogging() async throws {
        let w = await World()
        let (model, flow, _) = try await opened(w)
        model.logCurrentSet()
        model.finish()
        #expect(await SummaryModel(useCases: w.uc, flow: flow).save())
        model.skipRest() // a ação da Live Activity que chegou tarde
        #expect(await w.store.open().isEmpty)
        #expect(await w.alerts.ended == 1)
    }

    @Test("[RF-SAU-EXECUCAO-004] C01 Vibra no fim da contagem, não ao voltar com o descanso já acabado")
    func vibratesOnce() {
        #expect(RestCues.finished(from: 1, to: 0))
        #expect(!RestCues.finished(from: 0, to: 0))
        #expect(!RestCues.finished(from: 40, to: 0))
        #expect(!RestCues.finished(from: 2, to: 1))
    }
}
