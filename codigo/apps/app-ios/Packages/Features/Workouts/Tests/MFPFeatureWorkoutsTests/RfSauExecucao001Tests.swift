import Foundation
import Testing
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
        #expect(m.isPreview && m.mainAction == .start)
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
        #expect(!m.isPreview && m.session?.currentIndex == 0 && m.mainAction == .logSet)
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
}
