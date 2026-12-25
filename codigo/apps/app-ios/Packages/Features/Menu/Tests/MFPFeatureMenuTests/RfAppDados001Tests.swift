import Foundation
@testable import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-APP-DADOS-001 in Cardápio (RN-APP-DADOS-007): the first load draws the skeleton of the screen's own content. Mocked
/// layer: the SwiftUI screens and the models over the in-memory service, read with ViewInspector, on the Mac (DEC-291).
@MainActor @Suite(.serialized) struct RfAppDados001Tests {
    init() { T.portuguese = true }

    private func week(_ model: MenuWeekModel) -> MenuWeekView {
        MenuWeekView(model: model, sectionNav: nil, snackbar: MfpSnackbarCenter(), onAdjust: { _ in }, onLink: nil)
    }

    private func firstLoad(_ view: some View) throws -> MfpFirstLoad<MenuSkeleton> {
        try view.inspect().find(MfpFirstLoad<MenuSkeleton>.self).actualView()
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: o Cardápio mostra o esqueleto da semana")
    func weekSkeleton() throws {
        let w = MenuWorld()
        let first = try firstLoad(week(MenuWeekModel(useCases: w.useCases, changes: w.changes)))
        #expect(first.loading)
        #expect(first.delay == mfpSkeletonDelay, "it waits 300 ms before it shows")
        #expect(first.skeleton.shape == .week)
        #expect(first.skeleton.label == "Carregando Cardápio…")
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: o esqueleto sai quando a semana chega")
    func weekLeaves() async throws {
        let model = await MenuWorld().week()
        #expect(!model.loadingWeek)
        #expect(throws: (any Error).self) { try firstLoad(week(model)) }
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: hoje e a refeição têm o esqueleto delas")
    func todayAndMeal() throws {
        let w = MenuWorld()
        let today = try firstLoad(MenuTodayView(model: MenuTodayModel(useCases: w.useCases), onBack: {}, onOpenWeek: {}))
        #expect(today.skeleton.shape == .day)
        let meal = MenuMealModel(date: MFPFeatureMenuTests.week, meal: .dinner, useCases: w.useCases, changes: w.changes)
        #expect(try firstLoad(MenuMealView(model: meal, snackbar: MfpSnackbarCenter(), onBack: {})).skeleton.shape == .meal)
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: um só rótulo do VoiceOver para o esqueleto")
    func oneLabel() throws {
        let node = try MenuSkeleton(shape: .day, label: "Carregando Cardápio…").inspect().find(viewWithAccessibilityLabel: "Carregando Cardápio…")
        #expect(try node.accessibilityIdentifier() == "mfp-skeleton-shine")
    }

    @Test("[RF-APP-DADOS-001] C03 Primeira vez com movimento reduzido: o esqueleto fica parado")
    func pinnedStandsStill() throws {
        let list = MfpSkeletonList(label: "Carregando", leading: false, chip: false, motion: .of(reduceMotion: true))
        _ = try list.inspect().find(viewWithAccessibilityIdentifier: "mfp-skeleton-still")
    }
}
