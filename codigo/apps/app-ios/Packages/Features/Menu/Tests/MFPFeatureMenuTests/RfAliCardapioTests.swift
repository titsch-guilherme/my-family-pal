import Foundation
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-001: the week's menu (prototype Cardapio, states `semana` and `vazio`).
@MainActor @Suite struct RfAliCardapio001Tests {
    @Test("[RF-ALI-CARDAPIO-001] C01 Ver um dia - refeições do dia com receita, kcal por porção, porções de cada membro e o selo")
    func c01() async throws {
        let m = await MenuWorld().week()
        #expect(m.title == "Esta semana")
        #expect(m.line == "7 a 13 de dezembro · aprovado")
        m.selectDay(MenuDay(2026, 12, 9))
        let s = try #require(m.s)
        #expect(MFmt.dayChip(s.day) == "Qua 9")
        #expect(dayLabel(s) == "Quarta, 9")
        #expect(m.mealNames == ["Pão com ovos mexidos", "Frango ao curry com arroz", "Iogurte com granola", "Omelete de legumes"])
        #expect(MFmt.mealName(.breakfast) == "Café da manhã")
        let snack = try #require(MenuRules.mealsOf(m.menu, s.day).first { $0.meal == .afternoonSnack })
        #expect(T.nutritionKcalPerServing(MFmt.kcal(snack.perServing.kcal)) == "234 kcal por porção")
        let labels = servingChips(snack, s.context).compactMap(\.label)
        #expect(labels.contains("Marina, 1,75 porções"))
        #expect(labels.contains("Guilherme, 1,5 porções"))
    }

    @Test("[RF-ALI-CARDAPIO-001] C02 Semana sem cardápio - Ainda não há cardápio para esta semana e Gerar cardápio para adultos")
    func c02() async throws {
        let m = await MenuWorld().week(nextWeek)
        #expect(m.s?.menu == .ready(nil))
        #expect(m.s?.canEdit == true)
        #expect(T.menuEmptyTitle == "Ainda não há cardápio para esta semana")
        #expect(T.menuGenerate == "Gerar cardápio")
        #expect(T.menuRepeatWeek == "Repetir uma semana")
    }
}

/// RF-ALI-CARDAPIO-002: generate the week's menu (prototype Cardapio, states `gerar`, `gerando` and `rascunho`).
@MainActor @Suite struct RfAliCardapio002Tests {
    @Test("[RF-ALI-CARDAPIO-002] C01 Geração - cria o cardápio em Rascunho com receitas da família e mostra a cobertura")
    func c01() async throws {
        let w = MenuWorld()
        let m = await w.week(nextWeek)
        #expect("\(T.menuGenerate) · \(MFmt.weekRangeShort(nextWeek))" == "Gerar cardápio · 14 a 20 dez")
        let notice = await m.generate(replaceExisting: false, includeLateSnack: false)
        #expect(notice.map(noticeText) == "Cardápio de 14 a 20 dez gerado em rascunho.")
        #expect(m.line == "14 a 20 de dezembro · rascunho")
        let menu = try #require(await w.menu(nextWeek))
        #expect(menu.status == .draft)
        let recipes = Dictionary(uniqueKeysWithValues: fakeMenuRecipes.map { ($0.recipeId, $0) })
        #expect(menu.meals.allSatisfy { recipes[$0.recipeId]?.meals.contains($0.meal) == true })
        #expect(T.menuDraftBanner.contains("Rascunho. Ajuste o que quiser"))
        #expect(dayLabel(try #require(m.s)) == "Segunda, 14")
        #expect(!m.coverage.isEmpty)
    }

    @Test("[RF-ALI-CARDAPIO-002] C02 Sem permissão - o dependente não vê Gerar cardápio nem o ajuste das refeições")
    func c02() async throws {
        let m = await MenuWorld(.dependent).week(nextWeek)
        #expect(m.s?.menu == .ready(nil))
        #expect(m.s?.canEdit == false)
        await m.goWeek(week)
        #expect(m.mealNames.contains("Pão com ovos mexidos"))
        #expect(m.s?.canEdit == false)
    }

    @Test("[RF-ALI-CARDAPIO-002] C03 Sem receitas - explica que é preciso cadastrar receitas e leva a Nova receita")
    func c03() async {
        let m = await MenuWorld(.emptyFamily).week()
        await m.generate(replaceExisting: false, includeLateSnack: false)
        #expect(m.error?.code == "no-recipes")
        #expect(T.menuNoRecipesTitle.contains("É preciso cadastrar receitas"))
        #expect(T.menuNewRecipe == "Nova receita")
    }
}

/// RF-ALI-CARDAPIO-003: coverage of the targets by member and day (prototype Cardapio, `semana`).
@MainActor @Suite struct RfAliCardapio003Tests {
    @Test("[RF-ALI-CARDAPIO-003] C01 Cobertura do dia - percentual por macro e atendido entre 90 e 110 por cento")
    func c01() async throws {
        let m = await MenuWorld().week()
        #expect(T.menuCoverageToday == "Cobertura das metas hoje")
        let marina = try #require(m.coverage.first { $0.id == "marina" })
        #expect(marina.met)
        #expect(marina.value == "101% da meta")
        #expect(marina.macros == "Prot. 95% · Carb. 82% · Gord. 127%")
    }

    @Test("[RF-ALI-CARDAPIO-003] C02 Valores da meta não aparecem - o adulto vê a cobertura percentual da outra adulta")
    func c02() async {
        let m = await MenuWorld().week()
        let labels = m.coverage.compactMap(\.barLabel)
        #expect(labels.contains("Marina: 101% da meta"))
        #expect(labels.contains("Você: 97% da meta"))
        let texts = m.coverage.map { [$0.value, $0.macros ?? ""].joined(separator: " ") }.joined(separator: " ")
        #expect(texts.range(of: #"\d+ g\b"#, options: .regularExpression) == nil)
    }

    @Test("[RF-ALI-CARDAPIO-003] C03 Membro sem meta - aparece como sem meta e sem cobertura")
    func c03() async throws {
        let m = await MenuWorld().week()
        let lia = try #require(m.coverage.first { $0.id == "lia" })
        #expect(lia.value == "sem meta")
        #expect(lia.note == "Lia: sem meta, sem cobertura. Cada adulto vê a cobertura de todos os membros.")
        #expect(lia.barLabel == nil)
    }
}

/// RF-ALI-CARDAPIO-004: adjust a meal (prototype Cardapio, state `refeicao`).
@MainActor @Suite struct RfAliCardapio004Tests {
    let wed = MenuDay(2026, 12, 16)

    @Test("[RF-ALI-CARDAPIO-004] C01 Trocar a receita - o jantar de quarta passa a usar a receita escolhida")
    func c01() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.adjust(wed, .dinner)
        #expect(T.menuChooseRecipe == "Escolher a receita")
        await m.choose("Salada de grão-de-bico")
        #expect(m.content?.shown.recipeName == "Salada de grão-de-bico")
        #expect(await m.save())
        #expect(await w.meal(wed, .dinner)?.recipeName == "Salada de grão-de-bico")
        #expect(w.changes.take().map(noticeText) == "Refeição salva.")
    }

    @Test("[RF-ALI-CARDAPIO-004] C02 Ajustar porção manualmente - a porção fica marcada como manual")
    func c02() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.adjust(wed, .dinner)
        m.setServing("marina", "1,5")
        #expect(await m.save())
        let servings = try #require(await w.meal(wed, .dinner)?.servings)
        #expect(servings.first { $0.memberId == "marina" } == MenuServing("marina", 1.5, manual: true))
        #expect(servings.first { $0.memberId == "guilherme" } == MenuServing("guilherme", 1, manual: false))
        // Out of the 0,5 to 3 range in steps of 0,25: not saved.
        m.setServing("lia", "3,1")
        #expect(m.content?.invalid == true)
    }

    @Test("[RF-ALI-CARDAPIO-004] C03 Receita de categoria incompatível - avisa e pede confirmação (permitido)")
    func c03() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.adjust(wed, .dinner)
        await m.choose("Mamão com aveia")
        let c = try #require(m.confirm)
        let texts = confirmTexts(c, try #require(m.content))
        #expect(texts.title == "Usar “Mamão com aveia” no jantar?")
        #expect(texts.body.contains("a categoria não combina com o jantar"))
        #expect(T.menuUseAnyway == "Usar mesmo assim")
        await m.confirmPick()
        #expect(m.content?.shown.recipeName == "Mamão com aveia")
    }
}

/// RF-ALI-CARDAPIO-005: approve the menu (prototype Cardapio, states `aprovar` and `aprovado`).
@MainActor @Suite struct RfAliCardapio005Tests {
    @Test("[RF-ALI-CARDAPIO-005] C01 Aprovação - Aprovar e confirmar muda o estado para Aprovado")
    func c01() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.week(nextWeek)
        #expect(T.menuApproveTitle(MFmt.weekRangeShort(nextWeek)) == "Aprovar o cardápio de 14 a 20 dez?")
        m.approveOpen = true
        let notice = await m.approve()
        #expect(!m.approveOpen)
        #expect(m.line == "14 a 20 de dezembro · aprovado")
        #expect(await w.menu(nextWeek)?.status == .approved)
        #expect(notice.map(noticeText) == "Cardápio de 14 a 20 dez aprovado.")
        #expect(m.menu?.status != .draft)
    }

    @Test("[RF-ALI-CARDAPIO-005] C02 Edição de cardápio aprovado - ajustar uma refeição mantém o cardápio Aprovado")
    func c02() async throws {
        let w = MenuWorld()
        let sunday = MenuDay(2026, 12, 13)
        let m = await w.adjust(sunday, .lunch)
        m.setServing("guilherme", "2")
        #expect(await m.save())
        #expect(await w.meal(sunday, .lunch)?.servings.first { $0.memberId == "guilherme" }?.servings == 2)
        #expect(await w.menu(week)?.status == .approved)
        #expect(await w.week().line == "7 a 13 de dezembro · aprovado")
    }
}

/// RF-ALI-CARDAPIO-006: generate again, replacing the menu (prototype Cardapio, `gerar` with a menu).
@MainActor @Suite struct RfAliCardapio006Tests {
    @Test("[RF-ALI-CARDAPIO-006] C01 Substituição com confirmação - avisa a substituição, só gera depois de confirmar e nasce em Rascunho")
    func c01() async throws {
        let w = MenuWorld()
        let m = await w.week()
        #expect(m.menu?.status == .approved)
        #expect(T.menuReplaceApprovedHint == "O cardápio de agora é descartado e o novo nasce em rascunho.")
        // Without the confirmation the service refuses; the menu stays.
        await m.generate(replaceExisting: false, includeLateSnack: false)
        #expect(m.error?.code == "menu-exists")
        #expect(await w.menu(week)?.status == .approved)
        await m.generate(replaceExisting: true, includeLateSnack: false)
        #expect(m.line == "7 a 13 de dezembro · rascunho")
        #expect(await w.menu(week)?.status == .draft)
    }

    @Test("[RF-ALI-CARDAPIO-006] C02 Cancelar - o cardápio atual permanece")
    func c02() async {
        let w = MenuWorld()
        let m = await w.week()
        m.sheet = .more
        m.sheet = .generate
        m.sheet = nil
        #expect(await w.menu(week)?.menuId == "cardapio-2026-12-07")
        #expect(m.line == "7 a 13 de dezembro · aprovado")
    }
}

/// RF-ALI-CARDAPIO-008: navigate between weeks and consult past weeks (prototype Cardapio, `semanaPassada`).
@MainActor @Suite struct RfAliCardapio008Tests {
    @Test("[RF-ALI-CARDAPIO-008] C01 Navegação - a semana seguinte mostra o cardápio dela ou Ainda não há cardápio para esta semana")
    func c01() async {
        let m = await MenuWorld().week()
        #expect(m.title == "Esta semana")
        await m.goWeek(nextWeek)
        #expect(m.s?.menu == .ready(nil))
        #expect(m.title == "Próxima semana")
        #expect(m.line == "14 a 20 de dezembro")
        #expect(T.menuNextWeek == "Próxima semana")
    }

    @Test("[RF-ALI-CARDAPIO-008] C02 Semana passada - somente leitura")
    func c02() async throws {
        let m = await MenuWorld().week()
        await m.goWeek(week.adding(weeks: -1))
        #expect(m.line == "30 de novembro a 6 de dezembro · aprovado")
        #expect(m.title == "Semana passada")
        #expect(T.menuPastWeekBanner == "Semana passada. Só consulta: para usar de novo, repita a semana.")
        let s = try #require(m.s)
        #expect(s.past)
        #expect(!s.canEdit)
        #expect(s.repeatTarget == week)
        #expect(T.menuRepeatThisWeek == "Repetir esta semana")
    }
}

/// RF-ALI-CARDAPIO-009: warnings when the targets cannot be met (prototype Cardapio, `avisos`).
@MainActor @Suite struct RfAliCardapio009Tests {
    @Test("[RF-ALI-CARDAPIO-009] C01 Cobertura baixa - Meta de proteína de Marina não atendida e sugere receitas ou a meta")
    func c01() async throws {
        let m = await MenuWorld().withDraft().week(nextWeek)
        let v = try #require(m.warnings.first { $0.title == "Meta de proteína de Marina não atendida" })
        #expect(v.body == "A meta de proteína de Marina ficou em 82% em Terça, 15. Mais 2 dias com meta fora da faixa. Cadastre mais receitas ou ajuste a meta.")
        #expect(v.targetOf == "marina")
        #expect(v.recipes)
        #expect(T.menuViewTargetOf("Marina") == "Ver meta da Marina")
    }

    @Test("[RF-ALI-CARDAPIO-009] C02 Ninguém tem meta - avisa que não há cobertura e leva a Metas diárias de macros")
    func c02() async throws {
        let w = await MenuWorld().withDraft()
        await w.edit { s in
            s.menus[nextWeek]?.coverage = []
            s.menus[nextWeek]?.warnings = ["no-targets"]
        }
        let m = await w.week(nextWeek)
        let v = try #require(m.warnings.first)
        #expect(v.title == "Ninguém da família tem meta")
        #expect(v.body == "O cardápio usa 1 porção para cada um e não há cobertura a calcular.")
        #expect(v.setTargets)
        #expect(T.menuSetTargets == "Metas diárias de macros")
    }

    @Test("[RF-ALI-CARDAPIO-009] C03 Poucas receitas - repete receitas acima do limite de variedade e avisa")
    func c03() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.week(nextWeek)
        #expect(m.warnings.contains { $0.body == "Há poucas receitas para variar: algumas se repetem mais de duas vezes na semana." })
        #expect((await w.menu(nextWeek)?.meals.filter { $0.recipeId == "receita-salada-de-grao-de-bico" }.count ?? 0) > 2)
    }
}

/// RF-ALI-CARDAPIO-010: repeat a meal on other days (prototype Cardapio, `duplicarRefeicao`).
@MainActor @Suite struct RfAliCardapio010Tests {
    let mon = MenuDay(2026, 12, 14)
    let tue = MenuDay(2026, 12, 15)

    private func repeatOnTuesday(_ w: MenuWorld) async throws -> MenuMealModel {
        let m = await w.adjust(mon, .dinner)
        let s = try #require(m.content)
        #expect(repeatMealTitle(s.meal) == "Repetir o jantar de segunda em")
        #expect(m.repeatOptions.map(MFmt.dayLong).contains("Terça, 15"))
        m.toggleRepeatDay(tue)
        #expect(repeatButtonText(m.repeatDays.count) == "Repetir em 1 dia")
        let notice = await m.repeatMeal()
        #expect(notice.map(noticeText) == "Refeição repetida em 1 dia.")
        return m
    }

    @Test("[RF-ALI-CARDAPIO-010] C01 Replicar uma refeição - o destino passa a ter a mesma receita e as mesmas porções")
    func c01() async throws {
        let w = await MenuWorld().withDraft()
        _ = try await repeatOnTuesday(w)
        let source = try #require(await w.meal(mon, .dinner))
        let copy = try #require(await w.meal(tue, .dinner))
        #expect(source.recipeId == copy.recipeId)
        #expect(source.servings == copy.servings)
    }

    @Test("[RF-ALI-CARDAPIO-010] C02 Cópia independente - mudar a origem não muda a cópia")
    func c02() async throws {
        let w = await MenuWorld().withDraft()
        let m = try await repeatOnTuesday(w)
        let before = await w.meal(tue, .dinner)
        #expect(T.menuLeaveEmpty == "Deixar a refeição vazia")
        #expect(await m.clear())
        #expect(await w.meal(mon, .dinner) == nil)
        #expect(await w.meal(tue, .dinner) == before)
    }
}

/// RF-ALI-CARDAPIO-011: today's menu (prototype Cardapio, state `hoje`).
@MainActor @Suite struct RfAliCardapio011Tests {
    @Test("[RF-ALI-CARDAPIO-011] C01 Hoje - as refeições de hoje e de amanhã, com as porções de cada um")
    func c01() async throws {
        let t = try #require(await MenuWorld().today().state.value)
        #expect(todayHeading(T.nutritionToday, t.today.date) == "Hoje, sábado 12")
        #expect(todayHeading(T.nutritionTomorrow, t.tomorrow.date) == "Amanhã, domingo 13")
        #expect((t.today.meals + t.tomorrow.meals).map(\.recipeName)
            == ["Pão com ovos mexidos", "Frango ao curry com arroz", "Iogurte com granola", "Omelete de legumes", "Arroz com frango grelhado"])
        #expect(servingChips(t.today.meals[1], t.context).compactMap(\.label).contains("Guilherme, 1 porção"))
        #expect(!t.draft)
    }

    @Test("[RF-ALI-CARDAPIO-011] C02 Cardápio em rascunho - mostra o conteúdo com o selo Rascunho")
    func c02() async throws {
        let w = MenuWorld()
        await w.edit { $0.menus[week]?.status = .draft }
        let t = try #require(await w.today().state.value)
        #expect(t.draft)
        #expect(T.menuStatusDraft == "Rascunho")
        #expect(t.today.meals.count + t.tomorrow.meals.count == 5)
    }
}

/// RF-ALI-CARDAPIO-012: repeat a previous week (prototype Cardapio, `duplicarSemana`).
@MainActor @Suite struct RfAliCardapio012Tests {
    @Test("[RF-ALI-CARDAPIO-012] C01 Replicar a semana passada - a semana atual recebe as refeições copiadas, em Rascunho")
    func c01() async throws {
        let w = MenuWorld()
        await w.edit { $0.menus[week] = nil }
        let m = await w.week()
        await m.openRepeatWeek()
        #expect(m.sheet == .repeatWeek)
        #expect(T.menuRepeatWhichWeek == "Repetir qual semana?")
        let weeks = try #require(m.pastWeeks.value)
        let source = try #require(weeks.first { MFmt.weekRangeShort($0.weekStart) == "30 nov a 6 dez" })
        #expect(pastWeekMeta(source) == "aprovado · 28 refeições")
        let notice = await m.repeatWeek(source: source.weekStart, target: week, replaceExisting: false)
        #expect(m.line == "7 a 13 de dezembro · rascunho")
        let menu = try #require(await w.menu(week))
        #expect(menu.status == .draft)
        #expect(menu.meals.count == 28)
        #expect(notice.map(noticeText) == "Semana repetida em 7 a 13 dez.")
    }

    @Test("[RF-ALI-CARDAPIO-012] C01 Semana com cardápio - pergunta antes de substituir (DEC-104 item 1)")
    func c01Replace() async throws {
        let m = await MenuWorld().week()
        await m.repeatWeek(source: week.adding(weeks: -1), target: week, replaceExisting: false)
        #expect(m.replace == week.adding(weeks: -1))
        #expect(T.menuReplaceWeekTitle(MFmt.weekRangeShort(week)) == "Substituir o cardápio de 7 a 13 dez?")
        await m.repeatWeek(source: week.adding(weeks: -1), target: week, replaceExisting: true)
        #expect(m.replace == nil)
        #expect(m.line == "7 a 13 de dezembro · rascunho")
    }
}

/// RF-ALI-RESTRICAO-004: restrictions in the menu (C01 is the service's: the generator leaves the recipe out).
@MainActor @Suite struct RfAliRestricao004Tests {
    @Test("[RF-ALI-RESTRICAO-004] C02 Dieta de um membro - todas as refeições geradas são compatíveis com a dieta vegetariana")
    func c02() async throws {
        let w = await MenuWorld().withDraft()
        let recipes = Dictionary(uniqueKeysWithValues: fakeMenuRecipes.map { ($0.recipeId, $0) })
        #expect(await w.menu(nextWeek)?.meals.contains { recipes[$0.recipeId]?.notForDiets.contains("vegetarian") == true } == false)
        let m = await w.week(nextWeek)
        #expect(MFmt.dayChip(nextWeek) == "Seg 14")
        m.selectDay(nextWeek)
        #expect(m.mealNames.contains("Salada de grão-de-bico"))
        #expect(!m.mealNames.contains("Frango ao curry com arroz"))
    }

    @Test("[RF-ALI-RESTRICAO-004] C03 Poucas receitas compatíveis - avisa e lista as restrições que mais limitaram")
    func c03() async throws {
        let m = await MenuWorld().withDraft().week(nextWeek)
        let v = try #require(m.warnings.first { $0.id == "restrictions" })
        #expect(v.title == "Poucas receitas compatíveis com as restrições da família")
        #expect(v.body.hasPrefix("Mais limitaram: "))
        #expect(v.body.contains("vegetariana"))
        #expect(v.body.contains("leite"))
    }

    @Test("[RF-ALI-RESTRICAO-004] C04 Troca manual de receita - avisa a restrição de quem come e pede confirmação antes de trocar")
    func c04() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.adjust(MenuDay(2026, 12, 16), .dinner)
        await m.choose("Frango ao curry com arroz")
        let c = try #require(m.confirm)
        let texts = confirmTexts(c, try #require(m.content))
        #expect(texts.title == "Usar “Frango ao curry com arroz” no jantar?")
        #expect(texts.body.contains("Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme"))
        #expect(texts.body.contains("Não combina com a dieta vegetariana de Marina"))
        #expect(m.content?.shown.recipeName == "Omelete de legumes")
        await m.confirmPick()
        #expect(m.content?.shown.recipeName == "Frango ao curry com arroz")
    }
}
