import Foundation
import MFPContracts
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// Carne moída refogada: five ingredients of 613.19 g and 865 kcal, without the number of servings.
@MainActor func fillPot(_ m: FoodFormModel) async throws {
    m.edit { $0.name = "Carne moída refogada"; $0.category = "beef"; $0.basis = .ingredients; $0.servingName = "1 porção"; $0.menuGroups = [.lunchAndDinner] }
    for (food, quantity) in [("Carne moída", "1"), ("Cebola", "1"), ("Sal", "2"), ("Pimenta-do-reino", "1"), ("Páprica", "1")] {
        m.pickIngredient()
        let p = try #require(m.picker)
        p.debounce = .zero
        p.setText(food)
        await p.task?.value
        await p.choose(try #require(p.results?.value?.first { $0.name == food }).foodId)
        p.quantity = quantity
        p.add()
    }
}

/// "Rende (porções)" of a composite food (RF-ALI-ALIMENTO-021, RN-ALI-ALIMENTO-023).
@MainActor @Suite struct RfAliAlimento021Tests {
    private func pot(_ w: FoodsWorld, servings: String? = nil) async throws -> FoodFormModel {
        let m = await w.form()
        try await fillPot(m)
        if let servings { m.edit { $0.servings = servings } }
        return m
    }
    private func saved(_ w: FoodsWorld) async -> FakeFood? { await w.state().family.first { $0.name == "Carne moída refogada" } }

    @Test("[RF-ALI-ALIMENTO-021] C01 Panela dividida em porções - 1 porção tem 122,64 g e 173 kcal e vira a medida padrão")
    func c01() async throws {
        let w = FoodsWorld()
        let m = try await pot(w, servings: "5")
        let whole = CompositeRules.serving(m.content!.form.ingredients), one = CompositeRules.serving(m.content!.form.ingredients, servings: 5)
        #expect(whole.amount == 613.19 && Fmt.num(whole.values.kcal, 0) == "865")
        #expect(one.amount == 122.64 && Fmt.num(one.values.kcal, 0) == "173")
        #expect(T.foodsCompositeServingsHelp("613,19 g", "5", "122,64 g") == "Cada porção é a soma dos ingredientes (613,19 g) dividida por 5: 122,64 g.")
        #expect(await m.save() == nil)
        let food = try #require(await saved(w))
        #expect(food.composition?.servings == 5)
        #expect(food.measures.first?.name == "porção" && food.measures.first?.baseAmount == 122.64)
    }

    @Test("[RF-ALI-ALIMENTO-021] C02 Registrar uma porção no diário - a busca traz a porção, e não a panela")
    func c02() async throws {
        let w = FoodsWorld()
        _ = await (try pot(w, servings: "5")).save()
        let hit = try #require(try await w.useCases.search(try await w.useCases.context(), text: "Carne moída ref", category: nil).items.first)
        #expect(hit.baseAmount == 122.64 && hit.defaultMeasure == "porção")
        #expect(Fmt.num(hit.perDefault.kcal, 0) == "173")
    }

    @Test("[RF-ALI-ALIMENTO-021] C03 Uma porção quando nada é informado")
    func c03() async throws {
        let w = FoodsWorld()
        let m = try await pot(w)
        #expect(m.content?.form.servings == "1")
        #expect(await m.save() == nil)
        let c = try #require(await saved(w)?.composition)
        #expect(c.servings == 1 && c.servingAmount == 613.19)
    }

    @Test("[RF-ALI-ALIMENTO-021] C04 Mudar as porções de um alimento que já existe - o diário fica como estava")
    func c04() async throws {
        let w = FoodsWorld()
        _ = await (try pot(w)).save()
        let before = try #require(await saved(w)), diary = await w.state().entries
        let m = await w.form(before.foodId)
        #expect(m.content?.form.servings == "1")
        m.edit { $0.servings = "5" }
        #expect(await m.save() == nil)
        let after = try #require(await saved(w))
        #expect(after.foodId == before.foodId && after.composition?.servings == 5)
        #expect(after.measures.first?.baseAmount == 122.64)
        // Per 100 g the food is the same.
        #expect(after.per100 == before.per100)
        #expect(await w.state().entries == diary)
        #expect(await w.form(before.foodId).content?.form.servings == "5")
    }

    @Test("[RF-ALI-ALIMENTO-021] C05 Número de porções inválido - 0, 51, 2,5 ou vazio", arguments: ["0", "51", "2,5", "2.5", "-1", "", " ", "x", "٣"])
    func c05(wrong: String) async throws {
        let w = FoodsWorld()
        let m = try await pot(w, servings: wrong)
        #expect(m.content?.shownErrors.isEmpty == true)
        #expect(await m.save() == .servings)
        #expect(m.content?.shownErrors == [.servings: .servings])
        #expect(T.recipesServingsInvalid == "Informe de 1 a 50 porções.")
        #expect(await saved(w) == nil)
        m.edit { $0.servings = " 50 " }
        #expect(m.content?.shownErrors.isEmpty == true)
    }

    @Test("[RF-ALI-ALIMENTO-021] C01 as porções vão no comando, também quando é uma")
    func body() throws {
        let create = CreateCompositeFoodBody(familyId: "F", name: "A", servingName: "1 porção", servings: 1, ingredients: [], category: nil, menuMeals: nil, locale: nil)
        #expect(String(decoding: try JSONEncoder().encode(create), as: UTF8.self).contains("\"servings\":1"))
        let update = UpdateCompositeFoodBody(familyId: "F", foodId: "A", name: "A", servingName: "1 porção", servings: 5, ingredients: [], category: nil, locale: nil)
        #expect(String(decoding: try JSONEncoder().encode(update), as: UTF8.self).contains("\"servings\":5"))
    }

    @Test("[RF-ALI-ALIMENTO-021] a medida conhecida vai para o plural a partir de 2, e a expressão inventada pela família fica (DIV-2032)")
    func measuresInThePlural() {
        T.portuguese = true
        #expect(DiaryFmt.quantityText(2, "colher de chá") == "2 colheres de chá")
        #expect(DiaryFmt.quantityText(3, "tablespoon") == "3 colheres de sopa")
        #expect(DiaryFmt.quantityText(1.5, "cup") == "1,5 xícara")
        #expect(DiaryFmt.quantityText(2, "pote da vó") == "2 pote da vó")
    }

    @Test("[RF-ALI-ALIMENTO-010] o plural das medidas do Diário nos dois idiomas (DIV-2033)")
    func measuresInBothLanguages() {
        T.portuguese = true
        #expect(DiaryFmt.quantityText(2, "fluid-ounce") == "2 onças fluidas")
        #expect(DiaryFmt.quantityText(2, "slice") == "2 fatias")
        #expect(DiaryFmt.quantityText(2, "un") == "2 un")
        T.portuguese = false
        defer { T.portuguese = true }
        #expect(DiaryFmt.quantityText(2, "fluid-ounce") == "2 fluid ounces")
        #expect(DiaryFmt.quantityText(2, "large") == "2 large")
        #expect(DiaryFmt.quantityText(1.5, "tablespoon") == "1.5 tablespoons")
    }
}
