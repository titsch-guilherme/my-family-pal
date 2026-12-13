import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario015Tests {
    private func at(_ hour: Int, _ minute: Int) -> Date {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = FakeFoodsGateway.timeZone
        return c.date(from: DateComponents(year: 2026, month: 12, day: 12, hour: hour, minute: minute))!
    }

    @Test("[RF-ALI-DIARIO-015] C01 Escolher a refeição") func rfAliDiario015C01() async throws {
        let m = await FoodsWorld(now: at(15, 30)).diary()
        let day = try #require(m.day)
        #expect(day.meal == .afternoonSnack)
        #expect("\(T.diaryNow) · \(DiaryFmt.clock(hour: day.now.hour, minute: day.now.minute))" == "Agora · 15:30")
    }

    @Test("[RF-ALI-DIARIO-015] C02 Lanche da noite desligado") func rfAliDiario015C02() async throws {
        let m = await FoodsWorld(now: at(23, 0)).diary()
        // The meal is still offered (records are never blocked); the window of the hour picks it.
        #expect(m.day?.meal == .lateSnack)
    }

    @Test("[RF-ALI-DIARIO-015] C03 Exercício") func rfAliDiario015C03() {
        T.portuguese = true
        #expect(T.diaryExerciseHint == "Registro rápido de treino, na área de saúde")
    }
}
