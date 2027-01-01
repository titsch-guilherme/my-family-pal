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

/// A phone on its side with the keyboard open: of a search, only the way out, the field and the results fit (SAU-P-48, SAU-P-56).
@MainActor @propertyWrapper public struct MfpTypingOnSide: DynamicProperty {
    @Environment(\.verticalSizeClass) private var height
    public init() {}
    public var wrappedValue: Bool { height == .compact && MfpKeyboard.shared.isOpen }
}

/// RN-APP-TELA-003: how a panel over the main action (the rest of the workout) shows with the keyboard open.
public enum MfpFooterPanel: Sendable { case full, oneLine, hidden }

/// What a screen with a panel over its main action shows while a field is edited. The panel becomes one line and, as the room
/// ends, leaves first (RN-APP-TELA-003); then the action goes to the end of what scrolls (RN-APP-TELA-002); last, on an iPhone
/// on its side, the top of the screen scrolls too, or there would be no room for the field (RN-APP-TELA-001).
public struct MfpTypingRoom: Equatable, Sendable {
    public let panel: MfpFooterPanel
    public let actionScrolls: Bool
    public let topScrolls: Bool

    /// - Parameter space: from the end of the fixed top of the screen to the top of the keyboard; nil with no field in edition.
    public init(space: CGFloat?, textScale: CGFloat = 1) {
        let scale = max(textScale, 1), space = space ?? .infinity
        // The field in its row with the header of the table (100), the one-line panel (60) and the action (84).
        let field = 100 * scale, action: CGFloat = 84
        panel = space == .infinity ? .full : space >= field + 60 * scale + action ? .oneLine : .hidden
        actionScrolls = space < field + action
        topScrolls = space < field
    }

    /// Fixes the panel, for the capture tests, which have no keyboard.
    public init(panel: MfpFooterPanel) { self.panel = panel; actionScrolls = false; topScrolls = false }
}

/// RF-APP-TELA-001 C05: where the main action of a screen stands with the keyboard open. Fixed over the keyboard
/// (RN-APP-TELA-002) while the field being edited fits above it; when it does not (an iPhone on its side, or a large text on
/// a small one), the action goes to the end of what scrolls: the field stays in view, and the action is reached by scrolling.
public enum MfpActionPlace: Sendable {
    case fixed, scrolls

    public static func with(spaceAboveKeyboard space: CGFloat?, textScale: CGFloat = 1) -> MfpActionPlace {
        guard let space else { return .fixed }
        return space / max(textScale, 1) >= minimumHeight ? .fixed : .scrolls
    }

    /// Top bar (64), the field with its label and help (130) and the action (84).
    static let minimumHeight: CGFloat = 278
}

/// The main action of a screen, in one of its two places (RF-APP-TELA-001 C05 and C07). A screen writes it twice, at the end of
/// what scrolls (`.scrolls`) and in the bottom safe area inset (`.fixed`); only one of them shows.
public struct MfpAction<Dock: View>: View {
    let place: MfpActionPlace
    let dock: Dock
    @ScaledMetric(relativeTo: .body) private var textScale: CGFloat = 1

    public init(_ place: MfpActionPlace, @ViewBuilder dock: () -> Dock) { self.place = place; self.dock = dock() }

    public var body: some View {
        if MfpActionPlace.with(spaceAboveKeyboard: MfpKeyboard.shared.top, textScale: textScale) == place { dock }
    }
}

public extension EnvironmentValues {
    /// Fixes the panel, for the capture tests, which have no keyboard.
    @Entry var mfpFooterPanel: MfpFooterPanel? = nil
}

extension EnvironmentValues {
    @Entry var mfpKeepInView: MfpKeepInView? = nil
}

struct MfpKeepInView {
    /// The block and, for one that shows from its top when it does not fit, its height.
    let scroll: @MainActor (AnyHashable, CGFloat?) -> Void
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
/// this one (`NextOverNumbers`): the number pads of the iPhone have no key for it. In the letters keyboard the return key
/// does it, so the field knows there is a next one before it has the focus: the open keyboard does not change its key.
private struct AdvancesWithKeyboard: ViewModifier {
    let focused: FocusState<Bool>.Binding
    let numeric: Bool
    let reachable: Bool
    /// The field has its own action for the return key.
    let submits: Bool
    @State private var id = UUID()
    @State private var hasNext = false
    @Environment(\.mfpFieldChain) private var chain

    private struct Moment: Equatable { let focused: Bool; let count: Int }

    func body(content: Content) -> some View {
        content
            .onGeometryChange(for: CGRect.self) { $0.frame(in: .global) } action: { frame in
                if reachable { chain?.add(id, frame: frame) { focused.wrappedValue = true } }
            }
            .onChange(of: reachable) { _, on in if !on { chain?.remove(id) } }
            .onDisappear { chain?.remove(id) }
            .onChange(of: Moment(focused: focused.wrappedValue, count: chain?.count ?? 0), initial: true) { _, now in
                hasNext = chain?.hasNext(after: id) == true
            }
            .modifier(ReturnKeyAdvances(on: !submits && !numeric && hasNext) { chain?.advance(from: id) })
            .modifier(NextOverNumbers(on: numeric && focused.wrappedValue && hasNext, advance: { chain?.advance(from: id) }))
    }
}

/// The bar of the number pad, as the accessory of the field in focus: it stands on the keyboard and counts as part of it,
/// so the main action and the field stay above. The system does not show a `.keyboard` toolbar in a sheet without a
/// navigation bar, which is how every sheet here is.
private struct NextOverNumbers: ViewModifier {
    let on: Bool
    let advance: () -> Void
    @Environment(\.mfpKeyboardNext) private var next

    func body(content: Content) -> some View {
        #if os(iOS)
        content.task(id: on) {
            guard on else { return }
            // The field becomes the first responder right after SwiftUI gives it the focus.
            for _ in 0..<10 {
                if let field = UIResponder.mfpFirst() as? UITextField {
                    if (field.inputAccessoryView as? NextBar)?.title != next { field.inputAccessoryView = NextBar(next, advance: advance); field.reloadInputViews() }
                    return
                }
                try? await Task.sleep(for: .milliseconds(30))
                if Task.isCancelled { return }
            }
        }
        #else
        content
        #endif
    }
}

#if os(iOS)
private final class NextBar: UIInputView {
    let title: String
    init(_ label: String, advance: @escaping () -> Void) {
        title = label
        super.init(frame: CGRect(x: 0, y: 0, width: 320, height: 48), inputViewStyle: .keyboard)
        let button = UIButton(configuration: .plain(), primaryAction: UIAction(title: label) { _ in advance() })
        button.configurationUpdateHandler = { b in
            b.configuration?.attributedTitle = AttributedString(label, attributes: AttributeContainer([
                .font: UIFontMetrics(forTextStyle: .body).scaledFont(for: UIFont(name: "DMSans-Bold", size: 16) ?? .systemFont(ofSize: 16, weight: .semibold),
                                                                     maximumPointSize: 24),
                .foregroundColor: UIColor(MfpColor.actionPrimaryBg),
            ]))
        }
        button.translatesAutoresizingMaskIntoConstraints = false
        addSubview(button)
        NSLayoutConstraint.activate([
            button.trailingAnchor.constraint(equalTo: safeAreaLayoutGuide.trailingAnchor, constant: -8),
            button.topAnchor.constraint(equalTo: topAnchor, constant: 2),
            button.heightAnchor.constraint(equalToConstant: 44),
            button.widthAnchor.constraint(greaterThanOrEqualToConstant: 44),
        ])
    }

    @available(*, unavailable) required init?(coder: NSCoder) { fatalError() }
}

private extension UIResponder {
    private weak static var found: UIResponder?

    static func mfpFirst() -> UIResponder? {
        found = nil
        UIApplication.shared.sendAction(#selector(mfpReport), to: nil, from: nil, for: nil)
        return found
    }

    @objc func mfpReport() { UIResponder.found = self }
}
#endif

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
    @State private var frame = CGRect.zero
    func body(content: Content) -> some View {
        ScrollViewReader { proxy in
            content.environment(\.mfpFieldChain, chain).environment(\.mfpKeepInView, MfpKeepInView { id, height in
                let room = min(frame.maxY, MfpKeyboard.shared.top ?? .infinity) - frame.minY
                // No anchor: the least scroll that shows it all, and none when it is already in view. What does not fit shows
                // from its top: the label and the field, and the help is what is cut.
                withAnimation(.easeOut(duration: 0.2)) { proxy.scrollTo(id, anchor: (height ?? 0) > room ? .top : nil) }
            })
        }
        .onGeometryChange(for: CGRect.self) { $0.frame(in: .global) } action: { frame = $0 }
    }
}

private struct KeepInView: ViewModifier {
    let focused: Bool
    let fromTop: Bool
    @State private var id = UUID()
    @State private var blockHeight: CGFloat = 0
    @Environment(\.mfpKeepInView) private var keep

    @Environment(\.verticalSizeClass) private var height

    /// `height` too: turning the iPhone leaves the screen much lower, with the same field focused.
    private struct Moment: Equatable { let focused: Bool; let keyboardTop: CGFloat?; let height: UserInterfaceSizeClass? }

    func body(content: Content) -> some View {
        content.id(id)
            .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { blockHeight = $0 }
            .task(id: Moment(focused: focused, keyboardTop: focused ? MfpKeyboard.shared.top : nil, height: height)) {
                guard focused, let keep else { return }
                // After the keyboard moved the safe area and the system scrolled to the line.
                try? await Task.sleep(for: .milliseconds(300))
                if !Task.isCancelled { keep.scroll(id, fromTop ? blockHeight : nil) }
            }
    }
}

extension View {
    /// For the ScrollView of a screen with fields: dragging it closes the keyboard (the return key runs the main action, so
    /// there is no other way to only close it), and the focused field stays in view, with its label and message.
    public func mfpScrollsWithKeyboard() -> some View {
        scrollDismissesKeyboard(.immediately).modifier(KeepsFieldInView())
    }

    /// "Próximo" over the number pad of a field outside the chain, whose screen knows which one comes next: it stands on the
    /// keyboard while the field is focused (`on`).
    public func mfpNumberPadNext(on: Bool, advance: @escaping () -> Void) -> some View {
        modifier(NextOverNumbers(on: on, advance: advance))
    }

    /// The block (label, field and message) that has to be in view while its field is focused. `fromTop`: what is taller than
    /// the room shows from its top; not for a text of many lines, where the line being typed is what matters.
    public func mfpKeptInView(_ focused: Bool, fromTop: Bool = true) -> some View { modifier(KeepInView(focused: focused, fromTop: fromTop)) }

    /// A text field that goes to the next one with the keyboard open: by the bar over the number pad (`numeric`) or by the
    /// return key, unless the field uses that key for an action of its own (`submits`).
    public func mfpAdvances(_ focused: FocusState<Bool>.Binding, numeric: Bool, reachable: Bool = true, submits: Bool = false) -> some View {
        modifier(AdvancesWithKeyboard(focused: focused, numeric: numeric, reachable: reachable, submits: submits))
    }
}
