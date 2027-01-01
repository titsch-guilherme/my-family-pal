import SwiftUI

/// What the time of the `MfpSessionBar` counts: the workout, the rest running, or nothing while it is paused.
public enum MfpSessionBarStyle: Sendable, Equatable { case running, rest, paused }

/// SessionBar (`mfp-session-bar`): the workout in progress above the main navigation (RF-SAU-EXECUCAO-015). The whole
/// card is one button, read as `label`; `actionTitle` only looks like a button. With a larger text size the title may
/// take two lines, the line under it takes what it needs, and `actionTitle` gives it its place when the two do not fit side
/// by side (SAU-P-55).
public struct MfpSessionBar: View {
    let title: String
    let time: String
    let meta: String
    let actionTitle: String
    let label: String
    let style: MfpSessionBarStyle
    let action: () -> Void
    @Environment(\.horizontalSizeClass) private var sizeClass
    @Environment(\.dynamicTypeSize) private var textSize

    public static let identifier = "mfp-session-bar"

    public init(title: String, time: String, meta: String, actionTitle: String, label: String, style: MfpSessionBarStyle = .running,
                action: @escaping () -> Void) {
        self.title = title; self.time = time; self.meta = meta; self.actionTitle = actionTitle; self.label = label; self.style = style
        self.action = action
    }

    private var accent: Color { style == .paused ? MfpColor.warningFg : MfpColor.moduleSaudeFg }

    private var timeColor: Color { style == .rest ? MfpColor.moduleSaudeFg : MfpColor.textPrimary }

    public var body: some View {
        let regular = sizeClass == .regular
        Button(action: action) {
            if larger {
                ViewThatFits(in: .horizontal) { card(showsAction: true); card(showsAction: false) }
            } else {
                card(showsAction: true)
            }
        }
            .buttonStyle(SessionBarPress())
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(label)
            .accessibilityAddTraits(.isButton)
            .accessibilityAction(.default, action)
            .accessibilityIdentifier(Self.identifier)
            // From 600 pt the card is centred, at most 640 wide, 16 from the sides.
            .frame(maxWidth: regular ? 640 : .infinity)
            .padding(.horizontal, regular ? MfpSpace.s4 : MfpSpace.s3)
            .padding(.bottom, MfpSpace.s2)
            .frame(maxWidth: .infinity)
    }

    private var larger: Bool { textSize > .large }

    private func card(showsAction: Bool) -> some View {
        HStack(spacing: MfpSpace.s3) {
            MfpStrokeIcon(style == .paused ? "M9 6v12M15 6v12" : "M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11", size: 22)
                .foregroundStyle(accent)
                .frame(width: 40, height: 40)
                .background(style == .paused ? MfpColor.warningBg : MfpColor.moduleSaudeBg, in: .circle)
            VStack(alignment: .leading, spacing: 2) {
                Text(title)
                    .font(MfpFont.button)
                    .foregroundStyle(MfpColor.textPrimary)
                    .lineLimit(larger ? 2 : 1)
                    // Only the line under it says whether the action fits: a long name wraps instead.
                    .frame(minWidth: 0, idealWidth: larger ? 0 : nil, maxWidth: .infinity, alignment: .leading)
                Text("\(Text(time).font(MfpFont.label).foregroundStyle(timeColor))\(Text(verbatim: " · \(meta)"))")
                    .font(MfpFont.meta)
                    .foregroundStyle(MfpColor.textSecondary)
                    .monospacedDigit()
                    .lineLimit(showsAction ? 1 : nil)
                    .fixedSize(horizontal: false, vertical: true)
            }
            .multilineTextAlignment(.leading)
            .frame(maxWidth: .infinity, alignment: .leading)
            if showsAction {
                Text(actionTitle)
                    .font(MfpFont.sans(14, .body, .bold))
                    .foregroundStyle(MfpColor.actionPrimaryFg)
                    .lineLimit(1)
                    .fixedSize()
                    .padding(.horizontal, 17.5)
                    .frame(minHeight: 40)
                    .background(MfpColor.actionPrimaryBg, in: .capsule)
            }
        }
        // The CSS padding (8 8 8 12) comes after the borders: 4 at the start, 1 on the other sides.
        .padding(.leading, 16).padding(.trailing, 9).padding(.vertical, 9)
        .frame(minHeight: 64)
        .background(MfpColor.bgSurface)
        .overlay { SideAccentRing().fill(MfpColor.borderDefault, style: FillStyle(eoFill: true)) }
        .overlay { SideAccentRing().fill(accent, style: FillStyle(eoFill: true)).clipShape(AccentSide()) }
        .clipShape(.rect(cornerRadius: MfpRadius.lg, style: .circular))
        .shadow(color: .black.opacity(0.12), radius: 6, y: 4)
        .contentShape(.rect(cornerRadius: MfpRadius.lg))
    }
}

/// `border: 1px` with `border-left: 4px` on corners of 16: the inner corners are 12 × 15 on that side.
private struct SideAccentRing: Shape {
    func path(in r: CGRect) -> Path {
        var p = Path(roundedRect: r, cornerRadius: 16, style: .circular)
        let i = CGRect(x: r.minX + 4, y: r.minY + 1, width: r.width - 5, height: r.height - 2)
        let k: CGFloat = 0.5523  // Bézier circle constant
        let left = CGSize(width: 12, height: 15), right = CGSize(width: 15, height: 15)
        p.move(to: CGPoint(x: i.minX + left.width, y: i.minY))
        p.addLine(to: CGPoint(x: i.maxX - right.width, y: i.minY))
        p.addCurve(to: CGPoint(x: i.maxX, y: i.minY + right.height),
                   control1: CGPoint(x: i.maxX - right.width * (1 - k), y: i.minY), control2: CGPoint(x: i.maxX, y: i.minY + right.height * (1 - k)))
        p.addLine(to: CGPoint(x: i.maxX, y: i.maxY - right.height))
        p.addCurve(to: CGPoint(x: i.maxX - right.width, y: i.maxY),
                   control1: CGPoint(x: i.maxX, y: i.maxY - right.height * (1 - k)), control2: CGPoint(x: i.maxX - right.width * (1 - k), y: i.maxY))
        p.addLine(to: CGPoint(x: i.minX + left.width, y: i.maxY))
        p.addCurve(to: CGPoint(x: i.minX, y: i.maxY - left.height),
                   control1: CGPoint(x: i.minX + left.width * (1 - k), y: i.maxY), control2: CGPoint(x: i.minX, y: i.maxY - left.height * (1 - k)))
        p.addLine(to: CGPoint(x: i.minX, y: i.minY + left.height))
        p.addCurve(to: CGPoint(x: i.minX + left.width, y: i.minY),
                   control1: CGPoint(x: i.minX, y: i.minY + left.height * (1 - k)), control2: CGPoint(x: i.minX + left.width * (1 - k), y: i.minY))
        p.closeSubpath()
        return p
    }
}

/// CSS changes color on the line from the outer corner through the inner one (slope 1/4).
private struct AccentSide: Shape {
    func path(in r: CGRect) -> Path {
        Path { p in
            p.move(to: r.origin)
            p.addLine(to: CGPoint(x: r.minX + 12, y: r.minY + 3))
            p.addLine(to: CGPoint(x: r.minX + 12, y: r.maxY - 3))
            p.addLine(to: CGPoint(x: r.minX, y: r.maxY))
            p.closeSubpath()
        }
    }
}

private struct SessionBarPress: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label.overlay {
            if configuration.isPressed { RoundedRectangle(cornerRadius: MfpRadius.lg).fill(MfpColor.statePressed).allowsHitTesting(false) }
        }
    }
}

extension EnvironmentValues {
    /// What the app keeps above the main navigation while this main screen is open; `nil` when there is nothing. A screen
    /// with an ActionDock shows it above the dock (`MfpAboveDock`); on the others the app draws it below the content.
    @Entry public var mfpAboveNavigation: AnyView?
}

/// Puts what stays above the navigation on top of the screen's dock, and tells the app that it is already shown.
public struct MfpAboveDock<Dock: View>: View {
    let dock: Dock
    @Environment(\.mfpAboveNavigation) private var above
    @Environment(\.mfpDocks) private var docks
    @State private var id = UUID()
    @State private var onScreen = false
    public init(@ViewBuilder dock: () -> Dock) { self.dock = dock() }

    public var body: some View {
        VStack(spacing: 0) {
            if let above, docks?.carries(id) ?? true { above }
            dock
        }
        // A destination that leaves the screen stays mounted: only the dock on screen shows it.
        .onAppear { onScreen = true; docks?.setCarrier(id, above != nil) }
        .onDisappear { onScreen = false; docks?.setCarrier(id, false) }
        .onChange(of: above != nil) { _, some in docks?.setCarrier(id, some && onScreen) }
    }
}

#Preview("SessionBar") {
    VStack(spacing: 4) {
        MfpSessionBar(title: "Puxar 1", time: "12:04", meta: "Exercício 3 de 7", actionTitle: "Continuar", label: "Treino em andamento") {}
        MfpSessionBar(title: "Puxar 1", time: "Descanso 0:45", meta: "Exercício 3 de 7", actionTitle: "Continuar", label: "Treino em andamento", style: .rest) {}
        MfpSessionBar(title: "Puxar 1", time: "Pausado", meta: "12:04 · Exercício 3 de 7", actionTitle: "Continuar", label: "Treino pausado", style: .paused) {}
    }
    .padding(.vertical)
    .background(MfpColor.bgApp)
}
