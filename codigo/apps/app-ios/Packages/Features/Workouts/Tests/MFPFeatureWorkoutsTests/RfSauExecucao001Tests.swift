import Foundation
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts

@Suite struct RfSauExecucao001Tests {
    @Test("[RF-SAU-EXECUCAO-001] C01 Iniciar o próximo dia do plano")
    func startNext() async throws {
        let w = await World()
        let overview = try await w.uc.overview(memberId: nil)
        let next = try #require(overview.next?.workout)
        let s = try await w.uc.start(workout: next, member: overview.member, viewer: overview.viewer, freeName: "Treino livre")
        #expect(s.workoutName == "Puxar 1")
        #expect(s.currentIndex == 0)
        #expect(s.exercises.count == 7)
        #expect(await w.store.load(memberId: World.g)?.id == s.id)
    }

    @Test("[RF-SAU-EXECUCAO-001] C02 Iniciar outro treino")
    func startOther() async throws {
        let w = await World()
        let s = try await w.start("w-pull1")
        #expect(s.workoutName == "Puxar 1" && s.workoutId == "w-pull1")
        #expect(s.exercises.map(\.exercise.id).first == "pull-up")
    }

    @Test("[RF-SAU-EXECUCAO-001] C03 Treino livre")
    func free() async throws {
        let w = await World()
        let s = try await w.start(nil)
        #expect(s.isFree)
        #expect(s.exercises.isEmpty)
        #expect(s.workoutName == "Treino livre")
    }

    @Test("[RF-SAU-EXECUCAO-001] C04 Já há uma sessão em andamento")
    func alreadyRunning() async throws {
        let w = await World()
        let first = try await w.start("w-pull1")
        await #expect(throws: WorkoutsError(.conflict, first.id)) { _ = try await w.start("w-legs1") }
        // "Continuar a sessão" reabre a mesma; "Descartar e começar outra" troca.
        #expect(await w.uc.ongoing(memberId: World.g)?.id == first.id)
        let second = try await w.start("w-legs1", replacing: true)
        #expect(await w.uc.ongoing(memberId: World.g)?.id == second.id)
    }
}

/// O treino aberto sem iniciar, pelo toque num exercício do dia (EXE-01).
@MainActor @Suite struct RfSauExecucao001ScreenTests {
    /// TreinosPlano no dia do Puxar 1.
    private func day(_ w: World, _ workout: String = "w-pull1") async throws -> TrainingModel {
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await m.refresh()
        m.tab = .day(try #require(m.data?.days.first { $0.workout?.id == workout }).position)
        return m
    }

    @Test("[RF-SAU-EXECUCAO-001] C05 Abrir o treino sem iniciar")
    func openWithoutStarting() async throws {
        let w = await World()
        let t = try await day(w)
        await t.openExercise(try #require(t.selectedDay?.workout?.items.first { $0.exercise.id == "dumbbell-pullover" }))
        #expect(t.flow.screen == .session && t.flow.session == nil)
        let m = SessionModel(useCases: w.uc, flow: t.flow)
        await m.loadMembers()
        #expect(m.isPreview)
        #expect(m.session?.current?.exercise.id == "dumbbell-pullover")
        #expect(m.session?.current?.sets.map(\.value.loadKg) == [14, 14, 14] && m.session?.current?.sets.map(\.value.reps) == [12, 12, 12])

        // Nada do que muda a sessão vale antes de iniciar, e nada fica no aparelho.
        let shown = m.session
        m.logCurrentSet(); m.addSet(); m.skipExercise(); m.togglePause(); m.removeSet(2); m.finish()
        await m.becameActive()
        #expect(m.session == shown && t.flow.screen == .session)
        #expect(await w.uc.ongoing(memberId: World.g) == nil)

        // Dá para ver os outros exercícios; o último não leva ao resumo.
        m.goNext()
        #expect(m.session?.current?.exercise.id == "lat-pulldown")
        m.go(to: 6); m.goNext()
        #expect(m.session?.currentIndex == 6 && t.flow.screen == .session)

        await m.startWorkout()
        #expect(!m.isPreview && m.session?.currentIndex == 0 && m.session?.current?.currentSetIndex == 0)
        #expect(t.flow.sessionWorkout?.id == "w-pull1")
        #expect(await w.uc.ongoing(memberId: World.g)?.id == m.session?.id)
    }

    @Test("[RF-SAU-EXECUCAO-001] C05 Sair sem iniciar não deixa nada; o detalhe do exercício volta ao mesmo treino")
    func leaveWithoutStarting() async throws {
        let w = await World()
        let t = try await day(w)
        await t.openExercise(try #require(t.selectedDay?.workout?.items[1]))
        let m = SessionModel(useCases: w.uc, flow: t.flow)
        t.flow.push(.exercise("barbell-bent-over-row")); t.flow.pop()
        #expect(m.isPreview && m.session?.currentIndex == 1)
        t.flow.reset()
        #expect(!m.isPreview && m.session == nil)
        #expect(await w.uc.ongoing(memberId: World.g) == nil)
    }

    @Test("[RF-SAU-EXECUCAO-001] C06 Tocar num exercício com o treino em andamento")
    func openRunning() async throws {
        let w = await World()
        let s = try await w.start("w-pull1")
        let t = try await day(w)
        await t.openExercise(try #require(t.selectedDay?.workout?.items.first { $0.exercise.id == "dumbbell-pullover" }))
        let m = SessionModel(useCases: w.uc, flow: t.flow)
        #expect(!m.isPreview && t.flow.screen == .session)
        #expect(m.session?.id == s.id && m.session?.current?.exercise.id == "dumbbell-pullover")
        #expect(await w.uc.ongoing(memberId: World.g)?.currentIndex == 3)
    }

    @Test("[RF-SAU-EXECUCAO-001] C06 Um toque que conta duas vezes abre a execução uma vez só (DIV-2335)")
    func openOnce() async throws {
        let w = await World()
        _ = try await w.start("w-pull1")
        let t = try await day(w)
        let item = try #require(t.selectedDay?.workout?.items.first { $0.exercise.id == "dumbbell-pullover" })
        async let first: Void = t.openExercise(item)
        async let second: Void = t.openExercise(item)
        _ = await (first, second)
        await t.openExercise(item)
        #expect(t.flow.stack == [.session])
    }

    @Test("[RF-SAU-EXECUCAO-001] C04 \"Iniciar treino\" do treino à mostra com outro em andamento pergunta")
    func startWithAnotherOpen() async throws {
        let w = await World()
        let open = try await w.start("w-pull1")
        let t = try await day(w, "w-legs1")
        await t.openExercise(try #require(t.selectedDay?.workout?.items[2]))
        let m = SessionModel(useCases: w.uc, flow: t.flow)
        #expect(m.isPreview && m.session?.workoutId == "w-legs1")
        await m.startWorkout()
        #expect(m.isPreview && m.sheet == .conflict(open))
        await m.continueOpen()
        #expect(!m.isPreview && m.session?.id == open.id && m.sheet == nil)

        t.flow.reset()
        await t.openExercise(try #require(t.selectedDay?.workout?.items[2]))
        await m.startWorkout()
        await m.discardAndStart()
        #expect(!m.isPreview && m.session?.workoutId == "w-legs1" && m.session?.currentIndex == 0)
        // A sessão nova pode ser mudada: o fecho da descartada não a prende.
        m.logCurrentSet()
        #expect(m.session?.exercises[0].doneCount == 1)
    }

    /// Puxar 1 começado pela tela e, por cima dele, Pernas 1 à mostra.
    private func previewOver(_ w: World) async throws -> (TrainingModel, SessionModel) {
        let t = try await day(w)
        #expect(await t.start())
        let m = SessionModel(useCases: w.uc, flow: t.flow)
        m.logCurrentSet()
        t.flow.reset()
        t.tab = .day(try #require(t.data?.days.first { $0.workout?.id == "w-legs1" }).position)
        await t.openExercise(try #require(t.selectedDay?.workout?.items[2]))
        #expect(m.isPreview && m.session?.workoutId == "w-legs1")
        return (t, m)
    }

    @Test("[RF-SAU-EXECUCAO-001] C04 \"Continuar a sessão\" guarda o treino de onde ela veio, para atualizá-lo no resumo")
    func continueKeepsWorkout() async throws {
        let w = await World()
        let (t, m) = try await previewOver(w)
        await m.startWorkout()
        await m.continueOpen()
        #expect(m.session?.workoutId == "w-pull1" && t.flow.sessionWorkout?.id == "w-pull1")
    }

    @Test("[RF-SAU-EXECUCAO-001] C05 Com outro treino à mostra, o descanso da sessão em andamento ainda muda pela Live Activity")
    func restBehindPreview() async throws {
        let w = await World()
        let (t, m) = try await previewOver(w)
        let shown = m.session
        let left = try #require(t.flow.session?.rest).remaining(at: m.now)
        m.adjustRest(by: 15)
        #expect(t.flow.session?.rest?.remaining(at: m.now) == left + 15)
        m.skipRest()
        #expect(t.flow.session?.rest == nil && t.flow.session?.doneSets == 1)
        #expect(m.isPreview && m.session == shown)
    }

    @Test("[RF-SAU-EXECUCAO-001] C05 Com outro treino à mostra, desligar o som vale para o descanso da sessão em andamento")
    func soundBehindPreview() async throws {
        let w = await World()
        let (t, m) = try await previewOver(w)
        await t.flow.settled()
        let before = await w.alerts.updates.count
        await m.toggleRestSound()
        await t.flow.settled()
        let updates = await w.alerts.updates
        #expect(updates.count == before + 1 && updates.last?.id == t.flow.session?.id && updates.last?.rest != nil)
        #expect(m.isPreview)
    }

    @Test("[RF-SAU-EXECUCAO-001] C06 O toque logo depois de registrar não perde a série")
    func openRightAfterLogging() async throws {
        let w = await World()
        let t = try await day(w)
        #expect(await t.start())
        let m = SessionModel(useCases: w.uc, flow: t.flow)
        m.logCurrentSet()
        t.flow.reset()
        await t.openExercise(try #require(t.selectedDay?.workout?.items.first { $0.exercise.id == "dumbbell-pullover" }))
        #expect(m.session?.doneSets == 1 && m.session?.current?.exercise.id == "dumbbell-pullover")
    }
}

/// Começar pela tela Treinos, com os repositórios em memória.
@MainActor @Suite(.serialized) struct RfSauExecucao001StartTests {
    init() { T.portuguese = true }

    private func open(_ w: World, _ workout: String? = nil) async throws -> (TrainingView, TrainingModel) {
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await m.refresh()
        if let workout { m.tab = .day(try #require(m.data?.days.first { $0.workout?.id == workout }).position) }
        return (TrainingView(model: m, sectionNav: AnyView(EmptyView())), m)
    }

    private func tap(_ text: String, in view: some View) throws {
        try view.inspect().find(ViewType.Button.self, where: { b in
            b.findAll(ViewType.Text.self).contains { (try? $0.string())?.hasPrefix(text) == true }
        }).tap()
    }

    private func started(_ m: TrainingModel) async throws -> WorkoutSession {
        for _ in 0..<400 where m.flow.session == nil { try? await Task.sleep(for: .milliseconds(5)) }
        #expect(m.flow.screen == .session)
        return try #require(m.flow.session)
    }

    @Test("[RF-SAU-EXECUCAO-001] C01 Iniciar o próximo dia do plano na tela")
    func startNext() async throws {
        let w = await World()
        let (view, m) = try await open(w)
        let next = try #require(m.data?.next?.workout)
        try tap(T.sessionStartWorkout, in: view)
        let s = try await started(m)
        #expect(s.workoutId == next.id && s.currentIndex == 0 && s.exercises.count == next.items.count)
    }

    @Test("[RF-SAU-EXECUCAO-001] C02 Iniciar outro treino na tela")
    func startOther() async throws {
        let w = await World()
        let (view, m) = try await open(w, "w-legs1")
        #expect(m.data?.next?.workout?.id != "w-legs1")
        try tap(T.workoutsStartThis, in: view)
        #expect(try await started(m).workoutId == "w-legs1")
    }

    @Test("[RF-SAU-EXECUCAO-001] C03 Treino livre: começa vazio, e o primeiro passo é adicionar um exercício")
    func startFree() async throws {
        let w = await World()
        let (_, m) = try await open(w)
        #expect(await m.startFree())
        let s = try await started(m)
        #expect(s.isFree && s.exercises.isEmpty)
        // Sem exercício, "Próximo" não tem para onde ir: nem outro exercício, nem o resumo.
        let session = SessionModel(useCases: w.uc, flow: m.flow)
        session.goNext(); session.goPrevious()
        #expect(m.flow.screen == .session)
        await session.add(ex("pull-up"))
        #expect(session.session?.exercises.map(\.exercise.id) == ["pull-up"] && session.session?.current?.sets.isEmpty == false)
    }
}
