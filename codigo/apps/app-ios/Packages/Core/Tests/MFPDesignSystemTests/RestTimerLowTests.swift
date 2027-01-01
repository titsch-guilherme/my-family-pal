// iOS only: macOS does not scale the text with Dynamic Type.
#if canImport(UIKit)
import SwiftUI
import Testing
import UIKit
@testable import MFPDesignSystem

/// The low strip of the rest, with the phone on its side and a large text (SAU-P-57).
@MainActor @Suite(.serialized) struct RestTimerLowTests {
    init() {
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

    /// What the strip says and where, in a window of `width` points.
    private func strip(_ size: DynamicTypeSize, width: CGFloat) async throws -> [(label: String, frame: CGRect)] {
        let view = MfpRestTimer(title: "Descanso", time: "01:23", next: "", progress: 0.5, done: false,
                                minus: .init(text: "−15 s", label: "Menos 15 segundos") {}, plus: .init(text: "+15 s", label: "Mais 15 segundos") {},
                                accessibilityText: "Descanso", actions: [.init(text: "Pausar", label: "Pausar") {}], strip: true)
        let window = UIWindow(frame: CGRect(x: 0, y: 0, width: width, height: 360))
        window.rootViewController = UIHostingController(rootView: view.dynamicTypeSize(size))
        window.isHidden = false
        window.layoutIfNeeded()
        try await Task.sleep(for: .milliseconds(200))
        defer { window.isHidden = true }
        return elements(window).map { ($0.accessibilityLabel ?? "", $0.accessibilityFrame) }
    }

    @Test("[RF-SAU-EXECUCAO-004] Letra de sempre: a faixa baixa do descanso mostra o rótulo e o tempo")
    func usualSize() async throws {
        let labels = try await strip(.large, width: 800).map(\.label)
        #expect(labels.contains { $0.uppercased() == "DESCANSO" })
        #expect(labels.contains("01:23"))
    }

    @Test("[RF-SAU-EXECUCAO-004] Letra em 200%: o rótulo que não cabe sai, o tempo fica inteiro e o leitor ouve os dois")
    func largeText() async throws {
        let all = try await strip(.accessibility3, width: 667)
        let time = try #require(all.first { $0.label == "Descanso 01:23" })
        #expect(!all.contains { $0.label == "DESCANSO" })
        #expect(time.frame.minX >= 0 && time.frame.maxX <= 667)
        for other in all where other.label != time.label { #expect(!other.frame.insetBy(dx: 1, dy: 1).intersects(time.frame)) }
    }
}
#endif
