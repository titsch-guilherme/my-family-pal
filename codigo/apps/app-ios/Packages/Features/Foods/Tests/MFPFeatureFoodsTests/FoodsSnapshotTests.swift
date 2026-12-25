#if canImport(UIKit)
import Foundation
import MFPDesignSystem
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

    private func aviso(_ notice: FoodsNotice?) -> () -> Void {
        { if let notice { snackbar.show(MfpSnackbarMessage(noticeText(notice))) } }
    }

    // MARK: Montagem

    private func dia(_ id: String, _ m: DiaryModel, sheet: DiaryDayView.Sheet? = nil, notice: FoodsNotice? = nil) async throws {
        let mostrar = aviso(notice)
        try await Captura.gravar(id, moldura: .destino, secao: 1) {
            let _ = mostrar()
            DiaryDayView(model: m, sectionNav: Captura.abas(1), snackbar: snackbar, navigator: nil, onNavigate: { _ in }, sheet: sheet)
        }
    }

    private func adicionar(_ id: String, _ m: AddFoodModel, sheet: AddFoodView.Sheet? = nil) async throws {
        try await Captura.gravar(id, secao: 1) {
            AddFoodView(model: m, snackbar: snackbar, navigator: nil, onBack: {}, onNavigate: { _ in }, sheet: sheet)
        }
    }

    private func gravar<V: View>(_ id: String, secao: Int = 1, notice: FoodsNotice? = nil, @ViewBuilder _ tela: () -> V) async throws {
        let mostrar = aviso(notice)
        try await Captura.gravar(id, secao: secao) {
            let _ = mostrar()
            tela()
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
        let e = try requeijao(m)
        await m.startEdit(e)
        try await dia("diario-editar", m, sheet: .edit(e))
    }

    @Test("[RF-ALI-DIARIO-008] diario-removido")
    func diarioRemovido() async throws {
        let m = await FoodsWorld().diary()
        await m.remove(try requeijao(m))
        try await dia("diario-removido", m, notice: .itemRemoved)
    }

    @Test("[RF-ALI-DIARIO-006] diario-comi-planejado")
    func diarioComiPlanejado() async throws {
        let m = await FoodsWorld().diary()
        let plan = try #require(m.d.plannedMeals.first)
        await m.atePlanned(plan)
        try await dia("diario-comi-planejado", m, notice: .plannedLogged(meal: plan.meal, recipe: plan.recipeName, portion: plan.portion))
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
        _ = await m.copy(from: today.adding(days: -1), fromMeal: .breakfast, toMeal: .breakfast)
        let count = m.d.entries(of: .breakfast).count
        try await dia("diario-copiado", m, notice: .copied(count: count, meal: .breakfast))
    }

    @Test("[RF-ALI-DIARIO-002] diario-ontem")
    func diarioOntem() async throws { try await dia("diario-ontem", await FoodsWorld().diary(date: today.adding(days: -1))) }

    @Test("[RF-ALI-DIARIO-002] diario-futuro")
    func diarioFuturo() async throws { try await dia("diario-futuro", await FoodsWorld().diary(date: today.adding(days: 1))) }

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

    @Test("[RF-ALI-DIARIO-001] diario-mais-acoes")
    func diarioMaisAcoes() async throws { try await dia("diario-mais-acoes", await FoodsWorld().diary(), sheet: .more) }

    // MARK: Adicionar alimento

    @Test("[RF-ALI-DIARIO-003] adicionar-alimento-busca")
    func adicionarBusca() async throws { try await adicionar("adicionar-alimento-busca", await FoodsWorld().add(meal: .breakfast)) }

    @Test("[RF-ALI-ALIMENTO-001] adicionar-alimento-resultados")
    func adicionarResultados() async throws {
        let m = await FoodsWorld().add(meal: .breakfast)
        _ = await search(m, "iogurte")
        try await adicionar("adicionar-alimento-resultados", m)
    }

    @Test("[RF-ALI-DIARIO-009] adicionar-alimento-favoritos")
    func adicionarFavoritos() async throws {
        let m = await FoodsWorld().add(meal: .breakfast)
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
        let m = await FoodsWorld().add(meal: .breakfast)
        for n in ["Iogurte natural integral", "Granola"] { m.toggle(try quick(m, n)) }
        m.setTab(.chosen)
        try await adicionar("adicionar-alimento-escolhidos", m)
    }

    @Test("[RF-ALI-DIARIO-017] adicionar-alimento-descartar")
    func adicionarDescartar() async throws {
        let m = await FoodsWorld().add(meal: .breakfast)
        for n in ["Iogurte natural integral", "Granola"] { m.toggle(try quick(m, n)) }
        try await adicionar("adicionar-alimento-descartar", m, sheet: .discard)
    }

    @Test("[RF-ALI-DIARIO-017] adicionar-alimento-registrado")
    func adicionarRegistrado() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .breakfast)
        await m.log([try quick(m, "Maçã")])
        let notice = w.changes.take()
        try await dia("adicionar-alimento-registrado", await w.diary(), notice: notice)
    }

    @Test("[RF-ALI-DIARIO-003] adicionar-alimento-cadastrar")
    func adicionarCadastrar() async throws {
        try await adicionar("adicionar-alimento-cadastrar", await FoodsWorld().add(meal: .breakfast), sheet: .create)
    }

    @Test("[RF-ALI-ALIMENTO-001] adicionar-alimento-sem-resultado")
    func adicionarSemResultado() async throws {
        let m = await FoodsWorld().add(meal: .breakfast)
        _ = await search(m, "xyzw")
        try await adicionar("adicionar-alimento-sem-resultado", m)
    }

    @Test("[RF-ALI-DIARIO-003] adicionar-alimento-detalhe")
    func adicionarDetalhe() async throws {
        let m = await FoodsWorld().add(meal: .afternoonSnack)
        let c = try await open(m, "iogurte", "Iogurte natural integral")
        try await adicionar("adicionar-alimento-detalhe", m, sheet: .detail(c, confirm: false))
    }

    @Test("[RF-ALI-ALIMENTO-011] adicionar-alimento-liquido")
    func adicionarLiquido() async throws {
        let m = await FoodsWorld().add(meal: .afternoonSnack)
        let c = try await open(m, "suco", "Suco de laranja")
        try await adicionar("adicionar-alimento-liquido", m, sheet: .detail(c, confirm: false))
    }

    @Test("[RF-ALI-DIARIO-005] adicionar-alimento-receita")
    func adicionarReceita() async throws {
        let m = await FoodsWorld().add(meal: .afternoonSnack, recipe: "receita-frango-ao-curry-com-arroz")
        let c = try #require(m.opening)
        m.opening = nil
        try await adicionar("adicionar-alimento-receita", m, sheet: .detail(c, confirm: false))
    }

    @Test("[RF-ALI-RESTRICAO-005] adicionar-alimento-aviso")
    func adicionarAviso() async throws {
        let m = await FoodsWorld().add(meal: .breakfast)
        let c = try await open(m, "iogurte", "Iogurte natural integral")
        try await adicionar("adicionar-alimento-aviso", m, sheet: .detail(c, confirm: true))
    }

    @Test("[RF-ALI-DIARIO-004] adicionar-alimento-leitor")
    func adicionarLeitor() async throws {
        let m = await FoodsWorld().add(meal: .breakfast)
        m.openScanner()
        try await adicionar("adicionar-alimento-leitor", m)
    }

    @Test("[RF-ALI-DIARIO-004] adicionar-alimento-digitar-codigo")
    func adicionarDigitarCodigo() async throws {
        let m = await FoodsWorld().add(meal: .breakfast)
        m.typeCode()
        m.setCode(yogurtCode)
        try await adicionar("adicionar-alimento-digitar-codigo", m)
    }

    @Test("[RF-ALI-ALIMENTO-008] adicionar-alimento-nao-encontrado")
    func adicionarNaoEncontrado() async throws {
        let m = await FoodsWorld().add(meal: .breakfast)
        m.openScanner()
        await m.scanned(unknownCode, format: .ean13)
        try await adicionar("adicionar-alimento-nao-encontrado", m)
    }

    @Test("[RF-ALI-DIARIO-007] adicionar-alimento-calorias-rapidas")
    func adicionarCaloriasRapidas() async throws {
        try await adicionar("adicionar-alimento-calorias-rapidas", await FoodsWorld().add(meal: .breakfast), sheet: .quick)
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
        try await gravar("meta-nutricional-gramas") { TargetsEditView(model: m, onBack: {}) }
    }

    @Test("[RF-ALI-MACRO-009] meta-nutricional-percentual")
    func metaPercentual() async throws {
        let m = await FoodsWorld().targets()
        try await gravar("meta-nutricional-percentual") { TargetsEditView(model: m, onBack: {}, percent: true) }
    }

    /// RF-ALI-MACRO-010 e -012 adiados (DEC-070): a tela da meta, como no web.
    @Test("[RF-ALI-MACRO-003] meta-nutricional-sugerida")
    func metaSugerida() async throws { try await metas("meta-nutricional-sugerida", FoodsWorld()) }

    @Test("[RF-ALI-MACRO-003] meta-nutricional-antiga")
    func metaAntiga() async throws { try await metas("meta-nutricional-antiga", FoodsWorld()) }

    @Test("[RF-ALI-MACRO-002] meta-nutricional-dependente")
    func metaDependente() async throws { try await metas("meta-nutricional-dependente", FoodsWorld(), member: "lia") }

    @Test("[RF-ALI-MACRO-003] meta-nutricional-outro-adulto")
    func metaOutroAdulto() async throws { try await metas("meta-nutricional-outro-adulto", FoodsWorld(), member: "marina") }

    @Test("[RF-ALI-MACRO-008] meta-nutricional-historico")
    func metaHistorico() async throws {
        let m = await FoodsWorld().targets()
        try await gravar("meta-nutricional-historico") { TargetsHistoryView(model: m, onBack: {}) }
    }

    @Test("[RF-ALI-MACRO-005] meta-nutricional-remover")
    func metaRemover() async throws { try await metas("meta-nutricional-remover", FoodsWorld(), remove: true) }

    // MARK: Restrições

    private func restricoes(_ id: String, member: String? = nil, notice: FoodsNotice? = nil) async throws {
        let m = await FoodsWorld().restrictions(member: member)
        try await gravar(id, notice: notice) { RestrictionsView(model: m, snackbar: snackbar, onBack: {}, onNavigate: { _ in }) }
    }

    @Test("[RF-ALI-RESTRICAO-001] restricoes-ver")
    func restricoesVer() async throws { try await restricoes("restricoes-ver") }

    @Test("[RF-ALI-RESTRICAO-001] restricoes-dieta")
    func restricoesDieta() async throws {
        let m = await FoodsWorld().restrictions()
        try await gravar("restricoes-dieta") { DietView(model: m, onBack: {}) }
    }

    @Test("[RF-ALI-RESTRICAO-002] restricoes-alergias")
    func restricoesAlergias() async throws {
        let m = await FoodsWorld().restrictions()
        try await gravar("restricoes-alergias") { AllergiesView(model: m, onBack: {}) }
    }

    @Test("[RF-ALI-RESTRICAO-002] restricoes-salvo")
    func restricoesSalvo() async throws { try await restricoes("restricoes-salvo", notice: .restrictionsSaved) }

    @Test("[RF-ALI-RESTRICAO-003] restricoes-dependente")
    func restricoesDependente() async throws { try await restricoes("restricoes-dependente", member: "lia") }

    // MARK: Alimentos

    private let arroz = "alimento-arroz-branco-cozido"
    private let paoDeQueijo = "alimento-pao-de-queijo-da-vo"

    private func lista(_ id: String, _ w: FoodsWorld) async throws {
        let m = await w.list()
        try await Captura.gravar(id, moldura: .destino, secao: 3) {
            FoodsListView(model: m, sectionNav: Captura.abas(3), snackbar: snackbar, onOpen: { _ in }, onCreate: {})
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

    @Test("[RF-ALI-ALIMENTO-004] alimentos-adicionado")
    func alimentosAdicionado() async throws {
        let w = FoodsWorld()
        let m = await w.detail(arroz)
        _ = await m.addToFamily()
        try await detalhe("alimentos-adicionado", m, notice: w.changes.take())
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
            $0.name = "Bolo de fubá da tia"; $0.kcal = "340"; $0.carbsG = "52"; $0.proteinG = "5"; $0.fatG = "12"
        }
        try await gravar("alimentos-criar", secao: 3) { FoodFormView(model: m, onBack: {}) }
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

    @Test("[RF-ALI-ALIMENTO-010] alimentos-medidas")
    func alimentosMedidas() async throws {
        let m = await FoodsWorld().family(paoDeQueijo)
        m.kind = "custom"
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
#endif
