import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-EXERCICIO-005, mocked layer (DEC-261, DEC-291): the exercise history over the in-memory gateway, read and tapped
// with ViewInspector on the Mac. The rule alone is in RfSauExercicio005Tests.
@MainActor @Suite(.serialized) struct RfSauExercicio005ScreenTests {
    init() { T.portuguese = true }

    private func history(_ w: World, of member: String, exercise: String = "dumbbell-pullover") -> ExerciseModel {
        ExerciseModel(exerciseId: exercise, useCases: w.uc, flow: WorkoutsFlow(memberId: member))
    }

    private func screen(_ m: ExerciseModel) -> ExerciseView { ExerciseView(model: m, history: true, onBack: {}) }

    private func texts(_ view: some View) throws -> [String] {
        try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }

    private func tap(_ label: String, in view: some View) throws {
        try view.inspect().find(ViewType.Button.self, where: { button in
            button.findAll(ViewType.Text.self).contains { (try? $0.string()) == label }
        }).tap()
    }

    @Test("[RF-SAU-EXERCICIO-005] C01 Histórico na tela: cada sessão com data e séries, e a métrica do gráfico")
    func historyOnScreen() async throws {
        let w = await World()
        let m = history(w, of: World.g)
        await m.refresh()
        let shown = try texts(screen(m))
        #expect(shown.contains(T.exercisesHistoryOverline("você")))
        for session in ["2 de dezembro · Puxar 1", "28 de novembro · Treino livre", "25 de novembro · Puxar 1",
                        "18 de novembro · Puxar 1", "11 de novembro · Puxar 1", "4 de novembro · Puxar 1"] {
            #expect(shown.contains(session), "\(session)")
        }
        #expect(shown.contains { $0.contains("14 × 11 · 14 × 10 · 14 × 9") })
        let c = try #require(m.state.value)
        #expect(m.points(c) == [16, 17, 17.5, 18.5, 19, 19.5])
        try tap(T.exercisesMetricHeaviest, in: screen(m))
        #expect(m.metric == .heaviest)
        #expect(m.points(c) == [12, 12, 13, 14, 14, 14])
        try tap(T.exercisesMetricVolume, in: screen(m))
        #expect(m.metric == .volume)
        #expect(m.points(c).last == 1_288)
    }

    @Test("[RF-SAU-EXERCICIO-005] C02 Durante a execução, o histórico abre sem sair do treino")
    func duringSessionOnScreen() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        s.currentIndex = s.index(of: "dumbbell-pullover")
        await w.store.save(s)
        let flow = WorkoutsFlow(memberId: World.g)
        flow.session = s
        flow.stack = [.session]
        let m = SessionModel(useCases: w.uc, flow: flow)
        await m.loadMembers()
        let view = SessionView(model: m, onExit: {}, onLibrary: { _ in }, onHistory: { _ in }, onDiscarded: {})
        m.sheet = .menu
        try tap(T.sessionViewHistory, in: view)
        #expect(m.sheet == .history)
        #expect(try texts(view).contains { $0.contains("2 de dezembro") && $0.contains("19,5 kg") })
        #expect(flow.stack == [.session])
        #expect(flow.session?.id == s.id)
    }

    @Test("[RF-SAU-EXERCICIO-005] C02 Durante a execução, exercício de peso corporal: sem 1RM, um traço e nenhum gráfico")
    func duringSessionWithoutOneRepMax() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        let i = try #require(s.exercises.firstIndex { !$0.history.isEmpty && $0.history.allSatisfy { $0.bestOneRepMax == nil } })
        s.currentIndex = i
        await w.store.save(s)
        let flow = WorkoutsFlow(memberId: World.g)
        flow.session = s
        flow.stack = [.session]
        let m = SessionModel(useCases: w.uc, flow: flow)
        await m.loadMembers()
        let view = SessionView(model: m, onExit: {}, onLibrary: { _ in }, onHistory: { _ in }, onDiscarded: {})
        m.sheet = .history
        let last = try #require(s.exercises[i].history.map(\.date).max())
        let shown = try texts(view)
        #expect(shown.contains { $0.contains(Fmt.dayMonth(last)) && $0.hasSuffix("1RM estimado: –.") })
        #expect(!shown.contains(Fmt.shortDate(last)))
        #expect(shown.contains(T.sessionViewFullHistory))
    }

    @Test("[RF-SAU-EXERCICIO-005] C03 Histórico de outro membro na tela, com o nome de quem é")
    func otherMemberOnScreen() async throws {
        let w = await World()
        await w.gateway.setHistory(memberId: World.m, exerciseId: "back-squat", [
            ExerciseHistoryEntry(sessionId: "m-2", date: at(12, 4), workoutName: "Treino livre", sets: [LoggedSet(loadKg: 60, reps: 8)]),
        ])
        let m = history(w, of: World.m, exercise: "back-squat")
        await m.refresh()
        let shown = try texts(screen(m))
        #expect(shown.contains(T.exercisesHistoryOverline("Marina")))
        #expect(!shown.contains { $0.contains(World.m) })
        #expect(shown.contains("4 de dezembro · Treino livre"))
    }

    @Test("[RF-SAU-EXERCICIO-005] C03 Um dependente com conta não vê o histórico de outro membro")
    func dependentSeesOnlyOwn() async throws {
        let w = await World(viewer: World.lia, withLia: true)
        let other = history(w, of: World.g)
        await other.refresh()
        let shown = try texts(screen(other))
        #expect(shown.contains(T.workoutsError))
        #expect(!shown.contains(T.commonRetry))
        #expect(!shown.contains { $0.contains("Puxar 1") })
        let own = history(w, of: World.lia)
        await own.refresh()
        #expect(try texts(screen(own)).contains(T.exercisesHistoryOverline("você")))
    }

    @Test("[RF-SAU-EXERCICIO-005] C01 Sem conexão, a tela diz que não carregou e tenta de novo (DIV-2153)")
    func retryAfterFailure() async throws {
        let w = await World()
        await w.gateway.setOffline(true)
        let m = history(w, of: World.g)
        await m.refresh()
        var back = false
        let view = ExerciseView(model: m, history: true, onBack: { back = true })
        let shown = try texts(view)
        #expect(shown.contains(T.workoutsError))
        #expect(shown.contains(T.commonRetry))
        try view.inspect().find(ViewType.Button.self, where: { (try? $0.accessibilityLabel().string()) == T.commonBack }).tap()
        #expect(back)
        await w.gateway.setOffline(false)
        await m.retry()
        #expect(try texts(view).contains("2 de dezembro · Puxar 1"))
        // Once read, a failed refresh keeps what is on the screen.
        await w.gateway.setOffline(true)
        await m.refresh()
        #expect(try texts(view).contains("2 de dezembro · Puxar 1"))
    }

    @Test("[RF-SAU-EXERCICIO-005] C03 Sem conexão, o histórico de um membro não fica no lugar do de outro (DIV-2153)")
    func failureNeverShowsSomeoneElse() async throws {
        let w = await World()
        let m = history(w, of: World.g)
        await m.refresh()
        m.flow.memberId = World.m
        await w.gateway.setOffline(true)
        await m.refresh()
        #expect(m.state.value == nil)
    }
}
