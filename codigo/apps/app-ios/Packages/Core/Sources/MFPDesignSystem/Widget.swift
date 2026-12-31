import SwiftUI

// Widget (05-design/design-system/componentes/3-aprovado/Widget): block of the Home panel with three fixed formats
// (rectangle, square, circle) and three states (empty, in progress, done). Texts always come from the caller (catalog).

/// Brand primitives of the widgets, the same in both appearances, as in mfp-components.css.
private enum WidgetPalette {
    static let salvia500 = rgb(0x7A8460), rose400 = rgb(0xC58680), abeto500 = rgb(0x437158), nogueira500 = rgb(0x8D6D52)
    /// Blocks behind an empty widget, and on the celebration.
    static let art = [rgb(0xC8D0B0), rgb(0xE9C3BC), rgb(0xA9C5B3), rgb(0xD6BEA6)]
    static let celebration = [rgb(0x8B966C), rgb(0xD9A39B), rgb(0x7FA78F), rgb(0xC0A084)]

    private static func rgb(_ v: UInt32) -> Color {
        Color(red: Double((v >> 16) & 0xFF) / 255, green: Double((v >> 8) & 0xFF) / 255, blue: Double(v & 0xFF) / 255)
    }
}

/// The streak has its own ring; `off` leaves the flame grey (today is not complete yet).
public enum MfpWidgetStreak: Sendable { case on, off }

/// Icon of a widget head: a stroke on the 24 grid, or a filled shape (the flame).
public enum MfpWidgetIcon: Sendable {
    case stroke(String), filled(String)
    public static let flame = MfpWidgetIcon.filled("M12 2c2 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-5 1-8z")
}

/// Colour of a member's ring and dots, by the tone of the avatar (1 to 4).
public func mfpWidgetMemberColor(tone: Int) -> Color {
    [WidgetPalette.salvia500, WidgetPalette.rose400, WidgetPalette.abeto500, WidgetPalette.nogueira500][((tone - 1) % 4 + 4) % 4]
}

private func sans(_ size: CGFloat, _ weight: Font.Weight = .regular) -> Font { MfpFont.sans(size, textStyle(size), weight) }
private func textStyle(_ size: CGFloat) -> Font.TextStyle { size >= 15 ? .subheadline : size >= 13 ? .footnote : size >= 12 ? .caption : .caption2 }

/// What the pieces inside a widget need to know of it (the CSS descendants of `.mfp-widget--*`).
/// `marked`: the done tick is in the corner of the card, where a title with accessibility text can reach.
private struct WidgetLook { var circle = false, empty = false, marked = false, module: MfpModule?, streak: MfpWidgetStreak? }
private struct WidgetLookKey: EnvironmentKey { static let defaultValue = WidgetLook() }
private extension EnvironmentValues {
    var widgetLook: WidgetLook { get { self[WidgetLookKey.self] } set { self[WidgetLookKey.self] = newValue } }
}

// MARK: - Widget

/// One widget. With `action` the whole widget is one target and `label` says its title and state in one sentence; without
/// it, the pieces inside have their own (the rings of the family diary). `progress` (0 to 1) fills the ring of a circle.
/// `foot` stays at the bottom. With accessibility text every widget takes the whole row, a circle becomes a card with its
/// ring beside the text and the art goes away (DEC-2388).
public struct MfpWidget<Content: View, Foot: View>: View {
    let format: MfpWidgetFormat
    let label: String?
    let module: MfpModule?
    let empty: Bool
    let art: Bool
    let done: Bool
    let progress: Double
    let streak: MfpWidgetStreak?
    let action: (() -> Void)?
    let content: Content
    let foot: Foot
    @Environment(\.colorScheme) private var scheme
    @Environment(\.dynamicTypeSize.isAccessibilitySize) private var largeText

    /// `art`: the brand's blocks in the corner; an empty widget has them, unless it says otherwise.
    public init(_ format: MfpWidgetFormat, label: String? = nil, module: MfpModule? = nil, empty: Bool = false, art: Bool? = nil, done: Bool = false,
                progress: Double = 0, streak: MfpWidgetStreak? = nil, action: (() -> Void)? = nil,
                @ViewBuilder content: () -> Content, @ViewBuilder foot: () -> Foot) {
        self.format = format; self.label = label; self.module = module; self.empty = empty; self.art = art ?? empty; self.done = done
        self.progress = progress; self.streak = streak; self.action = action; self.content = content(); self.foot = foot()
    }

    public var body: some View {
        Group {
            if let action {
                Button(action: action) { face }.buttonStyle(.plain).accessibilityLabel(label ?? "")
            } else if let label {
                face.accessibilityElement(children: .ignore).accessibilityLabel(label)
            } else {
                face
            }
        }
        .mfpWidgetSlot(largeText ? nil : format)
    }

    private var round: Bool { format == .circle && !largeText }

    @ViewBuilder private var face: some View {
        let pieces = Group { if round { circle } else { block } }
            .environment(\.widgetLook, WidgetLook(circle: round, empty: empty && !largeText, marked: done && largeText, module: module, streak: streak))
        if round { pieces.clipShape(.circle).contentShape(.circle) } else { pieces.clipShape(shape).contentShape(shape) }
    }

    private var shape: RoundedRectangle { RoundedRectangle(cornerRadius: MfpRadius.xl, style: .circular) }

    private var circle: some View {
        VStack(spacing: 2) { content; foot }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background { WidgetRing(value: empty ? 0 : progress, color: ringColor, disc: empty ? MfpColor.bgApp : MfpColor.bgSurface, stroke: 9) }
            .overlay {
                // On a circle the tick sits 6 % in from the top and the right.
                if done { GeometryReader { geo in WidgetCheck().position(x: geo.size.width * 0.94 - 12, y: geo.size.width * 0.06 + 12) } }
            }
    }

    private var block: some View {
        VStack(alignment: .leading, spacing: 0) {
            // A title of two lines keeps both when the square leaves little room.
            if format == .circle {
                RingCard {
                    WidgetRing(value: empty ? 0 : progress, color: ringColor, disc: empty ? MfpColor.bgApp : MfpColor.bgSurface, stroke: 9)
                    content
                    foot
                }
            } else {
                VStack(alignment: .leading, spacing: MfpSpace.s2) { content }.fixedSize(horizontal: false, vertical: true)
            }
            if format != .circle && Foot.self != EmptyView.self {
                Spacer(minLength: MfpSpace.s2)
                foot
            }
        }
        .padding(MfpSpace.s4 + 1)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background {
            GeometryReader { geo in
                if art && !largeText {
                    let side = min(geo.size.width * 0.34, 112)
                    WidgetBlocks(colors: WidgetPalette.art).frame(width: side, height: side).opacity(scheme == .dark ? 0.35 : 0.9)
                        .position(x: geo.size.width + 10 - side / 2, y: geo.size.height + 10 - side / 2)
                }
            }
        }
        .background(empty ? MfpColor.bgApp : MfpColor.bgSurface)
        .overlay { shape.strokeBorder(done ? MfpColor.successFg.opacity(0.55) : MfpColor.borderDefault) }
        .overlay(alignment: .topTrailing) { if done { WidgetCheck().padding(MfpSpace.s3 + 1) } }
    }

    private var ringColor: Color {
        if streak != nil { return WidgetPalette.rose400 }
        return switch module {
        case .alimentacao: WidgetPalette.salvia500
        case .saude: WidgetPalette.abeto500
        default: MfpColor.actionPrimaryBg
        }
    }
}

extension MfpWidget where Foot == EmptyView {
    public init(_ format: MfpWidgetFormat, label: String? = nil, module: MfpModule? = nil, empty: Bool = false, done: Bool = false,
                progress: Double = 0, streak: MfpWidgetStreak? = nil, action: (() -> Void)? = nil, @ViewBuilder content: () -> Content) {
        self.init(format, label: label, module: module, empty: empty, done: done, progress: progress, streak: streak, action: action, content: content) { EmptyView() }
    }
}

/// A circle with accessibility text: the head on top; below it the ring, its first child, at the middle of the texts.
struct RingCard: Layout {
    static let ring: CGFloat = 72
    private static let gap = MfpSpace.s4, line: CGFloat = 2

    /// Frames in a card of `width`, in the order of the children.
    private func frames(_ width: CGFloat, _ subviews: Subviews) -> [CGRect] {
        guard !subviews.isEmpty else { return [] }
        let start = Self.ring + Self.gap
        var top: CGFloat = 0, below: CGFloat = 0
        var frames = [CGRect.zero]
        for view in subviews.dropFirst() {
            let head = view[WidgetHeadPart.self], x = head ? 0 : start
            let size = view.sizeThatFits(ProposedViewSize(width: max(width - x, 0), height: nil))
            if head {
                frames.append(CGRect(x: 0, y: 0, width: width, height: size.height))
                top = size.height + MfpSpace.s2
            } else {
                if below > 0 { below += Self.line }
                frames.append(CGRect(x: x, y: below, width: min(size.width, width - x), height: size.height))
                below += size.height
            }
        }
        let body = max(below, Self.ring)
        for i in frames.indices.dropFirst() where !subviews[i][WidgetHeadPart.self] { frames[i].origin.y += top + (body - below) / 2 }
        frames[0] = CGRect(x: 0, y: top + (body - Self.ring) / 2, width: Self.ring, height: Self.ring)
        return frames
    }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let width = proposal.replacingUnspecifiedDimensions(by: CGSize(width: 326, height: 0)).width
        return CGSize(width: width, height: width.isFinite ? frames(width, subviews).map(\.maxY).max() ?? 0 : 0)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        // The texts get the width they were measured with and no height, so rounding never cuts their last line.
        for (i, (view, frame)) in zip(subviews, frames(bounds.width, subviews)).enumerated() {
            view.place(at: CGPoint(x: bounds.minX + frame.minX, y: bounds.minY + frame.minY),
                       proposal: i == 0 ? ProposedViewSize(frame.size) : ProposedViewSize(width: max(bounds.width - frame.minX, 0), height: nil))
        }
    }
}

/// Tells the head of a widget from its texts, inside a `RingCard`.
private struct WidgetHeadPart: LayoutValueKey { static let defaultValue = false }

/// Space of a widget still loading, in the size of its `format`; without one, the day summary at the top of the panel (72 pt).
/// As approved in `InicioPainel?state=carregando`, a circle also waits as a square.
public struct MfpWidgetSkeleton: View {
    let format: MfpWidgetFormat?
    @Environment(\.dynamicTypeSize.isAccessibilitySize) private var largeText
    public init(_ format: MfpWidgetFormat?) { self.format = format }

    public var body: some View {
        // With accessibility text each one takes the whole row, as the widget will.
        let height: CGFloat? = format == nil ? 72 : largeText ? MfpWidgetGrid.minHeight : nil
        let place = MfpSkeleton(label: "") {
            RoundedRectangle(cornerRadius: MfpRadius.xl, style: .circular).fill(MfpColor.bgSubtle).frame(height: height)
        }
        if let format, !largeText { place.mfpWidgetSlot(format == .rect ? .rect : .square) } else { place }
    }
}

/// Track, arc from the top and the disc that leaves only the ring, as the `conic-gradient` of the prototype.
private struct WidgetRing: View {
    let value: Double, color: Color, disc: Color, stroke: CGFloat
    var body: some View {
        Canvas { ctx, size in
            let center = CGPoint(x: size.width / 2, y: size.height / 2), radius = min(size.width, size.height) / 2
            func circle(_ r: CGFloat) -> Path { Path(ellipseIn: CGRect(x: center.x - r, y: center.y - r, width: 2 * r, height: 2 * r)) }
            ctx.fill(circle(radius), with: .color(MfpColor.progressTrack))
            let percent = (min(max(value, 0), 1) * 100).rounded()
            if percent >= 100 {
                ctx.fill(circle(radius), with: .color(color))
            } else if percent > 0 {
                var arc = Path()
                arc.move(to: center)
                arc.addArc(center: center, radius: radius, startAngle: .degrees(-90), endAngle: .degrees(-90 + 3.6 * percent), clockwise: false)
                ctx.fill(arc, with: .color(color))
            }
            ctx.fill(circle(radius - stroke), with: .color(disc))
        }
        .accessibilityHidden(true)
    }
}

/// The four blocks of the brand (48 grid): sage, rosé, fir and walnut.
private struct WidgetBlocks: View {
    let colors: [Color]
    var body: some View {
        Canvas { ctx, size in
            let u = size.width / 48
            func rect(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat) -> CGRect { CGRect(x: x * u, y: y * u, width: w * u, height: h * u) }
            func block(_ rect: CGRect) -> Path { Path(roundedRect: rect, cornerRadius: 4.5 * u, style: .circular) }
            ctx.fill(block(rect(6, 6, 17, 21)), with: .color(colors[0]))
            ctx.fill(Path(ellipseIn: rect(25, 6, 17, 17)), with: .color(colors[1]))
            ctx.fill(block(rect(25, 25, 17, 17)), with: .color(colors[2]))
            ctx.fill(block(rect(6, 29, 17, 13)), with: .color(colors[3]))
        }
        .accessibilityHidden(true)
    }
}

/// Tick of a done widget or member; the state is also in its text.
private struct WidgetCheck: View {
    var size: CGFloat = 24
    var body: some View {
        MfpStrokeIcon("M5 12l5 5 9-10", size: size * 7 / 12, lineWidth: size * 7 / 96)
            .foregroundStyle(MfpColor.bgSurface)
            .frame(width: size, height: size)
            .background(MfpColor.successFg, in: .circle)
            .accessibilityHidden(true)
    }
}

// MARK: - Texts

/// Icon in the colour of the module and title in small capitals. `face` replaces the icon with a member's avatar.
public struct MfpWidgetHead<Face: View, End: View>: View {
    let title: String
    let icon: MfpWidgetIcon?
    let face: Face
    let end: End
    @Environment(\.widgetLook) private var look
    @Environment(\.locale) private var locale
    @Environment(\.dynamicTypeSize) private var typeSize

    public init(_ title: String, icon: MfpWidgetIcon? = nil, @ViewBuilder face: () -> Face, @ViewBuilder end: () -> End) {
        self.title = title; self.icon = icon; self.face = face(); self.end = end()
    }

    public var body: some View {
        // The tick takes 20 pt of the content's width, and the title stops 4 pt before it (DIV-2393).
        head.padding(.trailing, look.marked ? 24 : 0).layoutValue(key: WidgetHeadPart.self, value: true)
    }

    @ViewBuilder private var head: some View {
        if look.circle {
            VStack(spacing: 2) { badge; text }
        } else if typeSize > .large && End.self != EmptyView.self {
            // With large text, an end that would squeeze the title goes below it, as in the list item (DIV-2640).
            ViewThatFits(in: .horizontal) {
                row
                HStack(spacing: MfpSpace.s2) {
                    badge
                    VStack(alignment: .leading, spacing: MfpSpace.s1) { text; end }.frame(maxWidth: .infinity, alignment: .leading)
                }
            }
        } else {
            row
        }
    }

    private var row: some View {
        HStack(spacing: MfpSpace.s2) {
            badge
            text.frame(maxWidth: .infinity, alignment: .leading)
            end
        }
    }

    private var text: some View {
        let size: CGFloat = look.circle ? 10 : 11
        return Text(title.uppercased(with: locale)).font(sans(size, .bold)).tracking(size * 0.05)
            .foregroundStyle(MfpColor.textSecondary)
            .multilineTextAlignment(look.circle ? .center : .leading)
            // The widget grows with large text instead of cutting its title; the circle does not grow (DIV-2393).
            .lineLimit(typeSize > .large && !look.circle ? nil : 2)
            .mfpLineHeight(1.25, size: size)
            .accessibilityLabel(title)
            .accessibilityAddTraits(.isHeader)
    }

    @ViewBuilder private var badge: some View {
        if icon != nil || Face.self != EmptyView.self {
            let side: CGFloat = look.circle ? 24 : 28
            ZStack {
                if Face.self != EmptyView.self { face } else { glyph.foregroundStyle(tint) }
            }
            .frame(width: side, height: side)
            .background(look.module?.background ?? MfpColor.bgSubtle, in: .circle)
            .accessibilityHidden(true)
        }
    }

    @ViewBuilder private var glyph: some View {
        switch icon {
        case .stroke(let path): MfpStrokeIcon(path, size: 16, lineWidth: 2 * 16 / 24)
        case .filled(let path): SVGPathShape(path).fill().frame(width: 16, height: 16)
        case nil: EmptyView()
        }
    }

    private var tint: Color {
        switch look.streak {
        case .on: WidgetPalette.rose400
        case .off: MfpColor.borderStrong
        case nil: look.module?.foreground ?? MfpColor.textSecondary
        }
    }
}

extension MfpWidgetHead where Face == EmptyView {
    public init(_ title: String, icon: MfpWidgetIcon? = nil, @ViewBuilder end: () -> End) { self.init(title, icon: icon, face: { EmptyView() }, end: end) }
}
extension MfpWidgetHead where Face == EmptyView, End == EmptyView {
    public init(_ title: String, icon: MfpWidgetIcon? = nil) { self.init(title, icon: icon, face: { EmptyView() }, end: { EmptyView() }) }
}

/// The number of the widget, in the display font.
public struct MfpWidgetValue: View {
    let text: String
    @Environment(\.widgetLook) private var look
    public init(_ text: String) { self.text = text }
    public var body: some View {
        let size: CGFloat = look.circle ? 26 : 28
        Text(text).font(MfpFont.serif(size, .title)).foregroundStyle(MfpColor.textPrimary)
            .mfpLineHeight(look.circle ? 1 : 1.1, size: size, serif: true)
    }
}

public struct MfpWidgetLabel: View {
    let text: AttributedString
    @Environment(\.widgetLook) private var look
    public init(_ text: String) { self.text = AttributedString(text) }
    public init(_ text: AttributedString) { self.text = text }
    /// The strong part of a label ("**7 de 28 refeições registradas**").
    public static func strong(_ text: String) -> AttributedString {
        var a = AttributedString(text)
        a.font = sans(15, .bold)
        return a
    }
    public var body: some View {
        Text(text).font(sans(15, .medium)).foregroundStyle(MfpColor.textPrimary).mfpLineHeight(1.35, size: 15).modifier(EmptyWidth(empty: look.empty))
    }
}

/// Secondary line. In a circle it is 13 characters wide, so it stays inside the ring.
public struct MfpWidgetMeta: View {
    let text: String
    let strong: Bool
    @Environment(\.widgetLook) private var look
    public init(_ text: String, strong: Bool = false) { self.text = text; self.strong = strong }
    public var body: some View {
        let size: CGFloat = look.circle ? 11 : 13
        let font = sans(size, strong ? .bold : .regular)
        if look.circle {
            WidthOfFirst {
                Text(String(repeating: "0", count: 13)).font(font).hidden().accessibilityHidden(true)
                MfpParagraph(text, .sans(strong ? .bold : .regular), size: size, style: textStyle(size), lineHeight: 1.25, color: MfpColor.textSecondary, alignment: .center)
            }
        } else {
            Text(text).font(font).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.4, size: size).modifier(EmptyWidth(empty: look.empty))
        }
    }
}

/// `max-width: 13ch`: the second child, no wider than the first, which only measures.
private struct WidthOfFirst: Layout {
    private func size(_ proposal: ProposedViewSize, _ subviews: Subviews) -> CGSize {
        let width = min(subviews[0].sizeThatFits(.unspecified).width, proposal.width ?? .infinity)
        return CGSize(width: width, height: subviews[1].sizeThatFits(ProposedViewSize(width: width, height: nil)).height)
    }
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize { size(proposal, subviews) }
    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        subviews[0].place(at: bounds.origin, proposal: .zero)
        subviews[1].place(at: CGPoint(x: bounds.midX, y: bounds.minY), anchor: .top, proposal: ProposedViewSize(bounds.size))
    }
}

/// The text of an empty widget leaves 36 % of the width to the brand art.
private struct EmptyWidth: ViewModifier {
    let empty: Bool
    func body(content: Content) -> some View {
        if empty { ShareOfWidth(share: 0.64) { content } } else { content }
    }
}

private struct ShareOfWidth: Layout {
    let share: CGFloat
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        subviews[0].sizeThatFits(ProposedViewSize(width: proposal.width.map { $0 * share }, height: nil))
    }
    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        subviews[0].place(at: bounds.origin, proposal: ProposedViewSize(bounds.size))
    }
}

/// Looks like a small button inside a widget that is one target as a whole.
public struct MfpWidgetAction: View {
    let text: String
    let primary: Bool
    public init(_ text: String, primary: Bool = false) { self.text = text; self.primary = primary }
    public var body: some View {
        Text(text).font(sans(14, .bold)).multilineTextAlignment(.center)
            .foregroundStyle(primary ? MfpColor.actionPrimaryFg : MfpColor.actionSecondaryFg)
            .padding(.horizontal, 17.5)
            .frame(minHeight: 40)
            .background(primary ? MfpColor.actionPrimaryBg : MfpColor.actionSecondaryBg, in: .capsule)
    }
}

// MARK: - Members

/// `label` is what VoiceOver says of the ring: name and value in words.
public struct MfpWidgetMember: Identifiable, Equatable, Sendable {
    public let id: String, name: String, tone: Int, progress: Double, meta: String, label: String, done: Bool
    public init(id: String, name: String, tone: Int, progress: Double, meta: String, label: String, done: Bool = false) {
        self.id = id; self.name = name; self.tone = tone; self.progress = progress; self.meta = meta; self.label = label; self.done = done
    }
}

/// One ring per member around the avatar; each is its own target.
public struct MfpWidgetMembers: View {
    let members: [MfpWidgetMember]
    let action: (MfpWidgetMember) -> Void
    public init(_ members: [MfpWidgetMember], action: @escaping (MfpWidgetMember) -> Void) { self.members = members; self.action = action }

    public var body: some View {
        MfpCluster(spacing: MfpSpace.s4) {
            ForEach(members) { m in
                Button { action(m) } label: { member(m) }.buttonStyle(.plain).accessibilityLabel(m.label)
            }
        }
        .padding(.top, MfpSpace.s1)
    }

    private func member(_ m: MfpWidgetMember) -> some View {
        VStack(spacing: MfpSpace.s1) {
            MfpAvatar(m.name, tone: m.tone)
                .frame(width: 56, height: 56)
                .background { WidgetRing(value: m.progress, color: mfpWidgetMemberColor(tone: m.tone), disc: MfpColor.bgSurface, stroke: 5) }
                .overlay(alignment: .bottomTrailing) {
                    if m.done { WidgetCheck(size: 16).padding(2).background(MfpColor.bgSurface, in: .circle).offset(x: 2, y: 2) }
                }
            Text(m.name).font(sans(13, .medium)).foregroundStyle(MfpColor.textPrimary)
            Text(m.meta).font(sans(12)).foregroundStyle(MfpColor.textSecondary)
        }
        .frame(minWidth: 64)
        .contentShape(.rect)
    }
}

/// `state` is written, and `done` only adds the colour.
public struct MfpWidgetListItem: Identifiable, Equatable, Sendable {
    public let id: String, name: String, tone: Int, state: String, done: Bool
    public init(id: String, name: String, tone: Int, state: String, done: Bool = false) {
        self.id = id; self.name = name; self.tone = tone; self.state = state; self.done = done
    }
}

/// Short list, one pill per member. With an accessibility font a state that does not fit beside the name goes below it.
public struct MfpWidgetList: View {
    @Environment(\.dynamicTypeSize.isAccessibilitySize) private var largeText
    let items: [MfpWidgetListItem]
    public init(_ items: [MfpWidgetListItem]) { self.items = items }
    public var body: some View {
        MfpCluster(spacing: 6) {
            ForEach(items) { item in
                HStack(spacing: MfpSpace.s1) {
                    let (bg, fg) = MfpAvatar.colors(item.tone)
                    Text(MfpAvatar.initial(item.name)).font(sans(10, .bold)).foregroundStyle(fg)
                        .dynamicTypeSize(...DynamicTypeSize.accessibility1)  // as in MfpAvatar
                        .frame(width: 22, height: 22).background(bg, in: .circle).accessibilityHidden(true)
                    if largeText {
                        ViewThatFits(in: .horizontal) {
                            HStack(spacing: MfpSpace.s1) { texts(item) }
                            VStack(alignment: .leading, spacing: 0) { texts(item) }
                        }
                    } else {
                        texts(item)
                    }
                }
                .padding(EdgeInsets(top: 2, leading: 2, bottom: 2, trailing: 8))
                .background(MfpColor.bgSubtle, in: largeText ? AnyShape(.rect(cornerRadius: 18)) : AnyShape(.capsule))
            }
        }
    }

    @ViewBuilder private func texts(_ item: MfpWidgetListItem) -> some View {
        Text(item.name).font(sans(12)).foregroundStyle(MfpColor.textPrimary)
        Text(item.state).font(sans(12, item.done ? .medium : .regular)).foregroundStyle(item.done ? MfpColor.successFg : MfpColor.textSecondary)
    }
}

// MARK: - Meals and weeks

public struct MfpWidgetMeal: Equatable, Sendable {
    public enum State: Sendable { case past, next, later }
    public let meal: String, dish: String, state: State
    public init(meal: String, dish: String, state: State) { self.meal = meal; self.dish = dish; self.state = state }
}

/// Meals of the day side by side, in the order of the day; one below the other, with the whole name, with accessibility text.
public struct MfpWidgetMeals: View {
    let meals: [MfpWidgetMeal]
    @Environment(\.dynamicTypeSize.isAccessibilitySize) private var largeText
    public init(_ meals: [MfpWidgetMeal]) { self.meals = meals }
    public var body: some View {
        let layout = largeText ? AnyLayout(VStackLayout(spacing: 6)) : AnyLayout(HStackLayout(spacing: 6))
        let lines = largeText ? nil : 1
        layout {
            ForEach(Array(meals.enumerated()), id: \.offset) { _, m in
                let next = m.state == .next
                VStack(alignment: .leading, spacing: 2) {
                    Text(m.meal).font(sans(12)).foregroundStyle(next ? MfpColor.moduleAlimentacaoFg : MfpColor.textSecondary).lineLimit(lines)
                    Text(m.dish).font(sans(12, .medium)).foregroundStyle(MfpColor.textPrimary).lineLimit(lines)
                }
                .padding(MfpSpace.s2)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(next ? MfpColor.moduleAlimentacaoBg : MfpColor.bgSubtle, in: .rect(cornerRadius: MfpRadius.md))
                .opacity(m.state == .past ? 0.6 : 1)
            }
        }
        .padding(.top, MfpSpace.s1)
    }
}

/// A day of the week of workouts: one dot per member who trained, by the tone of the avatar.
public struct MfpWidgetWeekDay: Equatable, Sendable {
    public let initial: String, tones: [Int], today: Bool
    public init(initial: String, tones: [Int], today: Bool = false) { self.initial = initial; self.tones = tones; self.today = today }
}

/// Seven days with a dot per member. Decorative: the sentence of the widget says the total.
public struct MfpWidgetWeek: View {
    let days: [MfpWidgetWeekDay]
    public init(_ days: [MfpWidgetWeekDay]) { self.days = days }
    public var body: some View {
        HStack(alignment: .bottom, spacing: MfpSpace.s1) {
            ForEach(Array(days.enumerated()), id: \.offset) { _, day in
                VStack(spacing: 3) {
                    VStack(spacing: 2) {
                        ForEach(Array(day.tones.enumerated()), id: \.offset) { _, tone in Circle().fill(mfpWidgetMemberColor(tone: tone)).frame(width: 8, height: 8) }
                        if day.tones.isEmpty {
                            Circle().strokeBorder(MfpColor.borderStrong, style: StrokeStyle(lineWidth: 1.5, dash: [3, 1.5])).frame(width: 8, height: 8)
                        }
                    }
                    .frame(minHeight: 26, alignment: .bottom)
                    DayInitial(text: day.initial, weight: .medium, color: day.today ? MfpColor.textPrimary : MfpColor.textSecondary)
                }
                .frame(maxWidth: .infinity)
            }
        }
        .accessibilityHidden(true)
    }
}

/// A day of the week's menu: one dot per planned meal, filled when it was logged.
public struct MfpWidgetPlanDay: Equatable, Sendable {
    public let initial: String, logged: [Bool], today: Bool
    public init(initial: String, logged: [Bool], today: Bool = false) { self.initial = initial; self.logged = logged; self.today = today }
}

/// Week's menu, one column per day. Decorative: the sentence of the widget says the count.
public struct MfpWidgetPlan: View {
    let days: [MfpWidgetPlanDay]
    public init(_ days: [MfpWidgetPlanDay]) { self.days = days }
    public var body: some View {
        HStack(alignment: .top, spacing: MfpSpace.s1) {
            ForEach(Array(days.enumerated()), id: \.offset) { _, day in
                VStack(spacing: MfpSpace.s1) {
                    DayInitial(text: day.initial, weight: day.today ? .bold : .medium, color: day.today ? MfpColor.textPrimary : MfpColor.textSecondary)
                    LazyVGrid(columns: [GridItem(.fixed(8), spacing: 3), GridItem(.fixed(8))], alignment: .leading, spacing: 3) {
                        ForEach(Array(day.logged.enumerated()), id: \.offset) { _, logged in
                            Group {
                                if logged { Circle().fill(WidgetPalette.salvia500) } else { Circle().strokeBorder(WidgetPalette.salvia500, lineWidth: 1.5) }
                            }
                            .frame(width: 8, height: 8)
                        }
                    }
                    .frame(width: 19)
                }
                .padding(.vertical, 6)
                .frame(maxWidth: .infinity)
                .background(day.today ? MfpColor.bgSubtle : .clear, in: .rect(cornerRadius: MfpRadius.md))
            }
        }
        .accessibilityHidden(true)
    }
}

private struct DayInitial: View {
    let text: String, weight: Font.Weight, color: Color
    var body: some View { Text(text).font(sans(11, weight)).foregroundStyle(color).mfpLineHeight(1, size: 11) }
}

// MARK: - Celebration

/// The day is complete: takes the whole row and is announced once. It grows in; with "Reduzir movimento" it is just there.
public struct MfpWidgetCelebrate: View {
    let title: String
    let text: String?
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var entered = false
    public init(_ title: String, body: String? = nil) { self.title = title; text = body }

    public var body: some View {
        let shown = entered || reduceMotion
        HStack(spacing: MfpSpace.s3) {
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(MfpFont.serif(22, .title2)).mfpLineHeight(1.15, size: 22, serif: true)
                if let text { Text(text).font(sans(14)).mfpLineHeight(1.4, size: 14) }
            }
            .foregroundStyle(MfpColor.textOnBrand)
            .frame(maxWidth: .infinity, alignment: .leading)
            WidgetBlocks(colors: WidgetPalette.celebration).frame(width: 56, height: 56)
        }
        .padding(MfpSpace.s4)
        .background(MfpColor.bgBrand, in: .rect(cornerRadius: MfpRadius.xl))
        .accessibilityElement(children: .combine)
        .opacity(shown ? 1 : 0)
        .scaleEffect(shown ? 1 : 0.96)
        .onAppear {
            withAnimation(reduceMotion ? nil : .easeOut(duration: 0.32)) { entered = true }
            AccessibilityNotification.Announcement([title, text].compactMap { $0 }.joined(separator: ". ")).post()
        }
    }
}
