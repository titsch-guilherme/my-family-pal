import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

// Gherkin scenarios of "Adicionar alimento" (RF-ALI-DIARIO-003, -005, -007, -009, -011 C01, -014 C05, -017) on iOS:
// the model, "Quanto?" (HowMuch) and "Calorias rápidas" (QuickCalories), over the in-memory service.

private func at(_ hour: Int) -> Date {
    var c = Calendar(identifier: .gregorian)
    c.timeZone = FakeFoodsGateway.timeZone
    return c.date(from: DateComponents(year: 2026, month: 12, day: 12, hour: hour))!
}

private func logged(_ w: FoodsWorld, _ member: String = "guilherme") async -> [DiaryEntry] {
    await w.state().entries.filter { $0.memberId == member }.map(\.entry)
}

@MainActor private func search(_ m: AddFoodModel, _ text: String) async -> AddFoodModel.Search? {
    m.setText(text)
    await m.runSearch(m.current!.context, text)
    return m.current?.search?.value
}

/// Searches [text], opens "Quanto?" of [name] and returns it with the food's detail, as the sheet does.
@MainActor private func open(_ m: AddFoodModel, _ text: String, _ name: String) async throws -> Chosen {
    let r = try #require(await search(m, text))
    if let f = r.foods.first(where: { $0.name == name }) {
        let c = Chosen.of(f)
        await m.openDetail(c)
        return c
    }
    return .of(try #require(r.recipes.first { $0.name == name }))
}

@MainActor @Suite struct RfAliDiario003Tests {
    @Test("[RF-ALI-DIARIO-003] C01 Registro com a medida do alimento") func c01() async throws {
        let w = FoodsWorld(now: at(8))
        let m = await w.add()
        #expect(m.current?.meal == .breakfast)
        let bread = try await open(m, "pão it", "Pão italiano")
        let h = HowMuch(bread, food: m.detailFood, quantity: "2")
        #expect(DiaryFmt.kcal(h.values.kcal) == "228")
        await m.log([h.chosen])
        #expect(m.done)
        let entry = try #require(await logged(w).last)
        #expect(entry.name == "Pão italiano" && entry.meal == .breakfast && entry.quantity == 2 && entry.measureId == "medida-fatia")
    }

    @Test("[RF-ALI-DIARIO-003] C02 Trocar a medida") func c02() async throws {
        let m = await FoodsWorld().add()
        let bread = try await open(m, "pão it", "Pão italiano")
        let grams = try #require(HowMuch(bread, food: m.detailFood, quantity: "1").measures.first { $0.measureId == "gram" })
        let h = HowMuch(bread, food: m.detailFood, measureId: grams.measureId, quantity: "80")
        #expect(DiaryFmt.kcal(h.values.kcal) == "182")
    }

    @Test("[RF-ALI-DIARIO-003] C03 Escolher outra refeição") func c03() async throws {
        let w = FoodsWorld(now: at(8))
        let m = await w.add()
        m.setMeal(.afternoonSnack)
        let banana = try await open(m, "banana", "Banana")
        await m.log([HowMuch(banana, food: m.detailFood, quantity: "1").chosen])
        #expect(await logged(w).last?.meal == .afternoonSnack)
    }

    @Test("[RF-ALI-DIARIO-003] C04 Cadastrar a partir da busca") func c04() {
        T.portuguese = true
        #expect(T.addFoodCreateWhat == "Cadastrar o quê?")
        #expect(T.addFoodNewFood == "Novo alimento" && T.addFoodNewRecipe == "Nova receita")
    }

    @Test("[RF-ALI-DIARIO-003] C05 Quantidade inválida") func c05() async throws {
        let w = FoodsWorld()
        let m = await w.add()
        let banana = try await open(m, "banana", "Banana")
        #expect(HowMuch(banana, food: m.detailFood, quantity: "0").quantity == nil)
        #expect(HowMuch(banana, food: m.detailFood, quantity: "").quantity == nil)
        #expect(T.addFoodQuantityInvalid == "Informe uma quantidade maior que 0.")
        #expect(!m.done)
    }

    @Test("[RF-ALI-DIARIO-003] C06 Alimento com restrição do membro") func c06() async throws {
        let w = FoodsWorld()
        let m = await w.add(member: "lia")
        let pacoca = try await open(m, "paçoca", "Paçoca")
        let h = HowMuch(pacoca, food: m.detailFood, quantity: "1", excluded: m.current!.excluded)
        let names = Fmt.lower(Fmt.joinNames(h.conflicts.map(Fmt.allergenName)))
        #expect(T.diaryAllergyWarning(names, m.current!.memberName) == "Contém amendoim, que está nas alergias de Lia")
        #expect(T.addFoodRestrictionConfirm(pacoca.name, names).contains("está marcado com amendoim"))
        // The warning does not block: after the confirmation it is logged.
        await m.log([h.chosen])
        #expect(await logged(w, "lia").last?.name == "Paçoca")
    }
}

@MainActor @Suite struct RfAliDiario005Tests {
    @Test("[RF-ALI-DIARIO-005] C01 Registrar porções de uma receita") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .lunch)
        let recipe = try await open(m, "frango", "Frango ao curry com arroz")
        let h = HowMuch(recipe, food: nil, quantity: "1,5", excluded: m.current!.excluded)
        #expect(DiaryFmt.kcal(h.values.kcal) == "930")
        // Guilherme avoids lactose: the recipe asks for confirmation first (RF-ALI-RESTRICAO-005).
        #expect(!h.conflicts.isEmpty)
        await m.log([h.chosen])
        let entry = try #require(await logged(w).last)
        #expect(entry.kind == .recipe && entry.meal == .lunch && entry.quantity == 1.5)
    }

    @Test("[RF-ALI-DIARIO-005] C01 Registrar porções a partir do detalhe da receita") func c01FromRecipe() async throws {
        let w = FoodsWorld()
        let m = await w.add(recipe: "receita-frango-ao-curry-com-arroz")
        let recipe = try #require(m.opening)
        #expect(DiaryFmt.kcal(HowMuch(recipe, food: nil, quantity: "1").values.kcal) == "620")
        let h = HowMuch(recipe, food: nil, quantity: "2")
        #expect(DiaryFmt.kcal(h.values.kcal) == "1.240")
        await m.log([h.chosen])
        let entry = try #require(await logged(w).last)
        #expect(entry.kind == .recipe && entry.quantity == 2 && entry.meal == .afternoonSnack)
    }

    @Test("[RF-ALI-DIARIO-005] C02 Receita na lista de busca, com adição rápida") func c02() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .lunch)
        let r = try #require(await search(m, "frango"))
        let hit = try #require(r.recipes.first { $0.name == "Frango ao curry com arroz" })
        #expect("1 porção · \(DiaryFmt.kcal(hit.perServing.kcal)) kcal" == "1 porção · 620 kcal")
        m.toggle(.of(hit))
        await m.log(m.current!.chosen)
        let entry = try #require(await logged(w).last)
        #expect(entry.kind == .recipe && entry.quantity == 1)
    }
}

@MainActor @Suite struct RfAliDiario007Tests {
    @Test("[RF-ALI-DIARIO-007] C01 Calorias rápidas") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .afternoonSnack)
        var f = QuickCalories()
        f.name = "Café na padaria"; f.kcal = "250"
        let q = try #require(f.input())
        await m.logQuick(q.values, name: q.name, defaultName: T.addFoodQuickCalories)
        let entry = try #require(await logged(w).last)
        #expect(entry.name == "Café na padaria" && entry.kind == .quick && entry.meal == .afternoonSnack)
        #expect(entry.values.kcal == 250 && entry.values.proteinG == 0)
    }

    @Test("[RF-ALI-DIARIO-007] C02 Com macros") func c02() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .afternoonSnack)
        var f = QuickCalories()
        f.kcal = "250"; f.protein = "8"
        let q = try #require(f.input())
        await m.logQuick(q.values, name: q.name, defaultName: T.addFoodQuickCalories)
        let values = try #require(await logged(w).last?.values)
        #expect(values.kcal == 250 && values.proteinG == 8 && values.carbsG == 0)
    }

    @Test("[RF-ALI-DIARIO-007] C03 Valor fora do limite") func c03() {
        T.portuguese = true
        for value in ["0", "5001"] {
            var f = QuickCalories()
            f.kcal = value
            #expect(!f.kcalOk && f.input() == nil)
        }
        #expect(T.addFoodQuickLimit == "Informe de 1 a 5.000 kcal.")
    }
}

@MainActor @Suite struct RfAliDiario009Tests {
    @Test("[RF-ALI-DIARIO-009] C01 Marcar favorito") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.add()
        let banana = try await open(m, "banana", "Banana")
        await m.setFavorite(banana, true)
        #expect(await w.state().favorites["guilherme", default: []].contains { $0.itemId == "alimento-banana" })
        m.setTab(.favorites)
        #expect(m.current!.quick.favorites.contains { $0.name == "Banana" })
        #expect(m.current!.isFavorite(banana.id))
    }

    @Test("[RF-ALI-DIARIO-009] C02 Recentes") func c02() async throws {
        let m = await FoodsWorld().add()
        let banana = try #require(m.current?.quick.recent.first { $0.name == "Banana" })
        let q = banana.lastQuantity ?? 1
        #expect("\(Fmt.num(q, 2)) \(DiaryFmt.measureLabel(banana.measureName, q))".hasPrefix("1 média"))
    }

    @Test("[RF-ALI-DIARIO-009] C03 Favoritos são de cada membro") func c03() async throws {
        let m = await FoodsWorld().add(member: "marina")
        #expect(!m.current!.quick.favorites.contains { $0.name == "Pão italiano" })
    }
}

@MainActor @Suite struct RfAliDiario011AddTests {
    @Test("[RF-ALI-DIARIO-011] C01 Responsável registra para o dependente") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.add(member: "lia", meal: .lunch)
        var f = QuickCalories()
        f.kcal = "300"
        let q = try #require(f.input())
        await m.logQuick(q.values, name: q.name, defaultName: T.addFoodQuickCalories)
        let entry = try #require(await logged(w, "lia").last)
        #expect(entry.name == "Calorias rápidas" && entry.meal == .lunch && entry.recordedBy == "guilherme")
    }
}

@MainActor @Suite struct RfAliDiario014AddTests {
    @Test("[RF-ALI-DIARIO-014] C05 Resumo compacto ao adicionar") func c05() async throws {
        let m = await FoodsWorld().add()
        let d = try #require(m.current?.diary)
        let n = DiaryFmt.summaryNumbers(d.targets, d.totals)
        #expect(DiaryFmt.kcal(n.remaining!) == "953")
        #expect("\(DiaryFmt.kcal(n.consumed)) de \(DiaryFmt.kcal(n.target!)) kcal" == "1.247 de 2.200 kcal")
    }
}

@MainActor @Suite struct RfAliDiario017Tests {
    @Test("[RF-ALI-DIARIO-017] C01 Juntar e registrar") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .breakfast)
        let before = await w.state().entries.count
        let quick = m.current!.quick.recent + m.current!.quick.favorites
        let bread = try #require(quick.first { $0.name == "Pão italiano" })
        let banana = try #require(quick.first { $0.name == "Banana" })
        m.toggle(.of(bread))
        m.toggle(.of(banana))
        #expect(m.current!.chosen.count == 2)
        await m.log(m.current!.chosen)
        let added = await logged(w).suffix(2)
        #expect(await w.state().entries.count == before + 2)
        #expect(added.map(\.name) == ["Pão italiano", "Banana"])
        #expect(added.allSatisfy { $0.meal == .breakfast })
        #expect(m.done)
        // Back in the diary, the snackbar says what was logged.
        let notice = try #require(w.changes.notice)
        #expect(noticeText(notice) == "2 itens registrados no café da manhã.")
    }

    @Test("[RF-ALI-DIARIO-017] C02 Desistir") func c02() async throws {
        let w = FoodsWorld()
        let m = await w.add()
        let before = await w.state().entries.count
        let quick = m.current!.quick.recent
        for name in ["Pão italiano", "Banana"] { if let q = quick.first(where: { $0.name == name }) { m.toggle(.of(q)) } }
        #expect(T.addFoodDiscardTitle(String(m.current!.chosen.count)) == "Descartar 2 itens escolhidos?")
        #expect(await w.state().entries.count == before)
        #expect(!m.done)
    }
}
