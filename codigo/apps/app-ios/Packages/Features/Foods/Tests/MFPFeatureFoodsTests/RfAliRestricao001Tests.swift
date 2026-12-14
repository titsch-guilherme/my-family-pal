import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliRestricao001Tests {
    @Test("[RF-ALI-RESTRICAO-001] C01 Escolher uma dieta") func rfAliRestricao001C01() async throws {
        let w = FoodsWorld(edit: clear("marina"))
        let m = await w.restrictions(member: "marina")
        await m.save(diet: "vegetarian", restrictions: m.current!.data.restrictions)
        #expect(m.saved)
        #expect(await restrictions(w, "marina")?.diet == "vegetarian")
        #expect(await restrictions(w, "marina")?.restrictions == [])
        #expect(noticeText(.restrictionsSaved) == "Restrições salvas. O próximo cardápio já considera.")
        #expect(Fmt.dietName("vegetarian") == "Vegetariana")
    }

    @Test("[RF-ALI-RESTRICAO-001] C02 Uma dieta por vez") func rfAliRestricao001C02() async throws {
        let w = FoodsWorld()
        let m = await w.restrictions(member: "marina")
        await m.save(diet: "vegan", restrictions: m.current!.data.restrictions)
        #expect(await restrictions(w, "marina")?.diet == "vegan")
    }

    @Test("[RF-ALI-RESTRICAO-001] C03 Sem dieta") func rfAliRestricao001C03() async throws {
        let w = FoodsWorld()
        let m = await w.restrictions(member: "marina")
        await m.save(diet: nil, restrictions: m.current!.data.restrictions)
        #expect(await restrictions(w, "marina")?.diet == nil)
        #expect(T.restrictionsNoDiet == "Sem dieta específica")
    }
}
