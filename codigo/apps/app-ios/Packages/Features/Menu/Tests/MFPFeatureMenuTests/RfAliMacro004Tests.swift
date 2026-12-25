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
