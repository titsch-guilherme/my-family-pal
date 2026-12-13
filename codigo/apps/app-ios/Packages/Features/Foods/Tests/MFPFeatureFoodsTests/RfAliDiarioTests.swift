import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

// Gherkin scenarios of the diary (RF-ALI-DIARIO-001, -002, -006, -008, -010 to -016) on iOS, with the prototypes'
// family in the in-memory service. What the screen shows comes from the model and the formatting the views use.

private func summary(_ d: FoodDiary) -> DiaryFmt.SummaryNumbers { DiaryFmt.summaryNumbers(d.targets, d.totals) }

@MainActor @Suite struct RfAliDiario001Tests {
    @Test("[RF-ALI-DIARIO-001] C01 Dia com registros e meta completa") func c01() async throws {
        let m = await FoodsWorld().diary()
        let n = summary(m.d)
        #expect(n.target == 2200)
        #expect(DiaryFmt.kcal(n.remaining!) == "953")
        let bread = try #require(m.d.entries.first { $0.name == "Pão italiano" })
        #expect(DiaryFmt.entryMeta(bread).hasPrefix("2 fatias · 100 g"))
        #expect(m.d.meals.first { $0.meal == .breakfast }?.status == .within)
        #expect(Meal.allCases.map(DiaryFmt.mealName) == ["Café da manhã", "Almoço", "Lanche da tarde", "Jantar", "Lanche da noite"])
        #expect(m.day!.canLog)
    }

    @Test("[RF-ALI-DIARIO-001] C02 Acima da meta") func c02() async throws {
        let m = await FoodsWorld(edit: { $0.aboveTarget() }).diary(member: "marina")
        let n = summary(m.d)
        #expect(n.over)
    }

    @Test("[RF-ALI-DIARIO-001] C03 Membro sem meta") func c03() async throws {
        let m = await FoodsWorld().diary(member: "lia")
        let n = summary(m.d)
        #expect(n.target == nil)
        #expect(DiaryFmt.kcal(n.consumed) == "610")
        #expect(T.diarySetTargetHint == "Defina uma meta para ver quanto falta.")
    }

    @Test("[RF-ALI-DIARIO-001] C04 Dia vazio") func c04() async throws {
        let m = await FoodsWorld().diary(date: DiaryDay(2026, 12, 1))
        #expect(m.d.entries.isEmpty)
        #expect(DiaryFmt.kcal(summary(m.d).remaining!) == "2.200")
        #expect(m.day!.canLog)
    }
}

@MainActor @Suite struct RfAliDiario002Tests {
    @Test("[RF-ALI-DIARIO-002] C01 Dia anterior pelas setas") func c01() async throws {
        let m = await FoodsWorld().diary()
        await m.go(date: m.day!.date.adding(days: -1))
        #expect(DiaryFmt.dayTitle(m.day!.date, today: m.day!.today).0 == "Ontem")
        #expect(m.d.entries.contains { $0.name.hasPrefix("Tapioca com queijo") })
        #expect(m.day!.date != m.day!.today)
    }

    @Test("[RF-ALI-DIARIO-002] C02 Escolher a data no calendário") func c02() async throws {
        let m = await FoodsWorld().diary()
        await m.go(date: DiaryDay(2026, 12, 10))
        #expect(DiaryFmt.dayTitle(m.day!.date, today: m.day!.today).0 == "Quinta-feira")
        #expect(m.d.entries.contains { $0.name.hasPrefix("Pão de queijo") })
    }

    @Test("[RF-ALI-DIARIO-002] C03 Dia futuro mostra o planejado") func c03() async throws {
        let m = await FoodsWorld().diary(date: DiaryDay(2026, 12, 13))
        #expect(m.day!.future)
        #expect(m.d.estimated)
        let plan = try #require(m.d.plannedMeals.first { $0.recipeName == "Pão integral com ovos mexidos" })
        #expect(DiaryFmt.plannedMeta(plan.portion) == "1 porção · Planejado")
    }

    @Test("[RF-ALI-DIARIO-002] C04 Planejado não conta como consumido") func c04() async throws {
        let m = await FoodsWorld().diary(date: DiaryDay(2026, 12, 13))
        #expect(m.d.entries.isEmpty)
        #expect(!m.day!.canLog)
    }

    @Test("[RF-ALI-DIARIO-002] C05 Dia futuro sem cardápio") func c05() async throws {
        let m = await FoodsWorld().diary(date: DiaryDay(2026, 12, 14))
        #expect(m.day!.future && m.d.plannedMeals.isEmpty)
        #expect(T.diaryNoMenuForDay == "Ainda não há cardápio para este dia.")
    }
}

@MainActor @Suite struct RfAliDiario006Tests {
    private func planned(_ w: FoodsWorld, _ member: String) async -> [FakeEntry] {
        await w.state().entries.filter { $0.memberId == member && $0.entry.kind == .planned && $0.entry.name == "Omelete de legumes" }
    }

    @Test("[RF-ALI-DIARIO-006] C01 Comi o planejado") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        var notices: [String] = []
        m.onNotice = { n, _ in notices.append(noticeText(n)) }
        let plan = try #require(m.d.plannedMeals.first { $0.meal == .dinner })
        #expect(DiaryFmt.plannedPortion(plan.portion) == "1,25 porções")
        await m.atePlanned(plan)
        #expect(notices == ["Jantar registrado: Omelete de legumes, 1,25 porções."])
        #expect(await planned(w, "guilherme").count == 1)
        let entry = try #require(m.d.entries.first { $0.kind == .planned && $0.meal == .dinner })
        #expect(DiaryFmt.entryMeta(entry) == "1,25 porções · do cardápio")
    }

    @Test("[RF-ALI-DIARIO-006] C02 Comi diferente") func c02() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        await m.atePlanned(try #require(m.d.plannedMeals.first { $0.meal == .dinner }))
        let entry = try #require(m.d.entries.first { $0.kind == .planned && $0.meal == .dinner })
        #expect(await m.saveEdit(entry, meal: entry.meal, measureId: nil, quantity: 1))
        let saved = try #require(await planned(w, "guilherme").first?.entry)
        #expect(saved.quantity == 1 && saved.values.kcal == 410)
        #expect(DiaryFmt.entryMeta(m.d.entries.first { $0.entryId == entry.entryId }!) == "1 porção · do cardápio")
    }

    @Test("[RF-ALI-DIARIO-006] C03 Sem cardápio para a refeição") func c03() async throws {
        let m = await FoodsWorld().diary()
        // Only the dinner has a menu meal not logged yet (the lunch was logged from the menu).
        let offered = Meal.allCases.filter { meal in
            m.d.plannedMeals.contains { $0.meal == meal } && !m.d.entries(of: meal).contains { $0.kind == .planned }
        }
        #expect(offered == [.dinner])
    }

    @Test("[RF-ALI-DIARIO-006] C04 Membro sem meta") func c04() async throws {
        let w = FoodsWorld()
        let m = await w.diary(member: "lia")
        var notices: [String] = []
        m.onNotice = { n, _ in notices.append(noticeText(n)) }
        await m.atePlanned(try #require(m.d.plannedMeals.first { $0.meal == .dinner }))
        #expect(notices == ["Jantar registrado: Omelete de legumes, 1 porção."])
        #expect(await planned(w, "lia").first?.entry.quantity == 1)
    }
}

@MainActor @Suite struct RfAliDiario008Tests {
    private func entry(_ w: FoodsWorld, _ name: String) async -> DiaryEntry? {
        await w.state().entries.first { $0.memberId == "guilherme" && $0.date == today && $0.entry.name == name }?.entry
    }

    @Test("[RF-ALI-DIARIO-008] C01 Editar a quantidade") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let bread = try #require(m.d.entries.first { $0.name == "Pão italiano" })
        await m.startEdit(bread)
        #expect(m.editFood?.foodId == bread.sourceId)
        #expect(await m.saveEdit(bread, meal: bread.meal, measureId: bread.measureId, quantity: 1))
        #expect(await entry(w, "Pão italiano")?.quantity == 1)
        #expect(DiaryFmt.entryMeta(m.d.entries.first { $0.name == "Pão italiano" }!).hasPrefix("1 fatia · 50 g"))
    }

    @Test("[RF-ALI-DIARIO-008] C02 Mover para outra refeição") func c02() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let banana = try #require(m.d.entries.first { $0.name == "Banana" })
        #expect(await m.saveEdit(banana, meal: .afternoonSnack, measureId: nil, quantity: banana.quantity))
        #expect(await entry(w, "Banana")?.meal == .afternoonSnack)
    }

    @Test("[RF-ALI-DIARIO-008] C03 Remover") func c03() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        var undo: (() -> Void)?
        var notices: [String] = []
        m.onNotice = { n, u in notices.append(noticeText(n)); if u != nil { undo = u } }
        await m.remove(try #require(m.d.entries.first { $0.name == "Requeijão" }))
        #expect(notices == ["Item removido."])
        #expect(!m.d.entries.contains { $0.name == "Requeijão" })
        let restore = try #require(undo)
        restore()
        for _ in 0..<50 where await entry(w, "Requeijão") == nil || !m.d.entries.contains(where: { $0.name == "Requeijão" }) { await Task.yield() }
        let again = try #require(await entry(w, "Requeijão"))
        #expect(again.meal == .breakfast && again.quantity == 1)
        #expect(m.d.entries.contains { $0.name == "Requeijão" })
    }
}

@MainActor @Suite struct RfAliDiario010Tests {
    private func snack(_ w: FoodsWorld) async -> [FakeEntry] {
        await w.state().entries.filter { $0.memberId == "guilherme" && $0.date == today && $0.entry.meal == .afternoonSnack }
    }

    @Test("[RF-ALI-DIARIO-010] C01 Copiar o café da manhã de ontem") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.diary(date: today)
        var notices: [String] = []
        m.onNotice = { n, _ in notices.append(noticeText(n)) }
        await m.loadCopySources(.afternoonSnack)
        let sources = try #require(m.copySources.value)
        let yesterday = try #require(sources.first)
        #expect("\(DiaryFmt.shortDay(yesterday.date, today: today)) · \(DiaryFmt.mealName(.afternoonSnack))" == "Ontem · Lanche da tarde")
        #expect(T.diaryCopyToTitle(Fmt.lower(DiaryFmt.mealName(.afternoonSnack))) == "Copiar para o lanche da tarde de hoje")
        #expect(await m.copy(from: yesterday.date, fromMeal: .afternoonSnack, toMeal: .afternoonSnack))
        #expect(notices == ["2 itens copiados para o lanche da tarde."])
        #expect(await snack(w).contains { $0.entry.name == "Granola" })
    }

    @Test("[RF-ALI-DIARIO-010] C02 Refeição de destino já tem itens") func c02() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let before = await snack(w).count
        await m.loadCopySources(.afternoonSnack)
        _ = await m.copy(from: today.adding(days: -1), fromMeal: .afternoonSnack, toMeal: .afternoonSnack)
        #expect(await snack(w).count == before + 2)
        #expect(m.d.entries(of: .afternoonSnack).map(\.name).contains("Maçã"))
        #expect(m.d.entries(of: .afternoonSnack).map(\.name).contains("Iogurte natural integral"))
    }
}

@MainActor @Suite struct RfAliDiario011Tests {
    @Test("[RF-ALI-DIARIO-011] C02 Adulto vê o diário de outro adulto") func c02() async throws {
        let m = await FoodsWorld().diary()
        await m.go(memberId: "marina")
        let day = try #require(m.day)
        #expect(!day.isSelf && day.member?.dependent == false)
        #expect(T.diaryOtherAdultBanner(day.memberName).hasPrefix("Diário da Marina."))
        #expect(m.d.entries.contains { $0.name.hasPrefix("Iogurte natural integral") })
        #expect(day.canLog)
    }

    @Test("[RF-ALI-DIARIO-011] C04 Outro adulto da família") func c04() async throws {
        let m = await FoodsWorld().diary()
        await m.go(memberId: "lia")
        let day = try #require(m.day)
        #expect(day.member?.dependent == true)
        #expect(T.diaryDependentBanner(day.memberName).hasPrefix("Diário da Lia. Todo adulto da família é responsável por ela"))
        #expect(m.d.entries.contains { $0.name.hasPrefix("Paçoca") })
    }

    @Test("[RF-ALI-DIARIO-011] C03 Dependente com conta vê só o próprio") func c03() async throws {
        let m = await FoodsWorld(persona: .dependent).diary(member: "guilherme")
        let day = try #require(m.day)
        // A dependent opens only her own diary, whatever member is asked for; no member chips.
        #expect(day.isSelf && day.context.members.count <= 1)
        #expect(m.d.entries.contains { $0.name.hasPrefix("Leite com achocolatado") })
        #expect(day.canLog)
    }
}

@MainActor @Suite struct RfAliDiario012Tests {
    @Test("[RF-ALI-DIARIO-012] C01 Nutrientes somados") func c01() async throws {
        let m = await FoodsWorld().diary()
        let sums = sumNutrients(m.d.entries)
        #expect(sums.contains { $0.id == "fiber" })
        #expect(T.diaryValuesFrozen == "Valores de cada registro guardados na hora de registrar.")
    }

    @Test("[RF-ALI-DIARIO-012] C02 Nutriente com dado parcial") func c02() async throws {
        let m = await FoodsWorld().diary()
        let missing = sumNutrients(m.d.entries).map(\.missing).max() ?? 0
        #expect(missing > 0)
        #expect(T.diaryPartialItems(String(missing)).hasPrefix("* Parcial:"))
    }
}

@MainActor @Suite struct RfAliDiario013Tests {
    private func ranges(_ m: DiaryModel) -> [String] {
        m.d.meals.compactMap { $0.range.map { T.diaryRecommendedRange(DiaryFmt.kcal($0.minKcal), DiaryFmt.kcal($0.maxKcal)) } }
    }

    @Test("[RF-ALI-DIARIO-013] C01 Faixa no jantar") func c01() async throws {
        #expect(ranges(await FoodsWorld().diary(member: "marina")).contains("Recomendado 450 a 630 kcal"))
    }

    @Test("[RF-ALI-DIARIO-013] C02 Lanche da noite desligado") func c02() async throws {
        let r = ranges(await FoodsWorld().diary(member: "marina"))
        // Without the late snack, breakfast takes 25% and lunch 35% of 1.800 kcal (RN-ALI-DIARIO-004); 5 meals, 4 ranges.
        #expect(r.contains("Recomendado 540 a 720 kcal"))
        #expect(r.count == 4)
    }

    @Test("[RF-ALI-DIARIO-013] C03 Sem meta de calorias") func c03() async throws {
        #expect(ranges(await FoodsWorld().diary(member: "lia")).isEmpty)
    }
}

@MainActor @Suite struct RfAliDiario014Tests {
    @Test("[RF-ALI-DIARIO-014] C01 Resumo com meta") func c01() async throws {
        let m = await FoodsWorld().diary()
        let n = summary(m.d)
        #expect(DiaryFmt.kcal(n.consumed) == "1.247" && DiaryFmt.kcal(n.target!) == "2.200")
        let lines = DiaryFmt.macroLines(m.d.targets, m.d.totals).map { T.diaryMacroOf($0.label, DiaryFmt.kcal($0.consumed), DiaryFmt.kcal($0.target)) }
        #expect(lines == ["Carboidrato: 172 de 248 g", "Proteína: 60 de 138 g", "Gordura: 34 de 73 g"])
    }

    @Test("[RF-ALI-DIARIO-014] C02 Ajustar a meta pelo resumo") func c02() async throws {
        let w = FoodsWorld()
        _ = await w.diary()
        // "Ajustar meta" opens the member's target (the diary's member is the one the target screen loads).
        let t = await w.targets()
        #expect(t.current?.memberId == "guilherme")
    }

    @Test("[RF-ALI-DIARIO-014] C03 Acima da meta") func c03() async throws {
        let m = await FoodsWorld(edit: { $0.aboveTarget() }).diary(member: "marina")
        #expect(summary(m.d).over)
    }

    @Test("[RF-ALI-DIARIO-014] C04 Sem meta") func c04() async throws {
        let m = await FoodsWorld().diary(member: "lia")
        #expect(summary(m.d).target == nil)
    }
}

@MainActor @Suite struct RfAliDiario015Tests {
    private func at(_ hour: Int, _ minute: Int) -> Date {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = FakeFoodsGateway.timeZone
        return c.date(from: DateComponents(year: 2026, month: 12, day: 12, hour: hour, minute: minute))!
    }

    @Test("[RF-ALI-DIARIO-015] C01 Escolher a refeição") func c01() async throws {
        let m = await FoodsWorld(now: at(15, 30)).diary()
        let day = try #require(m.day)
        #expect(day.meal == .afternoonSnack)
        #expect("\(T.diaryNow) · \(DiaryFmt.clock(hour: day.now.hour, minute: day.now.minute))" == "Agora · 15:30")
    }

    @Test("[RF-ALI-DIARIO-015] C02 Lanche da noite desligado") func c02() async throws {
        let m = await FoodsWorld(now: at(23, 0)).diary()
        // The meal is still offered (records are never blocked); the window of the hour picks it.
        #expect(m.day?.meal == .lateSnack)
    }

    @Test("[RF-ALI-DIARIO-015] C03 Exercício") func c03() {
        T.portuguese = true
        #expect(T.diaryExerciseHint == "Registro rápido de treino, na área de saúde")
    }
}

@MainActor @Suite struct RfAliDiario016Tests {
    @Test("[RF-ALI-DIARIO-016] C01 Refeição abaixo da faixa") func c01() async throws {
        let m = await FoodsWorld().diary()
        let s = try #require(m.d.meals.first { $0.meal == .afternoonSnack })
        #expect(s.status == .below)
        #expect(T.diaryRecommendedRange(DiaryFmt.kcal(s.range!.minKcal), DiaryFmt.kcal(s.range!.maxKcal)) == "Recomendado 110 a 330 kcal")
        #expect(FoodRules.calorieSplit(totalOf(m.d.entries(of: .afternoonSnack))).any)
        #expect(m.d.entries(of: .afternoonSnack).contains { $0.name.hasPrefix("Maçã") })
    }

    @Test("[RF-ALI-DIARIO-016] C02 Ajustar a refeição") func c02() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        #expect(m.day!.canLog)
        let add = await w.add(meal: .breakfast)
        #expect(add.current?.meal == .breakfast && add.current?.memberId == "guilherme")
    }

    @Test("[RF-ALI-DIARIO-016] C03 Sem meta de calorias") func c03() async throws {
        let m = await FoodsWorld().diary(member: "lia")
        let s = m.d.meals.first { $0.meal == .breakfast }
        #expect(s?.range == nil && s?.status == nil)
        #expect(totalOf(m.d.entries(of: .breakfast)).kcal > 0)
    }
}
