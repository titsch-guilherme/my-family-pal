import Foundation
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-017: the flexible ingredients change instead of the serving. The service calculates; the app shows it.
@MainActor @Suite struct RfAliCardapio017Tests {
    let sat = MenuDay(2026, 12, 12)
    let rice = "alimento-arroz-branco-cru"

    @Test("[RF-ALI-CARDAPIO-017] C01 Receita com flexível fica em 1 porção - o que muda entre as pessoas é o arroz")
    func c01() async throws {
        let m = await MenuWorld(.flexible).adjust(sat, .lunch)
        for member in ["guilherme", "marina", "lia"] {
            m.select(member)
            #expect(m.content?.adjustment?.portion(member).servings == 1)
        }
        #expect(m.bar(rice)?.note == "Preparar 186 g no total: Você 80 · Marina 60 · Lia 46")
    }

    @Test("[RF-ALI-CARDAPIO-017] C04 Trocar por uma receita com flexível - entra com 1 porção, sem sugerir outra")
    func c04() async throws {
        let w = MenuWorld(.flexible)
        let m = await w.adjust(sat, .dinner)
        #expect(m.content?.adjustment?.portion("guilherme").servings == 1.25)
        #expect(await !m.choose("Frango ao curry com arroz"))
        #expect(m.confirm != nil) // the curry has an allergen of the table: it asks first
        #expect(await !m.confirmPick())
        #expect(m.content?.shown?.recipeName == "Frango ao curry com arroz")
        #expect(m.content?.adjustment?.portion("guilherme").servings == 1)
        #expect(m.content.flatMap(servingNote) == nil)
        #expect(await m.save())
        let saved = try #require(await w.meal(sat, .dinner))
        #expect(saved.recipeId == "receita-frango-ao-curry-com-arroz")
        #expect(saved.servings.map(\.servings) == [1, 1, 1])
    }
}
