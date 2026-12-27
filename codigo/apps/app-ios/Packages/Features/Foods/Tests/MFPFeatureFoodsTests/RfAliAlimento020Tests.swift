import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// RF-ALI-ALIMENTO-020: branded products of Open Food Facts (prototypes Alimentos and AdicionarAlimento `detalheMarca`).
/// C04 to C07 are of the service: the order of the search, the code in both sources, the name and what stays out of the load.
@MainActor @Suite struct RfAliAlimento020Tests {
    private let bar = "off-00078000000017"
    private let off = "Fonte: Open Food Facts (ODbL)."

    @Test("[RF-ALI-ALIMENTO-020] C01 Fonte do produto no detalhe")
    func c01() async throws {
        let w = FoodsWorld()
        let food = try #require(await w.detail(bar).content?.food)
        #expect(food.name == "Honey oat granola bar" && food.brand == "Green Field" && food.barcode == "0078000000017")
        #expect(food.defaultMeasure?.baseAmount == 40 && food.per100.kcal == 450)
        #expect(sourceLine(food) == off)
        let rice = try #require(await w.detail("alimento-arroz-branco-cozido").content?.food)
        #expect(sourceLine(rice)?.contains("USDA FoodData Central") == true)
    }

    @Test("[RF-ALI-ALIMENTO-020] C01 a fonte diz quando a equipe conferiu")
    func verified() async throws {
        let w = FoodsWorld { s in for i in s.extra.indices { s.extra[i].verified = true } }
        #expect(sourceLine(try #require(await w.detail(bar).content?.food)) == "Fonte: Open Food Facts (ODbL), conferido pela equipe.")
    }

    @Test("[RF-ALI-ALIMENTO-020] C02 A cópia da família mantém a fonte")
    func c02() async throws {
        let w = FoodsWorld()
        #expect(await w.detail(bar).addToFamily())
        let copy = try #require(await w.state().family.first { $0.name == "Honey oat granola bar" })
        let c = try #require(await w.detail(copy.foodId).content)
        #expect(c.family && sourceLine(c.food) == off)
    }

    @Test("[RF-ALI-ALIMENTO-020] C03 Alérgenos que a fonte não informa, mesmo quando ela conhece a dieta")
    func c03() async throws {
        let id = bar
        let w = FoodsWorld { s in for i in s.extra.indices where s.extra[i].foodId == id { s.extra[i].notForDiets = ["vegan"] } }
        let c = try #require(await w.detail(bar).content)
        #expect(c.allergensMissing)
        #expect(foodDietBadge(c.food) == nil)
        #expect(T.nutritionAllergensMissing == "Alérgenos não informados")
    }
}
