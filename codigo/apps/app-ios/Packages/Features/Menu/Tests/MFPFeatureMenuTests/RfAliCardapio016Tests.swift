import Foundation
import MFPContracts
import MFPNetworking
import MFPStorage
import MFPTesting
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

private let mon = MenuDay(2026, 12, 14), tue = MenuDay(2026, 12, 15), wed = MenuDay(2026, 12, 16), thu = MenuDay(2026, 12, 17)
private let bread = "receita-pao-com-ovos-mexidos", tofu = "receita-tofu-xadrez", fruit = "receita-fruta-com-castanhas", omelette = "receita-omelete-de-legumes"
private let porridge = "receita-mingau-de-aveia", curry = "receita-frango-ao-curry-com-arroz"

private func day(_ date: MenuDay, dinner: String? = omelette) -> [MealChoice] {
    [MealChoice(date, .breakfast, bread), MealChoice(date, .lunch, tofu), MealChoice(date, .afternoonSnack, fruit), MealChoice(date, .dinner, dinner)]
}

/// RF-ALI-CARDAPIO-016: "Montar passo a passo" (prototype Cardapio, `montarInicio` to `montarSubstituir`).
@MainActor @Suite struct RfAliCardapio016Tests {
    @Test("[RF-ALI-CARDAPIO-016] C01 Começar pelo passo a passo - abre com as quatro refeições marcadas e o que o app já considera")
    func c01() async throws {
        let m = await MenuWorld(.planning).plan()
        let s = try #require(m.content)
        #expect(s.step == .start && s.meals == [.breakfast, .lunch, .afternoonSnack, .dinner])
        #expect(consideredText(s)?.hasPrefix("Metas de Guilherme e Marina. Sem leite e amendoim para Guilherme") == true)
        #expect(!m.canGoWeek(week.adding(weeks: -1)) && m.canGoWeek(week))
        await m.begin()
        #expect(m.day == mon)
        let progress = planSteps(try #require(m.content), try #require(m.plan))
        #expect(progress.caption == "Dia 1 de 7" && progress.steps.first?.1 == "Segunda, 14 (atual)")
    }

    @Test("[RF-ALI-CARDAPIO-016] C02 Gerar direto, sem o passo a passo - monta a semana inteira sem pedir nenhuma escolha")
    func c02() async throws {
        let w = MenuWorld(.planning)
        let m = await w.week(nextWeek)
        #expect(m.menu == nil)
        _ = await m.generate(replaceExisting: false, includeLateSnack: false)
        let menu = try #require(await w.menu(nextWeek))
        #expect(menu.status == .draft && Set(menu.meals.map(\.date)) == Set(MenuRules.weekDays(nextWeek)))
        #expect(await w.kept() == nil)
    }

    @Test("[RF-ALI-CARDAPIO-016] C01 escolher as refeições a planejar - sem nenhuma, não começa; o lanche da noite entra na ordem do dia")
    func meals() async throws {
        let w = MenuWorld(.planning)
        let m = await w.plan()
        for meal in PlanDraft.firstMeals { m.toggle(meal) }
        await m.begin()
        #expect(m.content?.step == .start)
        m.toggle(.lateSnack)
        m.toggle(.lunch)
        await m.begin()
        #expect(m.openMeal == .lunch && m.plan?.meals == [.lunch, .lateSnack])
        // The meals nobody wants planned go as "Não planejar".
        let sent = m.plan?.toSend([mon]) ?? []
        #expect(sent == [MealChoice(mon, .breakfast, nil), MealChoice(mon, .afternoonSnack, nil), MealChoice(mon, .dinner, nil)])
    }

    @Test("[RF-ALI-CARDAPIO-016] C03 Escolher as refeições de um dia - 3 sugestões, a próxima refeição abre e Próximo dia leva à terça")
    func c03() async throws {
        let w = await MenuWorld(.planning).keep([])
        let m = await w.plan(.day(mon))
        #expect(m.openMeal == .breakfast && m.suggestions?.count == 3)
        await m.choose(.breakfast, bread)
        #expect(m.openMeal == .lunch && m.suggestions == nil)  // being calculated
        #expect(m.planned(.breakfast)?.recipeName == nil)
        await m.loadPreviews()
        #expect(m.suggestions?.count == 3 && m.planned(.breakfast)?.recipeName == "Pão com ovos mexidos")
        #expect(m.plan?.isReady(mon) == false)
        while let meal = m.openMeal {
            await m.choose(meal, try #require(m.suggestions?.first).recipeId)
            await m.loadPreviews()
        }
        #expect(await w.kept()?.openMeals(mon) == [])
        m.next()
        #expect(m.day == tue)
    }

    @Test("[RF-ALI-CARDAPIO-016] C04 A cobertura e as quantidades de cada um vêm do serviço")
    func c04() async throws {
        let m = await MenuWorld(.planning).keep(day(mon)).plan(.day(mon))
        #expect(m.preview?.coverage.map(\.memberId) == ["guilherme", "marina"])
        #expect(m.preview?.coverage.map(\.kcal) == [100, 100])
        let lunch = try #require(m.planned(.lunch))
        #expect(MFmt.plannedAmount(lunch, "guilherme") == "145 g de arroz branco cru")
        #expect(MFmt.plannedAmount(lunch, "marina") == "90 g de arroz branco cru")
        #expect(MFmt.plannedAmount(try #require(m.planned(.dinner)), "guilherme") == "1 porção")
    }

    @Test("[RF-ALI-CARDAPIO-016] C05 Ver todas traz o que não combina com o aviso, e deixa escolher")
    func c05() async throws {
        let w = await MenuWorld(.planning).keep(Array(day(mon).prefix(1)))
        let m = await w.plan(.day(mon))
        #expect(m.suggestions?.contains { $0.recipeId == curry } == false)
        let dish = try #require(dishOptions(m.dishes.value ?? [], for: .lunch, search: "curry").first)
        let s = try #require(m.content)
        #expect(MFmt.dishNotice(dish, .lunch, s.context.members, s.restrictions) == "Não combina com a dieta de Marina. Contém leite: Guilherme.")
        #expect(MFmt.dishNotice(try #require(m.dish(omelette)), .lunch, s.context.members, s.restrictions) == "Receita de jantar.")
        await m.choose(.lunch, curry)
        #expect(m.plan?.dish(mon, .lunch) == curry)
        #expect(await w.kept()?.accepted == [curry])
    }

    @Test("[RF-ALI-CARDAPIO-016] C06 Repetir em outros dias - pergunta antes de trocar o que já foi escolhido")
    func c06() async throws {
        let w = await MenuWorld(.planning).keep(day(mon) + [MealChoice(wed, .breakfast, porridge)])
        let m = await w.plan(.day(mon))
        func breakfasts() async -> [String?] { let kept = await w.kept(); return [tue, wed, thu].map { kept?.dish($0, .breakfast) } }
        func repeatBreakfast() async {
            m.openRepeat(.breakfast)
            for d in [tue, wed, thu] { m.toggleRepeatDay(d) }
            #expect(repeatButtonText(m.repeatDays.count) == "Repetir em 3 dias")
            await m.repeatMeal()
            #expect(m.repeatConflicts == [wed])
        }
        await repeatBreakfast()
        #expect(await breakfasts() == [nil, porridge, nil])  // nothing changes before the answer
        await m.repeatMeal(replacing: false)
        #expect(await breakfasts() == [bread, porridge, bread])
        await repeatBreakfast()
        await m.repeatMeal(replacing: true)
        #expect(await breakfasts() == [bread, bread, bread])
        #expect(m.sheet == nil && m.repeatConflicts.isEmpty)
    }

    @Test("[RF-ALI-CARDAPIO-016] C07 Completar com o app - mantém o que foi escolhido e abre o resumo")
    func c07() async throws {
        let w = await MenuWorld(.planning).keep(day(mon) + [MealChoice(tue, .dinner, nil)])
        let m = await w.plan(.day(tue))
        await m.complete()
        #expect(m.waiting == .ready && m.day == tue)  // until the phrases are over
        m.finishCompleting()
        #expect(m.waiting == nil && m.content?.step == .summary)
        let done = try #require(await w.kept())
        #expect(done.missing(MenuRules.weekDays(nextWeek)) == 0)
        #expect(done.choices.filter { $0.date == mon } == day(mon))
        #expect(done.choice(tue, .dinner) == MealChoice(tue, .dinner, nil))
        #expect(m.choiceText(tue, .dinner) == "Sem planejar" && m.choiceText(mon, .lunch) == "Tofu xadrez com arroz")
    }

    @Test("[RF-ALI-CARDAPIO-016] C08 Criar o rascunho - envia as escolhas, esquece a montagem e a semana abre em Rascunho")
    func c08() async throws {
        let w = await MenuWorld(.planning).keep(day(mon))
        let m = await w.plan(.summary)
        #expect(missingText(try #require(m.plan).missing(try #require(m.content).days)) == "24 refeições sem escolha.")
        #expect(m.canCreate)
        #expect(await m.create())
        #expect(w.changes.take().map(noticeText) == "Cardápio de 14 a 20 dez criado em rascunho.")
        let menu = try #require(await w.menu(nextWeek))
        #expect(menu.status == .draft && menu.meals.map(\.recipeId) == [bread, tofu, fruit, omelette])
        #expect(await w.kept() == nil)
        let opened = await w.week(nextWeek)
        #expect(opened.s?.stoppedPlan == nil && MenuRules.emptyMeals(opened.menu, tue).count == 4)
        #expect(opened.warnings.contains { $0.id == "empty-meals" })
    }

    @Test("[RF-ALI-CARDAPIO-016] C08 só com escolhas de refeições que saíram da montagem não há cardápio para criar")
    func c08WithoutChoices() async throws {
        let m = await MenuWorld(.planning).keep([MealChoice(mon, .breakfast, bread)]).plan()
        m.toggle(.breakfast)
        await m.begin()
        m.go(.summary)
        #expect(!m.canCreate)
    }

    @Test("[RF-ALI-CARDAPIO-016] C04 a cobertura de antes fica na tela, sem dizer que o dia fechou, até a conta nova chegar")
    func c04WhileCalculating() async throws {
        let m = await MenuWorld(.planning).keep(Array(day(mon).prefix(3))).plan(.day(mon))
        let before = try #require(m.preview)
        await m.choose(.dinner, omelette)
        #expect(m.preview == before && !m.isDayCalculated)
        await m.loadPreviews()
        #expect(m.preview != before && m.isDayCalculated)
    }

    @Test("[RF-ALI-CARDAPIO-016] C09 Semana que já tem cardápio - confirma antes, e cancelar não muda nada")
    func c09() async throws {
        let w = await MenuWorld(.planning).withDraft().keep(day(mon))
        let before = await w.menu(nextWeek)
        let m = await w.plan(.summary)
        #expect(await !m.create())
        #expect(m.replacing)
        #expect(await w.menu(nextWeek) == before)
        m.replacing = false
        #expect(await w.menu(nextWeek) == before)
        #expect(await m.create(replaceExisting: true))
        #expect(await w.menu(nextWeek)?.meals.count == 4)
    }

    @Test("[RF-ALI-CARDAPIO-016] C09 o cardápio que outra pessoa criou no meio da montagem também pergunta antes")
    func c09Meanwhile() async throws {
        let w = await MenuWorld(.planning).keep(day(mon))
        let m = await w.plan(.summary)
        _ = await w.withDraft()
        #expect(await !m.create())
        #expect(m.replacing && m.error?.code == "menu-exists")
    }

    @Test("[RF-ALI-CARDAPIO-016] C10 Deixar uma refeição sem planejar - não conta como falta, e dá para mudar de ideia")
    func c10() async throws {
        let w = await MenuWorld(.planning).keep(Array(day(mon).prefix(3)))
        let m = await w.plan(.day(mon))
        await m.choose(.dinner, nil)
        #expect(await w.kept()?.openMeals(mon) == [])
        #expect(m.choiceText(mon, .dinner) == "Sem planejar" && m.openMeal == nil)
        await m.swap(.dinner)
        #expect(m.openMeal == .dinner && m.choiceText(mon, .dinner) == "Sem escolha")
    }

    @Test("[RF-ALI-CARDAPIO-016] C11 Parar e continuar depois - Continuar abre a quarta, e voltar leva à terça")
    func c11() async throws {
        let w = await MenuWorld(.planning).keep(day(mon) + day(tue))
        let opened = await w.week(nextWeek)
        #expect(stoppedPlanText(try #require(opened.s?.stoppedPlan), today: fakeMenuToday) == "Você começou a montar esta semana. 2 de 7 dias prontos.")
        let m = await w.plan(resume: true)
        #expect(m.day == wed)
        #expect(planSteps(try #require(m.content), try #require(m.plan)).steps.first?.1 == "Segunda, 14, pronto")
        #expect(m.back() && m.day == tue)
        #expect(m.back() && m.day == mon)
        #expect(m.back() && m.content?.step == .start)
        #expect(!m.back())
    }

    @Test("[RF-ALI-CARDAPIO-016] C11 Descartar esquece a montagem")
    func c11Discard() async throws {
        let w = await MenuWorld(.planning).keep(day(mon))
        let m = await w.week(nextWeek)
        await m.discardPlan()
        #expect(m.s?.stoppedPlan == nil)
        #expect(await w.kept() == nil)
    }

    @Test("[RF-ALI-CARDAPIO-016] C12 Receita excluída enquanto a montagem estava parada - a refeição volta a ficar sem escolha")
    func c12() async throws {
        let w = await MenuWorld(.planning).keep(day(mon) + day(tue, dinner: "receita-excluida"))
        let m = await w.plan(.day(tue))
        #expect(m.openMeal == .dinner)
        #expect(await w.kept()?.openMeals(tue) == [.dinner])
        #expect(await w.kept()?.openMeals(mon) == [])
    }

    @Test("[RF-ALI-CARDAPIO-016] C12 a receita excluída no meio da montagem também reabre a refeição")
    func c12Meanwhile() async throws {
        let w = await MenuWorld(.planning).keep(day(mon))
        let m = await w.plan()
        await w.edit { $0.recipes.removeAll { $0.recipeId == omelette } }
        m.go(.day(mon))
        await m.loadPreviews()
        #expect(m.openMeal == .dinner)
    }

    @Test("[RF-ALI-CARDAPIO-016] C12 a receita excluída depois de calculada, ao criar, reabre a refeição em vez de falhar sempre")
    func c12OnCreate() async throws {
        let w = await MenuWorld(.planning).keep(day(mon) + day(tue, dinner: porridge))
        let m = await w.plan(.summary)
        #expect(m.plan?.openMeals(mon) == [])
        await w.edit { $0.recipes.removeAll { $0.recipeId == omelette } }
        #expect(await !m.create())
        #expect(m.error?.code == "recipe-not-found" && !m.replacing)
        #expect(m.plan?.openMeals(mon) == [.dinner] && m.plan?.openMeals(tue) == [])
        #expect(await m.create())
    }

    @Test("[RF-ALI-CARDAPIO-016] C12 ao continuar, o prato que passou a ter conflito volta a ficar sem escolha, menos o escolhido com o aviso (RN-ALI-CARDAPIO-022)")
    func c12Conflict() {
        let dishes = [bread, fruit, omelette, tofu].map { Dish(recipeId: $0, food: false, name: $0, meals: [], perServing: .zero, warnings: $0 == tofu ? ["allergen:soy"] : []) }
        var plan = PlanDraft(weekStart: nextWeek, meals: PlanDraft.firstMeals, choices: day(mon), savedOn: fakeMenuToday)
        #expect(plan.with(catalog: dishes).openMeals(mon) == [.lunch])
        plan.accepted = [tofu]
        #expect(plan.with(catalog: dishes).choices.count == 4)
    }

    @Test("[RF-ALI-CARDAPIO-016] C13 Sem permissão - o dependente não entra no passo a passo, nem ninguém numa semana que passou")
    func c13() async throws {
        #expect(await MenuWorld(.dependent).plan().state == .ready(nil))
        #expect(await MenuWorld(.dependent).week(nextWeek).s?.canEdit == false)
        let w = MenuWorld(.planning)
        let past = MenuPlanModel(weekStart: week.adding(weeks: -1), useCases: w.useCases, changes: w.changes)
        await past.load()
        #expect(past.state == .ready(nil))
    }

    @Test("[RF-ALI-CARDAPIO-016] C14 Copiar o jantar de ontem no almoço - o jantar vem primeiro e o de segunda não muda")
    func c14() async throws {
        let w = await MenuWorld(.planning).keep(day(mon) + [MealChoice(tue, .breakfast, porridge)])
        let m = await w.plan(.day(tue))
        let source = try #require(m.copySource)
        #expect(copyTitle(source) == "Copiar de segunda" && !source.fromMenu)
        #expect(source.meals.map(\.meal) == [.dinner, .afternoonSnack, .lunch, .breakfast])
        await m.choose(.lunch, source.meals[0].recipeId)
        #expect(await w.kept()?.dish(tue, .lunch) == omelette)
        #expect(await w.kept()?.choices.filter { $0.date == mon } == day(mon))
    }

    @Test("[RF-ALI-CARDAPIO-016] C15 Copiar no primeiro dia - do domingo do cardápio da semana anterior")
    func c15() async throws {
        let m = await MenuWorld(.planning).keep(Array(day(mon).prefix(1))).plan(.day(mon))
        let source = try #require(m.copySource)
        #expect(copyTitle(source) == "Copiar de domingo, 13" && source.fromMenu)
        #expect(source.date < nextWeek && T.menuPlanFromLastWeek == "Do cardápio da semana anterior")
        #expect(source.meals.first?.recipeId == "receita-sopa-de-lentilha")
    }

    @Test("[RF-ALI-CARDAPIO-016] C15 na semana atual, os dias são de hoje em diante e o primeiro copia do dia anterior do cardápio (RN-ALI-CARDAPIO-021)")
    func c15ThisWeek() throws {
        let days = MenuRules.planDays(week, today: fakeMenuToday)
        #expect(days == [fakeMenuToday, MenuDay(2026, 12, 13)])
        let friday = MenuDay(2026, 12, 11)
        let menu = [fakeMeal(friday, .lunch, tofu, [1, 1, 1]), fakeMeal(friday, .dinner, omelette, [1, 1, 1]), fakeMeal(fakeMenuToday, .lunch, bread, [1, 1, 1])]
        let plan = PlanDraft(weekStart: week, meals: PlanDraft.firstMeals, savedOn: fakeMenuToday)
        let source = try #require(CopySource(plan, fakeMenuToday, days: days, before: menu) { $0 != tofu })
        #expect(source.date == friday && source.fromMenu && source.meals == [.init(meal: .dinner, recipeId: omelette)])
        #expect(plan.copyingDay(fakeMenuToday, from: source).choices == [MealChoice(fakeMenuToday, .dinner, omelette)])
    }

    @Test("[RF-ALI-CARDAPIO-016] C16 Copiar o dia inteiro - só preenche o que estava sem escolha")
    func c16() async throws {
        let w = await MenuWorld(.planning).keep(day(mon) + [MealChoice(tue, .breakfast, porridge)])
        let m = await w.plan(.day(tue))
        await m.copyDay()
        let kept = try #require(await w.kept())
        #expect(PlanDraft.firstMeals.map { kept.dish(tue, $0) } == [porridge, tofu, fruit, omelette])
    }

    @Test("[RF-ALI-CARDAPIO-016] C17 Sem dia anterior - Copiar de só aparece a partir da terça")
    func c17() async throws {
        let w = await MenuWorld(.planning).keep(Array(day(mon).prefix(1)))
        await w.edit { $0.menus = [:] }
        let m = await w.plan(.day(mon))
        #expect(m.copySource == nil)
        m.go(index: 1)
        #expect(m.day == tue && m.copySource.map(copyTitle) == "Copiar de segunda")
    }

    @Test("[RF-ALI-CARDAPIO-016] sem conexão, as escolhas continuam na tela e Tentar de novo calcula o dia (RN-ALI-CARDAPIO-021)")
    func offline() async throws {
        let w = await MenuWorld(.planning).keep(day(mon))
        let m = await w.plan()
        await w.edit { $0.failPreviewWith = MenuError(.network) }
        m.go(.day(mon))
        await m.loadPreviews()
        #expect(m.previewError.map(planErrorText) == "Sem conexão para calcular o dia. Suas escolhas continuam guardadas neste aparelho.")
        #expect(m.choiceText(mon, .dinner) == "Omelete de legumes" && m.preview == nil)
        await m.complete()
        #expect(m.waiting == nil && m.completeError?.code == "network")
        await w.edit { $0.failPreviewWith = nil }
        await m.loadPreviews()
        #expect(m.previewError == nil && m.preview?.coverage.count == 2)
    }

    @Test("[RF-ALI-CARDAPIO-016] a montagem fica 7 dias ou até a semana passar, e sai com a conta (RN-ALI-CARDAPIO-022, RN-IDF-AUTH-007)")
    func alive() async throws {
        let plan = PlanDraft(weekStart: nextWeek, meals: [.lunch], choices: [MealChoice(mon, .lunch, nil)], savedOn: fakeMenuToday)
        #expect(plan.isAlive(MenuDay(2026, 12, 18)) && !plan.isAlive(MenuDay(2026, 12, 19)))
        #expect(!PlanDraft(weekStart: week, meals: [.lunch], savedOn: fakeMenuToday).isAlive(mon))
        let old = await MenuWorld(.planning).keep(day(mon), savedOn: MenuDay(2026, 12, 1))
        #expect(await old.week(nextWeek).s?.plan == nil)
        #expect(await old.kept() == nil)
        let cache = InMemoryCacheStore(), store = MenuPlanStore(cache: cache)
        await store.write(familyId: "f-1", memberId: "m-1", plan)
        #expect(await store.read(familyId: "f-1", memberId: "m-1", weekStart: nextWeek) == plan)
        #expect(await store.read(familyId: "f-1", memberId: "m-2", weekStart: nextWeek) == nil)
        await cache.set(Data("{".utf8), forKey: MenuPlanStore.key("f-1", "m-1", nextWeek))
        #expect(await store.read(familyId: "f-1", memberId: "m-1", weekStart: nextWeek) == nil)
    }

    @Test("[RF-ALI-CARDAPIO-016] C08 o comando leva as escolhas como o contrato pede")
    func contract() async throws {
        let transport = StubTransport(body: Data(#"{"result":{"menuId":"m-1","warnings":["empty-meal:2026-12-14:dinner"]},"version":1}"#.utf8))
        let g = HTTPMenuGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: transport), locale: "pt-BR")
        let warnings = try await g.generateMenu(familyId: "f-1", weekStart: nextWeek, replaceExisting: true, includeLateSnack: false, choices: day(mon, dinner: nil))
        #expect(warnings.compactMap(MenuRules.parseWarning) == [.emptyMeal(mon, .dinner)])
        let body = try #require(transport.requests.first?.httpBody)
        #expect(ContractSchema.violations(of: body, against: try ContractSchema.load("nutrition", "commands", "GenerateWeeklyMenu")) == [])
    }
}
