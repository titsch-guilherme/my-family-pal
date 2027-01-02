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

    /// The button of the row with this name, or nil when nothing with it is on the list.
    private func row(_ view: some View, _ name: String) throws -> InspectableView<ViewType.Button>? {
        // With the muscles or "Já está no treino" under the name: not the title of the exercise, behind the sheet.
        try view.inspect().findAll(ViewType.Button.self).first { b in
            let words = b.findAll(ViewType.Text.self).compactMap { try? $0.string() }
            return words.count == 2 && words.first == name && words[1] != name
        }
    }

    @Test("[RF-SAU-EXECUCAO-005] C15 Buscar um exercício que já está no treino: aparece com \"Já está no treino\", sem poder escolher",
          arguments: [true, false])
    func alreadyInTheWorkout(swap: Bool) async throws {
        let (_, m, view) = try await open(swap: swap)
        let s = try #require(m.session)
        // The one on the screen, which "Trocar" swaps, and another one of the workout.
        for e in [try #require(s.current), try #require(s.exercises.last)] {
            let name = e.exercise.name(Fmt.language)
            m.query = name
            await m.search()
            #expect(m.found.contains { $0.id == e.exercise.id } && !m.nothingFound)
            let found = try #require(try row(view, name))
            let disabled = found.isDisabled()
            #expect(disabled)
            let shown = found.findAll(ViewType.Text.self).compactMap { try? $0.string() }
            #expect(shown == [name, "Já está no treino"])
        }
        // The others are still chosen, and keep their muscles.
        m.query = "supino"
        await m.search()
        let other = try #require(m.found.first { x in !s.exercises.contains { $0.exercise.id == x.id } })
        let free = try #require(try row(view, other.name(Fmt.language))).isDisabled() == false
        #expect(free)
    }

    @Test("[RF-SAU-EXECUCAO-005] C11 quem acabou de ser trocado continua a poder voltar pela busca")
    func theSwappedOneComesBack() async throws {
        let (_, m, view) = try await open(swap: true)
        let first = try #require(m.session?.current?.exercise)
        let taker = try #require(try await m.useCases.gateway.exercises().first { x in m.session?.exercises.contains { $0.exercise.id == x.id } == false })
        await m.swap(to: taker)
        await m.openSwap()
        m.searchForSwap()
        m.query = first.name(Fmt.language)
        await m.search()
        let back = try #require(try row(view, first.name(Fmt.language))).isDisabled() == false
        #expect(back)
        m.query = taker.name(Fmt.language)
        await m.search()
        let there = try #require(try row(view, taker.name(Fmt.language))).isDisabled()
        #expect(there)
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
