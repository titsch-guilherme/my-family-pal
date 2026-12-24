import Foundation
import MFPContracts
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliMacro001Tests {
    @Test("[RF-ALI-MACRO-001] C01 Meta completa") func rfAliMacro001C01() async throws {
        let w = FoodsWorld(edit: noTarget)
        let m = await w.targets()
        var f = TargetsForm(nil)
        f.protein = "160"; f.carbs = "300"; f.fat = "70"
        #expect(T.targetsTotalKcal(DiaryFmt.kcal(f.gramsKcal)).contains("Total: 2.470 kcal"))
        await m.save(try #require(f.input()))
        #expect(m.saved)
        let t = try #require(await stored(w))
        #expect(t.proteinG == 160 && t.carbsG == 300 && t.fatG == 70 && !t.percentMode)
        #expect(w.changes.take() == .targetsSaved)
        #expect(noticeText(.targetsSaved) == "Meta salva.")
        let again = await w.targets()
        #expect(again.current?.data.targets?.effectiveKcal == 2470)
        #expect(T.targetsHealthNotice == "A meta é um ponto de partida e não substitui a orientação de um profissional de saúde.")
    }

    @Test("[RF-ALI-MACRO-001] C02 Meta parcial") func rfAliMacro001C02() async throws {
        let w = FoodsWorld(edit: noTarget)
        _ = await saveForm(await w.targets()) { $0.protein = "160" }
        let t = try #require(await stored(w))
        #expect(t.proteinG == 160 && t.carbsG == nil && t.fatG == nil && t.kcal == nil)
        #expect(t.effectiveKcal == nil)
    }

    @Test("[RF-ALI-MACRO-001] C03 Valor inválido") func rfAliMacro001C03() async throws {
        let w = FoodsWorld(edit: noTarget)
        var f = TargetsForm(nil)
        #expect(f.input() == nil && f.tried && f.gramsOk && !f.anyMacro)
        #expect(T.targetsMacroRequired == "Preencha pelo menos um macro.")
        f.protein = "-5"
        #expect(f.input() == nil && !f.gramsOk)
        #expect(T.targetsGramsInvalid.hasPrefix("Use gramas inteiros"))
        #expect(await stored(w) == nil)
    }

    @Test("[RF-ALI-MACRO-001] C01 Meta completa: a meta relê sozinha quando a projeção atrasa (DIV-1171)") func rfAliMacro001C01ProjectionBehind() async throws {
        let w = FoodsWorld(edit: noTarget)
        let m = await w.targets()
        m.rereadDelay = .milliseconds(50)
        let s = try #require(m.current)
        w.changes.changed(.targetsSaved)
        await m.load()
        #expect(m.current?.data.targets == nil)
        var f = TargetsForm(nil)
        f.protein = "160"; f.carbs = "300"; f.fat = "70"
        try await w.useCases.setTargets(s.context, member: s.memberId, try #require(f.input()))
        await m.rereadTask?.value
        #expect(m.current?.data.targets?.effectiveKcal == 2470)
    }

    @Test("[RF-ALI-MACRO-001] C02 Meta parcial: o macro em branco vai como nulo no pedido (DIV-1170)") func rfAliMacro001C02Body() throws {
        let dto = TargetsDTO(kcal: nil, proteinG: 160, carbsG: nil, fatG: nil, mode: "grams", percent: nil, origin: nil)
        let sent = try JSONEncoder().encode(SetMemberMacroTargetsBody(familyId: "FAM-1", memberId: "M-1", targets: dto))
        let targets = try #require((JSONSerialization.jsonObject(with: sent) as? [String: Any])?["targets"] as? [String: Any])
        #expect(Set(targets.keys) == ["proteinG", "carbsG", "fatG", "mode"])
        #expect(targets["carbsG"] is NSNull && targets["fatG"] is NSNull)
    }
}
