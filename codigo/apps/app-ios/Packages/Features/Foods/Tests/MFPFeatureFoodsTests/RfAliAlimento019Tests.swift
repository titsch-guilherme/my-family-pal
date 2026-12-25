import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliAlimento019Tests {
    private let bread = "alimento-pao-de-queijo-da-vo", rice = "alimento-arroz-branco-cozido"

    private func menuMeals(_ w: FoodsWorld, _ id: String) async -> FamilyFoodModel {
        let m = FamilyFoodModel(foodId: id, baseAllowed: true, useCases: w.useCases, changes: w.changes)
        await m.load()
        return m
    }

    @Test("[RF-ALI-ALIMENTO-019] C01 Marcar as refeições de um alimento da família - mostra Café da manhã e Lanches")
    func c01() async throws {
        let w = FoodsWorld { $0.menuMeals = [:] }
        #expect(await w.detail(bread).content?.food.menuGroups == [])
        let m = await menuMeals(w, bread)
        m.groups = [.breakfast, .snacks]
        await m.saveMenuMeals()
        #expect(m.saved && w.changes.notice == .menuMealsSaved)
        #expect(await w.state().menuMeals[bread] == [.breakfast, .afternoonSnack, .lateSnack])
        #expect(await w.detail(bread).content?.food.menuGroups == [.breakfast, .snacks])
    }

    @Test("[RF-ALI-ALIMENTO-019] C01 desmarcar tudo tira o alimento do cardápio gerado")
    func clears() async throws {
        let w = FoodsWorld()
        let m = await menuMeals(w, bread)
        #expect(m.groups == [.breakfast, .snacks])
        m.groups = []
        await m.saveMenuMeals()
        #expect(await w.state().menuMeals[bread] == [])
    }

    @Test("[RF-ALI-ALIMENTO-019] C02 Marcar um alimento do catálogo base - continua no catálogo base, sem cópia")
    func c02() async throws {
        let w = FoodsWorld()
        let before = await w.state().family.count
        let m = await menuMeals(w, rice)
        m.groups = [.lunchAndDinner]
        await m.saveMenuMeals()
        #expect(await w.state().menuMeals[rice] == [.lunch, .dinner])
        #expect(await w.state().family.count == before)
        #expect(await w.detail(rice).content?.family == false)
    }

    @Test("[RF-ALI-ALIMENTO-019] RN-ALI-ALIMENTO-021 item base já copiado é marcado na cópia da família")
    func copied() async throws {
        let rice = rice
        let w = FoodsWorld { s in
            var copy = s.base.first { $0.foodId == rice }!
            copy.foodId = "alimento-arroz-da-familia"
            copy.fromBaseFoodId = rice
            s.family.append(copy)
        }
        let m = await menuMeals(w, rice)
        m.groups = [.snacks]
        await m.saveMenuMeals()
        #expect(m.error?.code == "already-in-family" && !m.saved)
        #expect(await w.state().menuMeals[rice] == nil)
    }
}
