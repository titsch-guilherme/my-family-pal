import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

/// RF-SAU-TREINO-007 C01 to C03, mocked layer: the workout is started on the plan, logged on the session and saved on the
/// summary, each one the real screen over the in-memory service.
@MainActor @Suite(.serialized) struct RfSauTreino007ScreenTests {
    init() {
        T.portuguese = true
        Fmt.timeZone = FakeWorkoutsGateway.calendar.timeZone
    }

    private func texts(_ v: some View) throws -> [String] {
        try v.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }
    private func tap(_ v: some View, _ label: String) throws {
        try v.inspect().find(ViewType.Button.self, where: { b in
            b.findAll(ViewType.Text.self).contains { (try? $0.string()) == label }
        }).tap()
    }
    private func until(_ done: () async -> Bool) async {
        for _ in 0..<400 where !(await done()) { try? await Task.sleep(for: .milliseconds(5)) }
    }

    private func plan(_ w: World, _ member: String, _ position: Int) async -> TrainingModel {
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: member))
        await m.refresh()
        m.tab = .day(position)
        return m
    }
    private func view(_ m: TrainingModel) -> TrainingView { TrainingView(model: m, sectionNav: AnyView(EmptyView())) }

    /// From "Iniciar" to "Salvar treino", with one set of the first exercise.
    private func train(_ w: World, _ m: TrainingModel, load: String? = nil, minutes: Double = 45) async throws {
        try tap(view(m), "Iniciar este treino")
        await until { m.flow.session != nil }
        let session = SessionModel(useCases: w.uc, flow: m.flow)
        await session.loadMembers()
        session.syncFields()
        if let load { session.loadText = load }
        let screen = SessionView(model: session, onExit: {}, onLibrary: { _ in }, onHistory: { _ in }, onDiscarded: {})
        try tap(screen, "Registrar série")
        #expect(m.flow.session?.doneSets == 1)
        w.clock.advance(minutes * 60)
        // The last page of the session is the summary.
        try screen.inspect().find(ViewType.Button.self, where: { (try? $0.accessibilityLabel().string()) == "Última página: resumo do treino" }).tap()
        #expect(m.flow.stack.last == .summary)
        let summary = SummaryModel(useCases: w.uc, flow: m.flow)
        await summary.load()
        let last = SummaryView(model: summary, onSaved: {}, onDiscarded: {})
        try tap(last, "Salvar treino")
        await until { summary.dialog != nil }
        try tap(last, "Salvar assim")
        await until { m.flow.session == nil }
        await m.refresh()
    }

    @Test("[RF-SAU-TREINO-007] C01 Registrar sessão na tela")
    func logSession() async throws {
        let w = await World()
        let m = await plan(w, World.g, 2)
        try await train(w, m)
        let saved = try #require(await w.gateway.finished.first)
        #expect(saved.workoutId == "w-legs1" && saved.memberId == World.g)
        #expect(SessionSummary(saved, endedAt: try #require(saved.endedAt)).durationMinutes == 45)
        // The list of days: "hoje" beside the workout.
        m.tab = .overview
        let row = try view(m).inspect().find(ViewType.Button.self, where: { b in
            b.findAll(ViewType.Text.self).contains { (try? $0.string()) == "Pernas 1" }
        })
        #expect(row.findAll(ViewType.Text.self).contains { (try? $0.string()) == "hoje" })
    }

    @Test("[RF-SAU-TREINO-007] C02 Sessão com ajustes na tela")
    func withAdjustments() async throws {
        let w = await World()
        let m = await plan(w, World.g, 0)
        let planned = try #require(m.selectedDay?.workout?.items)
        #expect(planned.first?.exercise.id == "barbell-bench-press" && planned.first?.sets.first?.loadKg == 60)
        try await train(w, m, load: "65")
        #expect(await w.gateway.finished.first?.exercises.first?.sets.first?.value.loadKg == 65)
        #expect(await w.workout("w-push1").items.map(\.sets) == planned.map(\.sets), "the workout keeps its own weights")
    }

    @Test("[RF-SAU-TREINO-007] C03 Dependente com conta vinculada na tela")
    func dependent() async throws {
        let w = await World(withLia: true)
        await w.gateway.setViewer(World.lia)
        let lia = try await w.member(World.lia), viewer = try await w.viewer()
        let own = try await w.uc.createWorkout(name: "Meu treino", items: [WorkoutRules.newItem(id: "a", exercise: ex("push-up"))], for: lia, viewer: viewer)
        _ = try await w.gateway.savePlan(WorkoutPlan(id: "p-lia", memberId: World.lia, name: "Meu plano", model: .cycle([.workout(own.id)])))
        let m = await plan(w, World.lia, 0)
        try await train(w, m)
        let saved = try #require(await w.gateway.finished.first)
        #expect(saved.memberId == World.lia && saved.recordedBy == World.lia && saved.workoutId == own.id)
    }
}
