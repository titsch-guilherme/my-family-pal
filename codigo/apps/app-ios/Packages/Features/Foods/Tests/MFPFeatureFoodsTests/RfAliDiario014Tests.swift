import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario014Tests {
    @Test("[RF-ALI-DIARIO-014] C01 Resumo com meta") func rfAliDiario014C01() async throws {
        let m = await FoodsWorld().diary()
        let n = summary(m.d)
        #expect(DiaryFmt.kcal(n.consumed) == "1.247" && DiaryFmt.kcal(n.target!) == "2.200")
        let lines = DiaryFmt.macroLines(m.d.targets, m.d.totals).map { T.diaryMacroOf($0.label, DiaryFmt.kcal($0.consumed), DiaryFmt.kcal($0.target)) }
        #expect(lines == ["Carboidrato: 172 de 248 g", "Proteína: 60 de 138 g", "Gordura: 34 de 73 g"])
    }

    @Test("[RF-ALI-DIARIO-014] C02 Ajustar a meta pelo resumo") func rfAliDiario014C02() async throws {
        let w = FoodsWorld()
        _ = await w.diary()
        // "Ajustar meta" opens the member's target (the diary's member is the one the target screen loads).
        let t = await w.targets()
        #expect(t.current?.memberId == "guilherme")
    }

    @Test("[RF-ALI-DIARIO-014] C03 Acima da meta") func rfAliDiario014C03() async throws {
        let m = await FoodsWorld(edit: { $0.aboveTarget() }).diary(member: "marina")
        #expect(summary(m.d).over)
    }

    @Test("[RF-ALI-DIARIO-014] C04 Sem meta") func rfAliDiario014C04() async throws {
        let m = await FoodsWorld().diary(member: "lia")
        #expect(summary(m.d).target == nil)
        #expect(!DiaryFmt.hasTarget(m.d.targets))
    }

    @Test("[RF-ALI-DIARIO-014] C01 Resumo com meta - só de proteína mostra a proteína, não o convite para definir uma meta (DIV-1307)")
    func rfAliDiario014C01OneMacro() async throws {
        let only = Targets(kcal: nil, proteinG: 120, carbsG: nil, fatG: nil)
        let m = await FoodsWorld(edit: { $0.targets["guilherme"] = FakeTargets(targets: only, history: []) }).diary()
        #expect(summary(m.d).target == nil)
        #expect(DiaryFmt.hasTarget(m.d.targets))
        #expect(DiaryFmt.macroLines(m.d.targets, m.d.totals).map { T.diaryMacroOf($0.label, DiaryFmt.kcal($0.consumed), DiaryFmt.kcal($0.target)) } == ["Proteína: 60 de 120 g"])
    }
}
