import Foundation
import MFPNavigation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario006Tests {
    private func planned(_ w: FoodsWorld, _ member: String) async -> [FakeEntry] {
        await w.state().entries.filter { $0.memberId == member && $0.entry.kind == .planned && $0.entry.name == "Omelete de legumes" }
    }

    @Test("[RF-ALI-DIARIO-006] C01 Comi o planejado") func rfAliDiario006C01() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        var notices: [String] = []
        m.onNotice = { n, _ in notices.append(noticeText(n)) }
        let plan = try #require(m.d.plannedMeals.first { $0.meal == .dinner })
        #expect(DiaryFmt.plannedPortion(plan.portion) == "1,25 porção")
        await m.atePlanned(plan)
        #expect(notices == ["Jantar registrado: Omelete de legumes, 1,25 porção."])
        #expect(await planned(w, "guilherme").count == 1)
        let entry = try #require(m.d.entries.first { $0.kind == .planned && $0.meal == .dinner })
        #expect(DiaryFmt.entryMeta(entry) == "1,25 porção · do cardápio")
    }

    @Test("[RF-ALI-DIARIO-006] C02 Comi diferente") func rfAliDiario006C02() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        await m.atePlanned(try #require(m.d.plannedMeals.first { $0.meal == .dinner }))
        let entry = try #require(m.d.entries.first { $0.kind == .planned && $0.meal == .dinner })
        #expect(await m.saveEdit(entry, meal: entry.meal, measureId: nil, quantity: 1))
        let saved = try #require(await planned(w, "guilherme").first?.entry)
        #expect(saved.quantity == 1 && saved.values.kcal == 410)
        #expect(DiaryFmt.entryMeta(m.d.entries.first { $0.entryId == entry.entryId }!) == "1 porção · do cardápio")
    }

    @Test("[RF-ALI-DIARIO-006] C03 Sem cardápio para a refeição") func rfAliDiario006C03() async throws {
        let m = await FoodsWorld().diary()
        // Only the dinner has a menu meal not logged yet (the lunch was logged from the menu).
        let day = try #require(m.day)
        #expect(Meal.allCases.filter { DiaryFmt.offered(day, m.d, $0) != nil } == [.dinner])
    }

    @Test("[RF-ALI-DIARIO-006] C06 Refeição com registro: \"Comi o planejado\" sai, e volta quando o último registro é removido") func rfAliDiario006C06() async throws {
        let m = await FoodsWorld().diary()
        func offered() throws -> Bool { DiaryFmt.offered(try #require(m.day), m.d, .dinner) != nil }
        #expect(try offered())
        try await m.useCases.log(try #require(m.day).context, member: "guilherme", date: today, meal: .dinner, items: [.quick(values: Macros(250, 0, 0, 0), name: "Sopa")])
        await m.load()
        #expect(try !offered())
        await m.remove(try #require(m.d.entries(of: .dinner).first))
        #expect(try offered())
    }

    @Test("[RF-ALI-DIARIO-006] C04 Membro sem meta") func rfAliDiario006C04() async throws {
        let w = FoodsWorld()
        let m = await w.diary(member: "lia")
        var notices: [String] = []
        m.onNotice = { n, _ in notices.append(noticeText(n)) }
        await m.atePlanned(try #require(m.d.plannedMeals.first { $0.meal == .dinner }))
        #expect(notices == ["Jantar registrado: Omelete de legumes, 1 porção."])
        #expect(await planned(w, "lia").first?.entry.quantity == 1)
    }

    @Test("[RF-ALI-DIARIO-006] C05 Trocar um item") func rfAliDiario006C05() async throws {
        // The example of the scenario: 1 serving of 350 kcal for a food of 115 kcal per escumadeira gives 3 escumadeiras.
        #expect(PlannedSwap.quantity(previousKcal: 350, kcalPerUnit: 115, step: PlannedSwap.step("escumadeira"), fallback: 1) == 3)
        let w = FoodsWorld()
        let m = await w.diary()
        var notices: [String] = []
        m.onNotice = { n, _ in notices.append(noticeText(n)) }
        let plan = try #require(m.d.plannedMeals.first { $0.meal == .dinner })
        let log = PlannedLog(diary: m, meal: .dinner, plans: [plan])
        #expect(log.lines.map(\.quantity) == ["1,25"])
        let ctx = try #require(m.day).context
        let rice = try #require(try await m.useCases.search(ctx, text: "arroz branco", category: nil).items.first)
        await log.pickFood(0, rice)
        let line = try #require(log.lines.first)
        #expect(line.swap?.name == "Arroz branco cozido")
        // The quantity that comes closest to the planned calories, in steps of the measure (RN-ALI-DIARIO-020).
        let step = PlannedSwap.step(line.measureId) * log.kcalPerUnit(line)
        #expect(abs(log.lineKcal(line) - plan.kcal) <= step / 2 + 0.01)
        // The member can change it before logging.
        log.lines[0].quantity = "2"
        #expect(await log.logAll())
        let entry = try #require(m.d.entries.first { $0.meal == .dinner && $0.name == "Arroz branco cozido" })
        #expect(entry.fromMenu && entry.quantity == 2 && entry.kind == .food)
        #expect(DiaryFmt.entryMeta(entry).hasSuffix("· do cardápio"))
        #expect(notices.count == 1 && notices[0].hasPrefix("Jantar registrado: Arroz branco cozido, 2 "))
    }

    @Test("[RF-ALI-DIARIO-006] C07 Item com restrição - um aviso antes de gravar; Cancelar mantém a troca, Registrar grava") func rfAliDiario006C07() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let plan = try #require(m.d.plannedMeals.first { $0.meal == .dinner })
        let log = PlannedLog(diary: m, meal: .dinner, plans: [plan])
        let ctx = try #require(m.day).context
        await log.pickRecipe(0, try #require(try await m.useCases.searchRecipes(ctx, text: "curry").first))
        let lines = log.lines, before = await w.state().entries.count
        #expect(await log.askToLogAll() == false)
        let warning = try #require(log.warning)
        #expect(warning.total == 1 && warning.conflicts.map(\.name) == ["Frango ao curry com arroz"])
        #expect(warning.conflicts[0].reasons == ["Contém leite: atenção à intolerância à lactose de Guilherme"])
        log.cancelLog()
        #expect(log.warning == nil && log.lines == lines)
        #expect(await w.state().entries.count == before)
        #expect(await log.askToLogAll() == false && log.warning != nil)
        log.cancelLog()
        #expect(await log.logAll())
        #expect(m.d.entries.contains { $0.meal == .dinner && $0.name == "Frango ao curry com arroz" })
    }

    @Test("[RF-ALI-DIARIO-006] C07 a receita apagada depois do cardápio avisa pelos ingredientes da cópia dele") func deletedRecipe() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let ctx = try #require(m.day).context
        let yogurt = try #require(try await m.useCases.search(ctx, text: "iogurte natural integral", category: nil).items.first)
        func ask(_ foods: [String]) async throws -> RestrictionWarning? {
            try await m.useCases.restrictionWarning(ctx, member: "guilherme", memberName: "Guilherme", items: [ItemToLog(kind: .recipe, id: "gone", name: "Vitamina", menuCopy: foods)])
        }
        #expect(try await ask([yogurt.foodId])?.conflicts.map(\.gone) == [false])
        // An ingredient that is gone too: what is left still warns, and the rest is said to be unchecked.
        let partly = try #require(try await ask([yogurt.foodId, "gone-too"])?.conflicts.first)
        #expect(partly.gone && partly.allergens == ["milk"] && partly.reasons.count == 2)
    }

    @Test("[RF-ALI-DIARIO-006] C08 Prato que saiu do catálogo - avisa que não conferiu e deixa registrar, com os valores do cardápio")
    func rfAliDiario006C08() async throws {
        T.portuguese = true
        let w = FoodsWorld()
        let m = await w.diary()
        let plan = try #require(m.d.plannedMeals.first { $0.meal == .dinner })
        let copy = (plan.ingredients ?? []).map(\.foodId)
        await w.gateway.update { s in
            s.recipes.removeAll { $0.recipeId == plan.recipeId }
            s.family.removeAll { copy.contains($0.foodId) }
            s.base.removeAll { copy.contains($0.foodId) }
            s.extra.removeAll { copy.contains($0.foodId) }
        }
        let log = PlannedLog(diary: m, meal: .dinner, plans: [plan])
        let before = await w.state().entries.count
        #expect(await log.askToLogAll() == false)
        let c = try #require(log.warning?.conflicts.first)
        #expect(c.gone && c.title == "Não foi possível conferir as restrições de Guilherme")
        #expect(c.question == "\(plan.recipeName) não está mais no catálogo. O aviso não impede: registrar mesmo assim?")
        #expect(await w.state().entries.count == before)
        log.cancelLog()
        #expect(await log.logAll())
        #expect(m.d.entries.contains { $0.meal == .dinner && $0.name == plan.recipeName })
    }

    @Test("[RF-ALI-DIARIO-006] C07 a leitura que falha não registra e a folha diz") func unreadPlanned() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let log = PlannedLog(diary: m, meal: .dinner, plans: [try #require(m.d.plannedMeals.first { $0.meal == .dinner })])
        let before = await w.state().entries.count
        await w.gateway.failReads(of: "guilherme", times: 1)
        #expect(await log.askToLogAll() == false)
        #expect(m.error == ActionError(FoodsError(.network, "offline")) && !log.checking && log.warning == nil)
        #expect(await w.state().entries.count == before)
        #expect(await log.askToLogAll())
    }

    @Test("[RF-ALI-DIARIO-006] C07 quantidade mudada e desfeita depois da resposta - o botão volta a registrar") func changedAndBack() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let log = PlannedLog(diary: m, meal: .dinner, plans: [try #require(m.d.plannedMeals.first { $0.meal == .dinner })])
        let lines = log.lines, before = await w.state().entries.count
        await w.gateway.holdReads(of: "guilherme")
        let asked = Task { await log.askToLogAll() }
        while await w.gateway.waitingReads(of: "guilherme") == 0 { await Task.yield() }
        #expect(log.checking)
        log.lines[0].quantity = "2"
        await w.gateway.answerReads(of: "guilherme")
        #expect(await asked.value == false)
        #expect(await w.state().entries.count == before)
        log.lines = lines
        #expect(!log.checking)
        #expect(await log.askToLogAll())
    }

    @Test("[RF-ALI-DIARIO-006] C07 \"Trocar\" aberto e fechado enquanto as leituras chegam - não registra sem novo toque") func swapOpenedMeanwhile() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let log = PlannedLog(diary: m, meal: .dinner, plans: [try #require(m.d.plannedMeals.first { $0.meal == .dinner })])
        let before = await w.state().entries.count
        await w.gateway.holdReads(of: "guilherme")
        let asked = Task { await log.askToLogAll() }
        while await w.gateway.waitingReads(of: "guilherme") == 0 { await Task.yield() }
        log.openSwap(0)
        log.swapping = nil
        #expect(!log.checking)
        await w.gateway.answerReads(of: "guilherme")
        #expect(await asked.value == false)
        #expect(log.warning == nil)
        #expect(await w.state().entries.count == before)
        #expect(await log.askToLogAll())
    }

    @Test("[RF-ALI-DIARIO-006] C07 escolha da medida aberta e fechada enquanto as leituras chegam - não registra sem novo toque") func measuresOpenedMeanwhile() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let ctx = try #require(m.day).context
        let banana = try #require(try await m.useCases.search(ctx, text: "banana", category: nil).items.first)
        let log = PlannedLog(diary: m, meal: .dinner, plans: [try #require(m.d.plannedMeals.first { $0.meal == .dinner })])
        // The planned recipe has only servings: there is nothing to choose.
        log.openMeasures(0)
        #expect(log.picking == nil)
        await log.pickFood(0, banana)
        try #require(log.lines[0].swap?.kind == .food)
        let before = await w.state().entries.count
        await w.gateway.holdReads(of: "guilherme")
        let asked = Task { await log.askToLogAll() }
        while await w.gateway.waitingReads(of: "guilherme") == 0 { await Task.yield() }
        log.openMeasures(0)
        #expect(log.picking == 0)
        log.picking = nil
        #expect(!log.checking)
        await w.gateway.answerReads(of: "guilherme")
        #expect(await asked.value == false)
        #expect(log.warning == nil)
        #expect(await w.state().entries.count == before)
    }

    @Test("[RF-ALI-DIARIO-006] C01 Registrar tudo sem um item e com outra porção") func rfAliDiario006C01Lines() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let plan = try #require(m.d.plannedMeals.first { $0.meal == .dinner })
        let log = PlannedLog(diary: m, meal: .dinner, plans: [plan])
        log.lines[0].quantity = "3,5"
        #expect(await log.logAll() == false)
        #expect(log.error(log.lines[0]) == "Informe de 0,25 a 3 porções, de 0,25 em 0,25.")
        log.lines[0].quantity = "1"
        #expect(await log.logAll())
        #expect(await planned(w, "guilherme").first?.entry.quantity == 1)
        log.lines[0].checked = false
        #expect(log.chosen.isEmpty)
    }

    @Test("[RF-ALI-DIARIO-006] C01 Comi o planejado: voltar ao diário mostra o cardápio aprovado depois da primeira leitura (DIV-1179)")
    func rfAliDiario006C01MenuApprovedLater() async throws {
        let w = FoodsWorld()
        await w.gateway.update { $0.planned = [:] }
        let m = await w.diary()
        #expect(m.d.plannedMeals.isEmpty)
        await w.gateway.update { $0.planned = ["guilherme": [FakeFoodsData.today: FakeFoodsData.plannedToday]] }
        await m.load()
        #expect(m.d.plannedMeals.contains { $0.meal == .dinner })
    }

    @Test("[RF-ALI-DIARIO-003] C05 em português, ponto seguido de três algarismos é milhar (DEC-2011)")
    func thousandsTyped() {
        T.portuguese = true
        let read = ["1.500", "1.500,5", "1500", "1,5", "1.5", "1.50", "0.500", "1,500"].map(DiaryFmt.parseQuantity)
        #expect(read == [1500, 1500.5, 1500, 1.5, 1.5, 1.5, 0.5, 1.5])
        #expect(QuickCalories.number("1.200") == 1200)
        #expect(FoodRules.parseDecimal("1.500", portuguese: true) == 1500)
    }

    @Test("[RF-ALI-DIARIO-003] C05 em inglês, vírgula seguida de três algarismos é milhar (DEC-2011)")
    func thousandsTypedInEnglish() {
        let read = ["1,500", "1,500.5", "1,5", "1.500", "0,500"].map { FoodRules.parseDecimal($0) }
        #expect(read == [1500, 1500.5, 1.5, 1.5, 0.5])
    }

    @Test("[RF-ALI-DIARIO-006] C05 trocar por um item quase sem calorias - a quantidade sugerida é lida como foi escrita, e acima do limite pede outra")
    func swapForAlmostNoCalories() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let plan = try #require(m.d.plannedMeals.first { $0.meal == .dinner })
        func pick(_ kcalPerMl: Double) -> PlannedLog {
            let log = PlannedLog(diary: m, meal: .dinner, plans: [plan])
            log.pick(0, .init(kind: .food, id: "cafe", name: "Café", liquid: true, measures: [], kcalPer: ["milliliter": kcalPerMl]), measureId: "milliliter")
            return log
        }
        // 1,500 mL keeps the calories: the field reads it back as 1500, not as 1.5.
        let coffee = pick(plan.kcal / 1500)
        #expect(coffee.lines[0].quantity == "1500")
        #expect(coffee.qty(coffee.lines[0]) == 1500)
        #expect(!coffee.invalid(coffee.lines[0]))
        // 12,000 mL is above what the service takes, also when it is written in fl oz.
        let water = pick(plan.kcal / 12_000)
        #expect(water.invalid(water.lines[0]))
        #expect(await water.askToLogAll() == false)
        #expect(water.error(water.lines[0]) == T.addFoodQuantityTooLarge)
        UnitsInUse.$override.withValue(.imperial) {
            let ounces = pick(plan.kcal / 12_000)
            #expect(DiaryFmt.parseQuantity(ounces.lines[0].quantity).map { $0 < 500 } == true)
            #expect(ounces.invalid(ounces.lines[0]))
        }
    }
}
