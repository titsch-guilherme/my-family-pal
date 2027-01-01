#if canImport(UIKit)
import MFPDesignSystem
import SwiftUI
import Testing
import UIKit
@testable import MFPFeatureWorkouts

/// Resumo do treino: the notice never covers "Salvar treino" (approved Snackbar, DIV-2736).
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

    private func summary(_ size: CGSize, text: UIContentSizeCategory = .large) async throws -> CGFloat {
        let w = await World()
        var session = try await w.start("w-pull1")
        for e in session.exercises.indices {
            for i in session.exercises[e].sets.indices { _ = SessionRules.logSet(&session, exercise: e, set: i, value: session.exercises[e].sets[i].value, at: w.clock.now) }
        }
        let flow = WorkoutsFlow(memberId: World.g)
        flow.session = session
        flow.stack = [.session, .summary]
        let model = SummaryModel(useCases: w.uc, flow: flow)
        await model.load()
        model.flow.flash = .saved(nextDay: 3, nextName: "Pernas 1")
        return try await gap(SummaryView(model: model, onSaved: {}, onDiscarded: {}), notice: T.summarySaved(T.workoutsDayWithName(3, "Pernas 1")),
                             button: T.summarySave, size: size, text: text)
    }

    @Test("[RF-SAU-EXECUCAO-007] DIV-2736: o aviso fica 24 pt acima dos botões fixos em todos os tamanhos",
          arguments: [CGSize(width: 390, height: 844), CGSize(width: 673, height: 841), CGSize(width: 1024, height: 768)])
    func everySize(_ size: CGSize) async throws { #expect(abs(try await summary(size) - 24) <= 1) }

    @Test("[RF-SAU-EXECUCAO-017] C02 No treino já salvo, o aviso fica 24 pt acima do botão, com a letra de sempre e com a grande",
          arguments: [(CGSize(width: 390, height: 844), UIContentSizeCategory.large), (CGSize(width: 390, height: 844), .accessibilityExtraLarge),
                      (CGSize(width: 1024, height: 768), .large)])
    func savedSummary(_ size: CGSize, _ text: UIContentSizeCategory) async throws {
        let w = await World()
        let session = try await w.start("w-pull1")
        await w.gateway.addSaved(savedSession(of: session, workoutName: "Puxar 1", changes: SavedChanges(swaps: [.init(from: "Remada curvada", to: "Remada")], loadsDiffer: true)))
        let model = SavedSummaryModel(sessionId: "s-saved", useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await model.load()
        model.updateWorkout = true
        await w.gateway.setOffline(true)
        await model.take()
        #expect(model.offered && model.notice == .failed)
        let distance = try await gap(SavedSummaryView(model: model, onBack: {}), notice: T.workoutsError, button: T.summaryUpdateAction, size: size, text: text)
        #expect(abs(distance - 24) <= 1)
    }

    @Test("[RF-SAU-EXECUCAO-007] DIV-2736: com a letra grande o aviso continua acima dos botões fixos")
    func largeText() async throws {
        #expect(abs(try await summary(CGSize(width: 390, height: 844), text: .accessibilityExtraLarge) - 24) <= 1)
    }
}
#endif
