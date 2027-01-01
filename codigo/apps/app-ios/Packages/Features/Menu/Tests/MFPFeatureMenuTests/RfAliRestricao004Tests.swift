import Foundation
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-RESTRICAO-004: restrictions in the menu (C01 is the service's: the generator leaves the recipe out).
@MainActor @Suite struct RfAliRestricao004Tests {
    @Test("[RF-ALI-RESTRICAO-004] A folha Gerar cardápio diz as restrições de cada um, ou que não há nenhuma à mesa")
    func generateSheetNote() {
        T.portuguese = true
        let ctx = MenuContext(familyId: "familia-exemplo", memberId: "guilherme", canEdit: true, members: fakeMenuMembers)
        let none = fakeMenuMembers.map { MemberRestrictions($0.memberId, diet: nil, restrictions: [], excludedAllergens: []) }
        #expect(generateNote(ctx, none) == "Usa as receitas da família, as metas e as restrições de cada um (sem restrições à mesa).")
        #expect(generateNote(ctx, Array(fakeMenuRestrictions.values))?.contains("dieta vegetariana para Marina") == true)
        #expect(generateNote(ctx, nil) == nil)
    }

    @Test("[RF-ALI-RESTRICAO-004] A folha Gerar cardápio só fala das restrições depois de ler as de todos (DIV-2581)")
    func generateSheetNoteNeedsEveryone() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.week(nextWeek)
        let ctx = try #require(m.s).context
        await w.edit { $0.holdRestrictions = true }
        let reading = Task { await m.loadRestrictions() }
        try await Task.sleep(for: .milliseconds(20))
        #expect(generateNote(ctx, m.restrictions) == nil)
        await w.edit { $0.failRestrictionsOf = ["marina"]; $0.holdRestrictions = false }
        await reading.value
        #expect(generateNote(ctx, m.restrictions) == nil)
        await w.edit { $0.failRestrictionsOf = [] }
        await m.loadRestrictions()  // opened again, the sheet reads what was missing
        #expect(generateNote(ctx, m.restrictions)?.contains("dieta vegetariana para Marina") == true)
        // The list of the family failed: nobody was read, so there is nothing to say.
        let nobody = MenuContext(familyId: ctx.familyId, memberId: ctx.memberId, canEdit: true, members: [])
        #expect(await w.useCases.restrictionsOfEveryone(nobody) == nil)
    }

    @Test("[RF-ALI-RESTRICAO-004] A folha Gerar cardápio lê as restrições de novo a cada abertura (DIV-2581)")
    func generateSheetReadsAgain() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.week(nextWeek)
        await m.loadRestrictions()
        #expect(m.restrictions != nil)
        // Opened again without being able to read: what was read before may no longer be true.
        await w.edit { $0.failRestrictionsOf = ["marina"] }
        await m.loadRestrictions()
        #expect(m.restrictions == nil)
    }

    @Test("[RF-ALI-RESTRICAO-004] C02 Dieta de um membro - todas as refeições geradas são compatíveis com a dieta vegetariana")
    func rfAliRestricao004C02() async throws {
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
    func rfAliRestricao004C03() async throws {
        let m = await MenuWorld().withDraft().week(nextWeek)
        let v = try #require(m.warnings.first { $0.id == "restrictions" })
        #expect(v.title == "Poucas receitas compatíveis com as restrições da família")
        #expect(v.body.hasPrefix("Mais limitaram: "))
        #expect(v.body.contains("vegetariana"))
        #expect(v.body.contains("leite"))
    }

    @Test("[RF-ALI-RESTRICAO-004] C04 Troca manual de receita - avisa a restrição de quem come e pede confirmação antes de trocar")
    func rfAliRestricao004C04() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.adjust(MenuDay(2026, 12, 16), .dinner)
        await m.choose("Frango ao curry com arroz")
        let c = try #require(m.confirm)
        let texts = confirmTexts(c, m.mealSlot, try #require(m.content).context)
        #expect(texts.title == "Usar “Frango ao curry com arroz” no jantar?")
        // Each reason ends in a period, or the two read as one sentence (DIV-2587).
        #expect(texts.body.contains("Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme. "))
        #expect(texts.body.contains("Não combina com a dieta vegetariana de Marina."))
        #expect(m.content?.shown?.recipeName == "Omelete de legumes")
        #expect(await !m.confirmPick())
        #expect(m.content?.shown?.recipeName == "Frango ao curry com arroz")
    }

    @Test("[RF-ALI-RESTRICAO-004] C04 Troca manual de receita - pergunta com o que a lista já sabe quando os detalhes do prato não carregam (DIV-2136)")
    func rfAliRestricao004C04WithoutDetails() async throws {
        let w = await MenuWorld().withDraft()
        await w.edit { $0.failDetailsWith = MenuError(.network) }
        let m = await w.adjust(MenuDay(2026, 12, 16), .dinner)
        await m.choose("Frango ao curry com arroz")
        let c = try #require(m.confirm)
        let body = confirmTexts(c, m.mealSlot, try #require(m.content).context).body
        #expect(body.contains("Não combina com a dieta de Marina."))
        #expect(body.contains("Contém leite: Guilherme."))
        #expect(m.content?.shown?.recipeName == "Omelete de legumes")
        #expect(await !m.confirmPick())
        #expect(m.content?.shown?.recipeName == "Frango ao curry com arroz")
    }

    @Test("[RF-ALI-RESTRICAO-004] C04 Troca manual de receita - a restrição mudou depois da lista, e os detalhes do prato ainda pedem confirmação")
    func rfAliRestricao004C04StaleList() async throws {
        let w = await MenuWorld().withDraft()
        await w.edit { $0.staleDishes = true }
        let m = await w.adjust(MenuDay(2026, 12, 16), .dinner)
        await m.choose("Frango ao curry com arroz")
        let c = try #require(m.confirm)
        #expect(confirmTexts(c, m.mealSlot, try #require(m.content).context).body.contains("Não combina com a dieta vegetariana de Marina"))
        #expect(m.content?.shown?.recipeName == "Omelete de legumes")
    }

    @Test("[RF-ALI-RESTRICAO-004] C04 Troca manual de receita - abrir a lista de novo traz as restrições de agora")
    func rfAliRestricao004C04ReadsAgain() async throws {
        let w = await MenuWorld().withDraft()
        await w.edit { $0.staleDishes = true }
        let m = await w.adjust(MenuDay(2026, 12, 16), .dinner)
        func warnings() -> [String]? { m.dishes.value?.first { $0.name == "Frango ao curry com arroz" }?.warnings }
        await m.openSwap()
        #expect(warnings() == [])
        await w.edit { $0.staleDishes = false }
        await m.openSwap()
        #expect(warnings()?.isEmpty == false)
    }

    @Test("[RF-ALI-RESTRICAO-004] C06 Trocar a receita sem ler as restrições de alguém - avisa quem foi lido e diz de quem não leu")
    func rfAliRestricao004C06() async throws {
        let w = await MenuWorld().withDraft()
        await w.edit { $0.failRestrictionsOf = ["marina"] }
        let m = await w.adjust(MenuDay(2026, 12, 16), .dinner)
        await m.choose("Frango ao curry com arroz")
        let body = confirmTexts(try #require(m.confirm), m.mealSlot, try #require(m.content).context).body
        #expect(body.contains("Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme."))
        // Nobody read has the diet that the list warns of.
        #expect(body.contains("\(MFmt.restrictionCodeName("diet:vegetarian"))."))
        #expect(body.hasSuffix("Não foi possível ler as restrições de Marina."))
        #expect(m.content?.shown?.recipeName == "Omelete de legumes")
    }

    @Test("[RF-ALI-RESTRICAO-004] C06 Trocar a receita sem ler as restrições de alguém - pede a confirmação também sem conflito com quem foi lido")
    func rfAliRestricao004C06WithoutConflict() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.adjust(MenuDay(2026, 12, 16), .dinner)
        await m.openSwap()
        let before = m.content?.shown?.recipeName
        let plain = try #require(m.dishes.value?.first { $0.warnings.isEmpty && $0.serves(.dinner) && $0.name != before })
        await w.edit { $0.failRestrictionsOf = ["lia", "marina"] }
        let again = await w.adjust(MenuDay(2026, 12, 16), .dinner)
        #expect(await !again.pick(plain))
        let c = try #require(again.confirm)
        #expect(c.conflicts.isEmpty && c.notice == nil && c.otherMeals == nil)
        #expect(confirmTexts(c, again.mealSlot, try #require(again.content).context).body == unreadText(c.unread))
        #expect(Set(c.unread.map(\.memberId)) == ["lia", "marina"])
        #expect(again.content?.shown?.recipeName == before)
        #expect(await !again.confirmPick())
        #expect(again.content?.shown?.recipeName == plain.name)
    }

    @Test("[RF-ALI-RESTRICAO-004] C07 Trocar sem ler a lista de membros - pergunta sem nome, e Usar mesmo assim troca (ALI-P-78)")
    func rfAliRestricao004C07() async throws {
        T.portuguese = true
        let w = MenuWorld(.unreadMember)
        await w.edit { $0.failMembers = true }
        let m = await w.adjust(MenuDay(2026, 12, 8), .lunch)
        let before = m.content?.shown?.recipeName
        #expect(before != "Sopa de lentilha")
        #expect(await !m.choose("Sopa de lentilha"))
        let c = try #require(m.confirm)
        // The dish conflicts with nothing: it asks only because nobody was read.
        #expect(c.conflicts.isEmpty && c.notice == nil && c.otherMeals == nil && c.unread.isEmpty)
        #expect(confirmTexts(c, m.mealSlot, try #require(m.content).context).body == "Não foi possível ler as restrições de todos.")
        #expect(m.content?.shown?.recipeName == before)
        #expect(await !m.confirmPick())
        #expect(m.content?.shown?.recipeName == "Sopa de lentilha")
    }

    @Test("[RF-ALI-RESTRICAO-004] C07 Trocar sem ler a lista de membros - a lista de pratos é lida de novo, e diz o que o prato tem")
    func rfAliRestricao004C07ReadsAgain() async throws {
        T.portuguese = true
        let w = await MenuWorld().withDraft()
        await w.edit { $0.failMembers = true; $0.staleDishes = true }
        let m = await w.adjust(MenuDay(2026, 12, 16), .dinner)
        await m.openSwap()
        let stale = try #require(m.dishes.value?.first { $0.name == "Frango ao curry com arroz" })
        #expect(stale.warnings.isEmpty)
        await w.edit { $0.staleDishes = false }
        #expect(await !m.pick(stale))
        let body = confirmTexts(try #require(m.confirm), m.mealSlot, try #require(m.content).context).body
        #expect(body.contains(MFmt.restrictionCodeName("diet:vegetarian")))
        #expect(body.hasSuffix("Não foi possível ler as restrições de todos."))
    }

    @Test("[RF-ALI-RESTRICAO-004] C05 Restrições de alguém não lidas na página da refeição - diz de quem, mantém os outros e tenta de novo")
    func rfAliRestricao004C05() async throws {
        T.portuguese = true
        let w = await MenuWorld().withDraft()
        await w.edit { $0.failRestrictionsOf = ["lia"] }
        let m = await w.adjust(MenuDay(2026, 12, 16), .dinner)
        #expect(unreadText(try #require(m.content).unread) == "Não foi possível ler as restrições de Lia.")
        #expect(m.content?.restrictions.contains { $0.memberId == "guilherme" && $0.excludedAllergens.contains("milk") } == true)
        await m.retryRestrictions()
        #expect(m.content?.unread.map(\.memberId) == ["lia"])
        await w.edit { $0.failRestrictionsOf = [] }
        await m.retryRestrictions()
        #expect(m.content?.unread.isEmpty == true && !m.readingAgain)
        #expect(unreadText([]) == nil)
        #expect(unreadText(fakeMenuMembers.filter { $0.memberId != "guilherme" })?.hasPrefix("Não foi possível ler as restrições de ") == true)
    }

    @Test("[RF-ALI-RESTRICAO-004] C05 Restrições de alguém não lidas na página da refeição - enquanto as restrições carregam, ninguém falta")
    func rfAliRestricao004C05WhileLoading() async throws {
        let w = await MenuWorld().withDraft()
        await w.edit { $0.holdRestrictions = true }
        let m = MenuMealModel(date: MenuDay(2026, 12, 16), meal: .dinner, useCases: w.useCases, changes: w.changes)
        let loading = Task { await m.load() }
        while m.content == nil { await Task.yield() }
        #expect(m.content?.unread.isEmpty == true)
        await w.edit { $0.holdRestrictions = false }
        await loading.value
        #expect(m.content?.unread.isEmpty == true)
    }

    @Test("[RF-ALI-RESTRICAO-004] C04 Troca manual de receita - a restrição que não carregou ao abrir é lida de novo antes de perguntar (DIV-2582)")
    func rfAliRestricao004C04ReadAgainBeforeAsking() async throws {
        let w = await MenuWorld().withDraft()
        await w.edit { $0.failRestrictionsOf = ["marina"] }
        let m = await w.adjust(MenuDay(2026, 12, 16), .dinner)
        await m.openSwap()
        await w.edit { $0.failRestrictionsOf = [] }
        #expect(await !m.pick(try #require(m.dishes.value?.first { $0.name == "Frango ao curry com arroz" })))
        let body = confirmTexts(try #require(m.confirm), m.mealSlot, try #require(m.content).context).body
        #expect(body.contains("Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme"))
        #expect(body.contains("Não combina com a dieta vegetariana de Marina"))
    }

    @Test("[RF-ALI-RESTRICAO-004] C04 Troca manual de receita - sem as restrições da mesa, a lista antiga é lida de novo antes de trocar (DIV-2582)")
    func rfAliRestricao004C04StaleListWithoutRestrictions() async throws {
        let w = await MenuWorld().withDraft()
        await w.edit { $0.staleDishes = true; $0.failRestrictionsOf = Set(fakeMenuMembers.map(\.memberId)) }
        let m = await w.adjust(MenuDay(2026, 12, 16), .dinner)
        await m.openSwap()
        let old = try #require(m.dishes.value?.first { $0.name == "Frango ao curry com arroz" })
        #expect(old.warnings.isEmpty)
        await w.edit { $0.staleDishes = false }
        #expect(await !m.pick(old))
        let body = confirmTexts(try #require(m.confirm), m.mealSlot, try #require(m.content).context).body
        #expect(body.contains("\(MFmt.restrictionCodeName("allergen:milk"))."))
        #expect(m.content?.shown?.recipeName == "Omelete de legumes")
    }

    @Test("[RF-ALI-RESTRICAO-004] C06 Trocar a receita sem ler as restrições de alguém - quem foi lido antes e falhou agora também conta como não lido (DIV-2582)")
    func rfAliRestricao004C04FailedAfterRead() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.adjust(MenuDay(2026, 12, 16), .dinner)
        await m.openSwap()
        #expect(m.content?.unread.isEmpty == true)
        await w.edit { $0.failRestrictionsOf = ["marina"] }
        await m.openSwap()
        #expect(await !m.pick(try #require(m.dishes.value?.first { $0.name == "Frango ao curry com arroz" })))
        let body = confirmTexts(try #require(m.confirm), m.mealSlot, try #require(m.content).context).body
        // What an older reading brought still warns, by name.
        #expect(body.contains("Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme."))
        #expect(body.contains("Não combina com a dieta vegetariana de Marina."))
        #expect(body.hasSuffix("Não foi possível ler as restrições de Marina."))
    }

    @Test("[RF-ALI-RESTRICAO-004] Sem ler as restrições de todos, o passo a passo não diz o que considera nem deixa alguém de fora do aviso (DIV-2582)")
    func planWithoutOneMember() async throws {
        let w = MenuWorld(.planning)
        await w.edit { $0.failRestrictionsOf = ["marina"] }
        let s = try #require(await w.plan().content)
        #expect(consideredText(s) == "Metas de Guilherme e Marina.")
        let curry = Dish(recipeId: "r", name: "Curry", meals: [.dinner], perServing: .zero, warnings: ["allergen:milk", "diet:vegetarian"])
        #expect(MFmt.dishNotice(curry, .dinner, s.context.members, s.restrictions)
            == "\(MFmt.restrictionCodeName("diet:vegetarian")). \(MFmt.restrictionCodeName("allergen:milk")).")
        await w.edit { $0.failRestrictionsOf = [] }
        #expect(consideredText(try #require(await w.plan().content))?.contains("para Guilherme") == true)
    }

    @Test("[RF-ALI-RESTRICAO-004] C04 Troca manual de receita - sem as restrições de ninguém, o aviso da lista ainda pede confirmação")
    func rfAliRestricao004C04WithoutRestrictions() async throws {
        let w = await MenuWorld().withDraft()
        await w.edit { $0.failRestrictionsOf = Set(fakeMenuRestrictions.keys) }
        let m = await w.adjust(MenuDay(2026, 12, 16), .dinner)
        await m.choose("Frango ao curry com arroz")
        let c = try #require(m.confirm)
        #expect(c.conflicts.isEmpty)
        #expect(c.notice?.contains("\(MFmt.restrictionCodeName("diet:vegetarian"))") == true)
        #expect(m.content?.shown?.recipeName == "Omelete de legumes")
    }

    @Test("[RF-ALI-RESTRICAO-004] C04 Troca manual de receita - escolher com as restrições ainda carregando espera por elas e pergunta")
    func rfAliRestricao004C04WhileLoading() async throws {
        let w = await MenuWorld().withDraft()
        await w.edit { $0.staleDishes = true; $0.holdRestrictions = true }
        let m = MenuMealModel(date: MenuDay(2026, 12, 16), meal: .dinner, useCases: w.useCases, changes: w.changes)
        let loading = Task { await m.load() }
        while m.content == nil { await Task.yield() }
        let opening = Task { await m.openSwap() }
        while m.dishes.value == nil { await Task.yield() }
        let dish = try #require(m.dishes.value?.first { $0.name == "Frango ao curry com arroz" })
        let picking = Task { await m.pick(dish) }
        while m.sheet != nil { await Task.yield() }
        #expect(m.confirm == nil)
        await w.edit { $0.holdRestrictions = false }
        #expect(await !picking.value)
        let c = try #require(m.confirm)
        #expect(confirmTexts(c, m.mealSlot, try #require(m.content).context).body.contains("Não combina com a dieta vegetariana de Marina"))
        #expect(m.content?.shown?.recipeName == "Omelete de legumes")
        await loading.value
        await opening.value
    }
}
