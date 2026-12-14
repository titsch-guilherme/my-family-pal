import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliAlimento003Tests {
    @Test("[RF-ALI-ALIMENTO-003] C01 Detalhes") func rfAliAlimento003C01() async throws {
        let c = try #require(await FoodsWorld().detail("alimento-pao-de-queijo-da-vo").content)
        #expect(c.food.name == "Pão de queijo da vó" && c.family && c.canEdit)
        #expect(Fmt.categoryName(c.food.category) == "Pães e panificados")
        #expect(T.foodsCreatedBy("Marina", Fmt.shortDate(c.food.createdAt!)).hasPrefix("cadastrado por Marina em 3 de nov"))
        #expect(c.food.allergens.map { T.nutritionContains(Fmt.lower(Fmt.allergenName($0))) } == ["Contém leite", "Contém ovo"])
        #expect(FamilyFoodModel.fitsDiets(c.food).contains("vegetarian") && !FamilyFoodModel.fitsDiets(c.food).contains("vegan"))
    }

    @Test("[RF-ALI-ALIMENTO-003] C02 Dependente com conta vinculada") func rfAliAlimento003C02() async throws {
        let w = FoodsWorld(persona: .dependent)
        let c = try #require(await w.detail("alimento-pao-de-queijo-da-vo").content)
        // Lia reads the food but has no actions (edit, measures, allergens, delete, add to the family).
        #expect(c.food.name == "Pão de queijo da vó" && !c.canEdit)
    }
}
