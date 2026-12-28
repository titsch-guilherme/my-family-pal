import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-010: repeat a meal on other days (prototype Cardapio, `duplicarRefeicao`).
@MainActor @Suite struct RfAliCardapio010Tests {
    let mon = MenuDay(2026, 12, 14)
    let tue = MenuDay(2026, 12, 15)

    private func repeatOnTuesday(_ w: MenuWorld) async throws -> MenuMealModel {
        let m = await w.adjust(mon, .dinner)
        let s = try #require(m.content)
        #expect(repeatMealTitle(s.meal) == "Repetir o jantar de segunda em")
        #expect(m.repeatOptions.map(MFmt.dayLong).contains("Terça, 15"))
        #expect(m.repeatDays.isEmpty && repeatButtonText(m.repeatDays.count) == "Repetir em 1 dia")  // nothing chosen yet
        m.toggleRepeatDay(tue)
        #expect(repeatButtonText(m.repeatDays.count) == "Repetir em 1 dia" && repeatButtonText(2) == "Repetir em 2 dias")
        let notice = await m.repeatMeal()
        #expect(notice.map(noticeText) == "Refeição repetida em 1 dia.")
        return m
    }

    @Test("[RF-ALI-CARDAPIO-010] C01 Replicar uma refeição - o destino passa a ter a mesma receita e as mesmas porções")
    func rfAliCardapio010C01() async throws {
        let w = await MenuWorld().withDraft()
        _ = try await repeatOnTuesday(w)
        let source = try #require(await w.meal(mon, .dinner))
        let copy = try #require(await w.meal(tue, .dinner))
        #expect(source.recipeId == copy.recipeId)
        #expect(source.servings == copy.servings)
    }

    @Test("[RF-ALI-CARDAPIO-010] C01 o jantar de segunda vai para o almoço de terça, e o mesmo dia vale noutra refeição")
    func anotherMeal() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.adjust(mon, .dinner)
        m.openRepeat()
        #expect(m.repeatInto == .dinner && !m.repeatOptions.contains(mon))
        m.repeatInto = .lunch
        #expect(m.repeatOptions.count == 7)
        m.toggleRepeatDay(mon)
        m.toggleRepeatDay(tue)
        // Back to the same meal, the day of the meal itself no longer counts.
        m.repeatInto = .dinner
        #expect(m.pickedDays == [tue])
        m.repeatInto = .lunch
        m.toggleRepeatDay(mon)
        #expect(await m.repeatMeal().map(noticeText) == "Refeição repetida em 1 dia.")
        let source = try #require(await w.meal(mon, .dinner)), copy = try #require(await w.meal(tue, .lunch))
        #expect(source.recipeId == copy.recipeId && source.servings == copy.servings)
    }

    @Test("[RF-ALI-CARDAPIO-010] C01 \"Repetir em outros dias\" fica na tela da refeição, numa lista de cartões, e abre a escolha dos dias")
    func opensFromTheMeal() async throws {
        let m = await MenuWorld().withDraft().adjust(mon, .dinner)
        let screen = try MenuMealView(model: m, snackbar: MfpSnackbarCenter(), onBack: {}).inspect()
        let items = screen.findAll(ViewType.Button.self).filter { (try? $0.labelView().find(MfpListItem<EmptyView, EmptyView>.self)) != nil }
        #expect(try items.map { try $0.labelView().find(ViewType.Text.self).string() } == ["Trocar a receita", "Repetir em outros dias", "Deixar a refeição vazia"])
        try items[1].tap()
        #expect(m.sheet == .repeatMeal)
    }

    @Test("[RF-ALI-CARDAPIO-010] C02 Cópia independente - mudar a origem não muda a cópia")
    func rfAliCardapio010C02() async throws {
        let w = await MenuWorld().withDraft()
        let m = try await repeatOnTuesday(w)
        let before = await w.meal(tue, .dinner)
        #expect(T.menuLeaveEmpty == "Deixar a refeição vazia")
        #expect(await m.clear())
        #expect(await w.meal(mon, .dinner) == nil)
        #expect(await w.meal(tue, .dinner) == before)
    }
}
