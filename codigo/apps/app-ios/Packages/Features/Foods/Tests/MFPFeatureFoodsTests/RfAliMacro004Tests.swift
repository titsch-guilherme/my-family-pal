import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliMacro004Tests {
    @Test("[RF-ALI-MACRO-004] C01 Alteração") func rfAliMacro004C01() async throws {
        let w = FoodsWorld()
        let m = await w.targets(member: "marina")
        let f = await saveForm(m) { f in
            #expect(f.protein == "110")
            f.switchMode(toPercent: false)
            f.protein = "120"
        }
        #expect(!f.percentMode)
        let t = try #require(await stored(w, "marina"))
        #expect(t.proteinG == 120 && t.carbsG == 200 && t.fatG == 62)
    }
}
