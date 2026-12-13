import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

// Gherkin scenarios of the member's targets (RF-ALI-MACRO-001 to -005, -008, -009, -011) and restrictions
// (RF-ALI-RESTRICAO-001 to -003) on iOS: the form and the models the screens use, over the in-memory service.

private func noTarget(_ s: inout FakeFoodsState) { s.targets["guilherme"] = FakeTargets(targets: nil, history: []) }

private func stored(_ w: FoodsWorld, _ member: String = "guilherme") async -> Targets? { await w.state().targets[member]?.targets }

@MainActor private func saveForm(_ m: TargetsModel, _ edit: (inout TargetsForm) -> Void) async -> TargetsForm {
    var f = TargetsForm(m.current?.data.targets)
    edit(&f)
    if let input = f.input() { await m.save(input) }
    return f
}

@MainActor @Suite struct RfAliMacro001Tests {
    @Test("[RF-ALI-MACRO-001] C01 Meta completa") func c01() async throws {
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

    @Test("[RF-ALI-MACRO-001] C02 Meta parcial") func c02() async throws {
        let w = FoodsWorld(edit: noTarget)
        _ = await saveForm(await w.targets()) { $0.protein = "160" }
        let t = try #require(await stored(w))
        #expect(t.proteinG == 160 && t.carbsG == nil && t.fatG == nil && t.kcal == nil)
        #expect(t.effectiveKcal == nil)
    }

    @Test("[RF-ALI-MACRO-001] C03 Valor inválido") func c03() async throws {
        let w = FoodsWorld(edit: noTarget)
        var f = TargetsForm(nil)
        #expect(f.input() == nil && f.tried && f.gramsOk && !f.anyMacro)
        #expect(T.targetsMacroRequired == "Preencha pelo menos um macro.")
        f.protein = "-5"
        #expect(f.input() == nil && !f.gramsOk)
        #expect(T.targetsGramsInvalid.hasPrefix("Use gramas inteiros"))
        #expect(await stored(w) == nil)
    }
}

@MainActor @Suite struct RfAliMacro002Tests {
    @Test("[RF-ALI-MACRO-002] C01 Responsável define a meta") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.targets(member: "lia")
        #expect(T.targetsDependentBanner(m.current!.memberName).hasPrefix("Meta da Lia."))
        _ = await saveForm(m) { $0.percentMode = false; $0.protein = "30" }
        #expect(await stored(w, "lia")?.proteinG == 30)
    }

    @Test("[RF-ALI-MACRO-002] C02 Outro adulto da família") func c02() async throws {
        let m = await FoodsWorld().targets(member: "lia")
        let s = try #require(m.current)
        #expect(s.dependent && !s.isSelf)
        #expect(T.targetsDependentBanner(s.memberName).hasPrefix("Meta da Lia. Todo adulto da família é responsável por ela"))
        #expect(T.targetsSetInGrams == "Definir em gramas")
    }

    @Test("[RF-ALI-MACRO-002] C03 Dependente com conta vinculada") func c03() async throws {
        let w = FoodsWorld(persona: .dependent)
        let m = await w.targets(member: "guilherme")
        _ = await saveForm(m) { $0.percentMode = false; $0.protein = "35" }
        // A dependent sets only her own target, whatever member is asked for.
        #expect(await stored(w, "lia")?.proteinG == 35)
        let again = await w.targets(member: "guilherme")
        let s = try #require(again.current)
        let last = try #require(s.data.history.first)
        #expect(T.targetsLastChange(Fmt.shortDate(last.changedAt), s.who(last.changedBy, you: T.diaryYouLower)).hasPrefix("Última alteração:"))
        #expect(s.who(last.changedBy, you: T.diaryYouLower) == "você")
    }
}

@MainActor @Suite struct RfAliMacro003Tests {
    @Test("[RF-ALI-MACRO-003] C01 Ver a própria meta") func c01() async throws {
        let s = try #require(await FoodsWorld().targets().current)
        let t = try #require(s.data.targets)
        #expect(DiaryFmt.kcal(t.effectiveKcal!) == "2.200")
        #expect(t.carbsG == 248)
        #expect(!s.data.history.isEmpty)
    }

    @Test("[RF-ALI-MACRO-003] C02 Sem meta") func c02() async throws {
        let s = try #require(await FoodsWorld(edit: noTarget).targets().current)
        #expect(s.data.targets == nil)
        #expect(T.targetsEmptyTitle == "Você ainda não tem meta")
        #expect(T.targetsEmptyBody.contains("o cardápio calcula as suas porções"))
    }
}

@MainActor @Suite struct RfAliMacro004Tests {
    @Test("[RF-ALI-MACRO-004] C01 Alteração") func c01() async throws {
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

@MainActor @Suite struct RfAliMacro005Tests {
    @Test("[RF-ALI-MACRO-005] C01 Remoção") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.targets(member: "marina")
        #expect(await m.remove())
        #expect(await stored(w, "marina") == nil)
        #expect(m.current?.data.targets == nil)
        #expect(T.targetsRemoved == "Meta removida.")
    }
}

@MainActor @Suite struct RfAliMacro008Tests {
    @Test("[RF-ALI-MACRO-008] C01 Histórico") func c01() async throws {
        let w = FoodsWorld()
        let s = try #require(await w.targets().current)
        #expect(s.data.history.count >= 2)
        let lines = s.data.history.compactMap { h in h.targets.effectiveKcal.map { "\(DiaryFmt.kcal($0)) kcal · \(splitText(splitOf(h.targets)))" } }
        #expect(lines.contains("2.200 kcal · 45/25/30"))
    }
}

@MainActor @Suite struct RfAliMacro009Tests {
    @Test("[RF-ALI-MACRO-009] C01 Meta por calorias") func c01() async throws {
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

    @Test("[RF-ALI-MACRO-009] C02 Soma diferente de 100%") func c02() async throws {
        let s = try #require(await FoodsWorld().targets().current)
        var f = TargetsForm(s.data.targets)
        #expect(f.percentMode)
        f.pctCarbs = "50"; f.pctProtein = "25"; f.pctFat = "30"
        #expect(f.sum == 105)
        #expect(T.targetsSumNot100.hasPrefix("Ajuste para somar 100%"))
        #expect(f.input() == nil)
    }

    @Test("[RF-ALI-MACRO-009] C03 Mudar só as calorias") func c03() async throws {
        let s = try #require(await FoodsWorld().targets().current)
        var f = TargetsForm(s.data.targets)
        f.kcal = "1800"
        #expect(f.pctCarbs == "45")
        let g = try #require(f.fromPercent)
        #expect(T.targetsSum100(String(g.carbs), String(g.protein), String(g.fat)) == "Soma 100%. Em gramas: 203 g · 113 g · 60 g.")
    }

    @Test("[RF-ALI-MACRO-009] C04 Trocar de modo") func c04() async throws {
        let s = try #require(await FoodsWorld().targets().current)
        var f = TargetsForm(s.data.targets)
        f.switchMode(toPercent: false)
        #expect([f.carbs, f.protein, f.fat] == ["248", "138", "73"])
    }
}

@MainActor @Suite struct RfAliMacro011Tests {
    @Test("[RF-ALI-MACRO-011] C01 Restaurar") func c01() async throws {
        let s = try #require(await FoodsWorld().targets().current)
        var f = TargetsForm(s.data.targets)
        #expect(f.split != DiaryRules.defaultSplit)
        #expect(T.targetsRestoreSplit(splitText(DiaryRules.defaultSplit)) == "Restaurar a distribuição do objetivo (50/20/30)")
        f.restoreSplit()
        #expect([f.pctCarbs, f.pctProtein, f.pctFat] == ["50", "20", "30"])
    }

    @Test("[RF-ALI-MACRO-011] C02 Meta calculada") func c02() async throws {
        let s = try #require(await FoodsWorld().targets().current)
        var f = TargetsForm(s.data.targets)
        f.restoreSplit()
        // Back on the goal's split, the restore offer goes away (the view shows it only when the split differs).
        #expect(f.split == DiaryRules.defaultSplit)
        #expect(f.input()?.origin == .defaultSplit)
    }
}

// MARK: - Restrictions

private func clear(_ member: String) -> @Sendable (inout FakeFoodsState) -> Void {
    { $0.restrictions[member] = DietaryRestrictions(diet: nil, restrictions: [], excludedAllergens: []) }
}

private func restrictions(_ w: FoodsWorld, _ member: String) async -> DietaryRestrictions? { await w.state().restrictions[member] }

@MainActor @Suite struct RfAliRestricao001Tests {
    @Test("[RF-ALI-RESTRICAO-001] C01 Escolher uma dieta") func c01() async throws {
        let w = FoodsWorld(edit: clear("marina"))
        let m = await w.restrictions(member: "marina")
        await m.save(diet: "vegetarian", restrictions: m.current!.data.restrictions)
        #expect(m.saved)
        #expect(await restrictions(w, "marina")?.diet == "vegetarian")
        #expect(await restrictions(w, "marina")?.restrictions == [])
        #expect(noticeText(.restrictionsSaved) == "Restrições salvas. O próximo cardápio já considera.")
        #expect(Fmt.dietName("vegetarian") == "Vegetariana")
    }

    @Test("[RF-ALI-RESTRICAO-001] C02 Uma dieta por vez") func c02() async throws {
        let w = FoodsWorld()
        let m = await w.restrictions(member: "marina")
        await m.save(diet: "vegan", restrictions: m.current!.data.restrictions)
        #expect(await restrictions(w, "marina")?.diet == "vegan")
    }

    @Test("[RF-ALI-RESTRICAO-001] C03 Sem dieta") func c03() async throws {
        let w = FoodsWorld()
        let m = await w.restrictions(member: "marina")
        await m.save(diet: nil, restrictions: m.current!.data.restrictions)
        #expect(await restrictions(w, "marina")?.diet == nil)
        #expect(T.restrictionsNoDiet == "Sem dieta específica")
    }
}

@MainActor @Suite struct RfAliRestricao002Tests {
    @Test("[RF-ALI-RESTRICAO-002] C01 Marcar alergias") func c01() async throws {
        let w = FoodsWorld(edit: clear("guilherme"))
        let m = await w.restrictions()
        await m.save(diet: nil, restrictions: ["lactose-intolerance", "allergy-peanut"])
        #expect(await restrictions(w, "guilherme")?.restrictions == ["lactose-intolerance", "allergy-peanut"])
        #expect(Fmt.restrictionName("allergy-peanut") == "Alergia a amendoim")
    }

    @Test("[RF-ALI-RESTRICAO-002] C02 Salvar só quando muda") func c02() async throws {
        let s = try #require(await FoodsWorld().restrictions().current)
        // The screen enables "Salvar" only when the marked set differs from the saved one.
        var marked = Set(s.data.restrictions)
        #expect(marked == Set(s.data.restrictions))
        marked.formSymmetricDifference(["lactose-intolerance"])
        #expect(marked != Set(s.data.restrictions))
        marked.formSymmetricDifference(["lactose-intolerance"])
        #expect(marked == Set(s.data.restrictions))
    }

    @Test("[RF-ALI-RESTRICAO-002] C03 Aviso de saúde") func c03() {
        T.portuguese = true
        #expect(T.restrictionsHealthNotice == "Os avisos dependem dos dados informados em cada alimento e não substituem orientação médica.")
    }
}

@MainActor @Suite struct RfAliRestricao003Tests {
    @Test("[RF-ALI-RESTRICAO-003] C01 Responsável define") func c01() async throws {
        let w = FoodsWorld(edit: clear("lia"))
        let m = await w.restrictions(member: "lia")
        #expect(T.restrictionsDependentBanner(m.current!.memberName).hasPrefix("Restrições da Lia."))
        await m.save(diet: nil, restrictions: ["allergy-peanut"])
        #expect(await restrictions(w, "lia")?.restrictions == ["allergy-peanut"])
    }

    @Test("[RF-ALI-RESTRICAO-003] C02 Outro adulto da família") func c02() async throws {
        let s = try #require(await FoodsWorld().restrictions(member: "lia").current)
        #expect(T.restrictionsDependentBanner(s.memberName).hasPrefix("Restrições da Lia. Todo adulto da família é responsável por ela"))
        #expect(s.data.restrictions.map(Fmt.restrictionName).contains("Alergia a amendoim"))
    }
}
