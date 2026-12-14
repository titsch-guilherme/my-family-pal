import Foundation
import Testing
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

/// RF-ALI-RECEITA-006: values per serving come from the ingredients.
@MainActor @Suite struct RfAliReceita006Tests {
    nonisolated static let testFood = FoodDetail(foodId: "alimento-teste", family: false, name: "Alimento de teste", liquid: false, per100: Macros(100, 10, 10, 2),
                                     measures: [], verified: true)

    @Test("[RF-ALI-RECEITA-006] C01 Cálculo - 400 g de um alimento de 100 kcal por 100 g em 4 porções dá 100 kcal por porção")
    func rfAliReceita006C01() async throws {
        let food = Self.testFood
        let (base, values) = RecipeRules.ingredientValues(food, Measure("gram", kind: "custom", name: "gram", baseAmount: 1), quantity: 400)
        #expect(base == 400)
        #expect(RecipeRules.perServing([RecipeIngredient(foodId: food.foodId, name: food.name, quantity: 400, values: values)], servings: 4).kcal == 100)

        let m = await RecipesWorld(edit: { $0.foods.append(RfAliReceita006Tests.testFood) }).form()
        m.change { $0.servings = "4" }
        await m.addIngredient("teste", "Alimento de teste", "400")
        let i = try #require(m.current?.form.ingredients.first)
        #expect("\(RFmt.kcal(i.values.kcal)) kcal" == "400 kcal")
        #expect(RFmt.kcal(RecipeRules.perServing(m.current!.form.ingredients, servings: 4).kcal) == "100")
        #expect(T.recipesCalculated == "calculado dos ingredientes")
    }

    @Test("[RF-ALI-RECEITA-006] C02 Sem digitação manual - o formulário não tem campo de calorias ou macros")
    func rfAliReceita006C02() {
        // Name, servings, preparation time and the method: the only typed fields; no field for calories or macros.
        let typed = Mirror(reflecting: RecipeForm()).children.filter { $0.value is String }.compactMap(\.label)
        #expect(typed.sorted() == ["instructions", "name", "prepMinutes", "servings"])
    }
}
