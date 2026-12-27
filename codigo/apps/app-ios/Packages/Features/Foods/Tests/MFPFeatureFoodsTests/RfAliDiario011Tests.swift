import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario011Tests {
    @Test("[RF-ALI-DIARIO-011] C01 Registrar para o dependente: a hora do registro sai no relógio de quem lê, não em UTC (DIV-1177)")
    func rfAliDiario011C01Clock() throws {
        T.portuguese = true
        let zone = try #require(TimeZone(identifier: "America/Bogota"))
        #expect(DiaryFmt.timeOf("2026-12-24T01:54:00.000Z", timeZone: zone) == "20:54")
        #expect(DiaryFmt.timeOf("2026-12-24T01:54:00Z", timeZone: zone) == "20:54")
    }

    @Test("[RF-ALI-DIARIO-011] C02 Adulto vê o diário de outro adulto") func rfAliDiario011C02() async throws {
        let m = await FoodsWorld().diary()
        await m.go(memberId: "marina")
        let day = try #require(m.day)
        #expect(!day.isSelf && day.member?.dependent == false)
        #expect(T.diaryOtherAdultBanner(day.memberName).hasPrefix("Diário da Marina."))
        #expect(m.d.entries.contains { $0.name.hasPrefix("Iogurte natural integral") })
        #expect(day.canLog)
    }

    @Test("[RF-ALI-DIARIO-011] C04 Outro adulto da família") func rfAliDiario011C04() async throws {
        let m = await FoodsWorld().diary()
        await m.go(memberId: "lia")
        let day = try #require(m.day)
        #expect(day.member?.dependent == true)
        #expect(T.diaryDependentBanner(day.memberName).hasPrefix("Diário da Lia. Todo adulto da família é responsável por ela"))
        #expect(m.d.entries.contains { $0.name.hasPrefix("Paçoca") })
    }

    @Test("[RF-ALI-DIARIO-011] C03 Dependente com conta vê só o próprio") func rfAliDiario011C03() async throws {
        let m = await FoodsWorld(persona: .dependent).diary(member: "guilherme")
        let day = try #require(m.day)
        // A dependent opens only her own diary, whatever member is asked for; no member chips.
        #expect(day.isSelf && day.context.members.count <= 1)
        #expect(m.d.entries.contains { $0.name.hasPrefix("Leite com achocolatado") })
        #expect(day.canLog)
    }
}
