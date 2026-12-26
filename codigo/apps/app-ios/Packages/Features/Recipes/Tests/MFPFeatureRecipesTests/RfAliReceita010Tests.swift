import Foundation
import MFPContracts
import MFPNetworking
import MFPTesting
import Testing
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

/// RF-ALI-RECEITA-010: the recipes of the app (prototype Receitas, states `catalogoBase` and `detalheBase`).
@MainActor @Suite struct RfAliReceita010Tests {
    @Test("[RF-ALI-RECEITA-010] C01 Ver as receitas do app - rendimento, calorias por porção, refeições, macros e o filtro da refeição")
    func c01() async throws {
        let m = await RecipesWorld().list()
        await m.openApp()
        #expect(m.appNames == ["Arroz branco soltinho", "Cuscuz de milho com manteiga", "Feijão caseiro", "Peito de frango grelhado"])
        let beans = try #require(m.state.value?.appItems.first { $0.id == RecipesWorld.beans })
        #expect(summaryNote(beans.recipe) == "7 porções · 195 kcal por porção")
        #expect(mealsAndMacros(beans.recipe) == "Para Almoço e jantar · P 11 g · C 32 g · G 3 g")
        // The one the family has says so (RN-ALI-RECEITA-012).
        #expect(m.state.value?.appItems.filter { $0.familyRecipeId != nil }.map(\.recipe.name) == ["Arroz branco soltinho"])
        m.setFilter(.group(.breakfast))
        #expect(m.appNames == ["Cuscuz de milho com manteiga"])
        #expect(m.shownFromApp && m.shownFilter == .group(.breakfast))
    }

    @Test("[RF-ALI-RECEITA-010] C01 \"Todas\" e \"Favoritas\" voltam às receitas da família; a busca vale nas do app")
    func familyChips() async {
        let m = await RecipesWorld().list()
        await m.openApp()
        await m.type("FEIJAO")
        #expect(m.appNames == ["Feijão caseiro"])
        m.setFilter(nil)
        await m.searchTask?.value
        #expect(!m.shownFromApp && m.names.isEmpty, "the search typed holds for the family's recipes too")
        await m.type("")
        #expect(m.names.contains("Feijoada"))
        await m.openApp()
        #expect(m.appNames.count == 4)
        m.setFilter(.favorites)
        #expect(!m.shownFromApp && m.shownFilter == .favorites)
        await m.openApp()
        #expect(m.shownFromApp && m.shownFilter == nil)
    }

    @Test("[RF-ALI-RECEITA-010] C01 a família sem receitas chega às do app pela tela vazia")
    func emptyFamily() async {
        let m = await RecipesWorld(.emptyFamily).list()
        #expect(m.state.value?.emptyFamily == true)
        await m.openApp()
        #expect(m.state.value?.emptyFamily == false)
        #expect(m.appNames.contains("Feijão caseiro"))
    }

    @Test("[RF-ALI-RECEITA-010] C01 sem conexão, a lista do app oferece tentar de novo")
    func retries() async {
        let w = RecipesWorld()
        let m = await w.list()
        await w.gateway.edit { $0.failWith = RecipesError(.network) }
        await m.openApp()
        #expect(m.state.value?.appResults == .failed(RecipesError(.network)))
        await w.gateway.edit { $0.failWith = nil }
        await m.retryApp()
        #expect(m.appNames.count == 4)
    }

    @Test("[RF-ALI-RECEITA-010] C02 Ver uma receita do app - ingredientes e valores por porção, sem preparo")
    func c02() async throws {
        let r = try #require(await RecipesWorld().app(RecipesWorld.beans).content?.app.recipe)
        #expect(RFmt.kcal(r.perServing.kcal) == "195")
        #expect(T.recipesYieldsShort(String(r.servings)) == "rende 7")
        #expect(detailFacts(r) == "7 porções · Para Almoço e jantar")
        let first = try #require(r.ingredients.first)
        #expect("\(first.name) \(RFmt.ingredientMeta(first)) \(RFmt.kcal(first.values.kcal)) kcal" == "Feijão-carioca cru 360 g 1.180 kcal")
        #expect(r.instructions == nil)
    }

    @Test("[RF-ALI-RECEITA-010] C03 Adicionar à família - vira receita da família e a do app mostra Na família")
    func c03() async throws {
        let w = RecipesWorld()
        let list = await w.list()
        await list.openApp()
        let m = await w.app(RecipesWorld.beans)
        #expect(await m.add() == .addedToFamily)
        #expect(noticeText(.addedToFamily) == "Adicionada à família")
        let copy = try #require(m.content?.app.familyRecipeId)
        #expect(await w.recipe(copy)?.name == "Feijão caseiro")
        await list.load()
        #expect(list.state.value?.appItems.first { $0.id == RecipesWorld.beans }?.familyRecipeId == copy)
        #expect(list.state.value?.all.contains { $0.recipeId == copy } == true)
        // Deleted from the family, it can be added again.
        #expect(await w.detail(copy).delete())
        await m.load()
        #expect(m.content?.app.familyRecipeId == nil)
    }

    @Test("[RF-ALI-RECEITA-010] C03 \"Ver na família\" logo depois de adicionar espera a leitura ter a cópia")
    func viewRightAfterAdding() async throws {
        let w = RecipesWorld()
        let m = await w.app(RecipesWorld.beans)
        #expect(await m.add() == .addedToFamily)
        let copy = try #require(m.content?.app.familyRecipeId)
        let made = try #require(await w.recipe(copy))
        await w.gateway.edit { $0.recipes.removeAll { $0.recipeId == copy } }
        let detail = RecipeDetailModel(recipeId: copy, useCases: w.useCases, changes: w.changes)
        detail.createdDelays = [.milliseconds(50), .milliseconds(50), .milliseconds(200)]
        let loading = Task { await detail.load() }
        try await Task.sleep(for: .milliseconds(20))
        #expect(detail.state == .loading)
        await w.gateway.edit { $0.recipes.append(made) }
        await loading.value
        #expect(detail.content?.recipe.name == "Feijão caseiro")
    }

    @Test("[RF-ALI-RECEITA-010] C03 sair da receita do app durante a leitura e voltar lê de novo (DIV-1306)")
    func leftWhileReading() async throws {
        let w = RecipesWorld()
        let m = await w.app(RecipesWorld.beans)
        w.changes.changed()
        let loading = Task { await m.load() }
        loading.cancel()
        await loading.value
        let copy = try await w.gateway.addAppRecipeToFamily(familyId: FakeRecipesState.family, baseRecipeId: RecipesWorld.beans)
        await m.load()
        #expect(m.content?.app.familyRecipeId == copy)
    }

    @Test("[RF-ALI-RECEITA-010] C03 outro adulto adicionou antes - a tela mostra que a família já tem")
    func alreadyAdded() async throws {
        let w = RecipesWorld()
        let m = await w.app(RecipesWorld.beans)
        let copy = try await w.gateway.addAppRecipeToFamily(familyId: FakeRecipesState.family, baseRecipeId: RecipesWorld.beans)
        #expect(await m.add() == .addedToFamily)
        #expect(m.error == nil && m.content?.app.familyRecipeId == copy)
    }

    @Test("[RF-ALI-RECEITA-010] C03 a dependente vê a receita do app, mas não a adiciona")
    func dependent() async {
        let w = RecipesWorld(.dependent)
        let m = await w.app(RecipesWorld.beans)
        #expect(m.content?.context.canEdit == false)
        #expect(await m.add() == nil)
        #expect(await w.state().recipes.contains { $0.name == "Feijão caseiro" } == false)
    }

    @Test("[RF-ALI-RECEITA-010] C04 A cópia é da família - mudar a receita da família não muda a do app")
    func c04() async throws {
        let w = RecipesWorld()
        let m = await w.app(RecipesWorld.beans)
        _ = await m.add()
        let id = try #require(m.content?.app.familyRecipeId)
        await w.gateway.edit { s in
            let i = s.recipes.firstIndex { $0.recipeId == id }!
            s.recipes[i].servings = 10
        }
        #expect(await w.app(RecipesWorld.beans).content?.app.recipe.servings == 7)
    }

    @Test("[RF-ALI-RECEITA-010] a receita que o app retirou diz que não foi encontrada")
    func missing() async {
        let m = await RecipesWorld().app("nao-existe")
        #expect(m.state == .failed(RecipesError(.notFound, "base-recipe-not-found")))
    }

    @Test("[RF-ALI-RECEITA-010] C03 o serviço recebe o idioma do app, para os nomes da cópia")
    func locale() async throws {
        let transport = StubTransport(body: Data(#"{"result":{"recipeId":"R1"},"items":[],"nextCursor":null}"#.utf8))
        let gateway = HTTPRecipesGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: transport), locale: "pt-BR")
        #expect(try await gateway.searchAppRecipes(familyId: "F1", text: "arroz").isEmpty)
        #expect(try await gateway.addAppRecipeToFamily(familyId: "F1", baseRecipeId: "receita-x") == "R1")
        let search = try #require(transport.requests.first?.url?.absoluteString)
        #expect(search.contains("/queries/SearchBaseRecipes") && search.contains("text=arroz") && search.contains("locale=pt-BR"))
        let add = try #require(transport.requests.last)
        #expect(add.url?.path.hasSuffix("/commands/AddRecipeToFamily") == true)
        #expect(try JSONDecoder().decode(AddRecipeToFamilyBody.self, from: add.httpBody ?? Data()) == AddRecipeToFamilyBody(familyId: "F1", baseRecipeId: "receita-x", locale: "pt-BR"))
    }
}
