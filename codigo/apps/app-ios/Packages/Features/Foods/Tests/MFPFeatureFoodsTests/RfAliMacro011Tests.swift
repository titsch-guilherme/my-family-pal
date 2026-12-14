import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliMacro011Tests {
    @Test("[RF-ALI-MACRO-011] C01 Restaurar") func rfAliMacro011C01() async throws {
        let s = try #require(await FoodsWorld().targets().current)
        var f = TargetsForm(s.data.targets)
        #expect(f.split != DiaryRules.defaultSplit)
        #expect(T.targetsRestoreSplit(splitText(DiaryRules.defaultSplit)) == "Restaurar a distribuição do objetivo (50/20/30)")
        f.restoreSplit()
        #expect([f.pctCarbs, f.pctProtein, f.pctFat] == ["50", "20", "30"])
    }

    @Test("[RF-ALI-MACRO-011] C02 Meta calculada") func rfAliMacro011C02() async throws {
        let s = try #require(await FoodsWorld().targets().current)
        var f = TargetsForm(s.data.targets)
        f.restoreSplit()
        // Back on the goal's split, the restore offer goes away (the view shows it only when the split differs).
        #expect(f.split == DiaryRules.defaultSplit)
        #expect(f.input()?.origin == .defaultSplit)
    }
}
