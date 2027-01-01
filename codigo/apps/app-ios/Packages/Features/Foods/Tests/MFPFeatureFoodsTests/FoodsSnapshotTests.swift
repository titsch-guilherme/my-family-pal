#if canImport(UIKit)
import Foundation
import MFPDesignSystem
import MFPNavigation
import MFPNetworking
import SnapshotTesting
import SwiftUI
import Testing
import UIKit
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// Testes de captura nativos do Diário, de Adicionar alimento, da Meta nutricional, das Restrições e de Alimentos no iOS
/// (ADR-0044): cada estado do `roteiro-de-captura.json` do módulo 02 (plataforma `ios`) com o gateway em memória semeado
/// como os protótipos (Guilherme, Marina e Lia; "agora" = 12 de dezembro, 16h10), nos tamanhos compact, medium, expanded
/// e large, claro e escuro. Grava `ios-<id>-<tamanho>[-escuro].png` em `MFP_SNAPSHOTS_DIR`. Rodam no simulador:
/// `scripts/snapshots.sh` com `MFP_SNAPSHOT_PACKAGES=Foods`.
@MainActor @Suite(.serialized) struct FoodsSnapshotTests {
    private let snackbar = MfpSnackbarCenter()

    /// The notice as the app shows it: with "Desfazer" when the change can be undone (DiaryRootView).
    private func aviso(_ notice: FoodsNotice?, undo: Bool = false) -> () -> Void {
        { if let notice { snackbar.show(MfpSnackbarMessage(noticeText(notice), actionLabel: undo ? T.nutritionUndo : nil)) {} } }
    }

    // MARK: Montagem

    private func dia(_ id: String, _ m: DiaryModel, sheet: DiaryDayView.Sheet? = nil, notice: FoodsNotice? = nil, undo: Bool = false, rolarAte altura: [Captura.Tamanho: CGFloat]? = nil) async throws {
        let mostrar = aviso(notice, undo: undo)
        try await Captura.gravar(id, moldura: .destino, secao: 0, rolarAteAltura: altura) {
            let _ = mostrar()
            DiaryDayView(model: m, sectionNav: Captura.abas(0), snackbar: snackbar, navigator: nil, onNavigate: { _ in }, onList: {}, sheet: sheet)
        }
    }

    /// The middle of the n-th ingredient of the lunch, in the day still at the top: each line has 23.5 pt.
    private func ingredienteDoAlmoco(_ n: CGFloat) -> [Captura.Tamanho: CGFloat] {
        ([.compact: 1196, .medium: 1237.5, .expanded: 887, .large: 887] as [Captura.Tamanho: CGFloat]).mapValues { $0 + 23.5 * n }
    }

    private func adicionar(_ id: String, _ m: AddFoodModel, sheet: AddFoodView.Sheet? = nil) async throws {
        try await Captura.gravar(id, secao: 0) {
            AddFoodView(model: m, snackbar: snackbar, navigator: nil, onBack: {}, onNavigate: { _ in }, sheet: sheet)
                .environment(\.barcodeReader, FlashlightOfferedReader())
        }
    }

    private func gravar<V: View>(_ id: String, secao: Int = 0, notice: FoodsNotice? = nil, rolarAte: ((UITextField) -> Bool)? = nil, @ViewBuilder _ tela: () -> V) async throws {
        let mostrar = aviso(notice)
        try await Captura.gravar(id, secao: secao, rolarAte: rolarAte) {
            let _ = mostrar()
            tela().environment(\.barcodeReader, FlashlightOfferedReader())
        }
    }

    private func requeijao(_ m: DiaryModel) throws -> DiaryEntry {
        try #require(m.d.entries.first { $0.name == "Requeijão" })
    }

    private func quick(_ m: AddFoodModel, _ name: String) throws -> Chosen {
        let s = try #require(m.current)
        return .of(try #require((s.quick.recent + s.quick.favorites).first { $0.name == name }))
    }

    // MARK: Diário

    /// RN-ALI-DIARIO-019: offline the day stays readable, with the notice and without the add button.
    @Test("[RF-ALI-DIARIO-003] diario-sem-conexao")
    func diarioSemConexao() async throws {
        let m = await FoodsWorld().diary()
        m.connectivity = FixedConnectivity(online: false)
        #expect(!m.isOnline && !m.canChange())
        try await dia("diario-sem-conexao", m)
    }

    @Test("[RF-ALI-DIARIO-001] diario-hoje")
    func diarioHoje() async throws { try await dia("diario-hoje", await FoodsWorld().diary()) }

    @Test("[RF-ALI-DIARIO-015] diario-menu-add")
    func diarioMenuAdd() async throws { try await dia("diario-menu-add", await FoodsWorld().diary(), sheet: .add) }

    @Test("[RF-ALI-DIARIO-016] diario-refeicao")
    func diarioRefeicao() async throws {
        let m = await FoodsWorld().diary()
        try await gravar("diario-refeicao") { MealDetailView(model: m, meal: .breakfast, onBack: {}, onNavigate: { _ in }) }
    }

    @Test("[RF-ALI-DIARIO-008] diario-item-acoes")
    func diarioItemAcoes() async throws {
        let m = await FoodsWorld().diary()
        try await dia("diario-item-acoes", m, sheet: .item(try requeijao(m)))
    }

    @Test("[RF-ALI-DIARIO-008] diario-editar")
    func diarioEditar() async throws {
        let m = await FoodsWorld().diary()
        var e = try requeijao(m)
        await m.startEdit(e)
        // Two spoons, as the prototype `editar` shows it.
        e.values = e.values * (2 / (e.quantity ?? 1)); e.quantity = 2
        let day = try #require(m.day)
        try await gravar("diario-editar") { EditEntryPage(model: m, entry: e, who: DiaryFmt.who(day, e), close: {}) }
    }

    /// "Café na padaria" of the prototype (`editarRapidas`, `editarRapidasAviso`).
    private func rapidas(_ id: String, _ values: Macros) async throws {
        let w = FoodsWorld()
        await w.add(meal: .afternoonSnack).logQuick(values, name: "Café na padaria", defaultName: T.addFoodQuickCalories)
        let m = await w.diary()
        let day = try #require(m.day)
        let e = try #require(day.diary.value?.entries.first { $0.name == "Café na padaria" })
        try await gravar(id) { EditEntryPage(model: m, entry: e, who: DiaryFmt.who(day, e), close: {}) }
    }

    @Test("[RF-ALI-DIARIO-020] diario-editar-rapidas")
    func diarioEditarRapidas() async throws { try await rapidas("diario-editar-rapidas", Macros(250, 8, 30, 0)) }

    @Test("[RF-ALI-DIARIO-020] diario-editar-rapidas-aviso")
    func diarioEditarRapidasAviso() async throws { try await rapidas("diario-editar-rapidas-aviso", Macros(250, 12, 30, 20)) }

    @Test("[RF-ALI-DIARIO-008] diario-removido")
    func diarioRemovido() async throws {
        let m = await FoodsWorld().diary()
        await m.remove(try requeijao(m))
        try await dia("diario-removido", m, notice: .itemRemoved, undo: true)
    }

    @Test("[RF-ALI-DIARIO-006] diario-comi-planejado")
    func diarioComiPlanejado() async throws {
        let m = await FoodsWorld().diary()
        let plan = try #require(m.d.plannedMeals.first)
        await m.atePlanned(plan)
        try await dia("diario-comi-planejado", m, notice: .plannedLogged(meal: plan.meal, recipe: plan.recipeName, amount: DiaryFmt.plannedPortion(plan.portion)), undo: true)
    }

    @Test("[RF-ALI-DIARIO-006] diario-registrar-planejado")
    func diarioRegistrarPlanejado() async throws {
        let m = await FoodsWorld().diary()
        let plan = try #require(m.d.plannedMeals.first)
        try await dia("diario-registrar-planejado", m, sheet: .planned(PlannedLog(diary: m, meal: plan.meal, plans: m.d.plannedMeals.filter { $0.meal == plan.meal })))
    }

    /// The sheet of the planned lunch, with `edit` done to it (prototype Diario `registrarFlexivel` and the ones after it).
    private func almoco(_ id: String, _ edit: (PlannedLog) throws -> Void = { _ in }) async throws {
        let (_, m, log) = try await FoodsWorld.beforeLunch()
        try edit(log)
        try await dia(id, m, sheet: .planned(log))
    }

    @Test("[RF-ALI-DIARIO-019] diario-registrar-flexivel")
    func diarioRegistrarFlexivel() async throws { try await almoco("diario-registrar-flexivel") }

    @Test("[RF-ALI-DIARIO-019] diario-registrar-outros")
    func diarioRegistrarOutros() async throws { try await almoco("diario-registrar-outros") { $0.othersOpen = true } }

    @Test("[RF-ALI-DIARIO-019] diario-registrar-sem-ingrediente")
    func diarioRegistrarSemIngrediente() async throws {
        try await almoco("diario-registrar-sem-ingrediente") { $0.othersOpen = true; try $0.change(Curry.cream, 0) }
    }

    @Test("[RF-ALI-DIARIO-018] diario-ingredientes")
    func diarioIngredientes() async throws {
        let (_, m, log) = try await FoodsWorld.beforeLunch()
        #expect(await log.logAll())
        try await dia("diario-ingredientes", m, rolarAte: ingredienteDoAlmoco(1))   // "Peito de frango"
    }

    @Test("[RF-ALI-DIARIO-018] C02 diario-ingredientes-abertos")
    func diarioIngredientesAbertos() async throws {
        let (_, m, log) = try await FoodsWorld.beforeLunch()
        #expect(await log.logAll())
        try await Captura.gravar("diario-ingredientes-abertos", moldura: .destino, secao: 0, rolarAteAltura: ingredienteDoAlmoco(5)) {   // "Cebola"
            DiaryDayView(model: m, sectionNav: Captura.abas(0), snackbar: snackbar, navigator: nil, onNavigate: { _ in }, onList: {})
                .environment(\.mfpIngredientsOpen, true)
        }
    }

    @Test("[RF-ALI-DIARIO-019] diario-ingredientes-sem-um")
    func diarioIngredientesSemUm() async throws {
        let (_, m, log) = try await FoodsWorld.beforeLunch()
        try log.change(Curry.cream, 0)
        #expect(await log.logAll())
        try await dia("diario-ingredientes-sem-um", m, rolarAte: ingredienteDoAlmoco(2))   // "Leite de coco"
    }

    @Test("[RF-ALI-DIARIO-019] diario-editar-flexivel")
    func diarioEditarFlexivel() async throws {
        let (_, m, log) = try await FoodsWorld.beforeLunch()
        // Less rice than the menu has, so the bar says what the menu had, as in the prototype.
        try log.change(Curry.rice, 60)
        #expect(await log.logAll())
        let e = try #require(m.d.entries(of: .lunch).first), day = try #require(m.day)
        await m.startEdit(e)
        try await gravar("diario-editar-flexivel") { EditEntryPage(model: m, entry: e, who: DiaryFmt.who(day, e), close: {}) }
    }

    @Test("[RF-ALI-DIARIO-006] diario-trocar-item")
    func diarioTrocarItem() async throws {
        let m = await FoodsWorld().diary()
        let plan = try #require(m.d.plannedMeals.first)
        let log = PlannedLog(diary: m, meal: plan.meal, plans: m.d.plannedMeals.filter { $0.meal == plan.meal })
        let ctx = try #require(m.day).context
        let rice = try #require(try await m.useCases.search(ctx, text: "arroz branco", category: nil).items.first)
        await log.pickFood(0, rice)
        try await dia("diario-trocar-item", m, sheet: .planned(log))
    }

    @Test("[RF-ALI-DIARIO-006] C07 diario-aviso-planejado")
    func diarioAvisoPlanejado() async throws {
        // The dinner with two items; the omelette swapped for the stroganoff, which has milk (prototype `avisoPlanejado`).
        let w = FoodsWorld {
            $0.recipes.append(FakeRecipe(recipeId: "receita-strogonoff-leve-de-frango", name: "Strogonoff leve de frango", perServing: Macros(520, 38, 48, 19), allergens: ["milk"], servings: 4))
        }
        let m = await w.diary()
        let salad = PlannedMeal(meal: .dinner, recipeId: "receita-salada-de-grao-de-bico", recipeName: "Salada de grão-de-bico", portion: 1, kcal: 350)
        let log = PlannedLog(diary: m, meal: .dinner, plans: m.d.plannedMeals.filter { $0.meal == .dinner } + [salad])
        await w.gateway.update { $0.recipes.append(FakeRecipe(recipeId: salad.recipeId, name: salad.recipeName, perServing: Macros(350, 14, 45, 12), allergens: [], servings: 4)) }
        let context = try #require(m.day).context
        let found = try await m.useCases.searchRecipes(context, text: "strogonoff")
        await log.pickRecipe(0, try #require(found.first))
        #expect(await log.askToLogAll() == false && log.warning?.conflicts.count == 1 && log.warning?.total == 2)
        try await dia("diario-aviso-planejado", m, sheet: .planned(log))
    }

    @Test("[RF-ALI-DIARIO-010] diario-copiar-refeicao")
    func diarioCopiarRefeicao() async throws {
        let m = await FoodsWorld().diary()
        let meal = try #require(m.day).meal
        await m.loadCopySources(meal)
        try await dia("diario-copiar-refeicao", m, sheet: .copy(meal))
    }

    @Test("[RF-ALI-DIARIO-010] diario-copiado")
    func diarioCopiado() async throws {
        let m = await FoodsWorld().diary()
        // Prototype Diario `copiado`: yesterday's afternoon snack, "2 itens copiados para o Lanche da tarde".
        let before = m.d.entries(of: .afternoonSnack).count
        _ = await m.copy(from: today.adding(days: -1), fromMeal: .afternoonSnack, toMeal: .afternoonSnack)
        let count = m.d.entries(of: .afternoonSnack).count - before
        try await dia("diario-copiado", m, notice: .copied(count: count, meal: .afternoonSnack), undo: true)
    }

    @Test("[RF-ALI-DIARIO-002] diario-ontem")
    func diarioOntem() async throws { try await dia("diario-ontem", await FoodsWorld().diary(date: today.adding(days: -1))) }

    @Test("[RF-ALI-DIARIO-002] diario-futuro")
    func diarioFuturo() async throws { try await dia("diario-futuro", await FoodsWorld().diary(date: today.adding(days: 1))) }

    @Test("[RF-ALI-DIARIO-002] diario-calendario")
    func diarioCalendario() async throws { try await dia("diario-calendario", await FoodsWorld().diary(), sheet: .date) }

    @Test("[RF-ALI-DIARIO-002] diario-futuro-sem-cardapio")
    func diarioFuturoSemCardapio() async throws { try await dia("diario-futuro-sem-cardapio", await FoodsWorld().diary(date: DiaryDay(2026, 12, 14))) }

    @Test("[RF-ALI-DIARIO-001] C04 diario-vazio")
    func diarioVazio() async throws {
        let w = FoodsWorld(edit: { $0.entries.removeAll { $0.memberId == "guilherme" && $0.date == FakeFoodsData.today } })
        try await dia("diario-vazio", await w.diary())
    }

    @Test("[RF-ALI-DIARIO-014] diario-acima")
    func diarioAcima() async throws { try await dia("diario-acima", await FoodsWorld(edit: { $0.aboveTarget() }).diary(member: "marina")) }

    @Test("[RF-ALI-DIARIO-012] diario-nutrientes")
    func diarioNutrientes() async throws {
        let m = await FoodsWorld().diary()
        try await gravar("diario-nutrientes") { NutrientsView(model: m, onBack: {}) }
    }

    @Test("[RF-ALI-DIARIO-011] diario-marina")
    func diarioMarina() async throws { try await dia("diario-marina", await FoodsWorld().diary(member: "marina")) }

    @Test("[RF-ALI-DIARIO-011] diario-lia")
    func diarioLia() async throws { try await dia("diario-lia", await FoodsWorld().diary(member: "lia")) }

    /// Her own account: no member selector.
    @Test("[RF-ALI-DIARIO-011] diario-lia-propria")
    func diarioLiaPropria() async throws {
        let m = await FoodsWorld(persona: .dependent).diary()
        #expect(m.day?.memberId == "lia")
        try await dia("diario-lia-propria", m)
    }

    @Test("[RF-ALI-DIARIO-001] diario-mais-acoes")
    func diarioMaisAcoes() async throws { try await dia("diario-mais-acoes", await FoodsWorld().diary(), sheet: .more) }

    // MARK: Adicionar alimento

    @Test("[RF-ALI-DIARIO-003] adicionar-alimento-busca")
    func adicionarBusca() async throws { try await adicionar("adicionar-alimento-busca", await FoodsWorld().add(meal: .afternoonSnack)) }

    @Test("[RF-ALI-ALIMENTO-001] adicionar-alimento-resultados")
    func adicionarResultados() async throws {
        let m = await FoodsWorld().add(meal: .afternoonSnack)
        _ = await search(m, "iogurte")
        try await adicionar("adicionar-alimento-resultados", m)
    }

    @Test("[RF-ALI-ALIMENTO-011] adicionar-alimento-liquido-imperial")
    func adicionarLiquidoImperial() async throws {
        // US units (RN-IDF-MEMBRO-018): the orange juice's measure and amount in fl oz.
        try await UnitsInUse.$override.withValue(.imperial) {
            let m = await FoodsWorld().add(meal: .afternoonSnack)
            let c = try await open(m, "suco", "Suco de laranja")
            try await adicionar("adicionar-alimento-liquido-imperial", m, sheet: .detail(c, confirm: false))
        }
    }

    @Test("[RF-ALI-DIARIO-009] adicionar-alimento-favoritos")
    func adicionarFavoritos() async throws {
        let m = await FoodsWorld().add(meal: .afternoonSnack)
        m.setTab(.favorites)
        try await adicionar("adicionar-alimento-favoritos", m)
    }

    @Test("[RF-ALI-DIARIO-009] adicionar-alimento-favoritos-familia")
    func adicionarFavoritosFamilia() async throws {
        let m = await FoodsWorld().add(member: "marina", meal: .breakfast)
        m.setTab(.favorites)
        try await adicionar("adicionar-alimento-favoritos-familia", m)
    }

    @Test("[RF-ALI-DIARIO-017] adicionar-alimento-escolhidos")
    func adicionarEscolhidos() async throws {
        let m = await FoodsWorld().add(meal: .afternoonSnack)
        for n in ["Iogurte natural integral", "Granola"] { m.toggle(try quick(m, n)) }
        m.setTab(.chosen)
        try await adicionar("adicionar-alimento-escolhidos", m)
    }

    @Test("[RF-ALI-DIARIO-017] C03 C04 adicionar-alimento-aviso-varios")
    func adicionarAvisoVarios() async throws {
        let m = await FoodsWorld().add(meal: .afternoonSnack)
        for n in ["Iogurte natural integral", "Granola"] { m.toggle(try quick(m, n)) }
        m.toggle(.of(try #require(await search(m, "curry")?.recipes.first { $0.name == "Frango ao curry com arroz" })))
        m.setTab(.chosen)
        await m.logChosen()
        try await adicionar("adicionar-alimento-aviso-varios", m)
    }

    @Test("[RF-ALI-DIARIO-017] adicionar-alimento-descartar")
    func adicionarDescartar() async throws {
        let m = await FoodsWorld().add(meal: .afternoonSnack)
        for n in ["Iogurte natural integral", "Granola"] { m.toggle(try quick(m, n)) }
        // The dialog opens over the Escolhidos tab, as in the prototype AdicionarAlimento `descartar`.
        m.setTab(.chosen)
        try await adicionar("adicionar-alimento-descartar", m, sheet: .discard)
    }

    @Test("[RF-ALI-DIARIO-017] adicionar-alimento-registrado")
    func adicionarRegistrado() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .afternoonSnack)
        await m.log([try quick(m, "Iogurte natural integral"), try quick(m, "Granola")])
        // Stays on Adicionar alimento with "2 itens registrados no Lanche da tarde." and "Ver diário".
        let notice = try #require(w.changes.take())
        try await Captura.gravar("adicionar-alimento-registrado", secao: 0) {
            let _ = snackbar.show(MfpSnackbarMessage(noticeText(notice), actionLabel: T.addFoodViewDiary))
            AddFoodView(model: m, snackbar: snackbar, navigator: nil, onBack: {}, onNavigate: { _ in })
        }
    }

    @Test("[RF-ALI-DIARIO-003] adicionar-alimento-cadastrar")
    func adicionarCadastrar() async throws {
        try await adicionar("adicionar-alimento-cadastrar", await FoodsWorld().add(meal: .afternoonSnack), sheet: .create)
    }

    @Test("[RF-ALI-ALIMENTO-001] adicionar-alimento-sem-resultado")
    func adicionarSemResultado() async throws {
        let m = await FoodsWorld().add(meal: .afternoonSnack)
        _ = await search(m, "bolo de fubá da tia")
        try await adicionar("adicionar-alimento-sem-resultado", m)
    }

    @Test("[RF-ALI-DIARIO-003] adicionar-alimento-detalhe")
    func adicionarDetalhe() async throws {
        let m = await FoodsWorld().add(meal: .afternoonSnack)
        let c = try await open(m, "iogurte", "Iogurte natural integral")
        try await adicionar("adicionar-alimento-detalhe", m, sheet: .detail(c, confirm: false))
    }

    @Test("[RF-ALI-ALIMENTO-020] adicionar-alimento-detalhe-marca")
    func adicionarDetalheMarca() async throws {
        let m = await FoodsWorld().add(meal: .afternoonSnack)
        let c = try await open(m, "honey oat", "Honey oat granola bar")
        try await adicionar("adicionar-alimento-detalhe-marca", m, sheet: .detail(c, confirm: false))
    }

    @Test("[RF-ALI-ALIMENTO-011] adicionar-alimento-liquido")
    func adicionarLiquido() async throws {
        let m = await FoodsWorld().add(meal: .afternoonSnack)
        var c = try await open(m, "suco", "Suco de laranja")
        // Prototype AdicionarAlimento `liquido`: 250 in millilitres, the unit inside the field.
        c.measureId = "milliliter"; c.measureName = nil; c.quantity = 250
        try await adicionar("adicionar-alimento-liquido", m, sheet: .detail(c, confirm: false))
    }

    @Test("[RF-ALI-DIARIO-005] adicionar-alimento-receita")
    func adicionarReceita() async throws {
        let m = await FoodsWorld(edit: { $0.nothingFlexible = true }).add(meal: .afternoonSnack, recipe: "receita-frango-ao-curry-com-arroz")
        let c = try #require(m.opening)
        m.opening = nil
        try await adicionar("adicionar-alimento-receita", m, sheet: .detail(c, confirm: false))
    }

    /// The ingredients follow the recipe as it comes, with a bar for each flexible one.
    @Test("[RF-ALI-DIARIO-019] C02 adicionar-alimento-receita-flexivel")
    func adicionarReceitaFlexivel() async throws {
        let m = await FoodsWorld().add(meal: .afternoonSnack, recipe: "receita-frango-ao-curry-com-arroz")
        let c = try #require(m.opening)
        m.opening = nil
        try await adicionar("adicionar-alimento-receita-flexivel", m, sheet: .detail(c, confirm: false))
    }

    @Test("[RF-ALI-RESTRICAO-005] adicionar-alimento-aviso")
    func adicionarAviso() async throws {
        let m = await FoodsWorld().add(meal: .afternoonSnack)
        let c = try await open(m, "iogurte", "Iogurte natural integral")
        try await adicionar("adicionar-alimento-aviso", m, sheet: .detail(c, confirm: true))
    }

    @Test("[RF-ALI-DIARIO-004] adicionar-alimento-leitor")
    func adicionarLeitor() async throws {
        let m = await FoodsWorld().add(meal: .afternoonSnack)
        m.openScanner()
        try await adicionar("adicionar-alimento-leitor", m)
    }

    @Test("[RF-ALI-DIARIO-004] adicionar-alimento-digitar-codigo")
    func adicionarDigitarCodigo() async throws {
        let m = await FoodsWorld().add(meal: .afternoonSnack)
        m.typeCode()
        m.setCode(unknownCode)
        try await adicionar("adicionar-alimento-digitar-codigo", m)
    }

    @Test("[RF-ALI-ALIMENTO-002] adicionar-alimento-codigo-invalido")
    func adicionarCodigoInvalido() async throws {
        let m = await FoodsWorld().add(meal: .afternoonSnack)
        m.typeCode()
        m.setCode("123")
        await m.searchTyped()
        try await adicionar("adicionar-alimento-codigo-invalido", m)
    }

    @Test("[RF-ALI-ALIMENTO-008] adicionar-alimento-nao-encontrado")
    func adicionarNaoEncontrado() async throws {
        let m = await FoodsWorld().add(meal: .afternoonSnack)
        m.openScanner()
        await m.scanned(unknownCode, format: .ean13)
        try await adicionar("adicionar-alimento-nao-encontrado", m)
    }

    /// "300 kcal, Festa na escola", as in the prototype.
    private var festa: QuickCalories { var q = QuickCalories(); q.kcal = "300"; q.name = "Festa na escola"; return q }

    /// The same search over the menu: Monday's lunch (prototype AdicionarAlimento, `cardapioBusca` on).
    private func paraOCardapio(_ persona: FakePersona = .planning, swap: Bool = false) async -> AddFoodModel {
        let w = FoodsWorld(persona: persona)
        let m = AddFoodModel(useCases: w.useCases, changes: w.changes, menu: MenuMealSearch(date: DiaryDay(2026, 12, 14), meal: .lunch, room: swap ? 1 : 10, swap: swap))
        m.debounce = .zero
        await m.load()
        return m
    }

    private func escolher(_ m: AddFoodModel, _ names: String...) async throws {
        for n in names {
            let r = try #require(await search(m, n))
            m.toggle(try #require((r.recipes.map(Chosen.of) + r.foods.map(Chosen.of)).first { $0.name == n }))
        }
        _ = await search(m, "")
    }

    @Test("[RF-ALI-CARDAPIO-021] C01 adicionar-alimento-cardapio-busca")
    func cardapioBusca() async throws { try await adicionar("adicionar-alimento-cardapio-busca", await paraOCardapio()) }

    @Test("[RF-ALI-CARDAPIO-021] C01 C12 adicionar-alimento-cardapio-resultados")
    func cardapioResultados() async throws {
        let m = await paraOCardapio()
        _ = await search(m, "feijão")
        try await adicionar("adicionar-alimento-cardapio-resultados", m)
    }

    @Test("[RF-ALI-CARDAPIO-021] C02 adicionar-alimento-cardapio-detalhe")
    func cardapioDetalhe() async throws {
        let m = await paraOCardapio()
        let c = try await open(m, "feij", "Feijão preto cozido")
        try await adicionar("adicionar-alimento-cardapio-detalhe", m, sheet: .detail(c, confirm: false))
    }

    @Test("[RF-ALI-CARDAPIO-021] C01 adicionar-alimento-cardapio-escolhidos")
    func cardapioEscolhidos() async throws {
        let m = await paraOCardapio()
        m.toggle(try quick(m, "Arroz integral cozido"))
        try await escolher(m, "Feijão preto cozido")
        for n in ["Ovo cozido", "Salada de folhas"] { m.toggle(try quick(m, n)) }
        m.setTab(.chosen)
        try await adicionar("adicionar-alimento-cardapio-escolhidos", m)
    }

    @Test("[RF-ALI-CARDAPIO-021] C07 adicionar-alimento-cardapio-aviso")
    func cardapioAviso() async throws {
        let m = await paraOCardapio()
        try await escolher(m, "Arroz integral cozido", "Peito de frango grelhado", "Queijo minas")
        m.setTab(.chosen)
        await m.addToMenu(m.current?.chosen ?? [])
        try await adicionar("adicionar-alimento-cardapio-aviso", m)
    }

    /// The question opens over the results of "feijão", as in the prototype (`cardapioNaoLida`, `cardapioSemLista`).
    private func trocarPorFeijao(_ m: AddFoodModel) async throws {
        // As drawn, none of the results on screen is the chosen one.
        try await escolher(m, "Salada de grão-de-bico")
        _ = await search(m, "feijão")
        await m.addToMenu(m.current?.chosen ?? [])
    }

    @Test("[RF-ALI-RESTRICAO-004] C06 adicionar-alimento-cardapio-nao-lida")
    func cardapioNaoLida() async throws {
        let w = FoodsWorld()
        await w.gateway.failReads(of: "lia")
        let m = AddFoodModel(useCases: w.useCases, changes: w.changes, menu: MenuMealSearch(date: DiaryDay(2026, 12, 14), meal: .lunch, room: 1, swap: true))
        m.debounce = .zero
        await m.load()
        try await trocarPorFeijao(m)
        try await adicionar("adicionar-alimento-cardapio-nao-lida", m)
    }

    @Test("[RF-ALI-RESTRICAO-004] C07 adicionar-alimento-cardapio-sem-lista")
    func cardapioSemLista() async throws {
        let m = await paraOCardapio(.unreadMembers, swap: true)
        try await trocarPorFeijao(m)
        try await adicionar("adicionar-alimento-cardapio-sem-lista", m)
    }

    @Test("[RF-ALI-DIARIO-007] adicionar-alimento-calorias-rapidas")
    func adicionarCaloriasRapidas() async throws {
        try await adicionar("adicionar-alimento-calorias-rapidas", await FoodsWorld().add(meal: .afternoonSnack), sheet: .quick(festa))
    }

    // MARK: Meta nutricional

    private func metas(_ id: String, _ w: FoodsWorld, member: String? = nil, remove: Bool = false, notice: FoodsNotice? = nil) async throws {
        let m = await w.targets(member: member)
        try await gravar(id, notice: notice) { TargetsView(model: m, snackbar: snackbar, onBack: {}, onNavigate: { _ in }, removeOpen: remove) }
    }

    @Test("[RF-ALI-MACRO-003] meta-nutricional-ver")
    func metaVer() async throws { try await metas("meta-nutricional-ver", FoodsWorld()) }

    @Test("[RF-ALI-MACRO-001] meta-nutricional-sem")
    func metaSem() async throws { try await metas("meta-nutricional-sem", FoodsWorld(edit: noTarget)) }

    @Test("[RF-ALI-MACRO-004] meta-nutricional-gramas")
    func metaGramas() async throws {
        let m = await FoodsWorld().targets()
        // Prototype MetaNutricional `gramas`: 250, 140 and 70 g typed by grams.
        var f = TargetsForm(nil)
        f.carbs = "250"; f.protein = "140"; f.fat = "70"
        try await gravar("meta-nutricional-gramas") { TargetsEditView(model: m, onBack: {}, form: f) }
    }

    @Test("[RF-ALI-MACRO-009] meta-nutricional-percentual")
    func metaPercentual() async throws {
        let m = await FoodsWorld().targets()
        try await gravar("meta-nutricional-percentual") { TargetsEditView(model: m, onBack: {}, percent: true) }
    }

    /// RF-ALI-MACRO-009 C02 (DIV-200): 50%, 25% and 30% add up to 105%; the ring shows the sum and the screen asks to adjust.
    @Test("[RF-ALI-MACRO-009] C02 meta-nutricional-soma")
    func metaSoma() async throws {
        let m = await FoodsWorld().targets()
        var f = TargetsForm(nil)
        f.percentMode = true; f.kcal = "2200"
        f.pctCarbs = "50"; f.pctProtein = "25"; f.pctFat = "30"
        try await gravar("meta-nutricional-soma") { TargetsEditView(model: m, onBack: {}, form: f) }
    }

    /// Calcular meta (DEC-748): o objetivo de peso da área de saúde, o ritmo recomendado e o perfil.
    @Test("[RF-ALI-MACRO-010] meta-nutricional-sugerida")
    func metaSugerida() async throws {
        let m = await FoodsWorld().suggest()
        try await gravar("meta-nutricional-sugerida") { TargetsSuggestView(model: m, onBack: {}, onNavigate: { _ in }) }
    }

    /// O peso mudou 2,6 kg desde a sugestão (RF-ALI-MACRO-012 C01).
    @Test("[RF-ALI-MACRO-012] meta-nutricional-antiga")
    func metaAntiga() async throws {
        try await metas("meta-nutricional-antiga", FoodsWorld(edit: { $0.health["guilherme"]?.weights = FakeFoodsData.staleWeights }))
    }

    @Test("[RF-ALI-MACRO-002] meta-nutricional-dependente")
    func metaDependente() async throws {
        // Prototype MetaNutricional `dependente`: "Alterar a meta da Lia", without a suggestion (RN-ALI-MACRO-004).
        let m = await FoodsWorld().targets(member: "lia")
        var f = TargetsForm(nil)
        f.protein = "30"
        try await gravar("meta-nutricional-dependente") { TargetsEditView(model: m, onBack: {}, form: f) }
    }

    @Test("[RF-ALI-MACRO-002] meta-nutricional-dependente-propria")
    func metaDependentePropria() async throws {
        // A dependent with a linked account changes their own target (RF-ALI-MACRO-002 C03).
        let m = await FoodsWorld(persona: .dependent).targets()
        var f = TargetsForm(nil)
        f.carbs = "250"
        try await gravar("meta-nutricional-dependente-propria") { TargetsEditView(model: m, onBack: {}, form: f) }
    }

    @Test("[RF-ALI-MACRO-003] meta-nutricional-outro-adulto")
    func metaOutroAdulto() async throws { try await metas("meta-nutricional-outro-adulto", FoodsWorld(), member: "marina") }

    @Test("[RF-ALI-MACRO-013] meta-nutricional-dia-a-dia")
    func metaDiaADia() async throws {
        let m = await FoodsWorld().targets()
        try await gravar("meta-nutricional-dia-a-dia") { DailyFoodsView(model: m, onBack: {}) }
    }

    @Test("[RF-ALI-ALIMENTO-018] alimentos-criar-composto")
    func alimentosCriarComposto() async throws {
        let m = await FoodsWorld().form()
        m.edit { $0.name = "Café com leite"; $0.category = "beverages"; $0.basis = .ingredients; $0.servingName = "1 xícara"; $0.menuGroups = [.breakfast, .snacks] }
        for (food, quantity) in [("Café coado", "150"), ("Leite integral", "50"), ("Açúcar", "10")] {
            m.pickIngredient()
            let p = try #require(m.picker)
            p.debounce = .zero
            p.setText(food)
            await p.task?.value
            await p.choose(try #require(p.results?.value?.first { $0.name == food }).foodId)
            p.quantity = quantity
            p.add()
        }
        try await gravar("alimentos-criar-composto", secao: 3) { FoodFormView(model: m, onBack: {}) }
    }

    /// "Rende (porções)", the only field of the form with the keyboard of whole numbers, in the middle of the screen.
    private func panela(_ id: String, servings: String, save: Bool = false) async throws {
        let m = await FoodsWorld().form()
        try await fillPot(m)
        m.edit { $0.servings = servings }
        if save { #expect(await m.save() == .servings) }
        try await gravar(id, secao: 3, rolarAte: { $0.keyboardType == .numberPad }) { FoodFormView(model: m, onBack: {}) }
    }

    @Test("[RF-ALI-ALIMENTO-021] alimentos-criar-composto-porcoes")
    func alimentosCriarCompostoPorcoes() async throws { try await panela("alimentos-criar-composto-porcoes", servings: "5") }

    @Test("[RF-ALI-ALIMENTO-021] alimentos-criar-composto-erro")
    func alimentosCriarCompostoErro() async throws { try await panela("alimentos-criar-composto-erro", servings: "0", save: true) }

    @Test("[RF-ALI-ALIMENTO-019] alimentos-refeicoes")
    func alimentosRefeicoes() async throws {
        let m = await FoodsWorld().family("alimento-pao-de-queijo-da-vo")
        try await gravar("alimentos-refeicoes", secao: 3) { FoodMenuMealsView(model: m, onBack: {}) }
    }

    @Test("[RF-ALI-MACRO-008] meta-nutricional-historico")
    func metaHistorico() async throws {
        let m = await FoodsWorld().targets()
        try await gravar("meta-nutricional-historico") { TargetsHistoryView(model: m, onBack: {}) }
    }

    @Test("[RF-ALI-MACRO-005] meta-nutricional-remover")
    func metaRemover() async throws { try await metas("meta-nutricional-remover", FoodsWorld(), remove: true) }

    // MARK: Restrições

    private func restricoes(_ id: String, member: String? = nil, notice: FoodsNotice? = nil, world: FoodsWorld = FoodsWorld()) async throws {
        let m = await world.restrictions(member: member)
        // Prototype Restricoes: the health notice of the first opening, not after saving.
        try await gravar(id, notice: notice) {
            RestrictionsView(model: m, snackbar: snackbar, onBack: {}, onNavigate: { _ in }, healthNotice: notice == nil)
        }
    }

    @Test("[RF-ALI-RESTRICAO-001] restricoes-ver")
    func restricoesVer() async throws { try await restricoes("restricoes-ver") }

    @Test("[RF-ALI-RESTRICAO-001] restricoes-dieta")
    func restricoesDieta() async throws {
        let m = await FoodsWorld().restrictions()
        try await gravar("restricoes-dieta") { DietView(model: m, onBack: {}, choice: .some("vegetarian")) }
    }

    @Test("[RF-ALI-RESTRICAO-002] restricoes-alergias")
    func restricoesAlergias() async throws {
        let m = await FoodsWorld().restrictions()
        try await gravar("restricoes-alergias") { AllergiesView(model: m, onBack: {}) }
    }

    @Test("[RF-ALI-RESTRICAO-002] restricoes-salvo")
    func restricoesSalvo() async throws { try await restricoes("restricoes-salvo", notice: .restrictionsSaved,
                                                                                   world: FoodsWorld(edit: { s in
            let r = s.restrictions["guilherme"] ?? .none
            s.restrictions["guilherme"] = DietaryRestrictions(diet: "vegetarian", restrictions: r.restrictions, excludedAllergens: r.excludedAllergens)
        })) }

    @Test("[RF-ALI-RESTRICAO-003] restricoes-dependente")
    func restricoesDependente() async throws { try await restricoes("restricoes-dependente", member: "lia") }

    // MARK: Alimentos

    private let arroz = "alimento-arroz-branco-cozido"
    private let paoDeQueijo = "alimento-pao-de-queijo-da-vo"

    private func lista(_ id: String, _ w: FoodsWorld, notice: FoodsNotice? = nil) async throws {
        let m = await w.list()
        let mostrar = aviso(notice)
        try await Captura.gravar(id, moldura: .destino, secao: 3) {
            let _ = mostrar()
            FoodsListView(model: m, sectionNav: Captura.abas(3), snackbar: snackbar, onOpen: { _ in }, onCreate: {}, onList: {})
        }
    }

    private func detalhe(_ id: String, _ m: FoodDetailModel, notice: FoodsNotice? = nil) async throws {
        try await gravar(id, secao: 3, notice: notice) { FoodDetailView(model: m, snackbar: snackbar, onBack: {}, onNavigate: { _ in }) }
    }

    @Test("[RF-ALI-ALIMENTO-001] alimentos-lista")
    func alimentosLista() async throws { try await lista("alimentos-lista", FoodsWorld()) }

    @Test("[RF-ALI-ALIMENTO-001] alimentos-vazio-familia")
    func alimentosVazioFamilia() async throws { try await lista("alimentos-vazio-familia", FoodsWorld(persona: .emptyFamily)) }

    @Test("[RF-ALI-ALIMENTO-003] alimentos-detalhe-base")
    func alimentosDetalheBase() async throws { try await detalhe("alimentos-detalhe-base", await FoodsWorld().detail(arroz)) }

    @Test("[RF-ALI-ALIMENTO-020] alimentos-detalhe-marca")
    func alimentosDetalheMarca() async throws { try await detalhe("alimentos-detalhe-marca", await FoodsWorld().detail("off-00078000000017")) }

    @Test("[RF-ALI-ALIMENTO-020] alimentos-detalhe-marca-familia")
    func alimentosDetalheMarcaFamilia() async throws {
        let w = FoodsWorld()
        #expect(await w.detail("off-00078000000017").addToFamily())
        let copy = try #require(await w.state().family.first { $0.name == "Honey oat granola bar" })
        try await detalhe("alimentos-detalhe-marca-familia", await w.detail(copy.foodId))
    }

    @Test("[RF-ALI-ALIMENTO-004] alimentos-adicionado")
    func alimentosAdicionado() async throws {
        let w = FoodsWorld()
        let m = await w.detail(arroz)
        // "Adicionar ao catálogo da família" goes back to the list, where the food now shows (prototype `adicionado`).
        #expect(await m.addToFamily())
        try await lista("alimentos-adicionado", w, notice: w.changes.take())
    }

    /// RF-ALI-ALIMENTO-004 C02: the family already copied the item; the add is refused and the action goes away.
    @Test("[RF-ALI-ALIMENTO-004] alimentos-ja-na-familia")
    func alimentosJaNaFamilia() async throws {
        let w = FoodsWorld(edit: { s in
            var copy = s.base.first { $0.foodId == "alimento-arroz-branco-cozido" }!
            copy.foodId = "copia-arroz"; copy.fromBaseFoodId = "alimento-arroz-branco-cozido"
            s.family.append(copy)
        })
        let m = await w.detail(arroz)
        #expect(!(await m.addToFamily()))
        let c = try #require(m.content)
        #expect(c.alreadyInFamily && !c.offersAddToFamily)
        try await detalhe("alimentos-ja-na-familia", m)
    }

    /// RF-ALI-ALIMENTO-003 C02: Lia (dependent with a linked account) reads the base item, with no action.
    @Test("[RF-ALI-ALIMENTO-003] alimentos-detalhe-dependente")
    func alimentosDetalheDependente() async throws {
        let m = await FoodsWorld(persona: .dependent).detail(arroz)
        let c = try #require(m.content)
        #expect(!c.offersAddToFamily && !c.offersMoreActions)
        try await detalhe("alimentos-detalhe-dependente", m)
    }

    @Test("[RF-ALI-ALIMENTO-003] alimentos-detalhe-familia")
    func alimentosDetalheFamilia() async throws { try await detalhe("alimentos-detalhe-familia", await FoodsWorld().detail(paoDeQueijo)) }

    @Test("[RF-ALI-RESTRICAO-005] C03 alimentos-detalhe-sem-alergenos")
    func alimentosDetalheSemAlergenos() async throws {
        // Prototype Alimentos `detalheSemAlergenos`: "Bolo de fubá da tia" registered without allergens, then opened.
        let w = FoodsWorld()
        let f = await w.form()
        f.edit { $0.name = "Bolo de fubá da tia"; $0.kcal = "340"; $0.carbsG = "52"; $0.proteinG = "5"; $0.fatG = "12" }
        #expect(await f.save() == nil)
        let id = try #require(await w.state().family.first { $0.name == "Bolo de fubá da tia" }?.foodId)
        try await detalhe("alimentos-detalhe-sem-alergenos", await w.detail(id))
    }

    @Test("[RF-ALI-ALIMENTO-006] alimentos-acoes")
    func alimentosAcoes() async throws {
        let m = await FoodsWorld().detail(paoDeQueijo)
        m.sheet = true
        try await detalhe("alimentos-acoes", m)
    }

    @Test("[RF-ALI-ALIMENTO-005] alimentos-criar")
    func alimentosCriar() async throws {
        let m = await FoodsWorld().form()
        m.edit {
            $0.name = "Bolo de fubá da tia"; $0.category = "bread-and-bakery"; $0.kcal = "340"; $0.carbsG = "52"; $0.proteinG = "5"; $0.fatG = "12"
        }
        try await gravar("alimentos-criar", secao: 3) { FoodFormView(model: m, onBack: {}) }
    }

    @Test("[RF-ALI-ALIMENTO-005] alimentos-criar-erro")
    func alimentosCriarErro() async throws {
        let m = await FoodsWorld().form()
        // Prototype Alimentos `criarErro`: the protein left blank.
        m.edit { $0.name = "Bolo de fubá da tia"; $0.category = "bread-and-bakery"; $0.kcal = "340"; $0.carbsG = "52"; $0.fatG = "12" }
        _ = await m.save()
        try await gravar("alimentos-criar-erro", secao: 3) { FoodFormView(model: m, onBack: {}) }
    }

    @Test("[RF-ALI-ALIMENTO-016] alimentos-criar-porcao")
    func alimentosCriarPorcao() async throws {
        let m = await FoodsWorld().form()
        m.edit {
            $0.perServing = true; $0.name = "Biscoito integral de aveia"; $0.barcode = "7891000100103"; $0.servingAmount = "30"
            $0.servingName = "6 biscoitos"; $0.kcal = "130"; $0.carbsG = "20"; $0.proteinG = "3"; $0.fatG = "4,2"
        }
        try await gravar("alimentos-criar-porcao", secao: 3) { FoodFormView(model: m, onBack: {}) }
    }

    // The reader opened by a recipe is this module's screen, under Receitas (RF-ALI-RECEITA-013).

    private func leitorDaReceita(_ id: String, _ prepare: (FoodBarcodeModel) async -> Void = { _ in }) async throws {
        let w = FoodsWorld()
        let m = FoodBarcodeModel(useCases: w.useCases, changes: w.changes)
        await m.load()
        await prepare(m)
        try await gravar(id, secao: 2) { FoodBarcodeView(model: m, snackbar: snackbar, onBack: {}, onReplace: { _ in }) }
    }

    @Test("[RF-ALI-RECEITA-013] receitas-ingrediente-leitor")
    func receitasIngredienteLeitor() async throws { try await leitorDaReceita("receitas-ingrediente-leitor") }

    @Test("[RF-ALI-RECEITA-013] receitas-ingrediente-digitar-codigo")
    func receitasIngredienteDigitarCodigo() async throws {
        try await leitorDaReceita("receitas-ingrediente-digitar-codigo") { $0.typeCode(); $0.setCode(unknownCode) }
    }

    @Test("[RF-ALI-RECEITA-013] receitas-ingrediente-nao-encontrado")
    func receitasIngredienteNaoEncontrado() async throws {
        try await leitorDaReceita("receitas-ingrediente-nao-encontrado") { await $0.scanned(unknownCode, format: .ean13) }
    }

    // The reader over "Escolha o ingrediente" of a composite food (RF-ALI-ALIMENTO-022).

    private func ingredienteDoComposto(_ id: String, _ prepare: (FoodPickerModel) async throws -> Void = { _ in }) async throws {
        let m = await FoodsWorld().form()
        m.edit { $0.basis = .ingredients }
        m.pickIngredient()
        try await prepare(try #require(m.picker))
        try await gravar(id, secao: 3) { FoodFormView(model: m, onBack: {}) }
    }

    private func leitorDoComposto(_ id: String, _ prepare: @escaping (FoodBarcodeModel) async -> Void = { _ in }) async throws {
        try await ingredienteDoComposto(id) { p in
            p.readBarcode()
            let reader = try #require(p.reader)
            await reader.load()
            await prepare(reader)
        }
    }

    @Test("[RF-ALI-ALIMENTO-022] alimentos-escolher-ingrediente")
    func alimentosEscolherIngrediente() async throws { try await ingredienteDoComposto("alimentos-escolher-ingrediente") }

    @Test("[RF-ALI-ALIMENTO-022] alimentos-ingrediente")
    func alimentosIngrediente() async throws {
        try await ingredienteDoComposto("alimentos-ingrediente") { p in
            p.debounce = .zero
            p.setText("Leite integral")
            await p.task?.value
            await p.choose(try #require(p.results?.value?.first { $0.name == "Leite integral" }).foodId)
            p.quantity = "50"
        }
    }

    @Test("[RF-ALI-ALIMENTO-022] alimentos-ingrediente-leitor")
    func alimentosIngredienteLeitor() async throws { try await leitorDoComposto("alimentos-ingrediente-leitor") }

    @Test("[RF-ALI-ALIMENTO-022] alimentos-ingrediente-digitar-codigo")
    func alimentosIngredienteDigitarCodigo() async throws {
        try await leitorDoComposto("alimentos-ingrediente-digitar-codigo") { $0.typeCode(); $0.setCode(unknownCode) }
    }

    @Test("[RF-ALI-ALIMENTO-022] alimentos-ingrediente-nao-encontrado")
    func alimentosIngredienteNaoEncontrado() async throws {
        try await leitorDoComposto("alimentos-ingrediente-nao-encontrado") { await $0.scanned(unknownCode, format: .ean13) }
    }

    @Test("[RF-ALI-ALIMENTO-010] alimentos-medidas")
    func alimentosMedidas() async throws {
        let m = await FoodsWorld().family(paoDeQueijo)
        m.kind = "serving"
        m.equals = "120"
        m.name = "1 porção da festa"
        try await gravar("alimentos-medidas", secao: 3) { FoodMeasuresView(model: m, snackbar: snackbar, onBack: {}) }
    }

    @Test("[RF-ALI-RESTRICAO-006] alimentos-alergenos")
    func alimentosAlergenos() async throws {
        let m = await FoodsWorld().family(paoDeQueijo)
        try await gravar("alimentos-alergenos", secao: 3) { FoodAllergensView(model: m, onBack: {}) }
    }

    @Test("[RF-ALI-ALIMENTO-007] alimentos-excluir")
    func alimentosExcluir() async throws {
        let m = await FoodsWorld().detail(paoDeQueijo)
        m.confirmDelete = true
        try await detalhe("alimentos-excluir", m)
    }
}

/// The camera after a dark moment: the flashlight stays offered (RF-ALI-DIARIO-004 C02), as the prototype shows the reader.
private struct FlashlightOfferedReader: BarcodeReader {
    let access = CameraAccess.granted
    func requestAccess() async -> CameraAccess { access }
    func viewfinder(torch: Bool, onRead: @escaping (String, BarcodeFormat) -> Void, onLowLight: @escaping (Bool) -> Void) -> AnyView {
        AnyView(Color.clear.onAppear { onLowLight(true); onLowLight(false) })
    }
}
#endif
