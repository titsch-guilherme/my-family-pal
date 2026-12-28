import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-EXECUCAO-010, mocked layer (DEC-261, DEC-291): the guided session of a dependent over the in-memory gateway, read
// and tapped with ViewInspector on the Mac. The rules alone are in RfSauExecucao010Tests.
@MainActor @Suite(.serialized) struct RfSauExecucao010ScreenTests {
    init() { T.portuguese = true }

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

    /// The session on screen, as whoever is using the app sees it.
    private func open(_ w: World, _ s: WorkoutSession) async -> SessionModel {
        let flow = WorkoutsFlow(memberId: s.memberId)
        flow.session = s
        flow.stack = [.session]
        let m = SessionModel(useCases: w.uc, flow: flow)
        await m.loadMembers()
        m.syncFields()
        return m
    }
    private func screen(_ m: SessionModel) -> SessionView {
        SessionView(model: m, onExit: {}, onLibrary: { _ in }, onHistory: { _ in }, onDiscarded: {})
    }

    /// "Salvar treino" with sets still to do: the summary asks first.
    private func save(_ w: World, _ m: SessionModel) async throws {
        let summary = SummaryModel(useCases: w.uc, flow: m.flow)
        await summary.load()
        let last = SummaryView(model: summary, onSaved: {}, onDiscarded: {})
        try tap(last, "Salvar treino")
        await until { summary.dialog != nil }
        try tap(last, "Salvar assim")
        await until { m.flow.session == nil }
    }

    @Test("[RF-SAU-EXECUCAO-010] C01 Responsável conduz: a faixa fica na tela, e a sessão salva diz quem registrou")
    func guardianOnScreen() async throws {
        let w = await World()
        let m = await open(w, try await w.start("w-theo-a", member: World.t))
        let banner = "Treino do Theo · registrado por você"
        #expect(T.healthJoinDot(T.sessionMemberWorkout("Theo"), T.sessionLoggedByYou) == banner)
        #expect(try texts(screen(m)).contains(banner))
        try tap(screen(m), "Registrar série")
        #expect(m.flow.session?.doneSets == 1)
        #expect(try texts(screen(m)).contains(banner))
        m.go(to: 1)
        #expect(try texts(screen(m)).contains(banner))
        try await save(w, m)
        let saved = try #require(await w.gateway.finished.first)
        #expect(saved.memberId == World.t && saved.recordedBy == World.g)
    }

    @Test("[RF-SAU-EXECUCAO-010] C02 Dependente com conta: conduz e salva o próprio treino, sem a faixa do responsável")
    func dependentOnScreen() async throws {
        let w = await World(withLia: true)
        await w.gateway.setViewer(World.lia)
        let lia = try await w.viewer()
        let workout = try await w.uc.createWorkout(name: "Meu treino", items: [WorkoutRules.newItem(id: "a", exercise: ex("push-up"))],
                                                   for: w.member(World.lia), viewer: lia)
        let m = await open(w, try await w.uc.start(workout: workout, member: w.member(World.lia), viewer: lia, freeName: "Treino livre"))
        let shown = try texts(screen(m))
        #expect(shown.contains("Meu treino"))
        #expect(!shown.contains { $0.contains("Treino do Lia") || $0.contains(T.sessionLoggedByYou) })
        try tap(screen(m), "Registrar série")
        try await save(w, m)
        let saved = try #require(await w.gateway.finished.first)
        #expect(saved.memberId == World.lia && saved.recordedBy == World.lia)
        // A saved session is not hers to delete (RN-SAU-EXECUCAO-011).
        #expect(!WorkoutAccess.canDeleteSession(viewer: lia))
    }

    @Test("[RF-SAU-EXECUCAO-010] C03 Sessões simultâneas na família: registrar numa não muda a outra")
    func simultaneousOnScreen() async throws {
        let w = await World()
        let mine = await open(w, try await w.start("w-pull1"))
        await w.gateway.setViewer(World.m)
        let hers = await open(w, try await w.start("w-marina-a", member: World.m))
        #expect(try texts(screen(mine)).contains("Puxar 1"))
        #expect(try texts(screen(hers)).contains("A — Peito e tríceps"))
        try tap(screen(hers), "Registrar série")
        #expect(hers.flow.session?.doneSets == 1)
        #expect(mine.flow.session?.doneSets == 0)
        #expect(try texts(screen(mine)).contains("Puxar 1"))
        await until { await w.uc.ongoing(memberId: World.m)?.doneSets == 1 }
        #expect(await w.uc.ongoing(memberId: World.g)?.doneSets == 0)
    }
}
