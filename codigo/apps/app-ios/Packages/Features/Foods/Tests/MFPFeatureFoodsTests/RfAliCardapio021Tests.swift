import Foundation
import MFPNavigation
@testable import MFPDesignSystem
import Testing
import ViewInspector
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// What the search handed over to the menu.
@MainActor private final class Picked { var items: [Chosen]? }

/// The search of the diary opened for a meal of the menu (RN-ALI-CARDAPIO-027). The planning itself is tested in the menu module.
@MainActor @Suite struct RfAliCardapio021Tests {
    private let picked = Picked()

    private func search(_ w: FoodsWorld = FoodsWorld(), _ meal: Meal = .lunch, room: Int = 10, swap: Bool = false) async -> AddFoodModel {
        let m = AddFoodModel(useCases: w.useCases, changes: w.changes, menu: MenuMealSearch(date: DiaryDay(2026, 12, 14), meal: meal, room: swap ? 1 : room, swap: swap),
                             onPicked: { [picked] in picked.items = $0 })
        m.debounce = .zero
        m.lookupRetryDelay = .zero
        await m.load()
        return m
    }

    /// "+" of an item found by its name.
    private func choose(_ m: AddFoodModel, _ names: String...) async throws {
        for name in names { m.toggle(try await find(m, name)) }
    }

    private func find(_ m: AddFoodModel, _ name: String) async throws -> Chosen {
        let r = try #require(await MFPFeatureFoodsTests.search(m, name))
        return try #require((r.recipes.map(Chosen.of) + r.foods.map(Chosen.of)).first { $0.name == name })
    }

    private func add(_ m: AddFoodModel) async { await m.addToMenu(m.current?.chosen ?? []) }

    private func view(_ m: AddFoodModel, sheet: AddFoodView.Sheet? = nil) throws -> InspectableView<ViewType.ClassifiedView> {
        try AddFoodView(model: m, snackbar: MfpSnackbarCenter(), navigator: nil, onBack: {}, onNavigate: { _ in }, sheet: sheet).inspect()
    }
    private func has(_ v: InspectableView<ViewType.ClassifiedView>, _ text: String) -> Bool { (try? v.find(text: text)) != nil }

    /// The body of a dialog is a `UILabel` on the iPhone, which `find(text:)` does not read.
    private func says(_ dialog: InspectableView<ViewType.ClassifiedView>, _ text: String) -> Bool {
        (try? dialog.find(MfpParagraph.self, where: { try $0.actualView().text == text })) != nil
    }

    @Test("[RF-ALI-CARDAPIO-021] C01 Compor o almoço com alimentos da busca - a busca do Diário, com o dia e a refeição do cardápio")
    func c01() async throws {
        let w = FoodsWorld()
        let m = await search(w)
        #expect(await w.gateway.diaryReads == 0 && m.current?.diary == nil)
        let screen = try view(m)
        #expect(has(screen, "Cardápio · Segunda, 14") && has(screen, "Adicionar ao almoço"))
        // What belongs to the diary only is not here.
        #expect(!has(screen, "Calorias rápidas") && !has(screen, "Refeição") && has(screen, "Código de barras") && has(screen, "Cadastrar"))
        try await choose(m, "Pão italiano", "Banana")
        m.setTab(.chosen)
        #expect(DiaryFmt.addChosen(2) == "Adicionar 2 itens" && DiaryFmt.addChosen(1) == "Adicionar 1 item")
        #expect(DiaryFmt.startingSummary(4, kcal: 406.5) == "Escolhidos: 4 itens · 407 kcal. O app calcula a quantidade de cada pessoa a partir destas.")
        await add(m)
        #expect(picked.items?.map(\.itemId) == ["alimento-pao-italiano", "alimento-banana"])
        #expect(picked.items?.allSatisfy { $0.quantity > 0 } == true)
        #expect(m.logs == 0 && !m.done)
    }

    @Test("[RF-ALI-CARDAPIO-021] C02 Porção de partida - a quantidade de \"Quanto?\" vai com os que já foram escolhidos")
    func c02() async throws {
        let m = await search()
        try await choose(m, "Pão italiano")
        let banana = try await find(m, "Banana")
        await m.openDetail(banana)
        let screen = try view(m, sheet: .detail(banana, confirm: false))
        #expect(has(screen, "Almoço · Segunda, 14") && has(screen, "Esta é a porção de partida. O app calcula quanto cabe na meta de cada pessoa."))
        #expect(has(screen, "Adicionar ao almoço") && has(screen, "Escolher") && !has(screen, "Registrar"))
        let two = HowMuch(banana, food: m.detailFood, quantity: "2").chosen
        #expect(two.unitBase == banana.unitBase)
        // In another measure the row of "Escolhidos" says the weight of that one, and nothing more when it is already in grams.
        let grams = HowMuch(banana, food: m.detailFood, measureId: "gram", quantity: "150").chosen
        m.choose(grams)
        m.setTab(.chosen)
        #expect(has(try view(m), "150 g · \(DiaryFmt.kcal(grams.values.kcal)) kcal"))
        m.toggle(grams)
        await m.addToMenu(try #require(m.current).choosing(two))
        #expect(picked.items?.map(\.itemId) == ["alimento-pao-italiano", "alimento-banana"] && picked.items?.last?.quantity == 2)
    }

    @Test("[RF-ALI-CARDAPIO-021] C07 Aviso de restrição para quem come - um aviso só, com o motivo e de quem é, e \"Usar mesmo assim\" adiciona todos")
    func c07() async throws {
        let m = await search(.init(), .afternoonSnack)
        try await choose(m, "Iogurte natural integral", "Granola", "Frango ao curry com arroz")
        await add(m)
        let warning = try #require(m.warning)
        #expect(warning.conflicts.map(\.name) == ["Iogurte natural integral", "Frango ao curry com arroz"] && warning.total == 3 && warning.unread == nil)
        #expect(warning.conflicts.allSatisfy { $0.reasons.contains("Contém leite: atenção à intolerância à lactose de Guilherme") })
        let dialog = try RestrictionDialog(warning: warning, menuMeal: .afternoonSnack, onCancel: {}, onLog: {}).inspect()
        #expect(says(dialog, "O aviso não impede: usar os 3 itens no lanche da tarde mesmo assim?"))
        #expect((try? dialog.find(text: "Usar mesmo assim")) != nil)
        m.cancelLog()
        #expect(picked.items == nil && m.current?.chosen.count == 3)
        await add(m)
        await m.logWarned()
        #expect(picked.items?.count == 3 && m.warning == nil)
    }

    @Test("[RF-ALI-CARDAPIO-021] C07 a restrição de outra pessoa da família também avisa, em \"Quanto?\" e ao adicionar")
    func c07Other() async throws {
        let m = await search()
        let chicken = try await find(m, "Peito de frango grelhado")
        await m.openDetail(chicken)
        let screen = try view(m, sheet: .detail(chicken, confirm: false))
        #expect(has(screen, "Não combina com a dieta vegetariana de Marina"))
        await m.addToMenu([chicken])
        #expect(m.warning?.conflicts.first?.reasons == ["Não combina com a dieta vegetariana de Marina"] && picked.items == nil)
    }

    @Test("[RF-ALI-CARDAPIO-021] C11 Limite de itens - não dá para escolher mais do que cabe na refeição")
    func c11() async throws {
        let m = await search(room: 1)
        try await choose(m, "Banana")
        let screen = try view(m)
        #expect(m.current?.full == true && has(screen, "Uma refeição tem no máximo 10 itens."))
        let bread = try await find(m, "Pão italiano")
        m.toggle(bread)
        m.choose(bread)
        #expect(m.current?.chosen.map(\.name) == ["Banana"])
        // Taking one out makes room again.
        try await choose(m, "Banana", "Pão italiano")
        #expect(m.current?.chosen.map(\.name) == ["Pão italiano"])
    }

    @Test("[RF-ALI-CARDAPIO-021] C06 Trocar escolhe um só - o segundo toma o lugar do primeiro")
    func c06() async throws {
        let m = await search(swap: true)
        try await choose(m, "Banana", "Pão italiano")
        #expect(m.current?.full == false)
        await add(m)
        #expect(picked.items?.map(\.name) == ["Pão italiano"])
    }

    @Test("[RF-ALI-CARDAPIO-021] C12 Alimento sem refeição marcada - aparece na busca e pode ser escolhido")
    func c12() async throws {
        let w = FoodsWorld()
        #expect(await w.state().menuMeals["alimento-ovo-cozido"] == nil)
        let m = await search(w)
        try await choose(m, "Ovo cozido")
        await add(m)
        #expect(picked.items?.map(\.itemId) == ["alimento-ovo-cozido"])
    }

    @Test("[RF-ALI-CARDAPIO-021] C01 \"Código de barras\" volta à mesma refeição, com os já escolhidos")
    func reader() async throws {
        let m = await search()
        try await choose(m, "Banana")
        m.openScanner()
        m.closeScanner()
        #expect(m.current?.chosen.map(\.name) == ["Banana"] && m.current?.scan == nil)
        // Also back from "Cadastrar alimento", when the list loads again.
        await m.load()
        #expect(m.current?.chosen.map(\.name) == ["Banana"])
    }

    @Test("[RF-ALI-CARDAPIO-021] C01 sair sem adicionar pergunta, e a resposta que chega depois de sair não adiciona nada")
    func leaves() async throws {
        let w = FoodsWorld()
        let m = await search(w)
        try await choose(m, "Banana")
        let dialog = try view(m, sheet: .discard)
        #expect(has(dialog, "Descartar 1 item escolhido?"))
        await w.gateway.holdReads(of: "marina")
        let adding = Task { await add(m) }
        while await w.gateway.waitingReads(of: "marina") == 0 { await Task.yield() }
        #expect(m.checkingChosen)
        m.cancelLog()
        await w.gateway.answerReads(of: "marina")
        await adding.value
        #expect(picked.items == nil && m.warning == nil)
    }

    @Test("[RF-ALI-CARDAPIO-021] C01 \"Voltar\" com \"Adicionar 1 item\" a caminho - nada vai para a refeição enquanto a tela pergunta")
    func backWhileAdding() async throws {
        let w = FoodsWorld()
        let m = await search(w)
        try await choose(m, "Banana")
        await w.gateway.holdReads(of: "marina")
        let adding = Task { await add(m) }
        while await w.gateway.waitingReads(of: "marina") == 0 { await Task.yield() }
        try view(m).find(ViewType.Button.self, where: { (try? $0.accessibilityLabel().string()) == "Voltar" }).tap()
        #expect(!m.checkingChosen)
        await w.gateway.answerReads(of: "marina")
        await adding.value
        #expect(picked.items == nil && m.warning == nil && m.current?.chosen.count == 1)
    }

    @Test("[RF-ALI-CARDAPIO-004] C03 Receita de categoria incompatível - avisa e pede confirmação (permitido)")
    func otherMeal() async throws {
        let w = FoodsWorld { s in
            for i in s.recipes.indices where s.recipes[i].name == "Omelete de legumes" { s.recipes[i].meals = [.breakfast, .afternoonSnack] }
        }
        let m = await search(w, .dinner, swap: true)
        try await choose(m, "Omelete de legumes")
        await add(m)
        #expect(m.warning?.conflicts.first?.title == "A receita é de café da manhã e lanche da tarde: a categoria não combina com o jantar")
        await m.logWarned()
        #expect(picked.items?.map(\.name) == ["Omelete de legumes"] && picked.items?.first?.quantity == 1)
        // The late snack takes what is for the afternoon.
        #expect(ItemMarks(allergens: [], notForDiets: [], meals: [.afternoonSnack]).fits(.lateSnack) && ItemMarks(allergens: [], notForDiets: []).fits(.dinner))
    }

    @Test("[RF-ALI-RESTRICAO-004] C04 Troca manual de receita - avisa a restrição de quem come, em uma frase para cada, e pede confirmação antes de trocar")
    func swapWarns() async throws {
        let w = FoodsWorld { s in
            for i in s.recipes.indices where s.recipes[i].recipeId == Curry.recipe { s.recipes[i].notForDiets = ["vegetarian"] }
        }
        let m = await search(w, .dinner, swap: true)
        try await choose(m, "Frango ao curry com arroz")
        await add(m)
        let warning = try #require(m.warning)
        #expect(warning.conflicts.first?.title == "Contém leite: atenção à intolerância à lactose de Guilherme. Não combina com a dieta vegetariana de Marina")
        #expect(picked.items == nil)
        let dialog = try RestrictionDialog(warning: warning, menuMeal: .dinner, onCancel: {}, onLog: {}).inspect()
        #expect(says(dialog, "O aviso não impede: usar no jantar mesmo assim?"))
        await m.logWarned()
        #expect(picked.items?.count == 1)
    }

    @Test("[RF-ALI-RESTRICAO-004] C04 Troca manual de receita - a escolha espera as restrições, e sem os detalhes da receita nada é trocado")
    func swapWaits() async throws {
        let w = FoodsWorld()
        let m = await search(w, .dinner, swap: true)
        try await choose(m, "Frango ao curry com arroz")
        await w.gateway.failReads(of: Curry.recipe, times: 1)
        await add(m)
        #expect(m.error == ActionError(FoodsError(.network, "offline")) && m.warning == nil && picked.items == nil && !m.checkingChosen)
        await w.gateway.holdReads(of: "guilherme")
        let adding = Task { await add(m) }
        while await w.gateway.waitingReads(of: "guilherme") == 0 { await Task.yield() }
        #expect(m.warning == nil && picked.items == nil)
        await w.gateway.answerReads(of: "guilherme")
        await adding.value
        #expect(m.warning?.conflicts.first?.title.contains("intolerância à lactose de Guilherme") == true && m.error == nil)
    }

    @Test("[RF-ALI-RESTRICAO-004] C06 Trocar a receita sem ler as restrições de alguém - pergunta também sem conflito com quem foi lido")
    func unreadMember() async throws {
        let w = FoodsWorld { $0.restrictions = [:] }
        await w.gateway.failReads(of: "lia")
        let m = await search(w, .dinner, swap: true)
        try await choose(m, "Frango ao curry com arroz")
        await add(m)
        let warning = try #require(m.warning)
        #expect(warning.conflicts.isEmpty && warning.unread == "Não foi possível ler as restrições de Lia." && picked.items == nil)
        let dialog = try RestrictionDialog(warning: warning, menuMeal: .dinner, onCancel: {}, onLog: {}).inspect()
        #expect((try? dialog.find(text: "Não foi possível ler as restrições de Lia.")) != nil && says(dialog, "O aviso não impede: usar no jantar mesmo assim?"))
        // Read later, there is nothing to ask.
        await w.gateway.failReads(of: "lia", times: 0)
        m.cancelLog()
        await add(m)
        #expect(m.warning == nil && picked.items?.count == 1)
    }

    @Test("[RF-ALI-CARDAPIO-021] C07 restrição que não foi lida não é \"sem restrição\" - o aviso diz as duas coisas")
    func unreadWithConflict() async throws {
        let w = FoodsWorld()
        await w.gateway.failReads(of: "marina")
        await w.gateway.failReads(of: "lia")
        let m = await search(w)
        try await choose(m, "Frango ao curry com arroz")
        await add(m)
        let dialog = try RestrictionDialog(warning: try #require(m.warning), menuMeal: .lunch, onCancel: {}, onLog: {}).inspect()
        #expect(says(dialog, "Não foi possível ler as restrições de Marina e Lia. O aviso não impede: usar no almoço mesmo assim?"))
    }

    @Test("[RF-ALI-RESTRICAO-004] C07 Trocar sem ler a lista de membros - pede confirmação, e \"Usar mesmo assim\" faz a troca")
    func unreadMembers() async throws {
        let m = await search(FoodsWorld(persona: .unreadMembers), swap: true)
        try await choose(m, "Salada de grão-de-bico")
        await add(m)
        #expect(m.warning?.unread == "Não foi possível ler as restrições de todos." && picked.items == nil)
        await m.logWarned()
        #expect(picked.items?.map(\.itemId) == ["receita-salada-de-grao-de-bico"])
    }

    // MARK: C09, in the diary

    private func plate() async -> (FoodsWorld, DiaryModel) {
        let w = FoodsWorld { s in
            s.entries.removeAll { $0.memberId == "guilherme" && $0.date == today && $0.entry.meal != .breakfast }
            s.planned["guilherme"]?[today]?.insert(FakeFoodsData.plannedPlate, at: 0)
        }
        return (w, await w.diary())
    }

    private func sheet(_ m: DiaryModel) throws -> PlannedLog {
        let day = try #require(m.day)
        let plan = try #require(DiaryFmt.offered(day, m.d, .lunch))
        return PlannedLog(diary: m, meal: .lunch, plans: [plan])
    }

    @Test("[RF-ALI-CARDAPIO-021] C09 Registrar o planejado com vários itens - desmarca a salada e registra os outros, cada um com a quantidade dele")
    func c09() async throws {
        let (w, m) = await plate()
        let log = try sheet(m)
        #expect(DiaryFmt.plannedName(FakeFoodsData.plannedPlate) == "Arroz integral cozido, feijão preto cozido e mais 2")
        #expect(log.lines.map(\.name) == ["Arroz integral cozido", "Feijão preto cozido", "Ovo cozido", "Salada de folhas"])
        #expect(log.lines.map(\.quantity) == ["265", "1,75", "1,75", "105"])
        #expect(log.lines.map { log.measureOptions($0)[0].name } == ["gramas", "concha", "unidade", "gramas"])
        log.lines[3].checked = false
        #expect(await log.askToLogAll())
        #expect(await w.gateway.plannedItemLogs == [["alimento-arroz-integral-cozido", "alimento-feijao-preto-cozido", "alimento-ovo-cozido"].map { PlannedItemLog(itemId: $0) }])
        let logged = m.d.entries(of: .lunch)
        #expect(logged.map(\.name) == ["Arroz integral cozido", "Feijão preto cozido", "Ovo cozido"])
        #expect(logged.map(\.quantity) == [265, 1.75, 1.75] && logged.allSatisfy(\.fromMenu))
    }

    @Test("[RF-ALI-CARDAPIO-021] C09 a quantidade mudada e o item trocado vão no mesmo registro")
    func c09Changed() async throws {
        let (w, m) = await plate()
        let log = try sheet(m)
        log.lines[0].quantity = "200"
        log.openSwap(2)
        await log.search("banana")
        await log.pickFood(2, try #require(log.foods.first { $0.name == "Banana" }))
        #expect(await log.askToLogAll())
        let sent = try #require(await w.gateway.plannedItemLogs.first)
        #expect(await w.gateway.plannedItemLogs.count == 1 && sent.map(\.quantity) == [200, nil, nil, nil])
        guard case .food("alimento-banana", _, let quantity)? = sent[2].replacement else { Issue.record("no swap"); return }
        #expect(quantity > 0)
    }

    @Test("[RF-ALI-CARDAPIO-021] C09 quantidade que não dá para ler não registra nada")
    func c09Invalid() async throws {
        let (w, m) = await plate()
        let log = try sheet(m)
        log.lines[1].quantity = "0"
        #expect(await !log.askToLogAll())
        #expect(log.error(log.lines[1]) != nil && log.error(log.lines[0]) == nil)
        #expect(await w.gateway.plannedItemLogs.isEmpty)
    }

    @Test("[RF-ALI-CARDAPIO-021] C09 em onças, a quantidade que ninguém mudou vai como está no cardápio")
    func c09Imperial() async throws {
        let (w, m) = await plate()
        try await UnitsInUse.$override.withValue(.imperial) {
            let log = try sheet(m)
            #expect(log.lines[0].quantity != "265")
            #expect(await log.askToLogAll())
            #expect(await w.gateway.plannedItemLogs.first?.allSatisfy { $0.quantity == nil } == true)
        }
    }
}
