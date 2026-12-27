import MFPCommon
import Testing

/// The catalog names and the `locale` sent to the food service follow the language of the device (RNF-I18N-001).
@Suite struct NutritionNameTests {
    @Test("[RNF-I18N-001] pt* reads the catalog in Portuguese, any other language in English")
    func language() {
        #expect(nutritionPortuguese(["pt-BR"]))
        #expect(nutritionPortuguese(["pt-PT", "en-US"]))
        #expect(!nutritionPortuguese(["en-BR", "pt-BR"]))
        #expect(!nutritionPortuguese(["es-MX"]))
        #expect(!nutritionPortuguese([]))
    }
}
