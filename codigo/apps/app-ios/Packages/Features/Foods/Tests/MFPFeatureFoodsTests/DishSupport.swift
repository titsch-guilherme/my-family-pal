import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

// What the tests of the ingredients of a dish share (RF-ALI-DIARIO-018, -019).

enum Curry {
    static let recipe = "receita-frango-ao-curry-com-arroz"
    static let rice = "alimento-arroz-branco-cru", chicken = "alimento-peito-de-frango", cream = "alimento-creme-de-leite", coconut = "alimento-leite-de-coco"
    static let oil = "alimento-azeite", onion = "alimento-cebola", spice = "alimento-curry-em-po"
}

extension Dish {
    func amount(_ foodId: String) -> Double? { ingredients.first { $0.foodId == foodId }?.amount }
    subscript(_ foodId: String) -> DishIngredient { ingredients.first { $0.foodId == foodId }! }
}

/// "Arroz branco cru 46 g 167 kcal", one text per line of the dish's list: the ones shown at first, and the rest.
func ingredientLines(_ entry: DiaryEntry?) -> (first: [String], rest: [String])? {
    guard let i = entry.flatMap(DiaryFmt.entryIngredients) else { return nil }
    let lines = i.items.map { "\($0.name) \($0.amount) \($0.kcal)" }
    return (Array(lines.prefix(i.shown)), Array(lines.dropFirst(i.shown)))
}

@MainActor extension FoodsWorld {
    /// The diary with only the breakfast, and the sheet of the planned lunch: 80 g of rice for Guilherme.
    static func beforeLunch() async throws -> (w: FoodsWorld, diary: DiaryModel, log: PlannedLog) {
        let w = FoodsWorld(edit: { $0.beforeLunch() })
        let m = await w.diary()
        let day = try #require(m.day)
        let plan = try #require(DiaryFmt.offered(day, m.d, .lunch))
        return (w, m, PlannedLog(diary: m, meal: .lunch, plans: [plan]))
    }

    /// 150 mL of coffee, 50 mL of milk and 10 g of sugar.
    func coffeeWithMilk() async throws -> String {
        let ctx = try #require(await diary().day).context
        var ingredients: [FoodIngredient] = []
        for (id, measure, amount) in [("alimento-cafe-coado", "milliliter", 150.0), ("alimento-leite-integral", "milliliter", 50), ("alimento-acucar", "gram", 10)] {
            let food = try await useCases.food(ctx, id)
            ingredients.append(FoodIngredient(foodId: id, measureId: measure, name: food.name, measureName: measure, quantity: amount,
                                              values: FoodRules.scale(food.per100, amount), baseAmount: amount, liquid: food.liquid))
        }
        return try await gateway.createCompositeFood(familyId: ctx.familyId, input: CompositeFoodInput(name: "Café com leite da casa", servingName: "1 xícara",
                                                                                                      servings: 1, ingredients: ingredients))
    }

    func entry(_ id: String) async -> DiaryEntry? { await state().entries.first { $0.entry.entryId == id }?.entry }
}

@MainActor extension PlannedLog {
    /// What the bars, the boxes and the fields do with the first line.
    func change(_ foodId: String, _ amount: Double) throws {
        lines[0].dish = try #require(dish(lines[0])?.with([IngredientAmount(foodId: foodId, amount: amount)]))
    }
    var kcal: String { DiaryFmt.kcal(lineKcal(lines[0])) }
    var remaining: String? { dayTotals.flatMap { DiaryFmt.summaryNumbers(diary.day?.diary.value?.targets, $0).remaining.map(DiaryFmt.kcal) } }
    func bar(_ foodId: String) throws -> IngredientBarTexts {
        let dish = try #require(dish(lines[0]))
        return IngredientBarTexts(dish[foodId], portion: dish.portion, planned: planned(lines[0]))
    }
    var othersNote: String? { dish(lines[0]).flatMap { DiaryFmt.ingredientChanges($0.ingredients.filter { !$0.flexible }) } }
}
