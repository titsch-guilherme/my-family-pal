import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-EXECUCAO-005, mocked layer (DEC-261, DEC-291): the search of the two sheets over the in-memory gateway, read with
// ViewInspector on the Mac. The rule alone is in RfSauExecucao005Tests.
@MainActor @Suite(.serialized) struct RfSauExecucao005ScreenTests {
    init() { T.portuguese = true }

    private func open(swap: Bool) async throws -> (World, SessionModel, SessionView) {
        let w = await World()
        let flow = WorkoutsFlow(memberId: World.g)
        flow.session = try await w.start("w-pull1")
        flow.stack = [.session]
        let m = SessionModel(useCases: w.uc, flow: flow)
        await m.loadMembers()
        if swap { await m.openSwap(); m.swapSearching = true } else { m.openAdd() }
        return (w, m, SessionView(model: m, onExit: {}, onLibrary: { _ in }, onHistory: { _ in }, onDiscarded: {}))
    }

    private func texts(_ view: some View) throws -> [String] {
        try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }

    @Test("[RF-SAU-EXECUCAO-005] C14 Busca sem resultado durante o treino: só a frase, sem criar exercício", arguments: [true, false])
    func nothingFoundOnScreen(swap: Bool) async throws {
        let (_, m, view) = try await open(swap: swap)
        #expect(!(try texts(view)).contains(T.exercisesEmptyTitle))
        m.query = "trampolim"
        await m.search()
        let shown = try texts(view)
        #expect(shown.filter { $0 == T.exercisesEmptyTitle }.count == 1)
        #expect(!shown.contains(T.exercisesCreateFamily))
        m.query = "supino"
        await m.search()
        #expect(!(try texts(view)).contains(T.exercisesEmptyTitle))
    }

    @Test("[RF-SAU-EXECUCAO-005] C02 \"Buscar outro exercício\" começa vazia, sem o que \"Adicionar exercício\" achou")
    func swapSearchStartsEmpty() async throws {
        let (_, m, view) = try await open(swap: false)
        let already = try #require(m.session?.exercises.last?.exercise)
        m.query = already.name(Fmt.language)
        await m.search()
        #expect(m.found.contains { $0.id == already.id })
        m.sheet = nil
        await m.openSwap()
        #expect(m.query.isEmpty && m.found.isEmpty)
        // Typed while the suggestions are on screen or not, the search itself opens with nothing either.
        m.query = already.name(Fmt.language)
        await m.search()
        try view.inspect().find(ViewType.Button.self, where: { b in
            b.findAll(ViewType.Text.self).contains { (try? $0.string()) == T.workoutsSearchOther }
        }).tap()
        #expect(m.swapSearching && m.query.isEmpty && m.found.isEmpty && !m.nothingFound)
    }

    @Test("[RF-SAU-EXECUCAO-005] C14 uma busca que falhou não diz que o exercício não existe", arguments: [true, false])
    func failedSearchOnScreen(swap: Bool) async throws {
        let (w, m, view) = try await open(swap: swap)
        await w.gateway.setOffline(true)
        m.query = "trampolim"
        await m.search()
        #expect(m.found.isEmpty)
        #expect(!(try texts(view)).contains(T.exercisesEmptyTitle))
    }
}
