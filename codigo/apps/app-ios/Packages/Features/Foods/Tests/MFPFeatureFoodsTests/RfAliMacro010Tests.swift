import Foundation
import MFPCommon
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// Marina as in the Gherkin: 35 years, female, 165 cm and 72 kg, no weight goal (opened by her), as the web's test.
@Sendable private func marina(_ s: inout FakeFoodsState) {
    s.context = FoodsContext(familyId: FakeFoodsState.family, memberId: "marina", canEdit: true, memberNames: FakeFoodsState.memberNames,
                             members: FakeFoodsState.members)
    var p = FakeHealth.Profile()
    p.sex = "female"; p.birthDate = "1991-03-20"; p.heightCm = 165; p.activityLevel = "moderate"
    s.health["marina"] = FakeHealth(profile: p, weights: [.init(date: "2026-12-05", createdAt: "2026-12-05T08:00:00-03:00", kg: 72)],
                                    goalTargetKg: nil, goalTitle: nil)
}

@MainActor @Suite struct RfAliMacro010Tests {
    private func settle(_ m: TargetsSuggestModel) async { await m.calculate() }

    @Test("[RF-ALI-MACRO-010] C01 Perder peso") func c01() async throws {
        let m = await FoodsWorld(edit: marina).suggest()
        #expect(m.g == .lose)
        m.targetText = "68"
        await settle(m)
        let s = try #require(m.suggested)
        #expect(DiaryFmt.kcal(s.kcal ?? 0) == "1.800")
        #expect(s.carbsG == 203)
        let x = try #require(m.result?.explanation)
        #expect(T.targetsEstimate(DiaryFmt.kcal(x.maintenanceKcal ?? 0), DiaryFmt.kcal(x.bmrKcal), Fmt.num(x.factor, 2), "moderado",
                                  DiaryFmt.kcal(abs(x.adjustmentKcal)), "0,5", "72", "0,36", "kg")
                == "Gasto estimado 2.190 kcal por dia (1.415 em repouso × 1,55, moderado), menos 396 kcal pelo ritmo (0,5% de 72 kg = 0,36 kg por semana)")
        #expect(T.targetsSuggestionIntro.contains("não uma orientação profissional"))
    }

    @Test("[RF-ALI-MACRO-010] C02 Usar a sugestão") func c02() async throws {
        let w = FoodsWorld(edit: marina)
        let m = await w.suggest()
        m.targetText = "68"
        await settle(m)
        await m.use { kg in T.goalsDefaultNameReach("\(Fmt.num(kg, 1)) kg") }
        #expect(m.saved)
        let st = await w.state()
        #expect(st.health["marina"]?.goalTargetKg == 68)
        #expect(st.health["marina"]?.goalTitle == "Chegar a 68 kg")
        let t = try #require(st.targets["marina"]?.targets)
        #expect(t.kcal == 1800 && t.percentMode && t.origin == .suggested)
    }

    @Test("[RF-ALI-MACRO-010] C03 Objetivo de peso já existe") func c03() async throws {
        let m = await FoodsWorld().suggest()
        let p = try #require(m.state.value?.prefill)
        // Guilherme has the active goal "Chegar a 78 kg" at 80 kg: "Perder peso", and no weight is asked.
        #expect(m.g == .lose && p.hasWeightGoal && p.currentWeightKg == 80)
        #expect(T.targetsFromWeightGoal(T.goalsDefaultNameReach("78 kg")) == "Seu objetivo de peso: “Chegar a 78 kg”.")
        #expect(DiaryFmt.kcal(try #require(m.suggested?.kcal)) == "2.200")
    }

    @Test("[RF-ALI-MACRO-010] C03 Objetivo de peso já existe, com o nome que o membro deu") func c03Name() async throws {
        let m = await FoodsWorld(edit: { $0.health["guilherme"]?.goalTitle = "Voltar aos 78 kg" }).suggest()
        #expect(m.state.value?.goalTitle == "Voltar aos 78 kg")
    }

    @Test("[RF-ALI-MACRO-010] C04 Gasto em repouso informado") func c04() async throws {
        let m = await FoodsWorld(edit: { s in
            var p = FakeHealth.Profile(); p.activityLevel = "moderate"
            s.health["guilherme"]?.profile = p
        }).suggest()
        m.goal = .maintain
        m.resting = true
        m.restingText = "1750"
        await settle(m)
        #expect(DiaryFmt.kcal(try #require(m.suggested?.kcal)) == "2.710")
        #expect(m.result?.missingProfile.isEmpty == true)
    }

    @Test("[RF-ALI-MACRO-010] C04 Gasto em repouso informado, editado no número que o campo mostra com ponto de milhar")
    func c04Thousands() async throws {
        let m = await FoodsWorld(edit: { s in
            var p = FakeHealth.Profile(); p.activityLevel = "moderate"
            s.health["guilherme"]?.profile = p
        }).suggest()
        m.goal = .maintain
        m.resting = true
        // "1.750" edited to "1.850": read as 1850 kcal, not as 1,85 (review of PR 402).
        m.restingText = "1.850"
        #expect(m.restingKcal == 1850)
        m.restingText = "1,850"
        #expect(m.restingKcal == 1850)
    }

    @Test("[RF-ALI-MACRO-010] C05 Ritmos aceitos") func c05() async throws {
        let m = await FoodsWorld().suggest()
        #expect(NutritionNames.goals.first { $0.id == "lose-weight" }?.paces == [0.5, 0.75, 1])
        #expect(m.paceInUse == 0.5)
        #expect(T.targetsPaceOption("0,5", "0,4", "kg") == "0,5% do peso · 0,4 kg")
        #expect(T.targetsRecommendedPace("0,5") == "0,5% do peso por semana é o ritmo recomendado.")
    }

    @Test("[RF-ALI-MACRO-010] C06 Manter o peso") func c06() async throws {
        let m = await FoodsWorld().suggest()
        m.goal = .maintain
        await settle(m)
        #expect(m.paceInUse == nil)
        #expect(DiaryFmt.kcal(try #require(m.suggested?.kcal)) == "2.640")
        let x = try #require(m.result?.explanation)
        #expect(T.targetsEstimateMaintain(DiaryFmt.kcal(x.maintenanceKcal ?? 0), DiaryFmt.kcal(x.bmrKcal), Fmt.num(x.factor, 2), "moderado")
                == "Gasto estimado 2.640 kcal por dia (1.703 em repouso × 1,55, moderado)")
    }

    @Test("[RF-ALI-MACRO-010] C07 Piso de segurança") func c07() async throws {
        let m = await FoodsWorld(edit: { s in
            marina(&s)
            s.health["marina"]?.profile.heightCm = 150; s.health["marina"]?.profile.activityLevel = "sedentary"
            s.health["marina"]?.weights = [.init(date: "2026-12-05", createdAt: "2026-12-05T08:00:00-03:00", kg: 50)]
        }).suggest()
        m.targetText = "45"
        m.pace = 1
        await settle(m)
        #expect(DiaryFmt.kcal(try #require(m.suggested?.kcal)) == "1.200")
        #expect(m.result?.explanation?.floorApplied == true)
        #expect(T.targetsFloorApplied("1.200") == "O app não sugere menos que 1.200 kcal por dia. Com um ritmo menor, a conta fica acima desse piso.")
    }

    @Test("[RF-ALI-MACRO-010] C08 Falta altura, sexo ou idade") func c08() async throws {
        let m = await FoodsWorld(edit: { s in marina(&s); s.health["marina"]?.profile.heightCm = nil }).suggest()
        m.targetText = "68"
        await settle(m)
        #expect(m.result?.missingProfile == [.height])
        #expect(m.suggested == nil)
        #expect(T.targetsMissingProfile == "Sem esses dados, o cálculo não é feito. A meta manual continua disponível.")
        m.heightText = "165"
        await settle(m)
        #expect(DiaryFmt.kcal(try #require(m.suggested?.kcal)) == "1.800")
    }

    @Test("[RF-ALI-MACRO-010] C09 Dependente") func c09() async throws {
        let m = await FoodsWorld().suggest(member: "lia")
        #expect(m.state.value?.dependent == true)
        #expect(m.result == nil)
    }

    @Test("[RF-ALI-MACRO-010] C09 Dependente - a própria meta do dependente não oferece calcular a sugerida (DIV-1955)") func c09OwnTarget() {
        #expect(TargetsView.offersSuggestion(dependent: true) == false)
        #expect(TargetsView.offersSuggestion(dependent: false))
    }
}

@MainActor @Suite struct RfAliMacro012Tests {
    @Test("[RF-ALI-MACRO-012] C01 Peso mudou") func c01() async throws {
        let m = await FoodsWorld(edit: { $0.health["guilherme"]?.weights = FakeFoodsData.staleWeights }).targets()
        let s = try #require(m.current)
        #expect(s.data.staleSuggestion)
        #expect(T.targetsStaleBanner(Fmt.shortDate(s.data.history[0].changedAt), Fmt.num(s.data.suggestionWeightKg ?? 0, 1),
                                     Fmt.num(s.data.currentWeightKg ?? 0, 1), "kg")
                == "Sua meta sugerida usou o peso de 20 nov (84 kg). Hoje o registro é 81,4 kg. Quer recalcular?")
        // The target never changes by itself; "Manter" hides the notice.
        let key = "x"
        m.keep(key)
        #expect(m.kept.contains(key))
        #expect(DiaryFmt.kcal(try #require(s.data.targets?.effectiveKcal)) == "2.200")
    }

    @Test("[RF-ALI-MACRO-012] C02 Meta manual") func c02() async throws {
        let m = await FoodsWorld(edit: { s in
            s.health["guilherme"]?.weights = FakeFoodsData.staleWeights
            if let t = s.targets["guilherme"]?.targets {
                let manual = Targets(kcal: t.kcal, proteinG: t.proteinG, carbsG: t.carbsG, fatG: t.fatG, percentMode: t.percentMode, percent: t.percent, origin: .manual)
                s.targets["guilherme"]?.targets = manual
            }
        }).targets()
        #expect(m.current?.data.staleSuggestion == false)
    }
}
