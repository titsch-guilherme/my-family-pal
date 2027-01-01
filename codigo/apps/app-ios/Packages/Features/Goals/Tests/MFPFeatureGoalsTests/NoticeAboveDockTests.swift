#if canImport(UIKit)
import MFPDesignSystem
import SwiftUI
import Testing
import UIKit
@testable import MFPFeatureGoals

/// Objetivos and Medidas: the notice never covers the fixed button (approved Snackbar, DIV-2736).
@MainActor @Suite(.serialized) struct NoticeAboveDockTests {
    init() {
        T.portuguese = true
        // SwiftUI only builds the accessibility tree when something reads the screen: turned on here as the UI tests do.
        if let lib = dlopen("/usr/lib/libAccessibility.dylib", RTLD_NOW), let f = dlsym(lib, "_AXSSetAutomationEnabled") {
            unsafeBitCast(f, to: (@convention(c) (Int32) -> Void).self)(1)
        }
    }

    private func elements(_ root: NSObject) -> [NSObject] {
        if root.isAccessibilityElement { return [root] }
        var children = (root.accessibilityElements ?? []).compactMap { $0 as? NSObject }
        if children.isEmpty, let view = root as? UIView { children = view.subviews }
        return children.flatMap(elements)
    }

    /// The distance between the card of the notice and the top of the action bar, which starts 12 pt above its button.
    private func gap(_ screen: some View, notice: String, button: String, size: CGSize, text: UIContentSizeCategory = .large) async throws -> CGFloat {
        let host = UIHostingController(rootView: screen.environment(\.horizontalSizeClass, size.width < 600 ? .compact : .regular))
        host.traitOverrides.preferredContentSizeCategory = text
        let window = UIWindow(frame: CGRect(origin: .zero, size: size))
        window.rootViewController = host
        window.isHidden = false
        defer { window.isHidden = true }
        window.layoutIfNeeded()
        try await Task.sleep(for: .milliseconds(600))
        let found = elements(host.view)
        let said = try #require(found.first { $0.accessibilityLabel == notice }).accessibilityFrame
        let action = try #require(found.first { $0.accessibilityLabel == button }).accessibilityFrame
        // The card: the text with 12 pt above and below it, at least 48 pt tall.
        let cardBottom = said.midY + max(48, said.height + 24) / 2
        return action.minY - 12 - cardBottom
    }

    private func list(_ size: CGSize, text: UIContentSizeCategory = .large, working: Bool = false) async throws -> CGFloat {
        let session = GoalsSession()
        let model = GoalsListModel(useCases: World().useCases, session: session)
        await model.refresh()
        model.reachedPrompt = nil
        session.flash = .goalArchived
        let card = MfpSessionBar(title: "Puxar 1", time: "12:04", meta: "Exercício 3 de 7", actionTitle: "Continuar", label: "Treino em andamento", style: .running) {}
        let screen = GoalsListView(model: model, sectionNav: AnyView(EmptyView())).environment(\.mfpAboveNavigation, working ? AnyView(card) : nil)
        return try await gap(screen, notice: flashText(.goalArchived), button: working ? "Treino em andamento" : T.goalsNew, size: size, text: text)
    }

    @Test("[RF-SAU-OBJETIVO-005] DIV-2736: no celular o aviso fica 18 pt acima da faixa de Novo objetivo")
    func phone() async throws { #expect(abs(try await list(CGSize(width: 390, height: 844)) - 18) <= 1) }

    @Test("[RF-SAU-OBJETIVO-005] DIV-2736: com a letra grande o aviso continua acima da faixa")
    func largeText() async throws {
        #expect(abs(try await list(CGSize(width: 390, height: 844), text: .accessibilityExtraLarge) - 18) <= 1)
    }

    @Test("[RF-SAU-PROGRESSO-002] DIV-2736: em Medidas, no celular, o aviso também fica 18 pt acima da faixa")
    func measures() async throws {
        let session = GoalsSession()
        let model = MeasuresModel(useCases: World().useCases, session: session)
        await model.refresh()
        session.flash = .failed
        let distance = try await gap(MeasuresView(model: model, sectionNav: AnyView(EmptyView())), notice: flashText(.failed),
                                     button: T.progressRecordAnyMeasure, size: CGSize(width: 390, height: 844))
        #expect(abs(distance - 18) <= 1)
    }

    /// The card has its own space over it; the distance asked is from the card itself, so the 12 pt of the button are put back.
    @Test("[RF-SAU-EXECUCAO-015] C08 O aviso fica acima do cartão Continuar: 18 pt no celular e 6 pt ao lado da navegação",
          arguments: [(CGSize(width: 390, height: 844), UIContentSizeCategory.large, CGFloat(18)), (CGSize(width: 390, height: 844), .accessibilityExtraLarge, 18),
                      (CGSize(width: 673, height: 841), .large, 6), (CGSize(width: 1024, height: 768), .large, 6)])
    func aboveTheWorkoutCard(_ size: CGSize, _ text: UIContentSizeCategory, _ wanted: CGFloat) async throws {
        let distance = try await list(size, text: text, working: true) + 12
        print("aviso-cartao", size, text.rawValue, distance)
        #expect(abs(distance - wanted) <= 1)
    }

    @Test("[RF-SAU-OBJETIVO-005] DIV-2736: ao lado da navegação nada muda, o aviso fica 12 pt acima da faixa")
    func besideTheNavigation() async throws { #expect(abs(try await list(CGSize(width: 673, height: 841)) - 12) <= 1) }
}
#endif
