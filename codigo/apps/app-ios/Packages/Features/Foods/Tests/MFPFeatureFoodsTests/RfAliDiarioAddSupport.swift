import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

// Gherkin scenarios of "Adicionar alimento" (RF-ALI-DIARIO-003, -005, -007, -009, -011 C01, -014 C05, -017) on iOS:
// the model, "Quanto?" (HowMuch) and "Calorias rápidas" (QuickCalories), over the in-memory service.

func at(_ hour: Int) -> Date {
    var c = Calendar(identifier: .gregorian)
    c.timeZone = FakeFoodsGateway.timeZone
    return c.date(from: DateComponents(year: 2026, month: 12, day: 12, hour: hour))!
}

func logged(_ w: FoodsWorld, _ member: String = "guilherme") async -> [DiaryEntry] {
    await w.state().entries.filter { $0.memberId == member }.map(\.entry)
}

@MainActor func search(_ m: AddFoodModel, _ text: String) async -> AddFoodModel.Search? {
    m.setText(text)
    await m.runSearch(m.current!.context, text)
    return m.current?.search?.value
}

/// Searches [text], opens "Quanto?" of [name] and returns it with the food's detail, as the sheet does.
@MainActor func open(_ m: AddFoodModel, _ text: String, _ name: String) async throws -> Chosen {
    let r = try #require(await search(m, text))
    if let f = r.foods.first(where: { $0.name == name }) {
        let c = Chosen.of(f)
        await m.openDetail(c)
        return c
    }
    let c = Chosen.of(try #require(r.recipes.first { $0.name == name }))
    await m.openDetail(c)
    return c
}
