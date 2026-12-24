import Foundation
import Testing
import MFPContracts

/// DEC-347: the commands that record a base item carry the app's language; without one, the field is left out.
@Suite struct LocaleNosComandosTests {
    private func json<T: Encodable>(_ body: T) throws -> [String: Any] {
        try JSONSerialization.jsonObject(with: JSONEncoder().encode(body)) as? [String: Any] ?? [:]
    }

    @Test func comandosLevamOLocale() throws {
        #expect(try json(LogFoodBody(familyId: "F", memberId: "M", date: "2026-12-18", meal: "breakfast", items: [], locale: "pt-BR"))["locale"] as? String == "pt-BR")
        #expect(try json(AddFoodToFamilyCatalogBody(familyId: "F", baseFoodId: "B", defaultMeasure: nil, locale: "en-US"))["locale"] as? String == "en-US")
        #expect(try json(CreateRecipeBody(familyId: "F", name: "N", servings: 1, meals: [], ingredients: [], instructions: nil, prepMinutes: nil, locale: "pt-BR"))["locale"] as? String == "pt-BR")
        #expect(try json(UpdateRecipeBody(familyId: "F", recipeId: "R", name: nil, servings: 2, meals: nil, ingredients: nil, instructions: nil, prepMinutes: nil, locale: "pt-BR"))["locale"] as? String == "pt-BR")
    }

    @Test func semLocaleOCampoFicaDeFora() throws {
        #expect(try json(LogFoodBody(familyId: "F", memberId: "M", date: "2026-12-18", meal: "breakfast", items: []))["locale"] == nil)
    }
}
