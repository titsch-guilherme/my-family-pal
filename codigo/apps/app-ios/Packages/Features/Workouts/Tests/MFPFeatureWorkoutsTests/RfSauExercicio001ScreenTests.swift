import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-EXERCICIO-001, mocked layer (DEC-261, DEC-291): the exercise library over the in-memory gateway, with the search
// typed in its field and the list read with ViewInspector on the Mac. The rule alone is in RfSauExercicio001Tests.
@MainActor @Suite(.serialized) struct RfSauExercicio001ScreenTests {
    init() { T.portuguese = true }

    /// Opens the library, types `text` in the search field and returns the exercise names on the screen, in order.
    private func search(_ text: String) async throws -> [String] {
        let w = await World()
        let model = LibraryModel(purpose: .browse, useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await model.refresh()
        let before = model.results.map(\.id)
        let view = LibraryView(model: model, training: nil, onBack: {}, onOpen: { _ in }, onDone: {})
        let field = try view.inspect().find(MfpSearchField.self)
        try field.find(ViewType.TextField.self).setInput(text)
        #expect(model.query == text)
        // ViewInspector does not observe the change: runs the closure that the screen gives to `onChange`.
        try field.callOnChange(oldValue: "", newValue: text)
        for _ in 0..<400 where model.results.map(\.id) == before { try? await Task.sleep(for: .milliseconds(5)) }
        let names = Set(model.results.map { $0.name(.ptBR) })
        return try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }.filter(names.contains)
    }

    @Test("[RF-SAU-EXERCICIO-001] C01 Buscar por nome na tela")
    func searchByName() async throws {
        let shown = try await search("remada")
        // By relevance: the names that start with the word come first.
        #expect(shown.count >= 5)
        #expect(shown.prefix(5).allSatisfy { $0.hasPrefix("Remada") }, "\(shown.prefix(5))")
        #expect(shown.contains("Remada curvada com barra"))
        #expect(!shown.contains("Agachamento livre"))
    }

    @Test("[RF-SAU-EXERCICIO-001] C03 Busca no idioma do app na tela")
    func searchInEnglish() async throws {
        let w = await World()
        let flow = WorkoutsFlow(memberId: World.g)
        flow.language = .enUS
        let model = LibraryModel(purpose: .browse, useCases: w.uc, flow: flow)
        await model.refresh()
        let before = model.results.map(\.id)
        let view = LibraryView(model: model, training: nil, onBack: {}, onOpen: { _ in }, onDone: {})
        let field = try view.inspect().find(MfpSearchField.self)
        try field.find(ViewType.TextField.self).setInput("row")
        try field.callOnChange(oldValue: "", newValue: "row")
        for _ in 0..<400 where model.results.map(\.id) == before { try? await Task.sleep(for: .milliseconds(5)) }
        let english = Set(model.results.map { $0.name(.enUS) })
        // The app language (T) is global and shared with the suites that run at the same time: switched only while the
        // screen is read, with no suspension point in between.
        T.portuguese = false
        let all = try? view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
        T.portuguese = true
        let shown = (all ?? []).filter(english.contains)
        // The same base exercises as "remada", with the names in English.
        #expect(shown.count >= 3 && shown.prefix(3).allSatisfy { $0.lowercased().contains("row") }, "\(shown.prefix(5))")
        #expect(!shown.contains("Remada curvada com barra"))
    }

    @Test("[RF-SAU-EXERCICIO-001] C06 Buscar com erro de digitação na tela")
    func searchWithTypo() async throws {
        let shown = try await search("agachameto")
        #expect(shown.prefix(3).contains("Agachamento livre"), "\(shown.prefix(3))")
        #expect(!shown.contains("Remada curvada com barra"))
    }

    private func tap(_ view: LibraryView, _ label: String) throws {
        try view.inspect().find(ViewType.Button.self, where: { button in
            button.findAll(ViewType.Text.self).contains { (try? $0.string()) == label }
        }).tap()
    }

    /// The taps start a task in the view: waits for its effect.
    private func until(_ done: () async -> Bool) async {
        for _ in 0..<400 where !(await done()) { try? await Task.sleep(for: .milliseconds(5)) }
    }

    private func texts(_ view: LibraryView) throws -> [String] {
        try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }

    @Test("[RF-SAU-EXERCICIO-001] C02 Filtrar por grupo muscular e equipamento na tela")
    func filters() async throws {
        let w = await World()
        let model = LibraryModel(purpose: .browse, useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await model.refresh()
        let view = LibraryView(model: model, training: nil, onBack: {}, onOpen: { _ in }, onDone: {})
        let matches = { (e: Exercise) in
            !Set(e.primary + e.secondary).isDisjoint(with: MuscleRegion.back.groups) && e.equipment.filterFamily == .dumbbellPair
        }
        try tap(view, "Costas")
        await until { model.regions == [.back] }
        try tap(view, "Halteres")
        await until { !model.results.isEmpty && model.results.allSatisfy(matches) }
        #expect(!model.results.isEmpty && model.results.allSatisfy(matches))
        let shown = try texts(view)
        #expect(shown.contains("Pullover com halter"))
        #expect(!shown.contains("Remada curvada com barra"))
        // The active chip comes off with a second touch.
        try tap(view, "Halteres")
        await until { model.results.contains { !matches($0) } }
        #expect(model.equipment.isEmpty)
        #expect(try texts(view).contains("Remada curvada com barra"))
    }

    @Test("[RF-SAU-EXERCICIO-001] C02 Dois filtros tocados em seguida: a lista é a dos filtros marcados")
    func quickFilters() async throws {
        let w = await World()
        for turns in 0..<200 {
            let model = LibraryModel(purpose: .browse, useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
            // The second tap comes at a different point of the first load each time: the one that finishes last may be either.
            let first = Task { await model.toggle(region: .back) }
            for _ in 0..<(turns % 10) { await Task.yield() }
            let second = Task { await model.toggle(equipment: .dumbbellPair) }
            await first.value
            await second.value
            #expect(model.regions == [.back] && model.equipment == [.dumbbellPair])
            #expect(!model.results.isEmpty && model.results.allSatisfy { $0.equipment.filterFamily == .dumbbellPair })
        }
    }

    @Test("[RF-SAU-EXERCICIO-001] C04 Nada encontrado na tela")
    func nothingFound() async throws {
        let w = await World()
        let model = LibraryModel(purpose: .browse, useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        model.query = "Pular no trampolim"
        await model.refresh()
        let view = LibraryView(model: model, training: nil, onBack: {}, onOpen: { _ in }, onDone: {})
        #expect(try texts(view).contains("Nenhum exercício com esse nome"))
        try tap(view, "Criar exercício da família")
        #expect(model.creating)
        // The form opens with the name that was searched.
        let names = try view.inspect().findAll(ViewType.TextField.self).compactMap { try? $0.input() }
        #expect(names.contains("Pular no trampolim"), "\(names)")
    }

    @Test("[RF-SAU-EXERCICIO-001] C05 Escolher vários para o treino na tela")
    func pickSeveral() async throws {
        let w = await World()
        let flow = WorkoutsFlow(memberId: World.g)
        let training = TrainingModel(useCases: w.uc, flow: flow)
        await training.refresh()
        training.tab = .day(2)
        let before = await w.workout("w-legs1").items.map(\.exercise.id)
        let model = LibraryModel(purpose: .addToDay(position: 2), useCases: w.uc, flow: flow)
        await model.refresh()
        let view = LibraryView(model: model, training: training, onBack: {}, onOpen: { _ in }, onDone: {})
        let chosen = Array(model.results.filter { !before.contains($0.id) }.prefix(3))
        for e in chosen {
            try view.inspect().find(ViewType.Button.self, where: { button in
                (try? button.accessibilityLabel().string()) == T.exercisesSelect(e.name(.ptBR))
            }).tap()
        }
        try tap(view, "Adicionar 3 ao Dia 3")
        await until { await w.workout("w-legs1").items.count == before.count + 3 }
        let after = await w.workout("w-legs1").items
        #expect(after.map(\.exercise.id) == before + chosen.map(\.id))
        #expect(after.suffix(3).allSatisfy { $0.sets.count == 3 && $0.restSeconds == 90 })
    }
}

@MainActor
@Suite("RF-SAU-EXERCICIO-001 — leitura atrasada depois de adicionar (DIV-219)")
struct RfSauExercicio001LaggingReadTests {
    @Test("[RF-SAU-EXERCICIO-001] C05 Os três continuam no treino quando a leitura do serviço atrasa")
    func addedStayWhileReadLags() async throws {
        let w = await World()
        let flow = WorkoutsFlow(memberId: World.g)
        let training = TrainingModel(useCases: w.uc, flow: flow)
        await training.refresh()
        training.tab = .day(2)
        let before = await w.workout("w-legs1").items.map(\.exercise.id)
        let model = LibraryModel(purpose: .addToDay(position: 2), useCases: w.uc, flow: flow)
        await model.refresh()
        let chosen = Array(model.results.filter { !before.contains($0.id) }.prefix(3))
        for e in chosen { model.toggle(e.id) }
        // As duas próximas leituras devolvem o treino antigo, como o lado de leitura em dev logo depois do comando.
        await w.gateway.lagReads(2)
        #expect(await model.addSelected(to: training))
        #expect(training.selectedDay?.workout?.items.map(\.exercise.id) == before + chosen.map(\.id))
        // Mudar uma série logo em seguida parte do treino salvo, não do antigo: os três não somem.
        let first = try #require(training.selectedDay?.workout?.items.first)
        await training.saveSets(itemId: first.id, sets: first.sets, rest: 60)
        let saved = await w.workout("w-legs1").items.map(\.exercise.id)
        #expect(saved == before + chosen.map(\.id))
        // Quando a leitura alcança, a tela segue com o que o serviço tem.
        await training.refresh()
        #expect(training.selectedDay?.workout?.items.map(\.exercise.id) == before + chosen.map(\.id))
    }
}
