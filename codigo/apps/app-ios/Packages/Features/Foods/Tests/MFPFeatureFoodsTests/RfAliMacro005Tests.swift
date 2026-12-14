import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliMacro005Tests {
    @Test("[RF-ALI-MACRO-005] C01 Remoção") func rfAliMacro005C01() async throws {
        let w = FoodsWorld()
        let m = await w.targets(member: "marina")
        #expect(await m.remove())
        #expect(await stored(w, "marina") == nil)
        #expect(m.current?.data.targets == nil)
        #expect(T.targetsRemoved == "Meta removida.")
    }
}
