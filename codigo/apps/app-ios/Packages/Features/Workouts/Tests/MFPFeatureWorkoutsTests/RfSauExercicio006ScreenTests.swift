import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-EXERCICIO-006, mocked layer (DEC-261, DEC-291): the personal records in the session, in its summary and in the
// exercise history, over the in-memory gateway. The rule alone is in RfSauExercicio006Tests.
@MainActor @Suite(.serialized) struct RfSauExercicio006ScreenTests {
    init() { T.portuguese = true }

    private func texts(_ view: some View) throws -> [String] {
        try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }

    /// The session screen on the pullover, with the first set logged with `value`.
    private func session(_ w: World, logging value: LoggedSet, firstTime: Bool = false) async throws -> (SessionView, SessionModel) {
        if firstTime { await w.gateway.setHistory(memberId: World.g, exerciseId: "dumbbell-pullover", []) }
        var s = try await w.start("w-pull1")
        let i = s.index(of: "dumbbell-pullover")
        s.currentIndex = i
        _ = SessionRules.logSet(&s, exercise: i, set: 0, value: value, at: w.clock.now)
        s.rest = nil
        await w.store.save(s)
        let flow = WorkoutsFlow(memberId: World.g)
        flow.session = s
        flow.stack = [.session]
        let m = SessionModel(useCases: w.uc, flow: flow)
        await m.loadMembers()
        return (SessionView(model: m, onExit: {}, onLibrary: { _ in }, onHistory: { _ in }, onDiscarded: {}), m)
    }

    @Test("[RF-SAU-EXERCICIO-006] C01 Recorde na sessão: a série ganha o selo e a sessão conta 1")
    func recordOnScreen() async throws {
        let w = await World()
        let (view, m) = try await session(w, logging: LoggedSet(loadKg: 15, reps: 12))
        #expect(try texts(view).contains(T.healthRecordBadge))
        #expect(m.session?.recordCount == 1)
    }

    @Test("[RF-SAU-EXERCICIO-006] C02 Lista de recordes na tela, cada um com a data")
    func recordsOnScreen() async throws {
        let w = await World()
        let m = ExerciseModel(exerciseId: "dumbbell-pullover", useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await m.refresh()
        let shown = try texts(ExerciseView(model: m, history: true, onBack: {}))
        for text in [T.exercisesMetricHeaviest, "14 kg", "por halter · 25/11", T.exercisesMetric1rm, "19,5 kg", "14 kg × 12 · 2/12",
                     T.exercisesRecordMostReps, "12", "com 14 kg · 2/12", T.exercisesRecordVolume, "1.288 kg", "numa sessão · 2/12"] {
            #expect(shown.contains(text), "\(text)")
        }
    }

    @Test("[RF-SAU-EXERCICIO-006] C03 Primeira vez não é recorde na tela")
    func firstTimeOnScreen() async throws {
        let w = await World()
        let (view, m) = try await session(w, logging: LoggedSet(loadKg: 14, reps: 14), firstTime: true)
        #expect(try !texts(view).contains(T.healthRecordBadge))
        #expect(m.session?.recordCount == 0)
    }
}
