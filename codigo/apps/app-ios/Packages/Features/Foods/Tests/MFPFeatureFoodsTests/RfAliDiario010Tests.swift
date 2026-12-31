import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario010Tests {
    private func snack(_ w: FoodsWorld) async -> [FakeEntry] {
        await w.state().entries.filter { $0.memberId == "guilherme" && $0.date == today && $0.entry.meal == .afternoonSnack }
    }

    @Test("[RF-ALI-DIARIO-010] C01 Copiar o café da manhã de ontem") func rfAliDiario010C01() async throws {
        let w = FoodsWorld()
        let m = await w.diary(date: today)
        var notices: [String] = []
        m.onNotice = { n, _ in notices.append(noticeText(n)) }
        await m.loadCopySources(.afternoonSnack)
        let sources = try #require(m.copySources.value)
        let yesterday = try #require(sources.first)
        #expect("\(DiaryFmt.shortDay(yesterday.date, today: today)) · \(DiaryFmt.mealName(.afternoonSnack))" == "Ontem · Lanche da tarde")
        #expect(T.diaryCopyToTitle(Fmt.lower(DiaryFmt.mealName(.afternoonSnack))) == "Copiar para o lanche da tarde de hoje")
        #expect(await m.copy(from: yesterday.date, fromMeal: .afternoonSnack, toMeal: .afternoonSnack))
        #expect(notices == ["2 itens copiados para o lanche da tarde."])
        #expect(await snack(w).contains { $0.entry.name == "Granola" })
        // With one item, the singular (DIV-2475).
        #expect(noticeText(.copied(count: 1, meal: .afternoonSnack)) == "1 item copiado para o lanche da tarde.")
    }

    @Test("[RF-ALI-DIARIO-010] C02 Refeição de destino já tem itens") func rfAliDiario010C02() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let before = await snack(w).count
        await m.loadCopySources(.afternoonSnack)
        _ = await m.copy(from: today.adding(days: -1), fromMeal: .afternoonSnack, toMeal: .afternoonSnack)
        #expect(await snack(w).count == before + 2)
        #expect(m.d.entries(of: .afternoonSnack).map(\.name).contains("Maçã"))
        #expect(m.d.entries(of: .afternoonSnack).map(\.name).contains("Iogurte natural integral"))
    }
}
