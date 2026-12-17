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

/// The fields of a screen or sheet in the order they are read, to go from one to the next with the keyboard open
/// (RF-APP-TELA-001, RN-APP-TELA-008). `mfpScrollsWithKeyboard` makes one for what is inside it.
@MainActor @Observable public final class MfpFieldChain {
    private struct Field { var frame: CGRect; let focus: () -> Void }
    /// Not observed: the frames move with every scroll, and the order does not depend on it.
    @ObservationIgnored private var fields: [UUID: Field] = [:]
    /// Changes when a field enters or leaves, so the one in focus looks again for the next.
    public private(set) var count = 0

    public init() {}

    func add(_ id: UUID, frame: CGRect, focus: @escaping () -> Void) {
        fields[id] = Field(frame: frame, focus: focus)
        if count != fields.count { count = fields.count }
    }

    func move(_ id: UUID, to frame: CGRect) { fields[id]?.frame = frame }

    func remove(_ id: UUID) {
        fields[id] = nil
        if count != fields.count { count = fields.count }
    }

    /// Top to bottom and, in the same line, from the start to the end.
    private func next(after id: UUID) -> UUID? {
        guard let from = fields[id]?.frame else { return nil }
        func sameLine(_ a: CGRect, _ b: CGRect) -> Bool { abs(a.midY - b.midY) < min(a.height, b.height) / 2 }
        return fields
            .filter { $0.key != id && (sameLine($0.value.frame, from) ? $0.value.frame.minX > from.minX : $0.value.frame.midY > from.midY) }
            .min { a, b in
                sameLine(a.value.frame, b.value.frame) ? a.value.frame.minX < b.value.frame.minX : a.value.frame.midY < b.value.frame.midY
            }?.key
    }

    func hasNext(after id: UUID) -> Bool { next(after: id) != nil }

    /// Moves the focus without closing the keyboard.
    func advance(from id: UUID) { if let n = next(after: id) { fields[n]?.focus() } }
}

public extension EnvironmentValues {
    @Entry var mfpFieldChain: MfpFieldChain? = nil
    /// "Próximo" of the bar over the number pad (`keyboard.next` in the catalog, set by the app).
    @Entry var mfpKeyboardNext = "Next"
}

/// Puts a field in the chain. With `numeric`, the bar with "Próximo" stands on the keyboard while there is a field after
/// this one: the number pads of the iPhone have no key for it. In the letters keyboard the return key does it.
private struct AdvancesWithKeyboard: ViewModifier {
    let focused: FocusState<Bool>.Binding
    let numeric: Bool
    let reachable: Bool
    /// The field has its own action for the return key.
    let submits: Bool
    @State private var id = UUID()
    @State private var hasNext = false
    @Environment(\.mfpFieldChain) private var chain
    @Environment(\.mfpKeyboardNext) private var nextLabel

    private struct Moment: Equatable { let focused: Bool; let count: Int }

    func body(content: Content) -> some View {
        content
            .onGeometryChange(for: CGRect.self) { $0.frame(in: .global) } action: { frame in
                if reachable { chain?.add(id, frame: frame) { focused.wrappedValue = true } }
            }
            .onChange(of: reachable) { _, on in if !on { chain?.remove(id) } }
            .onDisappear { chain?.remove(id) }
            .onChange(of: Moment(focused: focused.wrappedValue, count: chain?.count ?? 0), initial: true) { _, now in
                hasNext = now.focused && chain?.hasNext(after: id) == true
            }
            .modifier(ReturnKeyAdvances(on: !submits && !numeric && hasNext) { chain?.advance(from: id) })
            #if os(iOS)
            .toolbar {
                if numeric, hasNext {
                    ToolbarItemGroup(placement: .keyboard) {
                        Spacer()
                        Button(nextLabel) { chain?.advance(from: id) }
                            .font(MfpFont.label).foregroundStyle(MfpColor.actionPrimaryBg)
                    }
                }
            }
            #endif
    }
}

private struct ReturnKeyAdvances: ViewModifier {
    let on: Bool
    let advance: () -> Void
    func body(content: Content) -> some View {
        // The innermost label wins, so a field that sets its own keeps it.
        content.submitLabel(on ? .next : .done).onSubmit { if on { advance() } }
    }
}

/// RN-APP-TELA-001: the screen's ScrollView brings the whole block of the focused field into view.
private struct KeepsFieldInView: ViewModifier {
    @State private var chain = MfpFieldChain()
    func body(content: Content) -> some View {
        ScrollViewReader { proxy in
            content.environment(\.mfpFieldChain, chain).environment(\.mfpKeepInView, MfpKeepInView { id in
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

    /// A text field that goes to the next one with the keyboard open: by the bar over the number pad (`numeric`) or by the
    /// return key, unless the field uses that key for an action of its own (`submits`).
    public func mfpAdvances(_ focused: FocusState<Bool>.Binding, numeric: Bool, reachable: Bool = true, submits: Bool = false) -> some View {
        modifier(AdvancesWithKeyboard(focused: focused, numeric: numeric, reachable: reachable, submits: submits))
    }
}
