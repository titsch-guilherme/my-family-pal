import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-009: warnings when the targets cannot be met (prototype Cardapio, `avisos`).
@MainActor @Suite struct RfAliCardapio009Tests {
    @Test("[RF-ALI-CARDAPIO-009] C01 Cobertura baixa - Meta de proteína de Marina não atendida e sugere receitas ou a meta")
    func rfAliCardapio009C01() async throws {
        let m = await MenuWorld().withDraft().week(nextWeek)
        let v = try #require(m.warnings.first { $0.title == "Meta de proteína de Marina não atendida" })
        #expect(v.body == "A meta de proteína de Marina ficou em 82% em Terça, 15. Mais 2 dias com meta fora da faixa. Cadastre mais receitas ou ajuste a meta.")
        #expect(v.targetOf == "marina")
        #expect(v.recipes)
        #expect(T.menuViewTargetOf("Marina") == "Ver meta da Marina")
    }

    @Test("[RF-ALI-CARDAPIO-009] C02 Ninguém tem meta - avisa que não há cobertura e leva a Metas diárias de macros")
    func rfAliCardapio009C02() async throws {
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
    func rfAliCardapio009C03() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.week(nextWeek)
        #expect(m.warnings.contains { $0.body == "Há poucas receitas para variar: algumas se repetem mais de duas vezes na semana." })
        #expect((await w.menu(nextWeek)?.meals.filter { $0.recipeId == "receita-salada-de-grao-de-bico" }.count ?? 0) > 2)
    }

    @Test("[RF-ALI-CARDAPIO-009] C04 Vários avisos viram um - a ordem da RN-ALI-CARDAPIO-015 e o texto de Mais N avisos")
    func rfAliCardapio009C04() async throws {
        let w = await MenuWorld().withDraft()
        await w.edit { s in s.menus[nextWeek]?.warnings = ["repeated-recipes", "restrictions:allergen:peanut", "coverage:marina:2026-12-15:protein:82"] }
        let m = await w.week(nextWeek)
        #expect(m.warnings.map(\.title) == ["Meta de proteína de Marina não atendida", "Poucas receitas compatíveis com as restrições da família",
                                            "Poucas receitas compatíveis com as restrições da família"])
        #expect(m.warnings.last?.id == "repeated")
        #expect(T.menuMoreWarnings("2") == "Mais 2 avisos")
        #expect(T.menuOneMoreWarning == "Mais 1 aviso")
        #expect(T.menuFewerWarnings == "Mostrar menos")
    }

    @Test("[RF-ALI-CARDAPIO-009] C05 Dispensar um aviso - some para quem fechou, com todos os códigos do aviso")
    func rfAliCardapio009C05() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.week(nextWeek)
        let v = try #require(m.warnings.first { $0.title == "Meta de proteína de Marina não atendida" })
        #expect(v.codes.count == 3)  // the three days of Marina's protein, closed together
        await m.dismissWarning(codes: v.codes)
        #expect(!m.warnings.contains { $0.id == v.id })
        #expect(T.menuCloseWarning == "Fechar aviso")
        let reopened = await w.week(nextWeek)
        #expect(!reopened.warnings.contains { $0.id == v.id })
        // Only for this member: the menu itself keeps the warning.
        #expect(await w.menu(nextWeek)?.warnings.filter { $0.hasPrefix("coverage:marina") }.count == 3)
    }

    @Test("[RF-ALI-CARDAPIO-009] C05 Dispensar um aviso - Fechar aviso recebe o toque nos 44 pt e tira o aviso da tela")
    func rfAliCardapio009C05Button() async throws {
        let m = await MenuWorld().withDraft().week(nextWeek)
        m.warningsOpen = true
        let first = try #require(m.warnings.first)
        let screen = MenuWeekView(model: m, sectionNav: nil, snackbar: MfpSnackbarCenter(), onAdjust: { _ in }, onLink: nil)
        let close = try screen.inspect().find(ViewType.Button.self, where: { (try? $0.accessibilityLabel().string()) == T.menuCloseWarning })
        // The size is the label's: outside the button it would take the space, but not the touch.
        let size = try close.labelView().find(ViewType.Image.self).fixedFrame()
        #expect(size.width == 44 && size.height == 44)
        try close.tap()
        for _ in 0..<100 where m.warnings.contains(where: { $0.id == first.id }) { try await Task.sleep(for: .milliseconds(10)) }
        #expect(!m.warnings.contains { $0.id == first.id })
    }

    @Test("[RF-ALI-CARDAPIO-009] C06 O aviso dispensado volta quando o cardápio muda")
    func rfAliCardapio009C06() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.week(nextWeek)
        let v = try #require(m.warnings.first { $0.id.hasPrefix("coverage:marina") })
        await m.dismissWarning(codes: v.codes)
        let menuId = try #require(await w.menu(nextWeek)?.menuId)
        try await w.gateway.approveMenu(familyId: "familia-exemplo", menuId: menuId)
        let after = await w.week(nextWeek)
        #expect(after.warnings.contains { $0.id == v.id })
    }
}
