import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliRestricao003Tests {
    @Test("[RF-ALI-RESTRICAO-003] C01 Responsável define") func rfAliRestricao003C01() async throws {
        let w = FoodsWorld(edit: clear("lia"))
        let m = await w.restrictions(member: "lia")
        #expect(T.restrictionsDependentBanner(m.current!.memberName).hasPrefix("Restrições da Lia."))
        await m.save(diet: nil, restrictions: ["allergy-peanut"])
        #expect(await restrictions(w, "lia")?.restrictions == ["allergy-peanut"])
    }

    @Test("[RF-ALI-RESTRICAO-003] C02 Outro adulto da família") func rfAliRestricao003C02() async throws {
        let s = try #require(await FoodsWorld().restrictions(member: "lia").current)
        #expect(T.restrictionsDependentBanner(s.memberName).hasPrefix("Restrições da Lia. Todo adulto da família é responsável por ela"))
        #expect(s.data.restrictions.map(Fmt.restrictionName).contains("Alergia a amendoim"))
    }
}
