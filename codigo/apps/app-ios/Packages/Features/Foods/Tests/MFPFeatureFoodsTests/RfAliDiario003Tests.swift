import Foundation
import MFPNavigation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario003Tests {
    @Test("[RF-ALI-DIARIO-003] C01 Registro com a medida do alimento") func rfAliDiario003C01() async throws {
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

    @Test("[RF-ALI-DIARIO-003] C01 Registrar fecha na hora: com o dia ainda sendo relido, um segundo toque não grava de novo")
    func rfAliDiario003C01NoDoubleLog() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .lunch)
        let bread = try await open(m, "pão it", "Pão italiano")
        m.choose(HowMuch(bread, food: m.detailFood, quantity: "2").chosen)
        let before = await logged(w).count
        await w.gateway.update { $0.diaryDelay = .seconds(3) }
        let first = Task { await m.log(m.current!.chosen) }
        // The day is still being read: the chosen list is already empty and "Quanto?" already closed.
        for _ in 0..<100 where m.logs == 0 { try await Task.sleep(for: .milliseconds(10)) }
        #expect(m.logs == 1)
        #expect(m.current!.chosen.isEmpty)
        await m.log(m.current!.chosen)
        await w.gateway.update { $0.diaryDelay = .zero }
        await first.value
        #expect(await logged(w).count == before + 1)
    }

    @Test("[RF-ALI-DIARIO-003] C02 Trocar a medida") func rfAliDiario003C02() async throws {
        let m = await FoodsWorld().add()
        let bread = try await open(m, "pão it", "Pão italiano")
        let grams = try #require(HowMuch(bread, food: m.detailFood, quantity: "1").measures.first { $0.measureId == "gram" })
        let h = HowMuch(bread, food: m.detailFood, measureId: grams.measureId, quantity: "80")
        #expect(DiaryFmt.kcal(h.values.kcal) == "182")
    }

    @Test("[RF-ALI-DIARIO-003] C03 Escolher outra refeição") func rfAliDiario003C03() async throws {
        let w = FoodsWorld(now: at(8))
        let m = await w.add()
        m.setMeal(.afternoonSnack)
        let banana = try await open(m, "banana", "Banana")
        await m.log([HowMuch(banana, food: m.detailFood, quantity: "1").chosen])
        #expect(await logged(w).last?.meal == .afternoonSnack)
    }

    @Test("[RF-ALI-DIARIO-003] C04 Cadastrar a partir da busca") func rfAliDiario003C04() {
        T.portuguese = true
        #expect(T.addFoodCreateWhat == "Cadastrar o quê?")
        #expect(T.addFoodNewFood == "Novo alimento" && T.addFoodNewRecipe == "Nova receita")
    }

    @Test("[RF-ALI-DIARIO-003] C04 Cadastrar a partir da busca: volta com o item novo na lista (DIV-1311)") func rfAliDiario003C04Back() async throws {
        let w = FoodsWorld()
        let m = await w.add()
        let text = "biscoito de polvilho"
        m.setText(text)
        await m.runSearch(try #require(m.current).context, text)
        #expect(m.current?.search?.value?.foods.isEmpty == true)
        let form = await w.form()
        form.edit { $0.name = "Biscoito de polvilho"; $0.carbsG = "80"; $0.proteinG = "2"; $0.fatG = "15" }
        #expect(await form.save() == nil)
        await m.load()
        #expect(m.current?.search?.value?.foods.map(\.name) == ["Biscoito de polvilho"])
        #expect(m.current?.text == text)
    }

    @Test("[RF-ALI-DIARIO-003] C05 Quantidade inválida") func rfAliDiario003C05() async throws {
        let w = FoodsWorld()
        let m = await w.add()
        let banana = try await open(m, "banana", "Banana")
        #expect(HowMuch(banana, food: m.detailFood, quantity: "0").quantity == nil)
        #expect(HowMuch(banana, food: m.detailFood, quantity: "").quantity == nil)
        #expect(FoodUnits.quantityError("0") == "Informe uma quantidade maior que 0.")
        #expect(FoodUnits.quantityError("") == "Informe uma quantidade maior que 0.")
        // Above what the diary takes, it says the opposite (ALI-P-72).
        for text in ["10000", "10.000", "12000"] {
            #expect(HowMuch(banana, food: m.detailFood, measureId: "gram", quantity: text).quantity == nil)
            #expect(FoodUnits.quantityError(text) == "Informe uma quantidade menor.")
        }
        #expect(HowMuch(banana, food: m.detailFood, measureId: "gram", quantity: "9999").quantity == 9999)
        UnitsInUse.$override.withValue(.imperial) {
            // 352.8 oz are 10,001.71 g, which the service refuses; 352.7 oz are 9,998.88 g.
            #expect(HowMuch(banana, food: m.detailFood, measureId: "gram", quantity: "352,8").quantity == nil)
            #expect(HowMuch(banana, food: m.detailFood, measureId: "gram", quantity: "352,7").quantity != nil)
        }
        #expect(!m.done)
    }

    @Test("[RF-ALI-DIARIO-003] C07 Alimento que não combina com a dieta - o aviso pergunta se registra mesmo assim")
    func rfAliDiario003C07() {
        T.portuguese = true
        let own = DietaryRestrictions(diet: "vegetarian", restrictions: [], excludedAllergens: [])
        let c = RestrictionConflict("Frango grelhado", allergens: ["milk"], notForDiets: ["vegetarian"], own: own, member: "Marina")
        #expect(c.title == "Não combina com a dieta vegetariana de Marina")
        #expect(c.question == "O aviso não impede: registrar mesmo assim?")
    }

    @Test("[RF-ALI-DIARIO-003] A receita que rende uma porção só diz \"rende 1 porção\" (ALI-P-74)")
    func recipeOfOneServing() {
        T.portuguese = true
        #expect(DiaryFmt.recipeSubtitle(servings: 1, "leite", "intolerância à lactose", "Guilherme")
            == "Receita da família · rende 1 porção · contém leite: atenção à intolerância à lactose de Guilherme")
        #expect(DiaryFmt.recipeSubtitle(servings: 4, "leite", "intolerância à lactose", "Guilherme").contains("rende 4 porções"))
    }

    @Test("[RF-ALI-DIARIO-003] C06 Alimento com restrição do membro") func rfAliDiario003C06() async throws {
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

    @Test("[RF-ALI-DIARIO-003] C01 o total do dia aparece sem esperar os favoritos")
    func dayBeforeFavorites() async throws {
        let w = FoodsWorld { $0.favoritesDelay = .seconds(20) }
        let m = DiaryModel(useCases: w.useCases, changes: w.changes)
        let load = Task { await m.load() }
        defer { load.cancel() }
        for _ in 0..<200 where m.day?.diary.value == nil { try await Task.sleep(for: .milliseconds(10)) }
        #expect(m.day?.diary.value?.totals.kcal ?? 0 > 0)
        #expect(m.day?.favorites.isEmpty == true)
    }

    @Test("[RF-ALI-DIARIO-003] C01 uma leitura antiga que chega depois não cobre o total novo")
    func olderReadDoesNotReplaceTheNewer() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let entry = try #require(m.day?.diary.value?.entries.first)
        let reads = await w.gateway.diaryReads
        await w.gateway.update { $0.diaryDelay = .seconds(1) }
        let old = Task { await m.refresh() }
        while await w.gateway.diaryReads == reads { await Task.yield() }
        await w.gateway.update { s in
            s.diaryDelay = .zero
            s.entries.removeAll { $0.entry.entryId == entry.entryId }
        }
        await m.refresh()
        let total = m.day?.diary.value?.totals
        #expect(m.day?.diary.value?.entries.contains { $0.entryId == entry.entryId } == false)
        await old.value
        #expect(m.day?.diary.value?.totals == total)
        #expect(m.day?.diary.value?.entries.contains { $0.entryId == entry.entryId } == false)
    }
}
