#if canImport(UIKit)
import Foundation
import MFPDesignSystem
import SnapshotTesting
import SwiftUI
import Testing
import UIKit
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// Testes de captura nativos do Cardápio no iOS (ADR-0044): cada estado do `roteiro-de-captura.json` do módulo 02
/// (plataforma `ios`) com o gateway em memória semeado como o protótipo Cardapio (Guilherme, Marina e Lia; "hoje" = 12 de
/// dezembro), nos tamanhos compact, medium, expanded e large, claro e escuro. Grava `ios-<id>-<tamanho>[-escuro].png` em
/// `MFP_SNAPSHOTS_DIR`. Rodam no simulador: `scripts/snapshots.sh` com `MFP_SNAPSHOT_PACKAGES=Menu`.
@MainActor @Suite(.serialized) struct MenuSnapshotTests {
    private let snackbar = MfpSnackbarCenter()

    private func semana(_ id: String, _ m: MenuWeekModel) async throws {
        try await Captura.gravar(id, moldura: .destino) {
            MenuWeekView(model: m, sectionNav: Captura.abas(1), snackbar: snackbar, onAdjust: { _ in }, onLink: { _ in })
        }
    }

    private func refeicao(_ id: String, _ m: MenuMealModel) async throws {
        try await Captura.gravar(id) { MenuMealView(model: m, snackbar: snackbar, onBack: {}) }
    }

    @Test("[RF-ALI-CARDAPIO-001] cardapio-semana")
    func cardapioSemana() async throws { try await semana("cardapio-semana", await MenuWorld().week()) }

    @Test("[RF-ALI-CARDAPIO-003] cardapio-semana-atendida")
    func cardapioSemanaAtendida() async throws {
        let w = MenuWorld()
        await w.edit { s in
            for i in s.menus[week]!.coverage.indices where s.menus[week]!.coverage[i].memberId == "marina" {
                s.menus[week]!.coverage[i].carbs = 98
                s.menus[week]!.coverage[i].fat = 104
            }
        }
        try await semana("cardapio-semana-atendida", await w.week())
    }

    @Test("[RF-ALI-CARDAPIO-001] cardapio-vazio")
    func cardapioVazio() async throws { try await semana("cardapio-vazio", await MenuWorld().week(nextWeek)) }

    @Test("[RF-ALI-CARDAPIO-013] cardapio-guia")
    func cardapioGuia() async throws { try await semana("cardapio-guia", await MenuWorld(.firstMenu).week()) }

    // r11 (DEC-337): `gerar` is generating again over the draft, from "Mais ações".
    @Test("[RF-ALI-CARDAPIO-006] cardapio-gerar")
    func cardapioGerar() async throws {
        let m = await MenuWorld().withDraft().week(nextWeek)
        await m.loadExtras()
        m.sheet = .generate
        try await semana("cardapio-gerar", m)
    }

    @Test("[RF-ALI-CARDAPIO-002] cardapio-gerando")
    func cardapioGerando() async throws {
        let m = await MenuWorld().week(nextWeek)
        await m.loadExtras()
        m.update { $0.generating = true }
        try await semana("cardapio-gerando", m)
    }

    @Test("[RF-ALI-CARDAPIO-005] cardapio-rascunho")
    func cardapioRascunho() async throws { try await semana("cardapio-rascunho", await MenuWorld().withDraft().week(nextWeek)) }

    @Test("[RF-ALI-CARDAPIO-009] cardapio-avisos")
    func cardapioAvisos() async throws {
        // Prototype Cardapio `avisos`: the warning stack open.
        let m = await MenuWorld().withDraft().week(nextWeek)
        m.warningsOpen = true
        try await semana("cardapio-avisos", m)
    }

    @Test("[RF-ALI-CARDAPIO-005] cardapio-aprovar")
    func cardapioAprovar() async throws {
        let m = await MenuWorld().withDraft().week(nextWeek)
        m.approveOpen = true
        try await semana("cardapio-aprovar", m)
    }

    @Test("[RF-ALI-CARDAPIO-005] [RF-ALI-COMPRAS-002] C01 cardapio-aprovado")
    func cardapioAprovado() async throws {
        let m = await MenuWorld().withDraft().week(nextWeek)
        if let n = await m.approve() { showMenuNotice(n, snackbar) {} }
        try await semana("cardapio-aprovado", m)
    }

    @Test("[RF-ALI-CARDAPIO-004] cardapio-refeicao")
    func cardapioRefeicao() async throws { try await refeicao("cardapio-refeicao", await MenuWorld().adjust(MenuDay(2026, 12, 8), .lunch)) }

    @Test("[RF-ALI-CARDAPIO-014] C01 C07 cardapio-semana-flexivel")
    func cardapioSemanaFlexivel() async throws { try await semana("cardapio-semana-flexivel", await MenuWorld(.flexible).week()) }

    @Test("[RF-ALI-CARDAPIO-014] C08 cardapio-refeicao-flexivel")
    func cardapioRefeicaoFlexivel() async throws { try await refeicao("cardapio-refeicao-flexivel", await MenuWorld(.flexible).adjust(fakeMenuToday, .lunch)) }

    @Test("[RF-ALI-CARDAPIO-014] C07 cardapio-hoje-flexivel")
    func cardapioHojeFlexivel() async throws {
        let m = await MenuWorld(.flexible).today()
        try await Captura.gravar("cardapio-hoje-flexivel") { MenuTodayView(model: m, onBack: {}, onOpenWeek: {}) }
    }

    @Test("[RF-ALI-CARDAPIO-010] cardapio-duplicar-refeicao")
    func cardapioDuplicarRefeicao() async throws {
        let m = await MenuWorld().adjust(MenuDay(2026, 12, 8), .lunch)
        m.sheet = .repeatMeal
        m.toggleRepeatDay(MenuDay(2026, 12, 10))
        try await refeicao("cardapio-duplicar-refeicao", m)
    }

    @Test("[RF-ALI-CARDAPIO-012] cardapio-duplicar-semana")
    func cardapioDuplicarSemana() async throws {
        let m = await MenuWorld().week(nextWeek)
        await m.openRepeatWeek()
        try await semana("cardapio-duplicar-semana", m)
    }

    @Test("[RF-ALI-CARDAPIO-008] cardapio-semana-passada")
    func cardapioSemanaPassada() async throws { try await semana("cardapio-semana-passada", await MenuWorld().week(MenuDay(2026, 11, 30))) }

    @Test("[RF-ALI-CARDAPIO-011] cardapio-hoje")
    func cardapioHoje() async throws {
        let m = await MenuWorld().today()
        try await Captura.gravar("cardapio-hoje") { MenuTodayView(model: m, onBack: {}, onOpenWeek: {}) }
    }
}
#endif
