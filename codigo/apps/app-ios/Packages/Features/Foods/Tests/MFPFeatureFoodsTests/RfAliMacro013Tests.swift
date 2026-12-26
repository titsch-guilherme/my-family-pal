import Foundation
import MFPContracts
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// RF-ALI-MACRO-013: the foods of the day to day, which the menu takes off the target (prototype MetaNutricional `diaADia`).
@MainActor @Suite struct RfAliMacro013Tests {
    private func add(_ m: TargetsModel, _ food: String, _ quantity: String) async throws {
        m.pickDailyFood()
        let p = try #require(m.picker)
        p.debounce = .zero
        p.setText(food)
        await p.task?.value
        await p.choose(try #require(p.results?.value?.first { $0.name == food }).foodId)
        p.quantity = quantity
        await m.setDaily(try #require(p.ingredient))
    }

    @Test("[RF-ALI-MACRO-013] C01 Marcar um alimento do dia a dia - a meta mostra 2 alimentos e 191 kcal por dia")
    func c01() async throws {
        let m = await FoodsWorld().targets()
        let items = try #require(m.current?.data.dailyFoods)
        #expect(dailyFoodsMeta(items) == "2 alimentos · 191 kcal por dia")
        #expect(items.map(dailyFoodMeta) == ["1 xícara (210 g) · 73 kcal · alimento composto", "30 g · 118 kcal"])
        try await add(m, "Maçã", "1")
        #expect(m.picker == nil)
        #expect(m.current?.data.dailyFoods.map(\.food.name) == ["Café com leite", "Whey protein", "Maçã"])
    }

    @Test("[RF-ALI-MACRO-013] C01 o mesmo alimento de novo troca a quantidade, e a recusa fica no seletor")
    func again() async throws {
        let m = await FoodsWorld().targets()
        try await add(m, "Maçã", "1")
        try await add(m, "Maçã", "2")
        #expect(m.current?.data.dailyFoods.filter { $0.food.name == "Maçã" }.map(\.food.quantity) == [2])
        let full = FoodsWorld { s in
            let whey = s.dailyFoods["guilherme"]![1].food
            s.dailyFoods["guilherme"] = (0..<20).map { i in
                DailyFood(food: FoodIngredient(foodId: "f-\(i)", measureId: whey.measureId, name: "Alimento \(i)", measureName: whey.measureName, quantity: 30,
                                               values: whey.values, baseAmount: 30), composite: false)
            }
        }
        let refused = await full.targets()
        try await add(refused, "Maçã", "1")
        #expect(refused.picker != nil)
        #expect(refused.error.map(commandErrorText) == "A lista aceita até 20 alimentos.")
    }

    @Test("[RF-ALI-MACRO-013] C03 Membro sem meta - não há alimentos do dia a dia")
    func c03() async throws {
        let m = await FoodsWorld().targets(member: "lia")
        #expect(m.current?.data.targets == nil)
        #expect(m.current?.data.dailyFoods.isEmpty == true)
        #expect(dailyFoodsMeta([]) == nil)
    }

    @Test("[RF-ALI-MACRO-013] C04 Tirar um alimento")
    func c04() async throws {
        let m = await FoodsWorld().targets()
        await m.removeDaily(try #require(m.current?.data.dailyFoods.first { $0.food.name == "Whey protein" }))
        #expect(m.current?.data.dailyFoods.map(\.food.name) == ["Café com leite"])
        #expect(m.current.flatMap { dailyFoodsMeta($0.data.dailyFoods) } == "1 alimento · 73 kcal por dia")
    }

    @Test("[RF-ALI-MACRO-013] C04 tirar envia a quantidade nula que o contrato pede")
    func nullAmount() throws {
        let body = try JSONEncoder().encode(SetDailyFoodBody(familyId: "F", memberId: "M", foodId: "A", amount: nil))
        #expect(String(decoding: body, as: UTF8.self).contains("\"amount\":null"))
    }
}
