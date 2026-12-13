import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario001Tests {
    @Test("[RF-ALI-DIARIO-001] C01 Dia com registros e meta completa") func rfAliDiario001C01() async throws {
        let m = await FoodsWorld().diary()
        let n = summary(m.d)
        #expect(n.target == 2200)
        #expect(DiaryFmt.kcal(n.remaining!) == "953")
        let bread = try #require(m.d.entries.first { $0.name == "Pão italiano" })
        #expect(DiaryFmt.entryMeta(bread).hasPrefix("2 fatias · 100 g"))
        #expect(m.d.meals.first { $0.meal == .breakfast }?.status == .within)
        #expect(Meal.allCases.map(DiaryFmt.mealName) == ["Café da manhã", "Almoço", "Lanche da tarde", "Jantar", "Lanche da noite"])
        #expect(m.day!.canLog)
    }

    @Test("[RF-ALI-DIARIO-001] C02 Acima da meta") func rfAliDiario001C02() async throws {
        let m = await FoodsWorld(edit: { $0.aboveTarget() }).diary(member: "marina")
        let n = summary(m.d)
        #expect(n.over)
    }

    @Test("[RF-ALI-DIARIO-001] C03 Membro sem meta") func rfAliDiario001C03() async throws {
        let m = await FoodsWorld().diary(member: "lia")
        let n = summary(m.d)
        #expect(n.target == nil)
        #expect(DiaryFmt.kcal(n.consumed) == "610")
        #expect(T.diarySetTargetHint == "Defina uma meta para ver quanto falta.")
    }

    @Test("[RF-ALI-DIARIO-001] C04 Dia vazio") func rfAliDiario001C04() async throws {
        let m = await FoodsWorld().diary(date: DiaryDay(2026, 12, 1))
        #expect(m.d.entries.isEmpty)
        #expect(DiaryFmt.kcal(summary(m.d).remaining!) == "2.200")
        #expect(m.day!.canLog)
    }
}
