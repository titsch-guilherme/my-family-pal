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
