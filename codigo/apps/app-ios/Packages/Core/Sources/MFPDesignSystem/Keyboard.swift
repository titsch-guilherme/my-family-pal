import SwiftUI
#if os(iOS)
import UIKit
#endif

// Keyboard (RF-APP-TELA-001). The system already lifts the ActionDock (a safe area inset) and scrolls to the line being
// typed; here are the pieces for the rest of the rules: the whole field in view and the panels over the action.

/// The software keyboard, for the layouts that change with it.
@MainActor @Observable public final class MfpKeyboard {
    public static let shared = MfpKeyboard()
    /// Top of the open keyboard in the screen, nil when closed.
    public private(set) var top: CGFloat?
    public var isOpen: Bool { top != nil }

    init() {
        #if os(iOS)
        let center = NotificationCenter.default
        center.addObserver(forName: UIResponder.keyboardWillChangeFrameNotification, object: nil, queue: .main) { note in
            let frame = (note.userInfo?[UIResponder.keyboardFrameEndUserInfoKey] as? NSValue)?.cgRectValue
            MainActor.assumeIsolated { self.changed(to: frame) }
        }
        center.addObserver(forName: UIResponder.keyboardWillHideNotification, object: nil, queue: .main) { _ in
            MainActor.assumeIsolated { self.changed(to: nil) }
        }
        #endif
    }

    private func changed(to frame: CGRect?) {
        // With a hardware keyboard only the shortcuts bar shows (about 55 to 70 pt): nothing has to shrink for it.
        let next = frame.flatMap { $0.height > 100 && $0.minY > 0 ? $0.minY : nil }
        if next != top { top = next }
    }
}

/// RN-APP-TELA-003: how a panel over the main action (the rest of the workout) shows with the keyboard open.
public enum MfpFooterPanel: Sendable {
    case full, oneLine, hidden

    /// Full without the keyboard, one line with it, and hidden when what is left of the screen, at the current text size,
    /// is not enough for the field being edited, the panel and the action.
    public static func with(spaceAboveKeyboard space: CGFloat?, textScale: CGFloat = 1) -> MfpFooterPanel {
        guard let space else { return .full }
        return space / max(textScale, 1) >= minimumHeight ? .oneLine : .hidden
    }

    /// Top bar (64), the set being edited with its header (130), the one-line panel (60) and the action (84).
    static let minimumHeight: CGFloat = 338
}

public extension EnvironmentValues {
    /// Fixes the panel, for the capture tests, which have no keyboard.
    @Entry var mfpFooterPanel: MfpFooterPanel? = nil
}

extension EnvironmentValues {
    @Entry var mfpKeepInView: MfpKeepInView? = nil
}

struct MfpKeepInView {
    let scroll: @MainActor (AnyHashable) -> Void
}

/// RN-APP-TELA-001: the screen's ScrollView brings the whole block of the focused field into view.
private struct KeepsFieldInView: ViewModifier {
    func body(content: Content) -> some View {
        ScrollViewReader { proxy in
            content.environment(\.mfpKeepInView, MfpKeepInView { id in
                // No anchor: the least scroll that shows it all, and none when it is already in view.
                withAnimation(.easeOut(duration: 0.2)) { proxy.scrollTo(id) }
            })
        }
    }
}

private struct KeepInView: ViewModifier {
    let focused: Bool
    @State private var id = UUID()
    @Environment(\.mfpKeepInView) private var keep

    private struct Moment: Equatable { let focused: Bool; let keyboardTop: CGFloat? }

    func body(content: Content) -> some View {
        content.id(id)
            .task(id: Moment(focused: focused, keyboardTop: focused ? MfpKeyboard.shared.top : nil)) {
                guard focused, let keep else { return }
                // After the keyboard moved the safe area and the system scrolled to the line.
                try? await Task.sleep(for: .milliseconds(300))
                if !Task.isCancelled { keep.scroll(id) }
            }
    }
}

extension View {
    /// For the ScrollView of a screen with fields: dragging it closes the keyboard (the return key runs the main action, so
    /// there is no other way to only close it), and the focused field stays in view, with its label and message.
    public func mfpScrollsWithKeyboard() -> some View {
        scrollDismissesKeyboard(.immediately).modifier(KeepsFieldInView())
    }

    /// The block (label, field and message) that has to be in view while its field is focused.
    public func mfpKeptInView(_ focused: Bool) -> some View { modifier(KeepInView(focused: focused)) }
}
