import Foundation
@testable import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

/// RF-APP-DADOS-001 in Receitas (RN-APP-DADOS-007): the first load draws the skeleton of the screen's own content. Mocked
/// layer: the SwiftUI screens and the models over the in-memory service, read with ViewInspector, on the Mac (DEC-291).
@MainActor @Suite(.serialized) struct RfAppDados001Tests {
    init() { T.portuguese = true }

    private func list(_ model: RecipesListModel) -> RecipesListView {
        RecipesListView(model: model, sectionNav: nil, snackbar: MfpSnackbarCenter(), onOpen: { _ in }, onOpenApp: { _ in }, onCreate: {})
    }

    private func firstLoad(_ view: some View) throws -> MfpFirstLoad<RecipesSkeleton> {
        try view.inspect().find(MfpFirstLoad<RecipesSkeleton>.self).actualView()
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: Receitas mostra a busca e o esqueleto dos cartões")
    func listSkeleton() throws {
        let w = RecipesWorld()
        let screen = list(RecipesListModel(useCases: w.useCases, changes: w.changes))
        let first = try firstLoad(screen)
        #expect(first.loading)
        #expect(first.delay == mfpSkeletonDelay, "it waits 300 ms before it shows")
        #expect(first.skeleton.shape == .cards)
        #expect(first.skeleton.label == "Carregando Receitas…")
        _ = try screen.inspect().find(MfpSearchField.self)
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: o esqueleto sai quando as receitas chegam")
    func listLeaves() async throws {
        let model = await RecipesWorld().list()
        #expect(throws: (any Error).self) { try firstLoad(list(model)) }
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: o que se digita durante a carga vale na primeira lista")
    func typedWhileLoading() async {
        let w = RecipesWorld()
        let model = RecipesListModel(useCases: w.useCases, changes: w.changes)
        model.setText("omelete")
        #expect(model.shownText == "omelete")
        await model.load()
        #expect(model.shownText == "omelete")
        #expect(model.names == ["Omelete de legumes"])
    }

    @Test("[RF-APP-DADOS-001] C01 Abrir com o que está guardado: a busca fica na tela enquanto o que mudou é lido de novo")
    func reloadKeepsSearch() async throws {
        let w = RecipesWorld()
        let model = await w.list()
        await model.type("omelete")
        #expect(model.names == ["Omelete de legumes"])
        await w.gateway.setTypedSearchHangs(true)
        w.changes.changed()
        let load = Task { await model.load() }
        while await !w.gateway.searchWaiting { await Task.yield() }
        #expect(model.names == ["Omelete de legumes"])
        #expect(throws: (any Error).self) { try firstLoad(list(model)) }
        load.cancel()
        await load.value
        await w.gateway.setTypedSearchHangs(false)
        await w.gateway.edit { $0.failWith = RecipesError(.network) }
        await model.load()
        #expect(model.names == ["Omelete de legumes"], "a read that fails keeps the list")
        // The change was not read yet: opening the screen again reads it, with no new change.
        await w.gateway.edit {
            $0.failWith = nil
            $0.recipes.removeAll { $0.recipeId == "receita-omelete-de-legumes" }
        }
        await model.load()
        #expect(model.names.isEmpty)
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: sair durante a primeira busca não deixa o esqueleto para sempre")
    func leftWhileLoading() async {
        let w = RecipesWorld()
        await w.gateway.setTypedSearchHangs(true)
        let model = RecipesListModel(useCases: w.useCases, changes: w.changes)
        model.setText("omelete")
        let load = Task { await model.load() }
        while await !w.gateway.searchWaiting { await Task.yield() }
        load.cancel()
        await load.value
        #expect(model.current?.results == .loading)
        await w.gateway.setTypedSearchHangs(false)
        await model.load()
        #expect(model.names == ["Omelete de legumes"])
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: a receita tem o esqueleto dela")
    func detailSkeleton() throws {
        let w = RecipesWorld()
        let model = RecipeDetailModel(recipeId: RecipesWorld.curry, useCases: w.useCases, changes: w.changes)
        let view = RecipeDetailView(model: model, snackbar: MfpSnackbarCenter(), onBack: {}, onEdit: {}, onLog: nil)
        #expect(try firstLoad(view).skeleton.shape == .item)
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: um só rótulo do VoiceOver para o esqueleto")
    func oneLabel() throws {
        let node = try RecipesSkeleton(shape: .cards, label: "Carregando Receitas…").inspect().find(viewWithAccessibilityLabel: "Carregando Receitas…")
        #expect(try node.accessibilityIdentifier() == "mfp-skeleton-shine")
    }

    @Test("[RF-APP-DADOS-001] C03 Primeira vez com movimento reduzido: o esqueleto fica parado")
    func pinnedStandsStill() throws {
        let list = MfpSkeletonList(label: "Carregando", leading: false, chip: false, motion: .of(reduceMotion: true))
        _ = try list.inspect().find(viewWithAccessibilityIdentifier: "mfp-skeleton-still")
    }
}
