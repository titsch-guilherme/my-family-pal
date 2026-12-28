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

    /// The week with the notice of what was just done.
    private func semana(_ id: String, _ m: MenuWeekModel, notice: MenuNotice?) async throws {
        snackbar.show(MfpSnackbarMessage(noticeText(try #require(notice))))
        try await semana(id, m)
    }

    private func gerando() async -> MenuWeekModel {
        let m = await MenuWorld().week(nextWeek)
        m.update { $0.generation = .init(weekStart: nextWeek, replaceExisting: false, includeLateSnack: false) }
        return m
    }

    private func gerando<V: View>(_ id: String, _ change: (MenuWeekView) -> V) async throws {
        let m = await gerando()
        try await Captura.gravar(id, moldura: .destino) {
            change(MenuWeekView(model: m, sectionNav: Captura.abas(1), snackbar: snackbar, onAdjust: { _ in }, onLink: { _ in }))
        }
    }

    private func refeicao(_ id: String, _ m: MenuMealModel) async throws {
        try await Captura.gravar(id) { MenuMealView(model: m, snackbar: snackbar, onBack: {}) }
    }

    private func passo(_ id: String, _ m: MenuPlanModel) async throws {
        try await Captura.gravar(id) { MenuPlanView(model: m, onBack: {}) }
    }

    /// The choices of a day of the prototype's step by step.
    private func dia(_ date: MenuDay, _ count: Int = 4) -> [MealChoice] {
        let dishes = ["receita-pao-com-ovos-mexidos", "receita-tofu-xadrez", "receita-fruta-com-castanhas", "receita-omelete-de-legumes"]
        return zip(PlanDraft.firstMeals, dishes).prefix(count).map { MealChoice(date, $0, $1) }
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
        await m.loadRestrictions()
        m.sheet = .generate
        try await semana("cardapio-gerar", m)
    }

    @Test("[RF-ALI-CARDAPIO-002] [RF-ALI-CARDAPIO-018] C01 cardapio-gerando")
    func cardapioGerando() async throws { try await semana("cardapio-gerando", await gerando()) }

    @Test("[RF-ALI-CARDAPIO-018] C04 cardapio-gerando-demorado")
    func cardapioGerandoDemorado() async throws { try await gerando("cardapio-gerando-demorado") { $0.environment(\.menuWaitingSlow, true) } }

    @Test("[RF-ALI-CARDAPIO-018] C06 cardapio-gerando-movimento-reduzido")
    func cardapioGerandoMovimentoReduzido() async throws {
        try await gerando("cardapio-gerando-movimento-reduzido") { $0.environment(\.menuWaitingStill, true) }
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

    // The new states of the prototype Cardapio: the roteiro names them when the web lands (r35).
    @Test("[RF-ALI-CARDAPIO-015] C01 cardapio-refeicao-flexivel-ajustada")
    func cardapioRefeicaoFlexivelAjustada() async throws {
        let m = await MenuWorld(.flexible).adjust(fakeMenuToday, .lunch)
        m.setAmount("guilherme", "alimento-arroz-branco-cru", 100)
        try await refeicao("cardapio-refeicao-flexivel-ajustada", m)
    }

    @Test("[RF-ALI-CARDAPIO-015] C02 cardapio-refeicao-flexivel-marina")
    func cardapioRefeicaoFlexivelMarina() async throws {
        let m = await MenuWorld(.flexible).adjust(fakeMenuToday, .lunch)
        m.select("marina")
        try await refeicao("cardapio-refeicao-flexivel-marina", m)
    }

    @Test("[RF-ALI-CARDAPIO-015] C04 cardapio-refeicao-flexivel-lia")
    func cardapioRefeicaoFlexivelLia() async throws {
        let m = await MenuWorld(.flexible).adjust(fakeMenuToday, .lunch)
        m.select("lia")
        try await refeicao("cardapio-refeicao-flexivel-lia", m)
    }

    @Test("[RF-ALI-CARDAPIO-015] C05 cardapio-trocar-receita")
    func cardapioTrocarReceita() async throws {
        let m = await MenuWorld(.flexible).adjust(fakeMenuToday, .dinner)
        await m.choose("Salada de grão-de-bico")
        try await refeicao("cardapio-trocar-receita", m)
    }

    @Test("[RF-ALI-CARDAPIO-016] C01 cardapio-montar-inicio")
    func montarInicio() async throws { try await passo("cardapio-montar-inicio", await MenuWorld(.planning).plan()) }

    @Test("[RF-ALI-CARDAPIO-016] C11 cardapio-montar-continuar")
    func montarContinuar() async throws {
        try await semana("cardapio-montar-continuar", await MenuWorld(.planning).keep(dia(nextWeek) + dia(nextWeek.adding(days: 1))).week(nextWeek))
    }

    @Test("[RF-ALI-CARDAPIO-016] C03 cardapio-montar-dia")
    func montarDia() async throws { try await passo("cardapio-montar-dia", await MenuWorld(.planning).keep(dia(nextWeek, 1)).plan(.day(nextWeek))) }

    @Test("[RF-ALI-CARDAPIO-016] C05 cardapio-montar-todas")
    func montarTodas() async throws {
        let m = await MenuWorld(.planning).keep(dia(nextWeek, 1)).plan(.day(nextWeek))
        m.sheet = .all
        try await passo("cardapio-montar-todas", m)
    }

    @Test("[RF-ALI-CARDAPIO-016] C04 cardapio-montar-dia-pronto")
    func montarDiaPronto() async throws { try await passo("cardapio-montar-dia-pronto", await MenuWorld(.planning).keep(dia(nextWeek)).plan(.day(nextWeek))) }

    @Test("[RF-ALI-CARDAPIO-016] C14 cardapio-montar-copiar")
    func montarCopiar() async throws {
        let tue = nextWeek.adding(days: 1)
        let m = await MenuWorld(.planning).keep(dia(nextWeek) + dia(tue, 1)).plan(.day(tue))
        m.sheet = .copy
        try await passo("cardapio-montar-copiar", m)
    }

    @Test("[RF-ALI-CARDAPIO-016] C15 cardapio-montar-copiar-primeiro")
    func montarCopiarPrimeiro() async throws {
        let m = await MenuWorld(.planning).keep(dia(nextWeek, 1)).plan(.day(nextWeek))
        m.sheet = .copy
        try await passo("cardapio-montar-copiar-primeiro", m)
    }

    /// Monday's dinner is Tuesday's lunch.
    @Test("[RF-ALI-CARDAPIO-016] C14 cardapio-montar-copiado")
    func montarCopiado() async throws {
        let tue = nextWeek.adding(days: 1), monday = dia(nextWeek)
        let dinner = try #require(monday.last)
        try await passo("cardapio-montar-copiado", await MenuWorld(.planning).keep(monday + dia(tue, 1) + [MealChoice(tue, .lunch, dinner.recipeId)]).plan(.day(tue)))
    }

    @Test("[RF-ALI-CARDAPIO-016] C06 cardapio-montar-repetir")
    func montarRepetir() async throws {
        let m = await MenuWorld(.planning).keep(dia(nextWeek)).plan(.day(nextWeek))
        m.openRepeat(.breakfast)
        for i in 1...3 { m.toggleRepeatDay(nextWeek.adding(days: i)) }
        try await passo("cardapio-montar-repetir", m)
    }

    @Test("[RF-ALI-CARDAPIO-018] C08 cardapio-montar-completando")
    func montarCompletando() async throws {
        let m = await MenuWorld(.planning).keep(dia(nextWeek)).plan(.day(nextWeek))
        m.waiting = .running
        try await passo("cardapio-montar-completando", m)
    }

    @Test("[RF-ALI-CARDAPIO-016] C07 cardapio-montar-resumo")
    func montarResumo() async throws {
        let m = await MenuWorld(.planning).keep(dia(nextWeek)).plan(.day(nextWeek))
        await m.complete()
        m.finishCompleting()
        await m.loadPreviews()
        try await passo("cardapio-montar-resumo", m)
    }

    @Test("[RF-ALI-CARDAPIO-016] C09 cardapio-montar-substituir")
    func montarSubstituir() async throws {
        let m = await MenuWorld(.planning).withDraft().keep(dia(nextWeek)).plan(.summary)
        m.replacing = true
        try await passo("cardapio-montar-substituir", m)
    }

    @Test("[RF-ALI-CARDAPIO-019] C01 cardapio-mais-acoes")
    func maisAcoes() async throws {
        let m = await MenuWorld().week()
        m.sheet = .more
        try await semana("cardapio-mais-acoes", m)
    }

    @Test("[RF-ALI-CARDAPIO-019] C01 cardapio-limpar-dia")
    func limparDia() async throws {
        let m = await MenuWorld().week()
        m.removing = .day
        try await semana("cardapio-limpar-dia", m)
    }

    @Test("[RF-ALI-CARDAPIO-019] C01 cardapio-dia-limpo")
    func diaLimpo() async throws {
        let m = await MenuWorld().week()
        let notice = await m.clearDay()
        try await semana("cardapio-dia-limpo", m, notice: notice)
    }

    @Test("[RF-ALI-CARDAPIO-020] C01 cardapio-descartar")
    func descartar() async throws {
        let m = await MenuWorld().week()
        m.removing = .week
        try await semana("cardapio-descartar", m)
    }

    @Test("[RF-ALI-CARDAPIO-020] C01 cardapio-descartado")
    func descartado() async throws {
        let m = await MenuWorld().week()
        let notice = await m.discard()
        try await semana("cardapio-descartado", m, notice: notice)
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
