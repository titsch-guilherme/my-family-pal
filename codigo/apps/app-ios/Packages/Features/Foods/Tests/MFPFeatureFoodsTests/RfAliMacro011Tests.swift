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

    @Test("[RF-ALI-MACRO-011] C01 Restaurar - a distribuição é a do objetivo de peso do membro (DIV-1952)") func rfAliMacro011C01Goal() async throws {
        #expect(goalSplitOf(.lose) == PercentSplit(carbs: 45, protein: 25, fat: 30))
        #expect(goalSplitOf(nil) == DiaryRules.defaultSplit)
        let m = await FoodsWorld().targets()
        await m.loadGoalSplit()
        let s = try #require(m.current)
        let goal = try await m.useCases.suggest(s.context, member: s.memberId, SuggestionParams()).prefill?.goal
        #expect(m.goalSplit == goalSplitOf(goal))
        var f = TargetsForm(s.data.targets)
        f.restoreSplit(m.goalSplit)
        #expect(f.split == m.goalSplit)
        #expect(f.input(goal: m.goalSplit)?.origin == .defaultSplit)
        // A dependent has no weight goal for this: "Manter peso".
        let lia = await FoodsWorld().targets(member: "lia")
        await lia.loadGoalSplit()
        #expect(lia.goalSplit == DiaryRules.defaultSplit)
    }
}
