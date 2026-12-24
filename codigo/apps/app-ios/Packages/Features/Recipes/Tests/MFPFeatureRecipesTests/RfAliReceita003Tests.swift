import Foundation
import Testing
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

/// RF-ALI-RECEITA-003: create a recipe (prototype Receitas, states `criar` and `ingrediente`).
@MainActor @Suite struct RfAliReceita003Tests {
    @Test("[RF-ALI-RECEITA-003] C01 Receita válida - é criada com as refeições marcadas e os valores por porção calculados")
    func rfAliReceita003C01() async throws {
        let w = RecipesWorld()
        let m = await w.form()
        m.change { $0.name = "Mingau de aveia" }
        m.toggleGroup(.breakfast)
        m.toggleGroup(.snacks)
        m.change { $0.servings = "2" }
        await m.addIngredient("aveia", "Aveia em flocos", "80")
        let i = try #require(m.current?.form.ingredients.first)
        #expect(i.name == "Aveia em flocos")
        #expect("\(RFmt.kcal(i.values.kcal)) kcal" == "311 kcal")
        #expect(RFmt.kcal(RecipeRules.perServing(m.current!.form.ingredients, servings: 2).kcal) == "156")
        let id = try #require(await m.save())
        let saved = try #require(await w.recipe(id))
        #expect(saved.name == "Mingau de aveia")
        #expect(saved.meals == [.breakfast, .afternoonSnack, .lateSnack])
        #expect(saved.perServing.kcal == 155.6)
        #expect(w.changes.take() == .saved)
    }

    @Test("[RF-ALI-RECEITA-003] C01 Receita válida - o detalhe aberto ao salvar espera a leitura ter a receita (DIV-1165)")
    func rfAliReceita003C01Late() async throws {
        let w = RecipesWorld()
        let m = await w.form()
        m.change { $0.name = "Mingau de aveia"; $0.servings = "2" }
        m.toggleGroup(.breakfast)
        await m.addIngredient("aveia", "Aveia em flocos", "80")
        let id = try #require(await m.save())
        let made = try #require(await w.recipe(id))
        await w.gateway.edit { $0.recipes.removeAll { $0.recipeId == id } }
        let detail = RecipeDetailModel(recipeId: id, useCases: w.useCases, changes: w.changes)
        detail.createdDelays = [.milliseconds(50), .milliseconds(50), .milliseconds(200)]
        let loading = Task { await detail.load() }
        try await Task.sleep(for: .milliseconds(20))
        #expect(detail.state == .loading)
        await w.gateway.edit { $0.recipes.append(made) }
        await loading.value
        #expect(detail.content?.recipe.name == "Mingau de aveia")
    }

    @Test("[RF-ALI-RECEITA-003] C01 Receita válida - sair do detalhe durante a espera e voltar lê a receita (DIV-1306)")
    func rfAliReceita003C01LeftWhileWaiting() async throws {
        let w = RecipesWorld()
        let m = await w.form()
        m.change { $0.name = "Mingau de aveia"; $0.servings = "2" }
        m.toggleGroup(.breakfast)
        await m.addIngredient("aveia", "Aveia em flocos", "80")
        let id = try #require(await m.save())
        let made = try #require(await w.recipe(id))
        await w.gateway.edit { $0.recipes.removeAll { $0.recipeId == id } }
        let detail = RecipeDetailModel(recipeId: id, useCases: w.useCases, changes: w.changes)
        detail.createdDelays = [.seconds(30)]
        let loading = Task { await detail.load() }
        try await Task.sleep(for: .milliseconds(50))
        loading.cancel()
        await loading.value
        #expect(detail.state == .loading)
        await w.gateway.edit { $0.recipes.append(made) }
        await detail.load()
        #expect(detail.content?.recipe.name == "Mingau de aveia")
    }

    @Test("[RF-ALI-RECEITA-003] C01 Receita válida - uma receita que não foi criada agora diz logo que não está mais na família")
    func rfAliReceita003C01Gone() async {
        let m = await RecipesWorld().detail("receita-que-saiu")
        guard case .failed(let e) = m.state else { Issue.record("expected a failure"); return }
        #expect(e.code == "recipe-not-found")
    }

    @Test("[RF-ALI-RECEITA-003] C02 Sem ingredientes - o app recusa e pede ao menos um ingrediente")
    func rfAliReceita003C02() async {
        let w = RecipesWorld()
        let m = await w.form()
        m.change { $0.name = "Mingau"; $0.servings = "2" }
        m.toggleGroup(.breakfast)
        #expect(await m.save() == nil)
        #expect(m.showErrors && m.current?.errors == [.ingredients])
        #expect(fieldText(.ingredients) == "Adicione ao menos um ingrediente.")
        #expect(await w.state().recipes.count == 4)
    }

    @Test("[RF-ALI-RECEITA-003] C03 Sem refeição marcada - o app pede ao menos uma refeição")
    func rfAliReceita003C03() async {
        let w = RecipesWorld()
        let m = await w.form()
        m.change { $0.name = "Mingau"; $0.servings = "2" }
        await m.addIngredient("aveia", "Aveia em flocos", "80")
        #expect(await m.save() == nil)
        #expect(m.current?.errors == [.meals])
        #expect(fieldText(.meals) == "Marque ao menos uma refeição")
        #expect(await w.state().recipes.count == 4)
    }

    @Test("[RF-ALI-RECEITA-003] C05 Ingrediente inexistente - o app oferece Cadastrar alimento sem perder a receita em edição")
    func rfAliReceita003C05() async {
        let w = RecipesWorld()
        let m = await w.form()
        m.change { $0.name = "Bolo da vó" }
        m.openSearch()
        await m.search("farinha de mandioca")
        #expect(m.foods == .ready([]))
        #expect(T.addFoodNothingFound("farinha de mandioca") == "Nada encontrado para “farinha de mandioca”")
        #expect(T.foodsCreateFood == "Cadastrar alimento")
        m.createFood()
        // Back from registering the food, the form has the recipe being written.
        let back = await w.form()
        #expect(back.current?.form.name == "Bolo da vó")
    }

    @Test("[RF-ALI-RECEITA-003] C05 Ingrediente inexistente - o alimento cadastrado volta como o ingrediente a medir (DIV-1167)")
    func rfAliReceita003C05Back() async throws {
        let w = RecipesWorld()
        let m = await w.form()
        m.change { $0.name = "Bolo da vó" }
        m.createFood()
        let food = try #require(await w.state().foods.first)
        w.changes.createdFood = food.foodId
        let back = await w.form()
        #expect(back.step == .quantity(foodId: food.foodId, editing: nil))
        #expect(back.quantity?.food.foodId == food.foodId)
        #expect(back.current?.form.name == "Bolo da vó")
        #expect(w.changes.createdFood == nil)
    }

    @Test("[RF-ALI-RECEITA-003] C06 Sem permissão - Nova receita não é oferecido ao dependente")
    func rfAliReceita003C06() async {
        let w = RecipesWorld(.dependent)
        let list = await w.list()
        #expect(list.names.contains("Frango ao curry com arroz"))
        #expect(list.state.value?.context.canEdit == false)
        let form = await w.form()
        #expect(form.current?.context.canEdit == false)
        #expect(T.foodsErrorAdultRequired == "Só um adulto da família pode mudar o catálogo.")
    }
}
