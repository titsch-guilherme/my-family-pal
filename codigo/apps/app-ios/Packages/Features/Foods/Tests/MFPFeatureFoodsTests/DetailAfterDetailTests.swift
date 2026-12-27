#if canImport(UIKit)
import MFPDesignSystem
import SwiftUI
import Testing
import UIKit
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// Opening one food after another loads the second one (DIV-1304).
@MainActor @Suite struct DetailAfterDetailTests {
    private let first = "alimento-iogurte-natural-integral"
    private let second = "alimento-pao-de-queijo-da-vo"

    private func contentHeight(_ window: UIWindow) -> CGFloat {
        func scrolls(_ v: UIView) -> [UIScrollView] { (v as? UIScrollView).map { [$0] } ?? v.subviews.flatMap(scrolls) }
        return scrolls(window).map(\.contentSize.height).max() ?? 0
    }

    private func waitsForDetail(_ window: UIWindow) async throws -> Bool {
        for _ in 0..<40 where contentHeight(window) < 500 { try await Task.sleep(for: .milliseconds(50)) }
        return contentHeight(window) >= 500
    }

    private func show(_ view: some View) -> UIWindow {
        let window = UIWindow(frame: CGRect(x: 0, y: 0, width: 393, height: 852))
        window.rootViewController = UIHostingController(rootView: NavigationStack { view.toolbar(.hidden, for: .navigationBar) })
        window.isHidden = false
        window.layoutIfNeeded()
        return window
    }

    @Test("[RF-ALI-ALIMENTO-003] C01 Detalhes: abrir um alimento depois de outro, pela lista")
    func throughTheList() async throws {
        let w = FoodsWorld()
        let flow = FoodsFlow(stack: [.detail(first)])
        let window = show(FoodsRootView(useCases: w.useCases, changes: w.changes, flow: flow))
        #expect(try await waitsForDetail(window))
        flow.pop()
        try await Task.sleep(for: .milliseconds(300))
        flow.push(.detail(second))
        try await Task.sleep(for: .milliseconds(300))
        #expect(try await waitsForDetail(window))
    }

    @Test("[RF-ALI-ALIMENTO-019] C01 Usar no cardápio: um alimento depois de outro carrega o segundo")
    func menuMealsAfterMenuMeals() async throws {
        let w = FoodsWorld(), models = FoodsScreenModels()
        func open(_ id: String) { models.prepare(.menuMeals(id), useCases: w.useCases, changes: w.changes) }
        func loads(_ id: String) async throws -> Bool {
            for _ in 0..<40 where models.family?.content?.food.foodId != id { try await Task.sleep(for: .milliseconds(50)) }
            return models.family?.content?.food.foodId == id
        }
        open(first)
        let window = show(FoodsCatalogScreen(screen: .menuMeals(first), models: models, snackbar: MfpSnackbarCenter(), flow: FoodsFlow()))
        #expect(try await loads(first))
        // The model changes with the screen already there, as when the stack opens it for another food.
        open(second)
        #expect(try await loads(second))
        withExtendedLifetime(window) {}
    }
}
#endif
