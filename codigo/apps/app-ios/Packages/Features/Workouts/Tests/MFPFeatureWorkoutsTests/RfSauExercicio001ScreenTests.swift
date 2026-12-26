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
    private func search(_ text: String, language: AppLanguage = .ptBR) async throws -> [String] {
        try await searchScreen(text, language: language).names
    }

    /// The same search, with every text of the screen (names and the metadata lines).
    private func searchScreen(_ text: String, language: AppLanguage = .ptBR) async throws -> (names: [String], texts: [String]) {
        let w = await World()
        let flow = WorkoutsFlow(memberId: World.g)
        flow.language = language
        let model = LibraryModel(purpose: .browse, useCases: w.uc, flow: flow)
        await model.refresh()
        let before = model.results.map(\.id)
        let view = LibraryView(model: model, training: nil, onBack: {}, onOpen: { _ in }, onDone: {})
        let field = try view.inspect().find(MfpSearchField.self)
        try field.find(ViewType.TextField.self).setInput(text)
        #expect(model.query == text)
        // ViewInspector does not observe the change: runs the closure that the screen gives to `onChange`.
        try field.callOnChange(oldValue: "", newValue: text)
        for _ in 0..<400 where model.results.map(\.id) == before { try? await Task.sleep(for: .milliseconds(5)) }
        let names = Set(model.results.map { $0.name(language) })
        // The texts follow `T.portuguese`, shared by the suites that run at the same time: it changes only here, where
        // nothing awaits, so no other test reads the screen in the wrong language.
        let english = language != .ptBR
        if english { T.portuguese = false }
        defer { if english { T.portuguese = true } }
        let texts = try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
        return (texts.filter(names.contains), texts)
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

    @Test("[RF-SAU-EXERCICIO-001] C01 O exercício unilateral termina a linha com \"por lado\" (RN-SAU-EXERCICIO-002)")
    func perSideOnTheRow() async throws {
        let shown = try await searchScreen("remada")
        #expect(shown.texts.contains("Costas · bíceps · halter único · por lado"))
        #expect(shown.texts.contains("Costas · bíceps, lombar · barra"))
    }

    @Test("[RF-SAU-EXERCICIO-001] C03 Busca no idioma do app na tela")
    func searchInAppLanguageOnScreen() async throws {
        let shown = try await searchScreen("row", language: .enUS)
        #expect(shown.names.contains("Barbell bent-over row"), "\(shown.names.prefix(5))")
        #expect(shown.names.contains("One-arm dumbbell row"))
        #expect(!shown.texts.contains("Remada curvada com barra"))
        #expect(shown.texts.contains("Back · biceps · single dumbbell · per side"))
    }

    @Test("[RF-SAU-EXERCICIO-001] C06 Buscar com erro de digitação na tela")
    func searchWithTypo() async throws {
        let shown = try await search("agachameto")
        #expect(shown.prefix(3).contains("Agachamento livre"), "\(shown.prefix(3))")
        #expect(!shown.contains("Remada curvada com barra"))
    }

    private func tap(_ view: some View, _ label: String) throws {
        try view.inspect().find(ViewType.Button.self, where: { button in
            button.findAll(ViewType.Text.self).contains { (try? $0.string()) == label }
        }).tap()
    }

    /// The taps start a task in the view: waits for its effect.
    private func until(_ done: () async -> Bool) async {
        for _ in 0..<400 where !(await done()) { try? await Task.sleep(for: .milliseconds(5)) }
    }

    private func texts(_ view: some View) throws -> [String] {
        try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }

    @Test("[RF-SAU-EXERCICIO-001] C02 Filtrar por grupo muscular e equipamento na tela")
    func filters() async throws {
        let w = await World()
        let model = LibraryModel(purpose: .browse, useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await model.refresh()
        let view = LibraryView(model: model, training: nil, onBack: {}, onOpen: { _ in }, onDone: {})
        let sheet = LibraryFilters(model: model)
        let matches = { (e: Exercise) in
            !Set(e.primary + e.secondary).isDisjoint(with: MuscleRegion.back.groups) && e.equipment.filterFamily == .dumbbellPair
        }
        try tap(sheet, "Costas")
        await until { model.regions == [.back] }
        try tap(sheet, "Halteres")
        await until { !model.results.isEmpty && model.results.allSatisfy(matches) }
        #expect(!model.results.isEmpty && model.results.allSatisfy(matches))
        let shown = try texts(view)
        #expect(shown.contains("Pullover com halter"))
        #expect(!shown.contains("Remada curvada com barra"))
        // The active chip comes off with a second touch.
        try tap(sheet, "Halteres")
        await until { model.results.contains { !matches($0) } }
        #expect(model.equipment.isEmpty)
        #expect(try texts(view).contains("Remada curvada com barra"))
    }

    @Test("[RF-SAU-EXERCICIO-001] C07 Filtros recolhidos (pedido de 2026-12-15, EXR-01)")
    func foldedFilters() async throws {
        let w = await World()
        let model = LibraryModel(purpose: .browse, useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await model.refresh()
        let view = LibraryView(model: model, training: nil, onBack: {}, onOpen: { _ in }, onDone: {})
        let sheet = LibraryFilters(model: model)
        // Closed: only the button, with no group or equipment on the screen.
        #expect(try !texts(view).contains("Costas") && !texts(view).contains("Halteres"))
        try labelled(view, "Filtros").tap()
        #expect(model.filtersOpen)
        let all = try texts(sheet)
        for name in ["Grupo muscular", "Todos", "Costas", "Peito", "Pernas", "Equipamento", "Halteres", "Barra", "Limpar"] { #expect(all.contains(name), "\(name)") }
        try tap(sheet, "Costas")
        try tap(sheet, "Halteres")
        await until { model.activeFilters == 2 && model.results.allSatisfy { $0.equipment.filterFamily == .dumbbellPair } }
        // The button of the sheet says how many exercises there are and closes it.
        try tap(sheet, "Ver \(model.rows.count) exercícios")
        #expect(!model.filtersOpen)
        // Closed again: the ones chosen are chips that take them off, and the button counts them.
        _ = try labelled(view, "Filtros, 2 ativos")
        try labelled(view, "Tirar o filtro Halteres").tap()
        await until { model.equipment.isEmpty }
        _ = try labelled(view, "Filtros, 1 ativo")
        try tap(sheet, "Limpar")
        await until { model.activeFilters == 0 }
        _ = try labelled(view, "Filtros")
        #expect(try !texts(view).contains("Costas"))
    }

    @Test("[RF-SAU-EXERCICIO-003] C04 o atalho da busca abre o exercício da família, menos na troca")
    func createShortcut() async throws {
        let w = await World()
        let model = LibraryModel(purpose: .browse, useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        model.query = "remada"
        await model.refresh()
        let view = LibraryView(model: model, training: nil, onBack: {}, onOpen: { _ in }, onDone: {})
        #expect(try texts(view).contains("Não achou? Crie um exercício da família."))
        try tap(view, "Criar exercício da família")
        #expect(model.creating)
        // Nothing is chosen for the person: the groups start empty (C03).
        #expect(LibraryView(model: model, training: nil, onBack: {}, onOpen: { _ in }, onDone: {}).startingDraft == ExerciseDraft(name: "remada"))
        let swap = LibraryModel(purpose: .swap(position: 1, itemId: "w-pull1-1", exerciseId: "barbell-bent-over-row"), useCases: w.uc, flow: model.flow)
        await swap.refresh()
        #expect(try !texts(LibraryView(model: swap, training: nil, onBack: {}, onOpen: { _ in }, onDone: {})).contains("Criar exercício da família"))
    }

    private func labelled(_ view: LibraryView, _ label: String) throws -> InspectableView<ViewType.Button> {
        try view.inspect().find(ViewType.Button.self, where: { (try? $0.accessibilityLabel().string()) == label })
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
