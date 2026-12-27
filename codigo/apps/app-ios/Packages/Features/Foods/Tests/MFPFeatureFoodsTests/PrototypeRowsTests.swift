import MFPCommon
import MFPDesignSystem
@testable import MFPFeatureFoods
import MFPFeatureFoodsFakes
import SwiftUI
import Testing
import ViewInspector

/// What the comparison with the prototypes found in the rows of the food screens.
@MainActor @Suite struct PrototypeRowsTests {
    @Test("[RF-ALI-DIARIO-011] C01 No diário da Lia, o que outro adulto registrou diz quem foi; o próprio, não (DIV-1996)")
    func dependentDiary() async throws {
        let m = await FoodsWorld().diary(member: "lia"), day = try #require(m.day)
        let lines = m.d.entries.map { DiaryFmt.dayMeta(day, $0) }
        #expect(lines.contains { $0.hasSuffix(" · Marina registrou") })
        #expect(!lines.contains { $0.contains("Guilherme registrou") })
        let own = await FoodsWorld(persona: .dependent).diary(), hers = try #require(own.day)
        #expect(own.d.entries.contains { DiaryFmt.dayMeta(hers, $0).hasSuffix("Guilherme registrou") })
    }

    @Test("[RF-ALI-ALIMENTO-018] C01 Cadastrar alimento composto - a lixeira do ingrediente fica no fim da linha")
    func ingredientTrash() async throws {
        let m = await FoodsWorld().form()
        try await fillPot(m)
        try trashAtTheEnd(FoodFormView(model: m, onBack: {}), of: "Cebola")
    }

    @Test("[RF-ALI-MACRO-013] C01 Alimentos do dia a dia - a lixeira do alimento fica no fim da linha")
    func dailyFoodTrash() async throws {
        let m = await FoodsWorld().targets()
        try trashAtTheEnd(DailyFoodsView(model: m, onBack: {}), of: "Whey protein")
    }

    /// In the innermost row with the name and its trash, the name comes first.
    private func trashAtTheEnd(_ screen: some View, of name: String) throws {
        let rows = try screen.inspect().findAll(ViewType.HStack.self).filter {
            (try? $0.find(text: name)) != nil && (try? $0.find(RemoveRowButton.self)) != nil
        }
        let row = try #require(rows.last)
        #expect(row.findAll(RemoveRowButton.self).count == 1)
        let first = try #require(row.findAll(where: { v in (try? v.text().string()) == name || (try? v.view(RemoveRowButton.self)) != nil }).first)
        #expect((try? first.text().string()) == name)
    }
}
