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

    /// "Usados recentemente" names what the member did, and nothing else (RN-SAU-EXERCICIO-004).
    @Test("[RF-SAU-EXERCICIO-001] DIV-2913 O título segue o primeiro resultado e não muda com a escolha")
    func recentTitle() async throws {
        let w = await World()
        let model = LibraryModel(purpose: .addToDay(position: 0), useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        let view = LibraryView(model: model, training: nil, onBack: {}, onOpen: { _ in }, onDone: {})
        func title() throws -> Bool {
            try view.inspect().findAll(ViewType.Text.self).contains { (try? $0.string())?.caseInsensitiveCompare("Usados recentemente") == .orderedSame }
        }
        await model.refresh()
        #expect(try title())
        let unused = try #require(model.results.last { !model.recent.contains($0.id) })
        model.toggle(unused)
        #expect(try title())
        model.recent.forEach { model.toggle($0) }
        #expect(try title())
        // The first result was never done by the member.
        model.query = unused.name(.ptBR)
        await model.refresh()
        #expect(model.results.first?.id == unused.id && !model.recent.isEmpty)
        #expect(try !title())
        model.query = ""
        await model.toggle(region: .back)
        #expect(!model.results.isEmpty)
        #expect(try !title())
    }

    @Test("[RF-SAU-EXERCICIO-001] DIV-2913 Quem nunca treinou vê a biblioteca sem o título")
    func noRecentTitle() async throws {
        let w = await World()
        let model = LibraryModel(purpose: .browse, useCases: w.uc, flow: WorkoutsFlow(memberId: "m-never"))
        await model.refresh()
        #expect(model.recent.isEmpty && !model.results.isEmpty)
        #expect(!model.startsWithRecent)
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
        try tap(view, "Filtros")
        try tap(view, "Costas")
        await until { model.regions == [.back] }
        try tap(view, "Halteres")
        await until { !model.results.isEmpty && model.results.allSatisfy(matches) }
        #expect(!model.results.isEmpty && model.results.allSatisfy(matches))
        let shown = try texts(view)
        #expect(shown.contains("Pullover com halter"))
        #expect(!shown.contains("Remada curvada com barra"))
        // The active filter is a chip that takes it off.
        model.filtersOpen = false
        try takeOff(view, "Tirar o filtro Halteres")
        await until { model.results.contains { !matches($0) } }
        #expect(model.equipment.isEmpty)
        #expect(try texts(view).contains("Remada curvada com barra"))
    }

    private func labels(_ view: LibraryView) throws -> [String] {
        try view.inspect().findAll(ViewType.Button.self).compactMap { try? $0.accessibilityLabel().string() }
    }

    private func takeOff(_ view: LibraryView, _ label: String) throws {
        try view.inspect().find(ViewType.Button.self, where: { (try? $0.accessibilityLabel().string()) == label }).tap()
    }

    @Test("[RF-SAU-EXERCICIO-001] C07 Filtros recolhidos na tela")
    func foldedFilters() async throws {
        let w = await World()
        let model = LibraryModel(purpose: .browse, useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await model.refresh()
        let view = LibraryView(model: model, training: nil, onBack: {}, onOpen: { _ in }, onDone: {})
        // Folded: no group nor equipment on the screen, only the button.
        #expect(try !texts(view).contains("Costas"))
        #expect(model.activeFilters == 0)
        try tap(view, "Filtros")
        #expect(model.filtersOpen)
        try tap(view, "Costas")
        try tap(view, "Halteres")
        await until { model.activeFilters == 2 }
        #expect(model.filtersOpen, "choosing does not close the sheet")
        await model.refresh()
        try tap(view, model.results.count == 1 ? "Ver 1 exercício" : "Ver \(model.results.count) exercícios")
        #expect(!model.filtersOpen)
        #expect(try texts(view).contains("2"))
        #expect(try view.inspect().findAll(MfpButton.self).contains { (try? $0.accessibilityLabel().string()) == "Filtros, 2 ativos" })
        #expect(try labels(view).filter { $0.hasPrefix("Tirar o filtro") } == ["Tirar o filtro Costas", "Tirar o filtro Halteres"])
        try takeOff(view, "Tirar o filtro Costas")
        await until { model.activeFilters == 1 }
        try takeOff(view, "Tirar o filtro Halteres")
        await until { model.activeFilters == 0 }
        #expect(try labels(view).allSatisfy { !$0.hasPrefix("Tirar o filtro") })
    }

    @Test("[RF-SAU-EXERCICIO-001] C07 Limpar tira os filtros sem fechar a folha")
    func clearFilters() async throws {
        let w = await World()
        let model = LibraryModel(purpose: .browse, useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await model.toggle(region: .back)
        await model.toggle(equipment: .dumbbellPair)
        model.filtersOpen = true
        let view = LibraryView(model: model, training: nil, onBack: {}, onOpen: { _ in }, onDone: {})
        try tap(view, "Limpar")
        await until { model.activeFilters == 0 }
        #expect(model.filtersOpen && model.activeFilters == 0)
    }

    @Test("[RF-SAU-EXERCICIO-001][RF-SAU-EXERCICIO-003] C04 Só os filtros não acham nada: a mensagem e o botão de criar")
    func nothingFoundByFilters() async throws {
        let w = await World()
        let model = LibraryModel(purpose: .browse, useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        let view = LibraryView(model: model, training: nil, onBack: {}, onOpen: { _ in }, onDone: {})
        // Before the first answer, an empty list is not "nothing found".
        #expect(try !texts(view).contains("Nenhum exercício com esse nome"))
        await model.toggle(region: .cardio)
        await model.toggle(equipment: .cable)
        #expect(model.results.isEmpty)
        #expect(try texts(view).contains("Nenhum exercício com esse nome"))
        #expect(try labels(view).contains("Tirar o filtro Cabo"))
        try tap(view, "Criar exercício da família")
        #expect(model.creating && model.draft.name.isEmpty)
    }

    @Test("[RF-SAU-EXERCICIO-003] C04 Atalho na busca na tela")
    func createShortcut() async throws {
        let w = await World()
        let model = LibraryModel(purpose: .browse, useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        model.query = "remada"
        await model.refresh()
        let view = LibraryView(model: model, training: nil, onBack: {}, onOpen: { _ in }, onDone: {})
        #expect(try texts(view).contains("Não achou? Crie um exercício da família."))
        try tap(view, "Criar exercício da família")
        #expect(model.creating)
        #expect(try view.inspect().findAll(ViewType.TextField.self).compactMap { try? $0.input() }.contains("remada"))
    }

    private func createForm(_ w: World, _ name: String) -> (LibraryModel, LibraryView) {
        let model = LibraryModel(purpose: .browse, useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        model.creating = true
        model.draft = .init(name: name)
        return (model, LibraryView(model: model, training: nil, onBack: {}, onOpen: { _ in }, onDone: {}))
    }

    @Test("[RF-SAU-EXERCICIO-003] C01 Criar na tela")
    func createOnScreen() async throws {
        let w = await World()
        let (model, view) = createForm(w, "Subida no caixote com mochila")
        // "Mais…" shows the other muscles.
        #expect(try !texts(view).contains("Peito"))
        try tap(view, "Mais…")
        #expect(try texts(view).contains("Peito") && !texts(view).contains("Mais…"))
        try tap(view, "Quadríceps")
        try tap(view, "Carga e repetições")
        try tap(view, "Salvar e adicionar")
        await until { !model.creating && !model.picked.isEmpty }
        let created = try #require(try await w.gateway.exercises().first { $0.names.pt == "Subida no caixote com mochila" })
        #expect(created.isFamily && created.primary == [.quadriceps] && created.equipment == .other && created.logType == .weightReps)
        #expect(model.selected == [created.id])
        #expect(try texts(view).contains("Da família"))
    }

    @Test("[RF-SAU-EXERCICIO-003] C01 Tentar de novo depois de uma resposta perdida não repete o exercício (DIV-2119)")
    func retryAfterLostAnswer() async throws {
        let w = await World()
        let (model, _) = createForm(w, "Subida no caixote")
        model.draft.log = .weightReps
        await w.gateway.loseNextAnswer()
        #expect(await model.saveDraft() == .failed)
        #expect(model.creating && model.draft.name == "Subida no caixote")
        #expect(await model.saveDraft() == .saved)
        func made(_ name: String) async throws -> Int { try await w.gateway.exercises().filter { $0.names.pt == name }.count }
        #expect(try await made("Subida no caixote") == 1)
        // The same name again, on purpose, is another exercise.
        model.creating = true
        #expect(await model.saveDraft() == .saved)
        #expect(try await made("Subida no caixote") == 2)
        // Changed before trying again, it goes with another key: the service would refuse the old one.
        await w.gateway.loseNextAnswer()
        model.draft.name = "Subida alta"
        #expect(await model.saveDraft() == .failed)
        model.draft.name = "Subida lateral"
        #expect(await model.saveDraft() == .saved)
        #expect(try await made("Subida lateral") == 1)
    }

    @Test("[RF-SAU-EXERCICIO-003] C02 Campos mínimos na tela")
    func missingFieldsOnScreen() async throws {
        let w = await World()
        let before = try await w.gateway.exercises().count
        let (model, view) = createForm(w, "  ")
        #expect(try !texts(view).contains("Escolha como registrar."))
        try tap(view, "Salvar e adicionar")
        await until { model.draft.checked }
        #expect(try texts(view).contains("Digite um nome de 1 a 80 caracteres."))
        #expect(try texts(view).contains("Escolha como registrar."))
        #expect(model.creating)
        #expect(try await w.gateway.exercises().count == before)
        // Fixing a field takes its message away.
        model.draft.name = "Subida"
        try tap(view, "Só repetições")
        #expect(try !texts(view).contains("Digite um nome de 1 a 80 caracteres.") && !texts(view).contains("Escolha como registrar."))
    }

    @Test("[RF-SAU-EXERCICIO-003] C03 Sem grupo muscular na tela")
    func withoutMusclesOnScreen() async throws {
        let w = await World()
        let (model, view) = createForm(w, "Corrida na areia")
        try tap(view, "Tempo com cronômetro")
        try tap(view, "Salvar e adicionar")
        await until { !model.creating }
        let created = try #require(try await w.gateway.exercises().first { $0.names.pt == "Corrida na areia" })
        #expect(!created.hasMuscles)
    }

    @Test("[RF-SAU-EXERCICIO-003] C03 O exercício sem grupo muscular fica fora do mapa do resumo, na tela")
    func withoutMusclesInTheSummary() async throws {
        let w = await World()
        let free = try await w.uc.createCustomExercise(name: "Corrida na areia", primary: [], equipment: .other, logType: .duration, createdBy: World.g)
        let press = try #require(try await w.gateway.exercises().first { $0.id == "incline-dumbbell-press" })
        /// The summary of a free workout with these exercises, one set each: what the map says, and the texts on the screen.
        func summary(_ exercises: [Exercise]) async throws -> (map: String, texts: [String]) {
            let w = await World()
            var s = try await w.start(nil)
            for (i, e) in exercises.enumerated() {
                SessionRules.addExercise(&s, e, id: "x\(i)", history: [])
                _ = SessionRules.logSet(&s, exercise: i, set: 0, value: e.logType == .duration ? LoggedSet(durationSeconds: 60) : LoggedSet(loadKg: 20, reps: 10), at: w.clock.now)
            }
            s.endedAt = w.clock.now
            let flow = WorkoutsFlow(memberId: World.g)
            flow.session = s
            let view = SummaryView(model: SummaryModel(useCases: w.uc, flow: flow), onSaved: {}, onDiscarded: {})
            let map = try view.inspect().find(MfpMuscleMap.self).hStack().accessibilityLabel().string()
            return (map, try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() })
        }
        let both = try await summary([press, free])
        #expect(both.texts.contains("Corrida na areia"))
        #expect(both.map == (try await summary([press])).map && !both.map.isEmpty)
        // Alone, it paints nothing.
        #expect(try await summary([free]).map.isEmpty)
    }

    @Test("[RF-SAU-EXERCICIO-003] C05 Exercício por tempo na tela: as cinco formas de registrar e o que cada uma quer dizer")
    func timedChoices() async throws {
        let w = await World()
        let (model, view) = createForm(w, "Cadeirinha na parede")
        #expect(try !texts(view).contains { $0.hasPrefix("O tempo é") })
        try tap(view, "Tempo com contagem regressiva")
        let shown = try texts(view)
        for name in ["Carga e repetições", "Só repetições", "Tempo com contagem regressiva", "Tempo com cronômetro", "Distância e tempo (cronômetro)"] {
            #expect(shown.contains(name))
        }
        #expect(shown.contains("O tempo é a meta: conta para baixo e avisa no fim, como a prancha."))
        try tap(view, "Tempo com cronômetro")
        #expect(try texts(view).contains("O tempo é o resultado: conta para cima até você parar, como a corrida."))
        try tap(view, "Tempo com contagem regressiva")
        try tap(view, "Salvar e adicionar")
        await until { !model.creating }
        let created = try #require(try await w.gateway.exercises().first { $0.names.pt == "Cadeirinha na parede" })
        #expect(created.logType == .duration && created.stopwatch == false)
    }

    @Test("[RF-SAU-EXERCICIO-001] C07 Na troca o grupo já vem escolhido, sem o atalho de criar")
    func swapHasNoShortcut() async throws {
        let w = await World()
        let items = await w.workout("w-pull1").items
        let model = LibraryModel(purpose: .swap(position: 1, itemId: "w-pull1-1", exerciseId: "barbell-bent-over-row", inWorkout: items.map(\.exercise.id)),
                                 useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await model.refresh()
        let view = LibraryView(model: model, training: nil, onBack: {}, onOpen: { _ in }, onDone: {})
        #expect(try !texts(view).contains("Criar exercício da família"))
        #expect(try labels(view).contains("Tirar o filtro Costas"))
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

    @Test("[RF-SAU-EXERCICIO-003] C04 Atalho na busca: criado o exercício, a busca volta vazia e ele fica marcado (DIV-2330)")
    func searchIsClearedAfterCreating() async throws {
        let w = await World()
        let model = LibraryModel(purpose: .addToDay(position: 2), useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        model.query = "Pular no trampolim"
        await model.refresh()
        #expect(model.results.isEmpty)
        try tap(LibraryView(model: model, training: nil, onBack: {}, onOpen: { _ in }, onDone: {}), "Criar exercício da família")
        model.draft.log = .weightReps
        await w.gateway.setOffline(true)
        #expect(await model.saveDraft() == .failed)
        #expect(model.query == "Pular no trampolim", "a failure keeps what was typed")
        await w.gateway.setOffline(false)
        #expect(await model.saveDraft() == .saved)
        #expect(model.query.isEmpty && model.results.count > 1)
        #expect(model.selected.count == 1 && model.results.contains { $0.id == model.selected[0] })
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
