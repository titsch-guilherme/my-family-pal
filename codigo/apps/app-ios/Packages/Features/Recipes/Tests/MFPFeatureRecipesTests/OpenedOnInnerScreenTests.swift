#if canImport(UIKit)
import MFPDesignSystem
import SwiftUI
import Testing
import UIKit
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

/// A section opened straight on an inner screen shows it (DIV-1300): SwiftUI does not call `onAppear` on an empty view,
/// so the root prepared nothing and the screen stayed blank.
@MainActor @Suite struct RecipesOpenedOnInnerScreenTests {
    @Observable final class Section { var opened = false }

    /// As the app: another section is on screen and gives way to the root, inside the same navigation stack.
    private struct Host<Root: View>: View {
        let section: Section
        let root: Root
        var body: some View {
            NavigationStack {
                Group {
                    if section.opened { root } else { Color.clear }
                }
                .id(section.opened)
                .toolbar(.hidden, for: .navigationBar)
            }
        }
    }

    /// Opens the root over another section; true when the screen drew its scrolling page.
    private func draws(_ root: some View) async throws -> Bool {
        let section = Section()
        let window = UIWindow(frame: CGRect(x: 0, y: 0, width: 393, height: 852))
        window.rootViewController = UIHostingController(rootView: Host(section: section, root: root))
        window.isHidden = false
        window.layoutIfNeeded()
        try await Task.sleep(for: .milliseconds(300))
        section.opened = true
        func scrolls(_ v: UIView) -> Bool { v is UIScrollView || v.subviews.contains(where: scrolls) }
        for _ in 0..<20 where !scrolls(window) { try await Task.sleep(for: .milliseconds(50)) }
        return scrolls(window)
    }

    @Test("[RF-ALI-RECEITA-003] C05 Ingrediente inexistente: a volta à receita em edição mostra a receita")
    func backToTheRecipe() async throws {
        let w = RecipesWorld()
        let flow = RecipesFlow()
        flow.push(.create)
        #expect(try await draws(RecipesRootView(useCases: w.useCases, changes: w.changes, flow: flow)))
    }
}
#endif
