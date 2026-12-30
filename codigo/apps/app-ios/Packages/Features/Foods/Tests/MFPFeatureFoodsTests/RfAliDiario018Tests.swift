import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// Ver no diário os ingredientes de cada prato.
@MainActor @Suite struct RfAliDiario018Tests {
    private func ingredient(_ name: String, _ kcal: Double, amount: Double = 10, flexible: Bool = false) -> DishIngredient {
        DishIngredient(foodId: name, name: name, flexible: flexible, recipeAmount: 10, amount: amount, recipeValues: Macros(kcal, 0, 0, 0))
    }
    private func names(_ all: [DishIngredient]) -> [[String]] {
        let (list, shown) = Dish.listed(all)
        return [list.prefix(shown).map(\.name), list.dropFirst(shown).map(\.name)]
    }

    @Test("[RF-ALI-DIARIO-018] C01 Receita registrada mostra os ingredientes, com o total no prato") func c01() async throws {
        let m = await FoodsWorld().diary()
        let lunch = try #require(m.d.entries.first { $0.entryId == "registro-005" })
        #expect(DiaryFmt.kcal(lunch.values.kcal) == "620")
        #expect(ingredientLines(lunch)?.first == ["Peito de frango 125 g 206 kcal", "Arroz branco cru 46 g 167 kcal", "Creme de leite 50 g 100 kcal", "Leite de coco 50 mL 95 kcal"])
    }

    @Test("[RF-ALI-DIARIO-018] C02 Muitos ingredientes: \"Mais 3 ingredientes\" mostra o resto") func c02() async throws {
        let m = await FoodsWorld().diary()
        let lunch = try #require(m.d.entries.first { $0.entryId == "registro-005" })
        #expect(DiaryFmt.entryIngredients(lunch)?.more == "Mais 3 ingredientes")
        #expect(DiaryFmt.entryIngredients(lunch)?.less == "Mostrar menos")
        #expect(ingredientLines(lunch)?.rest == ["Azeite 3 g 29 kcal", "Cebola 44 g 18 kcal", "Curry em pó 1,5 g 5 kcal"])
    }

    @Test("[RF-ALI-DIARIO-018] C02 os flexíveis ficam sempre entre os 4 mostrados, e o que foi tirado não aparece") func c02Flexible() {
        let dish = [ingredient("a", 50), ingredient("b", 40), ingredient("c", 30), ingredient("d", 20), ingredient("flexível", 5, flexible: true), ingredient("tirado", 90, amount: 0)]
        #expect(names(dish) == [["a", "b", "c", "flexível"], ["d"]])
        #expect(names(Array(dish.prefix(4))) == [["a", "b", "c", "d"], []])
        // With more flexible ones than places, they all show.
        let flexible = ["v", "w", "x", "y", "z"].enumerated().map { ingredient($0.element, Double(9 - $0.offset), flexible: true) }
        #expect(names([ingredient("a", 50)] + flexible) == [["v", "w", "x", "y", "z"], ["a"]])
    }

    @Test("[RF-ALI-DIARIO-018] C03 Alimento composto: os três ingredientes com a quantidade de cada um") func c03() async throws {
        let w = FoodsWorld()
        let id = try await w.coffeeWithMilk()
        let m = await w.diary()
        try await w.useCases.log(try #require(m.day).context, member: "guilherme", date: today, meal: .afternoonSnack, items: [.food(foodId: id, quantity: 1)])
        await m.load()
        let coffee = try #require(m.d.entries.first { $0.name == "Café com leite da casa" })
        #expect(DiaryFmt.kcal(coffee.values.kcal) == "73")
        #expect(ingredientLines(coffee)?.first == ["Açúcar 10 g 39 kcal", "Leite integral 50 mL 31 kcal", "Café coado 150 mL 3 kcal"])
        #expect(ingredientLines(coffee)?.rest == [])
    }

    @Test("[RF-ALI-DIARIO-018] C04 Alimento simples: só o alimento, como antes") func c04() async throws {
        let m = await FoodsWorld().diary()
        let breakfast = m.d.entries(of: .breakfast)
        #expect(!breakfast.isEmpty && breakfast.allSatisfy { DiaryFmt.entryIngredients($0) == nil })
    }

    @Test("[RF-ALI-DIARIO-018] C06 Registro de antes da mudança: só a porção, sem lista") func c06() async throws {
        let w = FoodsWorld(edit: { s in for i in s.entries.indices { s.entries[i].entry.ingredients = nil } })
        let m = await w.diary()
        let lunch = try #require(m.d.entries.first { $0.entryId == "registro-005" })
        #expect(DiaryFmt.entryIngredients(lunch) == nil)
        #expect(DiaryFmt.entryMeta(lunch) == "1 porção · do cardápio")
        // Its quantity still changes, by the entry's own values.
        #expect(EntryEdit(lunch, food: nil, measureId: "", quantity: "2").values.kcal == lunch.values.kcal * 2)
    }

    @Test("[RF-ALI-DIARIO-018] C07 desfazer a remoção traz o prato como estava, sem o que foi tirado") func c07() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let before = try #require(m.d.entries.first { $0.entryId == "registro-005" })
        #expect(await m.saveEdit(before, meal: before.meal, measureId: nil, quantity: 1, ingredientAmounts: [.init(foodId: Curry.cream, amount: 0)]))
        let lunch = try #require(m.d.entries.first { $0.entryId == "registro-005" })
        #expect(FoodsUseCases.relogItem(lunch) == .recipe(recipeId: Curry.recipe, quantity: 1, ingredientAmounts: [.init(foodId: Curry.cream, amount: 0)]))
        var undo: (() -> Void)?
        m.onNotice = { _, again in if let again { undo = again } }
        await m.remove(lunch)
        #expect(m.d.entries(of: .lunch).allSatisfy { $0.name != lunch.name })
        let again = try #require(undo)
        again()
        for _ in 0..<100 where !m.d.entries(of: .lunch).contains(where: { $0.name == lunch.name }) { try await Task.sleep(for: .milliseconds(20)) }
        let back = try #require(m.d.entries(of: .lunch).first { $0.name == lunch.name })
        #expect(DiaryFmt.kcal(back.values.kcal) == "520")
        #expect(ingredientLines(back).map { !($0.first + $0.rest).joined().contains("Creme de leite") } == true)
    }

    @Test("[RF-ALI-DIARIO-018] C07 a receita não tem mais o ingrediente mudado: o prato volta como a receita está") func c07RecipeChanged() async throws {
        let w = FoodsWorld()
        // An ingredient that the recipe had when the lunch was logged.
        await w.gateway.update { s in
            let i = s.entries.firstIndex { $0.entry.entryId == "registro-005" }!
            s.entries[i].entry.ingredients?.append(DishIngredient(foodId: "alimento-gengibre", name: "Gengibre", recipeAmount: 5, amount: 0, recipeValues: Macros(4, 0, 1, 0)))
        }
        let m = await w.diary()
        let lunch = try #require(m.d.entries.first { $0.entryId == "registro-005" })
        var undo: (() -> Void)?
        m.onNotice = { _, again in if let again { undo = again } }
        await m.remove(lunch)
        let again = try #require(undo)
        again()
        for _ in 0..<100 where !m.d.entries(of: .lunch).contains(where: { $0.name == lunch.name }) { try await Task.sleep(for: .milliseconds(20)) }
        #expect(m.d.entries(of: .lunch).first { $0.name == lunch.name }?.ingredients?.count == 7)
        #expect(m.error == nil)
    }
}
