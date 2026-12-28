import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliMacro002Tests {
    @Test("[RF-ALI-MACRO-002] C01 Responsável define a meta") func rfAliMacro002C01() async throws {
        let w = FoodsWorld()
        let m = await w.targets(member: "lia")
        #expect(T.targetsDependentBanner(m.current!.memberName).hasPrefix("Meta da Lia."))
        _ = await saveForm(m) { $0.percentMode = false; $0.protein = "30" }
        #expect(await stored(w, "lia")?.proteinG == 30)
    }

    @Test("[RF-ALI-MACRO-002] C02 Outro adulto da família") func rfAliMacro002C02() async throws {
        let m = await FoodsWorld().targets(member: "lia")
        let s = try #require(m.current)
        #expect(s.dependent && !s.isSelf)
        #expect(T.targetsDependentBanner(s.memberName).hasPrefix("Meta da Lia. Todo adulto da família é responsável por ela"))
        #expect(T.targetsSetInGrams == "Definir em gramas")
    }

    @Test("[RF-ALI-MACRO-002] C03 Dependente com conta vinculada") func rfAliMacro002C03() async throws {
        let w = FoodsWorld(persona: .dependent)
        let m = await w.targets(member: "guilherme")
        _ = await saveForm(m) { $0.percentMode = false; $0.protein = "35" }
        // A dependent sets only her own target, whatever member is asked for.
        #expect(await stored(w, "lia")?.proteinG == 35)
        let again = await w.targets(member: "guilherme")
        let s = try #require(again.current)
        let last = try #require(s.data.history.first)
        #expect(targetsLastChangeText(Fmt.shortDate(last.changedAt), who: s.who(last.changedBy, you: T.diaryYouLower)).hasPrefix("Última alteração:"))
        #expect(s.who(last.changedBy, you: T.diaryYouLower) == "você")
    }

    @Test("[RF-ALI-MACRO-002] C02 Outro adulto da família: a meta dele não mostra a última alteração (DIV-1722)")
    func rfAliMacro002C02UltimaAlteracao() {
        #expect(TargetsView.showsLastChange(isSelf: true, dependent: false))
        #expect(TargetsView.showsLastChange(isSelf: false, dependent: true))
        #expect(!TargetsView.showsLastChange(isSelf: false, dependent: false))
    }

    @Test("[RF-ALI-MACRO-003] C01 Ver a meta: a última alteração sai no dia de quem lê, não em UTC (DIV-1172)") func rfAliMacro003C01LocalDay() {
        T.portuguese = true
        #expect(Fmt.shortDate("2026-12-24T00:55:00.000Z", timeZone: TimeZone(identifier: "America/Sao_Paulo")!) == "23 dez")
    }
}
