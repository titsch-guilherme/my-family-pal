import Foundation
import Observation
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

    @Test("[RF-ALI-MACRO-011] C01 Restaurar - a tela é avisada quando a distribuição do objetivo chega (revisão do PR 752)") func rfAliMacro011C01Observed() async throws {
        let m = await FoodsWorld().targets()
        let changed = Changed()
        withObservationTracking { _ = m.goalSplit } onChange: { changed.set() }
        await m.loadGoalSplit()
        #expect(m.goalSplit != DiaryRules.defaultSplit)
        #expect(changed.value)
        let kept = Changed()
        withObservationTracking { _ = m.kept } onChange: { kept.set() }
        m.keep("revisao-752")
        #expect(kept.value)
    }

    @Test("[RF-ALI-MACRO-011] C01 Restaurar - o rascunho de \"Ajustar\" mantém a distribuição da sugestão (revisão do PR 752)") func rfAliMacro011C01Draft() {
        let f = TargetsForm(nil)
        #expect(TargetsEditView.startsFromGoal(targets: nil, fromDraft: false, form: f))
        #expect(!TargetsEditView.startsFromGoal(targets: nil, fromDraft: true, form: f))
        let t = Targets(kcal: 2200, proteinG: nil, carbsG: nil, fatG: nil, percentMode: true, percent: DiaryRules.defaultSplit, origin: .manual)
        #expect(!TargetsEditView.startsFromGoal(targets: t, fromDraft: false, form: f))
    }
}

/// A flag the observation callback can set from any thread.
private final class Changed: @unchecked Sendable {
    private let lock = NSLock()
    private var flag = false
    var value: Bool { lock.withLock { flag } }
    func set() { lock.withLock { flag = true } }
}
