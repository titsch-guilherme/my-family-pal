#if canImport(UIKit)
import Foundation
import MFPDesignSystem
import SnapshotTesting
import SwiftUI
import Testing
import UIKit
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

/// Testes de captura nativos de Receitas no iOS (ADR-0044): cada estado do `roteiro-de-captura.json` do módulo 02
/// (plataforma `ios`) com o gateway em memória semeado como o protótipo Receitas (Guilherme, Marina e Lia), nos tamanhos
/// compact, medium, expanded e large, claro e escuro. Grava `ios-<id>-<tamanho>[-escuro].png` em `MFP_SNAPSHOTS_DIR`.
/// Rodam no simulador: `scripts/snapshots.sh` com `MFP_SNAPSHOT_PACKAGES=Recipes`.
@MainActor @Suite(.serialized) struct RecipesSnapshotTests {
    private let snackbar = MfpSnackbarCenter()

    private func lista(_ id: String, _ m: RecipesListModel, notice: RecipesNotice? = nil) async throws {
        try await Captura.gravar(id, moldura: .destino, secao: 2) {
            let _ = { if let notice { snackbar.show(MfpSnackbarMessage(noticeText(notice))) } }()
            // Each render shows the notice again: without the Snackbar's slide, so the capture never takes it halfway.
            RecipesListView(model: m, sectionNav: Captura.abas(2), snackbar: snackbar, onOpen: { _ in }, onOpenApp: { _ in }, onCreate: {}, onList: {})
                .transaction { $0.disablesAnimations = true }
        }
    }

    private func detalhe(_ id: String, _ m: RecipeDetailModel, sizes: [Captura.Tamanho] = Captura.Tamanho.allCases) async throws {
        try await Captura.gravar(id, secao: 2, tamanhos: sizes) { RecipeDetailView(model: m, snackbar: snackbar, onBack: {}, onEdit: {}, onLog: {}) }
    }

    private func formulario(_ id: String, _ m: RecipeFormModel) async throws {
        try await Captura.gravar(id, secao: 2) { RecipeFormView(model: m, snackbar: snackbar, onBack: {}, onCreated: { _ in }, onCreateFood: {}, onReadBarcode: {}) }
    }

    @Test("[RF-ALI-RECEITA-001] receitas-lista")
    func receitasLista() async throws { try await lista("receitas-lista", await RecipesWorld().list()) }

    @Test("[RF-ALI-RECEITA-001] receitas-vazio")
    func receitasVazio() async throws { try await lista("receitas-vazio", await RecipesWorld(.emptyFamily).list()) }

    @Test("[RF-ALI-RECEITA-010] receitas-do-app")
    func receitasDoApp() async throws {
        let m = await RecipesWorld().list()
        m.toggleApp()
        await m.searchTask?.value
        try await lista("receitas-do-app", m)
    }

    @Test("[RF-ALI-RECEITA-010] receitas-do-app-detalhe")
    func receitasDoAppDetalhe() async throws {
        let m = await RecipesWorld().app(RecipesWorld.beans)
        try await Captura.gravar("receitas-do-app-detalhe", secao: 2) { AppRecipeView(model: m, snackbar: snackbar, onBack: {}, onOpenFamily: { _ in }) }
    }

    @Test("[RF-ALI-RECEITA-002] receitas-detalhe")
    func receitasDetalhe() async throws { try await detalhe("receitas-detalhe", await RecipesWorld().detail()) }

    @Test("[RF-ALI-RECEITA-004] receitas-acoes")
    func receitasAcoes() async throws {
        let m = await RecipesWorld().detail()
        m.sheet = true
        try await detalhe("receitas-acoes", m)
    }

    /// The same sheet, as the example of the module 00 (its capture suite runs only this one from here), in the sizes
    /// where it comes from the bottom: in a wide window the iPad shows the system's form sheet (Sheet, design system),
    /// which a picture drawn inside the app does not have.
    @Test("[RF-APP-TELA-002] tela-folha")
    func telaFolha() async throws {
        let m = await RecipesWorld().detail()
        m.sheet = true
        try await detalhe("tela-folha", m, sizes: [.compact, .medium])
    }

    @Test("[RF-ALI-RECEITA-003] receitas-criar")
    func receitasCriar() async throws { try await formulario("receitas-criar", await RecipesWorld().form()) }

    @Test("[RF-ALI-RECEITA-013] receitas-escolher-ingrediente")
    func receitasEscolherIngrediente() async throws {
        let m = await RecipesWorld().form()
        m.openSearch()
        try await formulario("receitas-escolher-ingrediente", m)
    }

    @Test("[RF-ALI-RECEITA-008] receitas-ingrediente")
    func receitasIngrediente() async throws {
        let m = await RecipesWorld().form()
        m.openSearch()
        await m.search("coco")
        if let f = m.foods?.value?.first(where: { $0.name == "Leite de coco" }) { await m.chooseFood(f.foodId) }
        // As the prototype and the web route: "Quanto?" filled with 200 (DEC-331).
        m.quantity?.text = "200"
        try await formulario("receitas-ingrediente", m)
    }

    /// The open list of measures, which the prototype does not draw: evidence of the scenario only.
    @Test("[RF-ALI-RECEITA-008] receitas-ingrediente-medidas")
    func receitasIngredienteMedidas() async throws {
        let m = await RecipesWorld().form()
        m.openSearch()
        await m.search("aveia")
        let oats = try #require(m.foods?.value?.first { $0.name == "Aveia em flocos" })
        await m.chooseFood(oats.foodId)
        m.choosingMeasure = true
        try await formulario("receitas-ingrediente-medidas", m)
    }

    @Test("[RF-ALI-RECEITA-012] receitas-ingrediente-flexivel")
    func receitasIngredienteFlexivel() async throws {
        let m = await RecipesWorld().form()
        m.openSearch()
        await m.search("arroz")
        if let f = m.foods?.value?.first(where: { $0.name == "Arroz branco cru" }) { await m.chooseFood(f.foodId) }
        m.quantity?.text = "1"
        m.quantity?.flexible = true
        try await formulario("receitas-ingrediente-flexivel", m)
    }

    @Test("[RF-ALI-RECEITA-012] receitas-detalhe-flexivel")
    func receitasDetalheFlexivel() async throws { try await detalhe("receitas-detalhe-flexivel", await RecipesWorld(.flexible).detail()) }

    @Test("[RF-ALI-RECEITA-004] receitas-editar")
    func receitasEditar() async throws { try await formulario("receitas-editar", await RecipesWorld().form(RecipesWorld.curry)) }

    @Test("[RF-ALI-RECEITA-005] receitas-excluir")
    func receitasExcluir() async throws {
        let m = await RecipesWorld().detail()
        m.confirmDelete = true
        try await detalhe("receitas-excluir", m)
    }

    @Test("[RF-ALI-RECEITA-005] receitas-excluida")
    func receitasExcluida() async throws {
        let w = RecipesWorld()
        _ = await w.detail().delete()
        try await lista("receitas-excluida", await w.list(), notice: .deleted)
    }
}
#endif
