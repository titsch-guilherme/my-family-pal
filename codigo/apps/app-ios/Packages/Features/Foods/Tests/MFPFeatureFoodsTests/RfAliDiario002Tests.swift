import Foundation
import Testing
import MFPDesignSystem
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario002Tests {
    @Test("[RF-ALI-DIARIO-002] C01 Dia anterior pelas setas") func rfAliDiario002C01() async throws {
        let m = await FoodsWorld().diary()
        await m.go(date: m.day!.date.adding(days: -1))
        #expect(DiaryFmt.dayTitle(m.day!.date, today: m.day!.today).0 == "Ontem")
        #expect(m.d.entries.contains { $0.name.hasPrefix("Tapioca com queijo") })
        #expect(m.day!.date != m.day!.today)
    }

    @Test("[RF-ALI-DIARIO-002] C06 Deslizar para mudar o dia") func rfAliDiario002C06() async throws {
        let m = await FoodsWorld().diary()
        let today = m.day!.date
        // Left to right is the previous day; a mostly vertical drag is a scroll and changes nothing.
        #expect(MfpSwipe.page(CGSize(width: 120, height: 10)) == .previous)
        #expect(MfpSwipe.page(CGSize(width: -120, height: 10)) == .next)
        #expect(MfpSwipe.page(CGSize(width: 70, height: 90)) == nil)
        #expect(MfpSwipe.page(CGSize(width: 40, height: 0)) == nil)
        await m.go(date: today.adding(days: -1))
        #expect(DiaryFmt.dayTitle(m.day!.date, today: m.day!.today).0 == "Ontem")
        await m.go(date: m.day!.date.adding(days: 1))
        #expect(m.day!.date == today)
    }

    @Test("[RF-ALI-DIARIO-002] C02 Escolher a data no calendário") func rfAliDiario002C02() async throws {
        let m = await FoodsWorld().diary()
        await m.go(date: DiaryDay(2026, 12, 10))
        #expect(DiaryFmt.dayTitle(m.day!.date, today: m.day!.today).0 == "Quinta-feira")
        #expect(m.d.entries.contains { $0.name.hasPrefix("Pão de queijo") })
    }

    @Test("[RF-ALI-DIARIO-002] C03 Dia futuro mostra o planejado") func rfAliDiario002C03() async throws {
        let m = await FoodsWorld().diary(date: DiaryDay(2026, 12, 13))
        #expect(m.day!.future)
        #expect(m.d.estimated)
        let plan = try #require(m.d.plannedMeals.first { $0.recipeName == "Pão integral com ovos mexidos" })
        #expect(DiaryFmt.plannedMeta(plan.portion) == "1 porção · Planejado")
    }

    @Test("[RF-ALI-DIARIO-002] C04 Planejado não conta como consumido") func rfAliDiario002C04() async throws {
        let m = await FoodsWorld().diary(date: DiaryDay(2026, 12, 13))
        #expect(m.d.entries.isEmpty)
        #expect(!m.day!.canLog)
    }

    @Test("[RF-ALI-DIARIO-002] C05 Dia futuro sem cardápio") func rfAliDiario002C05() async throws {
        let m = await FoodsWorld().diary(date: DiaryDay(2026, 12, 14))
        #expect(m.day!.future && m.d.plannedMeals.isEmpty)
        #expect(T.diaryNoMenuForDay == "Ainda não há cardápio para este dia.")
    }
}
