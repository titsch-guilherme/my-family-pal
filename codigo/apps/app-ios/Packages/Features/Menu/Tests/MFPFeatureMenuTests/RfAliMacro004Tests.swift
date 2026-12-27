import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-MACRO-004: the draft menu shows the coverage of the new target. The service recalculates it; the week, which the
/// app keeps open while the person is in another destination, reads it again on coming back.
@MainActor @Suite struct RfAliMacro004Tests {
    @Test("[RF-ALI-MACRO-004] C01 Alteração - ao voltar ao Cardápio já aberto, o rascunho mostra a cobertura com a meta nova")
    func c01() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.week(nextWeek)
        let before = m.coverage
        // The target changed in another destination: the service recalculated the draft.
        await w.edit { state in
            state.menus[nextWeek]!.coverage = state.menus[nextWeek]!.coverage.map { var c = $0; c.kcal = 0.5; return c }
        }
        await m.load()
        #expect(!before.isEmpty)
        #expect(m.coverage != before)
        #expect(m.menu?.coverage.allSatisfy { $0.kcal == 0.5 } == true)
        #expect(m.s?.weekStart == nextWeek)
    }

    @Test("[RF-ALI-MACRO-004] C02 Rascunho avisa que a meta mudou - o aviso leva a gerar de novo")
    func c02() async throws {
        let m = await draftWithChangedTargets().week(nextWeek)
        let v = try #require(m.warnings.first { $0.id == "targets-changed:guilherme" })
        #expect(v.title == "A meta de Guilherme mudou")
        #expect(v.body == "As porções deste rascunho usam a meta anterior. Gere o cardápio de novo para usar a nova.")
        #expect(v.generate)
        #expect(T.menuGenerate == "Gerar cardápio")
        // One notice for each member whose target changed.
        #expect(m.warnings.filter(\.generate).map(\.title) == ["A meta de Guilherme mudou", "A meta de Lia mudou"])
    }

    @Test("[RF-ALI-MACRO-004] C02 Rascunho avisa que a meta mudou - o aviso sai ao fechar, gerar de novo ou aprovar", arguments: ["fechar", "gerar", "aprovar"])
    func c02Leaves(how: String) async throws {
        let w = await draftWithChangedTargets()
        let m = await w.week(nextWeek)
        let id = "targets-changed:guilherme"
        let v = try #require(m.warnings.first { $0.id == id })
        switch how {
        case "fechar": await m.dismissWarning(codes: v.codes)
        case "gerar": _ = await m.generate(replaceExisting: true, includeLateSnack: false)
        default: _ = await m.approve()
        }
        #expect(!m.warnings.contains { $0.id == id })
        #expect(await !w.week(nextWeek).warnings.contains { $0.id == id })
    }

    @Test("[RF-ALI-MACRO-004] C02 Rascunho avisa que a meta mudou - o dependente só vê o aviso da própria meta, sem gerar")
    func c02Dependent() async throws {
        let codes = ["no-targets", "targets-changed:guilherme", "targets-changed:lia"]
        let lia = MenuContext(familyId: "familia-exemplo", memberId: "lia", canEdit: false, members: fakeMenuMembers)
        let views = warningViews(codes, context: lia)
        #expect(views.map(\.id) == ["targets-changed:lia"])
        #expect(views.first?.generate == false)
    }

    private func draftWithChangedTargets() async -> MenuWorld {
        let w = await MenuWorld().withDraft()
        await w.edit { $0.menus[nextWeek]!.warnings += ["targets-changed:guilherme", "targets-changed:lia"] }
        return w
    }

    @Test("[RF-ALI-MACRO-004] voltar ao Cardápio sem conseguir ler mantém a semana na tela")
    func keepsTheWeek() async throws {
        let w = MenuWorld()
        let m = await w.week()
        let before = m.menu
        await w.edit { $0.failWith = MenuError(.network) }
        await m.load()
        #expect(before != nil)
        #expect(m.menu == before)
    }
}
