import Foundation
import MFPContracts
import MFPNavigation
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-ALIMENTO-019 in the menu: a food the family marked for a meal shows with its default measure as a serving.
@MainActor @Suite struct RfAliAlimento019MenuTests {
    private let day = MenuDay(2026, 12, 9)

    private func withFoodBreakfast() async -> MenuWorld {
        let w = MenuWorld(), day = day
        await w.edit { state in
            let i = state.menus[week]!.meals.firstIndex { $0.date == day && $0.meal == .breakfast }!
            state.menus[week]!.meals[i].recipeId = fakeMenuFood.recipeId
            state.menus[week]!.meals[i].recipeName = fakeMenuFood.name
            state.menus[week]!.meals[i].perServing.kcal = 90
            state.menus[week]!.meals[i].serving = FoodServing(1, "cup")
        }
        return w
    }

    @Test("[RF-ALI-ALIMENTO-019] C03 O cardápio usa o alimento nas refeições marcadas - na semana, com a medida padrão por porção")
    func c03() async throws {
        let w = await withFoodBreakfast()
        let meals = await w.menu(week)?.meals.filter { $0.date == day } ?? []
        let food = try #require(meals.first { $0.meal == .breakfast })
        #expect(MFmt.perServing(food) == "1 xícara por porção · 90 kcal")
        #expect(MFmt.perServing(try #require(meals.first { $0.meal == .lunch })).hasSuffix("kcal por porção"))
        #expect(MFmt.foodPortion(FoodServing(100, "gram"), units: .international) == "100 g")
        #expect(MFmt.foodPortion(FoodServing(2, "fatia da casa")) == "2 fatia da casa")
    }

    @Test("[RF-ALI-ALIMENTO-019] C03 trocar o alimento por uma receita tira a medida dele")
    func swaps() async throws {
        let m = await withFoodBreakfast().adjust(day, .breakfast)
        #expect(MFmt.perServing(try #require(m.content?.shown)) == "1 xícara por porção · 90 kcal")
        await m.choose("Omelete de legumes")
        if m.confirm != nil { _ = await m.confirmPick() }
        let shown = try #require(m.content?.shown)
        #expect(shown.recipeName == "Omelete de legumes" && shown.serving == nil)
    }

    @Test("[RF-ALI-ALIMENTO-019] C05 Alimento com restrição de um membro - o mesmo aviso de uma receita")
    func c05() async throws {
        let s = try #require(await withFoodBreakfast().adjust(day, .breakfast).content)
        let conflicts = MenuRules.conflicts(s.info, s.restrictions, restrictionOf: MFmt.restrictionFor)
        #expect(conflictTexts(conflicts, s.context) == ["Contém leite: atenção à intolerância à lactose de Guilherme"])
    }

    @Test("[RF-ALI-ALIMENTO-019] C03 a medida vem do serviço só quando o item é um alimento")
    func reads() throws {
        let json = #"{"menuId":"m","weekStart":"2026-12-07","status":"draft","meals":[{"date":"2026-12-09","meal":"breakfast","recipeId":"f","recipeName":"Leite","itemKind":"food","servings":[],"perServing":{"kcal":90,"proteinG":1,"carbsG":1,"fatG":1},"serving":{"quantity":1,"measureId":"cup","measureName":"cup","baseAmount":240,"baseUnit":"mL"}},{"date":"2026-12-09","meal":"lunch","recipeId":"r","recipeName":"Omelete","servings":[],"perServing":{"kcal":90,"proteinG":1,"carbsG":1,"fatG":1}}]}"#
        let dto = try JSONDecoder().decode(WeeklyMenuDTO.self, from: Data(json.utf8))
        #expect(HTTPMenuGateway.menu(dto)?.meals.map(\.serving) == [FoodServing(1, "cup"), nil])
    }

    @Test("[RF-ALI-ALIMENTO-019] C03 a medida da porção vai para o plural, também a inventada pela família quando é uma palavra (DIV-2034, DIV-2035)")
    func portionsInThePlural() {
        T.portuguese = true
        let text = { (m: String) in MFmt.foodPortion(FoodServing(2, m)) }
        #expect(["slice", "tablespoon", "fluid-ounce", "serving", "colher de chá", "pote da vó", "escumadeira"].map(text)
            == ["2 fatias", "2 colheres de sopa", "2 onças fluidas", "2 porções", "2 colheres de chá", "2 pote da vó", "2 escumadeiras"])
        T.portuguese = false
        defer { T.portuguese = true }
        #expect(["slice", "fluid-ounce", "large"].map(text) == ["2 slices", "2 fluid ounces", "2 large"])
    }
}
