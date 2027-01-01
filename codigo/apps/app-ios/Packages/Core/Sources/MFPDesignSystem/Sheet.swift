import SwiftUI
#if os(iOS)
import UIKit
#endif

// The only sheet of the app (05-design/design-system/componentes/3-aprovado/Sheet, RF-APP-TELA-002): the system's own,
// with its handle, its drag, its limits and its animation (RN-APP-TELA-005). A screen presents it with `mfpSheet` and
// draws the inside with `MfpContainedSheet`.

/// Texts of the question asked before a sheet drops what the person changed (`sheet.*` in the catalog, set by the app).
public struct MfpSheetTexts: Sendable {
    public let discardTitle: String, keepEditing: String, discard: String
    public init(discardTitle: String, keepEditing: String, discard: String) {
        self.discardTitle = discardTitle; self.keepEditing = keepEditing; self.discard = discard
    }
}

/// Decides if an open sheet may close (RN-APP-TELA-006). One per open sheet, for as long as it is open.
@MainActor @Observable public final class MfpSheetControl {
    /// An action of the sheet is being sent: nothing closes it until the answer.
    public fileprivate(set) var busy = false
    /// The question about what was changed is on screen.
    public var asking = false
    /// Set by a sheet whose fields are not `MfpField`.
    fileprivate var unsaved: Bool?
    /// A step inside the sheet (a list of options, the calendar): closing it goes back, and loses nothing.
    fileprivate var nested = false
    @ObservationIgnored fileprivate var onDismiss: () -> Void = {}
    private var fields: [String: (first: AnyHashable, now: AnyHashable)] = [:]

    public init() {}

    /// A field changed by the person. Going back to the first value is not a change.
    public func typed(_ field: String, from previous: String, to next: String) {
        changed("field:" + field, from: previous, to: next)
    }

    /// A choice changed by the person: an option, a checkbox, a date (RN-APP-TELA-006). `mfpSheetChoice` calls it.
    public func chose(_ choice: String, from previous: AnyHashable, to next: AnyHashable) {
        changed("choice:" + choice, from: previous, to: next)
    }

    private func changed(_ key: String, from previous: AnyHashable, to next: AnyHashable) {
        fields[key] = (fields[key]?.first ?? previous, next)
    }

    public var dirty: Bool { unsaved ?? fields.values.contains { $0.first != $0.now } }
    /// The system must not close the sheet by itself: `attempt` answers the gesture.
    public var locked: Bool { busy || nested || dirty }

    /// The person wants to close it: the close button, the drag, a tap outside or the escape gesture.
    public func attempt() {
        if busy { return }
        if nested || !dirty { onDismiss() } else { asking = true }
    }

    public func discard() { asking = false; onDismiss() }

    /// What the content on screen says about closing (`MfpContainedSheet` calls it; public for the tests of the screens).
    public func show(busy: Bool, unsaved: Bool?, nested: Bool, onDismiss: @escaping () -> Void) {
        self.busy = busy; self.unsaved = unsaved; self.nested = nested; self.onDismiss = onDismiss
    }

    fileprivate func reset() { fields = [:]; asking = false; busy = false; unsaved = nil; nested = false }
}

public extension EnvironmentValues {
    /// The sheet this view is in, if any.
    @Entry var mfpSheetControl: MfpSheetControl? = nil
    @Entry var mfpSheetTexts = MfpSheetTexts(discardTitle: "Discard what you changed?", keepEditing: "Keep editing", discard: "Discard")
}

extension EnvironmentValues {
    /// The content is inside the system's sheet, which draws the scrim, the shape and the handle.
    @Entry var mfpSystemSheet = false
    /// Height the content needs, reported to the presenter for its detent.
    @Entry var mfpSheetHeight: Binding<CGFloat>? = nil
}

extension View {
    /// Presents the content (an `MfpContainedSheet`) in a sheet while `item` is not nil. The sheet stays the same one when
    /// `item` changes from one value to another, so a menu that leads to a form does not close and open again.
    public func mfpSheet<Item, Sheet: View>(item: Item?, @ViewBuilder content: @escaping (Item) -> Sheet) -> some View {
        modifier(MfpSheetPresenter(item: item, sheet: content))
    }

    /// Same, driven by a Boolean.
    public func mfpSheet<Sheet: View>(isPresented: Bool, @ViewBuilder content: @escaping () -> Sheet) -> some View {
        mfpSheet(item: isPresented ? true : nil) { _ in content() }
    }
}

extension View {
    /// For a choice of a sheet that has a save button: changing it counts as unsaved, going back to the first value does not.
    /// A sheet whose options already do the action has nothing to lose and does not use it.
    public func mfpSheetChoice<Value: Hashable & Sendable>(_ name: String, _ value: Value) -> some View {
        modifier(MfpSheetChoice(name: name, value: value))
    }
}

private struct MfpSheetChoice<Value: Hashable & Sendable>: ViewModifier {
    let name: String
    let value: Value
    @Environment(\.mfpSheetControl) private var sheet
    func body(content: Content) -> some View {
        content.onChange(of: value) { previous, next in sheet?.chose(name, from: previous, to: next) }
    }
}

private struct MfpSheetPresenter<Item, Sheet: View>: ViewModifier {
    let item: Item?
    let sheet: (Item) -> Sheet
    /// The content stays drawn while the sheet slides out.
    @State private var last = Last()
    @State private var shown = false
    @State private var control = MfpSheetControl()
    @State private var hostId = UUID()
    @Environment(\.mfpDialogHost) private var host
    @Environment(\.mfpSheetTexts) private var texts

    /// Not observed: the sheet is drawn again anyway when the item changes.
    private final class Last { var item: Item? }
    private func keep() { if let item { last.item = item } }

    func body(content: Content) -> some View {
        let _ = keep()
        #if os(iOS)
        if let host {
            content.onChange(of: item != nil, initial: true) { _, present in
                if present, let item { host.show(AnyView(inside(item)), by: hostId) } else { host.hide(by: hostId) }
            }
        } else {
            presented(content)
        }
        #else
        content.overlay { if let item { inside(item) } }
        #endif
    }

    /// Built in its own body, so the sheet follows the model it reads.
    private func inside(_ item: Item) -> some View {
        MfpSheetInside { sheet(item) }
            // The sheet covers the navigation, so what stays above it does not come to the sheet's own dock.
            .environment(\.mfpAboveNavigation, nil)
            .environment(\.mfpSheetControl, control).environment(\.mfpSheetTexts, texts)
    }

    #if os(iOS)
    private func presented(_ content: Content) -> some View {
        content
            .sheet(isPresented: Binding(get: { shown }, set: { open in
                // Closed by the person with nothing to lose: the screen hears it from the content on screen.
                if !open, shown { shown = false; control.attempt() }
            })) {
                if let item = item ?? last.item {
                    MfpSystemSheetFrame(control: control) { inside(item) }
                }
            }
            .onChange(of: item != nil, initial: true) { _, present in
                if present { control.reset() }
                shown = present
            }
    }
    #endif
}

#if os(iOS)
/// What the system needs to know about the sheet. `MfpSystemSheetLink` gives it the height of the content.
private struct MfpSystemSheetFrame<Content: View>: View {
    let control: MfpSheetControl
    @ViewBuilder let content: () -> Content
    @State private var height: CGFloat = 0

    var body: some View {
        content()
            .environment(\.mfpSystemSheet, true)
            .environment(\.mfpSheetHeight, $height)
            .background { MfpSystemSheetLink(height: height) { control.attempt() } }
            .interactiveDismissDisabled(control.locked)
            .presentationDetents([.height(MfpSystemSheetLink.minHeight)])  // only until the link takes over
            .presentationDragIndicator(.visible)
            .presentationSizing(.form.fitted(horizontal: false, vertical: true))
            .presentationBackground(MfpColor.bgSurfaceRaised)
    }
}
#endif

private struct MfpSheetInside<Sheet: View>: View {
    @ViewBuilder let sheet: () -> Sheet
    @Environment(\.mfpSheetControl) private var control
    @Environment(\.mfpSheetTexts) private var texts

    var body: some View {
        sheet()
            .accessibilityAction(.escape) { control?.attempt() }
            .mfpDialog(isPresented: Binding(get: { control?.asking ?? false }, set: { control?.asking = $0 })) {
                MfpDialog(texts.discardTitle, danger: true, actions: [
                    MfpDialogAction(texts.keepEditing) { control?.asking = false },
                    MfpDialogAction(texts.discard, variant: .danger) { control?.discard() },
                ]) {}
            }
    }
}

/// The inside of a sheet: the title with the close button, the content, which scrolls when it does not fit, and the
/// actions, which stay in view above the keyboard (RN-APP-TELA-007).
///
/// Outside the system's sheet (the capture tests) it draws the whole sheet as the prototype does (`mfp-sheet--contained`):
/// the scrim over the window, the 36 × 4 handle, 28 pt corners on top and up to 640 pt wide (`--mfp-size-sheet-max`).
/// - `maxHeightFraction`: for a content with its own list that scrolls (a search), so the title and the field stay in view.
///   Below 1 the sheet does not scroll the content; drawn by the app, it is at most this part of the window (0.9 in the CSS).
/// - `searches`: a search. On a phone on its side with the keyboard open it takes the whole screen, without the title, and the
///   content brings its own way out beside the field (SAU-P-56); closing the keyboard brings the sheet back.
/// - `busy`: an action is being sent; the sheet stays open until the answer.
/// - `unsaved`: for fields that are not `MfpField`, which the sheet follows by itself.
/// - `nested`: a step inside another sheet; closing it goes back.
public struct MfpContainedSheet<Content: View, Actions: View>: View {
    let title: String?
    let closeLabel: String?
    let maxHeightFraction: CGFloat
    let searches: Bool
    let busy: Bool
    let unsaved: Bool?
    let nested: Bool
    let onDismiss: () -> Void
    let content: Content
    let actions: Actions
    @Environment(\.mfpSheetControl) private var control
    @Environment(\.mfpSystemSheet) private var system
    @Environment(\.mfpSheetHeight) private var reported
    @MfpTypingOnSide private var typingOnSide
    @State private var headerHeight: CGFloat = 0
    @State private var contentHeight: CGFloat = 0
    @State private var actionsHeight: CGFloat = 0

    public init(_ title: String?, closeLabel: String? = nil, maxHeightFraction: CGFloat = 1, searches: Bool = false, busy: Bool = false, unsaved: Bool? = nil, nested: Bool = false,
                onDismiss: @escaping () -> Void, @ViewBuilder content: () -> Content, @ViewBuilder actions: () -> Actions) {
        self.title = title; self.closeLabel = closeLabel; self.maxHeightFraction = maxHeightFraction; self.searches = searches; self.busy = busy; self.unsaved = unsaved; self.nested = nested
        self.onDismiss = onDismiss; self.content = content(); self.actions = actions()
    }

    private var full: Bool { searches && typingOnSide }

    private struct Closing: Equatable { let busy: Bool; let unsaved: Bool?; let nested: Bool }

    private func close() { if let control { control.attempt() } else if !busy { onDismiss() } }

    public var body: some View {
        Group { if system { inSystemSheet } else { drawn } }
            .onChange(of: Closing(busy: busy, unsaved: unsaved, nested: nested), initial: true) { _, c in
                control?.show(busy: c.busy, unsaved: c.unsaved, nested: c.nested, onDismiss: onDismiss)
            }
    }

    private var inSystemSheet: some View {
        VStack(alignment: .leading, spacing: 0) {
            if !full { header.onGeometryChange(for: CGFloat.self) { $0.size.height } action: { headerHeight = $0 } }
            if scrollsInside {
                WantedHeight {
                    padded
                    Color.clear.accessibilityHidden(true)
                        .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { contentHeight = $0 }
                }
            } else {
                ScrollView {
                    padded.onGeometryChange(for: CGFloat.self) { $0.size.height } action: { contentHeight = $0 }
                }
                .scrollBounceBehavior(.basedOnSize)
                .mfpScrollsWithKeyboard()
            }
            if Actions.self != EmptyView.self {
                actions.padding(.bottom, MfpSpace.s6)
                    .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { actionsHeight = $0 }
            }
        }
        .background { if full { MfpColor.bgApp.ignoresSafeArea() } }
        .onChange(of: headerHeight + contentHeight + actionsHeight, initial: true) { _, h in reported?.wrappedValue = h }
    }

    private var scrollsInside: Bool { maxHeightFraction < 1 }
    /// Drawn sheet whose content scrolls on its own and has no actions below it.
    private var endsInContent: Bool { !scrollsInside && Actions.self == EmptyView.self }

    private var padded: some View {
        VStack(alignment: .leading, spacing: 0) { content }
            .padding(.bottom, Actions.self == EmptyView.self ? MfpSpace.s6 : 0)
            .frame(maxWidth: .infinity, alignment: .leading)
    }

    private var drawn: some View {
        ZStack(alignment: .bottom) {
            MfpColor.scrim
                .contentShape(.rect)
                .ignoresSafeArea().onTapGesture(perform: close).accessibilityHidden(true)
            // .mfp-sheet: max-height 90% for every sheet; a content that does not fit scrolls.
            HeightCap(fraction: full ? 1 : min(maxHeightFraction, 0.9)) { VStack(alignment: .leading, spacing: 0) {
                if !full {
                    Capsule().fill(MfpColor.borderControl).frame(width: 36, height: 4).frame(maxWidth: .infinity)
                        .padding(.top, closeLabel == nil ? 8 : 12)  // mfp-sheet: 8 de respiro + 4 de margem da alça
                    header
                }
                if scrollsInside {
                    content
                } else {
                    // Without actions the 24 pt below the content scroll with it, as the CSS padding of the sheet does.
                    ViewThatFits(in: .vertical) {
                        VStack(alignment: .leading, spacing: 0) { content }.padding(.bottom, endsInContent ? MfpSpace.s6 : 0)
                        ScrollView { VStack(alignment: .leading, spacing: 0) { content }.padding(.bottom, endsInContent ? MfpSpace.s6 : 0) }
                    }
                }
                actions
            }
            .padding(.bottom, endsInContent || full ? 0 : MfpSpace.s6)
            .frame(maxWidth: full ? .infinity : 640, maxHeight: full ? .infinity : nil, alignment: .topLeading)  // --mfp-size-sheet-max
            .background(full ? MfpColor.bgApp : MfpColor.bgSurfaceRaised,
                        in: UnevenRoundedRectangle(topLeadingRadius: full ? 0 : 28, topTrailingRadius: full ? 0 : 28))
            // One modal element with the content inside: without it each child gets the trait and only the last one is read.
            .accessibilityElement(children: .contain)
            .accessibilityAddTraits(.isModal) }
        }
    }

    @ViewBuilder private var header: some View {
        if let title, let closeLabel {
            // mfp-sheet__header: título (flex 1) e Fechar, gap 8; 20 pt de respiro nas laterais.
            HStack(spacing: MfpSpace.s2) {
                // MfpParagraph: a title of two lines breaks where the prototype breaks.
                MfpParagraph(title, .serif, size: 20, style: .title3, lineHeight: 1.25)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .accessibilityAddTraits(.isHeader)
                MfpIconButton(closeLabel, glyph: MfpGlyph.close, action: close).disabled(busy)
            }
            // The system's handle sits over the top of the sheet; the drawn one takes 16 pt above the header: same title place.
            .padding(.horizontal, MfpSpace.s5).padding(.top, system ? 36 : 20).padding(.bottom, MfpSpace.s2)
        } else if let title {
            Text(title).font(MfpFont.h3).foregroundStyle(MfpColor.textPrimary)  // mfp-sheet__title: h3 (20)
                .padding(.horizontal, MfpSpace.s6).padding(.top, system ? 28 : MfpSpace.s4).padding(.bottom, MfpSpace.s2)
                .accessibilityAddTraits(.isHeader)
        } else if system {
            Color.clear.frame(height: MfpSpace.s4)
        }
    }
}

extension MfpContainedSheet where Actions == EmptyView {
    public init(_ title: String?, closeLabel: String? = nil, maxHeightFraction: CGFloat = 1, searches: Bool = false, busy: Bool = false, unsaved: Bool? = nil, nested: Bool = false,
                onDismiss: @escaping () -> Void, @ViewBuilder content: () -> Content) {
        self.init(title, closeLabel: closeLabel, maxHeightFraction: maxHeightFraction, searches: searches, busy: busy, unsaved: unsaved, nested: nested, onDismiss: onDismiss, content: content) { EmptyView() }
    }
}

/// Offers at most a part of the height available; a content that is shorter keeps its height.
private struct HeightCap: Layout {
    let fraction: CGFloat
    private func capped(_ p: ProposedViewSize) -> ProposedViewSize { ProposedViewSize(width: p.width, height: p.height.map { $0 * fraction }) }
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        subviews.first?.sizeThatFits(capped(proposal)) ?? .zero
    }
    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        subviews.first?.place(at: bounds.origin, proposal: ProposedViewSize(bounds.size))
    }
}

/// A content that scrolls by itself and a probe with the height it would take with room to spare: the sheet grows to that
/// height, up to the system's limit, even when it is now shorter (a search that gets more results).
private struct WantedHeight: Layout {
    private static let room: CGFloat = 2000
    private func wanted(_ width: CGFloat?, _ subviews: Subviews) -> CGSize {
        subviews.first?.sizeThatFits(ProposedViewSize(width: width, height: Self.room)) ?? .zero
    }
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let size = wanted(proposal.width, subviews)
        return CGSize(width: size.width, height: min(size.height, proposal.height ?? size.height))
    }
    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        subviews.first?.place(at: bounds.origin, proposal: ProposedViewSize(bounds.size))
        subviews.last?.place(at: bounds.origin, proposal: ProposedViewSize(width: 0, height: wanted(bounds.width, subviews).height))
    }
}

#if os(iOS)
/// What SwiftUI does not offer for a sheet, done with UIKit's presentation controller:
/// - The height follows the content. SwiftUI hands over only the first value of `presentationDetents` (iOS 27.2), and the
///   content is measured after it, so the sheet would stay at the first height and hide the fields.
/// - It tells when the person tries to close a sheet that `interactiveDismissDisabled` holds. It stands in front of
///   SwiftUI's own delegate and passes everything else on.
private struct MfpSystemSheetLink: UIViewControllerRepresentable {
    static let minHeight: CGFloat = 120
    let height: CGFloat
    let onAttempt: () -> Void

    func makeUIViewController(context: Context) -> Probe { Probe() }
    func updateUIViewController(_ probe: Probe, context: Context) {
        probe.onAttempt = onAttempt
        probe.height = max(height, Self.minHeight)
        probe.attach()
    }

    final class Probe: UIViewController, UIAdaptivePresentationControllerDelegate {
        private static let detent = UISheetPresentationController.Detent.Identifier("mfp-content")
        var onAttempt: () -> Void = {}
        var height = MfpSystemSheetLink.minHeight
        private var appliedHeight: CGFloat?
        private weak var original: (any UIAdaptivePresentationControllerDelegate)?

        override func viewWillAppear(_ animated: Bool) { super.viewWillAppear(animated); attach() }
        override func viewDidAppear(_ animated: Bool) { super.viewDidAppear(animated); attach() }

        func attach() {
            guard viewIfLoaded?.window != nil || parent != nil else { return }
            var top: UIViewController = self
            while let p = top.parent { top = p }
            guard top !== self, top.presentingViewController != nil, let presentation = top.presentationController else { return }
            if presentation.delegate !== self {
                original = presentation.delegate
                presentation.delegate = self
            }
            if let sheet = presentation as? UISheetPresentationController { fit(sheet) }
        }

        /// Never taller than the system allows: past that the content scrolls inside. The detent carries the height itself:
        /// SwiftUI makes another probe when the sheet changes content (a menu that gives way to a form), and a detent that
        /// asked the first one would get no answer.
        private func fit(_ sheet: UISheetPresentationController) {
            let first = sheet.detents.first?.identifier != Self.detent
            guard first || appliedHeight != height else { return }
            appliedHeight = height
            let detents = [UISheetPresentationController.Detent.custom(identifier: Self.detent) { [height] _ in height }]
            if first {
                sheet.detents = detents
            } else {
                // After SwiftUI's update: a change in the middle of it is lost.
                DispatchQueue.main.async { [weak self, weak sheet, height] in
                    guard let self, let sheet, height == self.height else { return }
                    sheet.animateChanges { sheet.detents = detents }
                }
            }
        }

        func presentationControllerDidAttemptToDismiss(_ controller: UIPresentationController) {
            original?.presentationControllerDidAttemptToDismiss?(controller)
            onAttempt()
        }

        override func responds(to selector: Selector!) -> Bool {
            super.responds(to: selector) || (original?.responds(to: selector) ?? false)
        }

        override func forwardingTarget(for selector: Selector!) -> Any? {
            original?.responds(to: selector) == true ? original : super.forwardingTarget(for: selector)
        }
    }
}
#endif
