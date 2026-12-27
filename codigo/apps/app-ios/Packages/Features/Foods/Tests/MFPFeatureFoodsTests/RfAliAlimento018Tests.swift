import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliAlimento018Tests {
    /// "Adicionar ingrediente" up to the ingredient on the form.
    private func add(_ m: FoodFormModel, _ food: String, _ quantity: String) async throws {
        m.pickIngredient()
        let p = try #require(m.picker)
        p.debounce = .zero
        p.setText(food)
        await p.task?.value
        let hit = try #require(p.results?.value?.first { $0.name == food })
        await p.choose(hit.foodId)
        p.quantity = quantity
        p.add()
    }

    /// Café com leite, 1 xícara: 150 mL of coffee, 50 mL of milk and 10 g of sugar.
    private func latte(_ m: FoodFormModel) async throws {
        m.edit { $0.name = "Café com leite"; $0.basis = .ingredients; $0.servingName = "1 xícara" }
        try await add(m, "Café coado", "150")
        try await add(m, "Leite integral", "50")
        try await add(m, "Açúcar", "10")
    }

    private func createLatte(_ w: FoodsWorld) async throws -> String {
        let m = await w.form()
        try await latte(m)
        _ = await m.save()
        return try #require(await w.state().family.first { $0.name == "Café com leite" }).foodId
    }

    @Test("[RF-ALI-ALIMENTO-018] C01 Valores pelos ingredientes - 1 xícara tem 210 g e 73 kcal e vira a medida padrão")
    func c01() async throws {
        let w = FoodsWorld()
        let m = await w.form()
        try await latte(m)
        let serving = CompositeRules.serving(m.content!.form.ingredients)
        #expect(serving.amount == 210)
        #expect(Fmt.num(serving.values.kcal, 0) == "73")
        #expect(m.content!.form.ingredients.map { Fmt.num($0.values.kcal, 0) } == ["3", "31", "39"])
        #expect(await m.save() == nil)
        #expect(m.saved && w.changes.notice == .saved)
        let food = try #require(await w.state().family.first { $0.name == "Café com leite" })
        #expect(food.composition?.servingName == "1 xícara")
        #expect(food.composition?.ingredients.map(\.measureId) == ["milliliter", "milliliter", "gram"])
        let detail = try #require(await w.detail(food.foodId).content?.food)
        #expect(detail.defaultMeasure?.baseAmount == 210)
        #expect(detail.defaultMeasure?.name == "xícara")
    }

    @Test("[RF-ALI-ALIMENTO-018] C02 Aparece na busca do diário - com a medida da porção")
    func c02() async throws {
        let w = FoodsWorld()
        let id = try await createLatte(w)
        let c = try await w.useCases.context()
        let hit = try #require(try await w.useCases.search(c, text: "café com", category: nil).items.first)
        #expect(hit.foodId == id && hit.source == .family)
        #expect(hit.baseAmount == 210 && hit.defaultMeasure == "xícara")
        #expect(Fmt.num(hit.perDefault.kcal, 0) == "73")
    }

    @Test("[RF-ALI-ALIMENTO-018] C03 Entra no cardápio no café da manhã e nos lanches - marcado já no cadastro")
    func c03() async throws {
        let w = FoodsWorld()
        let m = await w.form()
        try await latte(m)
        m.edit { $0.menuGroups = [.snacks, .breakfast] }
        _ = await m.save()
        let food = try #require(await w.state().family.first { $0.name == "Café com leite" })
        #expect(await w.state().menuMeals[food.foodId] == [.breakfast, .afternoonSnack, .lateSnack])
    }

    @Test("[RF-ALI-ALIMENTO-018] C04 Entra no cardápio como alimento do dia a dia - marcado na meta com 1 xícara")
    func c04() async throws {
        let w = FoodsWorld { $0.dailyFoods = [:] }
        let id = try await createLatte(w)
        let m = await w.targets()
        m.pickDailyFood()
        let p = try #require(m.picker)
        p.debounce = .zero
        p.setText("Café com leite")
        await p.task?.value
        await p.choose(id)
        p.quantity = "1"
        await m.setDaily(try #require(p.ingredient))
        let items = try #require(m.current?.data.dailyFoods)
        #expect(items.map(\.food.foodId) == [id])
        #expect(items.map(dailyFoodMeta) == ["1 xícara (210 g) · 73 kcal · alimento composto"])
    }

    @Test("[RF-ALI-ALIMENTO-018] C06 Sem ingredientes - Salvar fica desativado")
    func c06() async throws {
        let w = FoodsWorld()
        let m = await w.form()
        m.edit { $0.name = "Café"; $0.basis = .ingredients }
        #expect(m.content?.canSave == false)
        try await add(m, "Açúcar", "10")
        #expect(m.content?.canSave == true)
        #expect(await m.save() == .servingName)
        #expect(m.content?.shownErrors == [.servingName: .servingName])
        m.removeIngredient(m.content!.form.ingredients[0])
        #expect(m.content?.canSave == false)
        #expect(await w.state().family.contains { $0.name == "Café" } == false)
    }

    @Test("[RF-ALI-ALIMENTO-018] RN-ALI-ALIMENTO-020 o mesmo alimento não entra duas vezes, e a quantidade é maior que zero")
    func refusals() async throws {
        let w = FoodsWorld()
        let m = await w.form()
        m.edit { $0.basis = .ingredients }
        try await add(m, "Açúcar", "10")
        try await add(m, "Açúcar", "5")
        let p = try #require(m.picker)
        #expect(p.duplicate)
        #expect(m.content?.form.ingredients.count == 1)
        p.back()
        #expect(p.food == nil && m.picker != nil)
        p.back()
        #expect(m.picker == nil)
        try await add(m, "Leite integral", "0")
        #expect(m.picker?.quantityInvalid == true)
        m.picker?.quantity = "2,5"
        #expect(m.picker?.ingredient?.baseAmount == 2.5)
        m.picker?.add()
        #expect(m.content?.form.ingredients.count == 2)
    }

    @Test("[RF-ALI-ALIMENTO-018] RN-ALI-ALIMENTO-020 editar pelos ingredientes, com os alérgenos deles e sem ele mesmo na busca")
    func edits() async throws {
        let w = FoodsWorld()
        let id = try await createLatte(w)
        let m = await w.form(id)
        #expect(m.content?.form.composite == true)
        #expect(m.content?.form.servingName == "1 xícara")
        m.pickIngredient()
        let p = try #require(m.picker)
        p.debounce = .zero
        p.setText("Café com leite")
        await p.task?.value
        #expect(p.results?.value?.isEmpty == true)
        p.back()
        m.removeIngredient(m.content!.form.ingredients[2])
        #expect(await m.save() == nil)
        let food = try #require(await family(w, id))
        #expect(food.composition?.servingAmount == 200)
        #expect(food.measures.first?.baseAmount == 200)
        #expect(food.allergens == ["milk"])
    }

    @Test("[RF-ALI-ALIMENTO-018] RN-ALI-ALIMENTO-020 um ingrediente em uso não é excluído, e diz onde está")
    func inUse() async throws {
        let bread = "alimento-pao-de-queijo-da-vo"
        let w = FoodsWorld { $0.recipesUsing = [:] }
        let m = await w.form()
        m.edit { $0.name = "Lanche da vó"; $0.basis = .ingredients; $0.servingName = "1 porção" }
        try await add(m, "Pão de queijo da vó", "1")
        _ = await m.save()
        let d = await w.detail(bread)
        #expect(await d.delete() == false)
        #expect(commandErrorText(try #require(d.error)) == "Este alimento é ingrediente de “Lanche da vó”. Tire-o de lá antes de excluir.")
        #expect(await family(w, bread) != nil)
    }
}
