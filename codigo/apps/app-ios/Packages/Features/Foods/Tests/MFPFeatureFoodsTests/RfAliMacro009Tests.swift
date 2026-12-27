import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliMacro009Tests {
    @Test("[RF-ALI-MACRO-009] C01 Meta por calorias") func rfAliMacro009C01() async throws {
        let w = FoodsWorld()
        let m = await w.targets(member: "marina")
        let f = await saveForm(m) { f in
            f.switchMode(toPercent: true)
            f.kcal = "2000"; f.pctCarbs = "50"; f.pctProtein = "20"; f.pctFat = "30"
            let g = f.fromPercent!
            #expect(T.targetsSum100(String(g.carbs), String(g.protein), String(g.fat)) == "Soma 100%. Em gramas: 250 g · 100 g · 67 g.")
        }
        #expect(f.percentMode)
        let t = try #require(await stored(w, "marina"))
        #expect(t.percentMode && t.kcal == 2000 && t.carbsG == 250 && t.proteinG == 100 && t.fatG == 67)
    }

    @Test("[RF-ALI-MACRO-009] C02 Soma diferente de 100%") func rfAliMacro009C02() async throws {
        let s = try #require(await FoodsWorld().targets().current)
        var f = TargetsForm(s.data.targets)
        #expect(f.percentMode)
        f.pctCarbs = "50"; f.pctProtein = "25"; f.pctFat = "30"
        #expect(f.sum == 105)
        #expect(T.targetsSumNot100.hasPrefix("Ajuste para somar 100%"))
        #expect(f.input() == nil)
    }

    @Test("[RF-ALI-MACRO-009] C03 Mudar só as calorias") func rfAliMacro009C03() async throws {
        let s = try #require(await FoodsWorld().targets().current)
        var f = TargetsForm(s.data.targets)
        f.kcal = "1800"
        #expect(f.pctCarbs == "45")
        let g = try #require(f.fromPercent)
        #expect(T.targetsSum100(String(g.carbs), String(g.protein), String(g.fat)) == "Soma 100%. Em gramas: 203 g · 113 g · 60 g.")
    }

    @Test("[RF-ALI-MACRO-009] C04 Trocar de modo") func rfAliMacro009C04() async throws {
        let s = try #require(await FoodsWorld().targets().current)
        var f = TargetsForm(s.data.targets)
        f.switchMode(toPercent: false)
        #expect([f.carbs, f.protein, f.fat] == ["248", "138", "73"])
    }

    @Test("[RF-ALI-MACRO-009] C04 Trocar de modo com o app em inglês: as calorias com vírgula de milhar continuam valendo")
    func rfAliMacro009C04English() async throws {
        let s = try #require(await FoodsWorld().targets().current)
        T.portuguese = false  // after the world, which starts in Portuguese
        defer { T.portuguese = true }
        var f = TargetsForm(s.data.targets)
        // The field shows 2.200 kcal as "2,200" in English: read as 2200, not as 2,2 or as invalid.
        #expect(f.kcal == "2,200")
        let g = try #require(f.fromPercent)
        #expect(g.carbs == 248 && g.protein == 138 && g.fat == 73)
        f.switchMode(toPercent: false)
        #expect([f.carbs, f.protein, f.fat] == ["248", "138", "73"])
        f.switchMode(toPercent: true)
        f.kcal = "2,000"
        #expect(f.input() != nil)
        #expect(TargetsForm.whole("2,000") == 2000 && TargetsForm.whole("2.000") == 2000)
    }
}
