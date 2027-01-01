import Foundation
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-RESTRICAO-004: restrictions in the menu (C01 is the service's: the generator leaves the recipe out; C04, C06
/// and C07 are of the search, in the foods module).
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

    @Test("[RF-ALI-RESTRICAO-004] Sem ler as restrições de todos, o passo a passo não diz o que considera nem deixa alguém de fora do aviso (DIV-2582)")
    func planWithoutOneMember() async throws {
        let w = MenuWorld(.planning)
        await w.edit { $0.failRestrictionsOf = ["marina"] }
        let s = try #require(await w.plan().content)
        #expect(consideredText(s) == "Metas de Guilherme e Marina.")
        #expect(MFmt.restrictionNotice(["allergen:milk", "diet:vegetarian"], s.context.members, s.restrictions)
            == "\(MFmt.restrictionCodeName("diet:vegetarian")). \(MFmt.restrictionCodeName("allergen:milk")).")
        await w.edit { $0.failRestrictionsOf = [] }
        #expect(consideredText(try #require(await w.plan().content))?.contains("para Guilherme") == true)
    }
}
