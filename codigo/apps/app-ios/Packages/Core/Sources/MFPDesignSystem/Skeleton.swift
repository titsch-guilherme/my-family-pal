import SwiftUI

// Skeleton (05-design/design-system/componentes/3-aprovado/Skeleton; RN-APP-DADOS-007): the shape of the content while
// the first load of a screen with nothing stored is under way. It shows only after 300 ms (a fast load does not flash),
// the shapes carry a 1.4 s shine, and with "Reduzir movimento" they stand still. VoiceOver hears one label for the whole
// skeleton; the shapes are hidden from it.

/// How the skeleton moves.
public enum MfpSkeletonMotion: String, Sendable {
    case shine, still

    /// With "Reduzir movimento" the shapes stand still.
    public static func of(reduceMotion: Bool) -> MfpSkeletonMotion { reduceMotion ? .still : .shine }

    /// Accessibility identifier of the container (the tests look for it).
    public var identifier: String { "mfp-skeleton-\(rawValue)" }
}

/// Shapes of the skeleton, with the sizes of `mfp-components.css`.
public enum MfpSkeletonShape: Sendable, CaseIterable {
    case text, textSmall, title, circle, block, chip

    /// Fraction of the width (nil = fixed width), height and corner radius.
    var size: (width: CGFloat?, fixed: CGFloat?, height: CGFloat, radius: CGFloat) {
        switch self {
        case .text: (0.7, nil, 12, 4)
        case .textSmall: (0.45, nil, 10, 4)
        case .title: (0.55, nil, 18, 4)
        case .circle: (nil, 40, 40, 20)
        case .block: (1, nil, 96, 12)
        case .chip: (nil, 64, 24, 12)
        }
    }
}

/// The time the skeleton waits before it shows (RN-APP-DADOS-007).
public let mfpSkeletonDelay: Duration = .milliseconds(300)

/// Waits the skeleton's delay; `true` when the load is still under way after it (the skeleton shows), `false` when the
/// load ended first and cancelled the wait (it never shows).
public func mfpSkeletonWait(_ delay: Duration = mfpSkeletonDelay) async -> Bool {
    guard delay > .zero else { return !Task.isCancelled }
    try? await Task.sleep(for: delay)
    return !Task.isCancelled
}

extension EnvironmentValues {
    /// The captures of a loading state: the skeleton is already there, without the wait, and stands still.
    @Entry public var mfpSkeletonPinned = false
}

/// One shape of the skeleton; `height`, `radius`, `width` (points) and `fraction` (of the space) replace the component's own
/// when the real content has another size.
public struct MfpSkeletonShapeView: View {
    let shape: MfpSkeletonShape
    let height: CGFloat?
    let radius: CGFloat?
    let width: CGFloat?
    let fraction: CGFloat?
    public init(_ shape: MfpSkeletonShape, height: CGFloat? = nil, radius: CGFloat? = nil, width: CGFloat? = nil, fraction: CGFloat? = nil) {
        self.shape = shape; self.height = height; self.radius = radius; self.width = width; self.fraction = fraction
    }

    public var body: some View {
        let s = shape.size
        let height = height ?? s.height
        let bar = RoundedRectangle(cornerRadius: radius ?? s.radius).fill(MfpColor.bgSubtle).frame(height: height)
        if let fixed = width ?? (fraction == nil ? s.fixed : nil) {
            bar.frame(width: fixed)
        } else {
            GeometryReader { geo in bar.frame(width: geo.size.width * (fraction ?? s.width ?? 1)) }.frame(height: height)
        }
    }
}

/// The 1.4 s shine over the shapes; nothing when still.
private struct SkeletonShine: ViewModifier {
    let motion: MfpSkeletonMotion
    @State private var phase: CGFloat = -1

    func body(content: Content) -> some View {
        if motion == .still {
            content
        } else {
            content
                .overlay {
                    GeometryReader { geo in
                        LinearGradient(colors: [.clear, MfpColor.bgSurface.opacity(0.7), .clear], startPoint: .leading, endPoint: .trailing)
                            .frame(width: geo.size.width * 0.4)
                            .offset(x: phase * geo.size.width)
                    }
                    .mask(content)
                    .allowsHitTesting(false)
                }
                .onAppear { withAnimation(.linear(duration: 1.4).repeatForever(autoreverses: false)) { phase = 1.2 } }
        }
    }
}

/// Container of the shapes: one VoiceOver label and the shapes out of the accessibility tree; `.redacted` marks the
/// content as a placeholder.
public struct MfpSkeleton<Content: View>: View {
    let label: String
    let content: Content
    let forcedMotion: MfpSkeletonMotion?
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.mfpSkeletonPinned) private var pinned

    public init(label: String, motion: MfpSkeletonMotion? = nil, @ViewBuilder content: () -> Content) {
        self.label = label; self.forcedMotion = motion; self.content = content()
    }

    public var motion: MfpSkeletonMotion { forcedMotion ?? .of(reduceMotion: reduceMotion || pinned) }

    public var body: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s3) { content }
            .redacted(reason: .placeholder)
            .modifier(SkeletonShine(motion: motion))
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(label)
            .accessibilityAddTraits(.updatesFrequently)
            .accessibilityIdentifier(motion.identifier)
    }
}

/// A list of `rows` items: avatar, name, detail and a chip, as the lists of Família, Objetivos and Treinos; without the
/// avatar (`leading`) or the chip when the real rows have none.
public struct MfpSkeletonList: View {
    let label: String
    let rows: Int
    let leading: Bool
    let chip: Bool
    let motion: MfpSkeletonMotion?

    public init(label: String, rows: Int = 5, leading: Bool = true, chip: Bool = true, motion: MfpSkeletonMotion? = nil) {
        self.label = label; self.rows = rows; self.leading = leading; self.chip = chip; self.motion = motion
    }

    public var body: some View {
        MfpSkeleton(label: label, motion: motion) {
            ForEach(0..<rows, id: \.self) { _ in
                HStack(spacing: MfpSpace.s3) {
                    if leading { MfpSkeletonShapeView(.circle) }
                    VStack(alignment: .leading, spacing: MfpSpace.s2) {
                        MfpSkeletonShapeView(.text)
                        MfpSkeletonShapeView(.textSmall)
                    }
                    if chip { MfpSkeletonShapeView(.chip) }
                }
                .padding(.vertical, MfpSpace.s2)
            }
        }
    }
}

/// A card of the screen (a recipe, a meal): its title and two lines, on the card's own surface.
public struct MfpSkeletonCard: View {
    public init() {}
    public var body: some View {
        MfpCard {
            MfpSkeletonShapeView(.title)
            MfpSkeletonShapeView(.text)
            MfpSkeletonShapeView(.textSmall)
        }
    }
}

/// The detail of one item: the panel at the top (nutrition, summary), the title and its lines.
public struct MfpSkeletonDetail: View {
    let label: String
    let rows: Int
    let motion: MfpSkeletonMotion?

    public init(label: String, rows: Int = 4, motion: MfpSkeletonMotion? = nil) { self.label = label; self.rows = rows; self.motion = motion }

    public var body: some View {
        MfpSkeleton(label: label, motion: motion) {
            MfpSkeletonShapeView(.block, height: 180)
            MfpSkeletonShapeView(.title)
            ForEach(0..<rows, id: \.self) { _ in
                VStack(alignment: .leading, spacing: MfpSpace.s2) {
                    MfpSkeletonShapeView(.text)
                    MfpSkeletonShapeView(.textSmall)
                }
                .frame(minHeight: 48)
            }
        }
    }
}

/// The first load: nothing for the first 300 ms, then the skeleton until `loading` ends. A load faster than the delay
/// never shows it (RN-APP-DADOS-007, "Carga rápida não pisca").
public struct MfpFirstLoad<Skeleton: View>: View {
    let loading: Bool
    let delay: Duration
    let skeleton: Skeleton
    @State private var shown: Bool
    @Environment(\.mfpSkeletonPinned) private var pinned

    public init(loading: Bool = true, delay: Duration = mfpSkeletonDelay, @ViewBuilder skeleton: () -> Skeleton) {
        self.loading = loading; self.delay = delay; self.skeleton = skeleton()
        _shown = State(initialValue: loading && delay == .zero)
    }

    public var body: some View {
        Group {
            if loading && (shown || pinned) { skeleton } else { Color.clear.frame(height: 1).accessibilityHidden(true) }
        }
        .task(id: loading) {
            guard loading else { shown = false; return }
            if await mfpSkeletonWait(delay) { shown = true }
        }
    }
}
