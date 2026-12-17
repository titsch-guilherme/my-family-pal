import SwiftUI

// Brand pieces of the entry screens (Login, Terms, Create your family, Accept invite), as the approved prototypes
// draw them (05-design/marca): the four-block symbol with the name, and the block illustration of the cover.

private extension Color {
    init(rgb: UInt32) { self.init(red: Double((rgb >> 16) & 0xFF) / 255, green: Double((rgb >> 8) & 0xFF) / 255, blue: Double(rgb & 0xFF) / 255) }
}

/// Colours of the four blocks: sage, rosé, fir and walnut. The brand art uses primitives, one set per appearance.
struct BrandBlocks: Equatable {
    let sage: UInt32, rose: UInt32, fir: UInt32, walnut: UInt32
    static let light = BrandBlocks(sage: 0x4A5539, rose: 0xC58680, fir: 0x437158, walnut: 0x8D6D52)
    static let dark = BrandBlocks(sage: 0x8B966C, rose: 0xD9A39B, fir: 0x7FA78F, walnut: 0xC0A084)
    static func of(_ scheme: ColorScheme) -> BrandBlocks { scheme == .dark ? dark : light }
}

/// The "four blocks" symbol (05-design/marca/logotipo/simbolo.svg, ADR-0080), without a tile behind; decorative, the
/// name beside it is the accessible text. The drawing takes 110 % of its 48 grid, centred.
public struct MfpBrandSymbol: View {
    @Environment(\.colorScheme) private var scheme
    public init() {}
    public var body: some View {
        let blocks = BrandBlocks.of(scheme)
        Canvas { ctx, size in
            let s = min(size.width, size.height) / 48 * 1.1
            let dx = size.width / 2 - 24 * s, dy = size.height / 2 - 24 * s
            func r(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat) -> CGRect { CGRect(x: dx + x * s, y: dy + y * s, width: w * s, height: h * s) }
            func block(_ rect: CGRect) -> Path { Path(roundedRect: rect, cornerRadius: 4.5 * s, style: .circular) }
            ctx.fill(block(r(6, 6, 17, 21)), with: .color(Color(rgb: blocks.sage)))
            ctx.fill(Path(ellipseIn: r(25, 6, 17, 17)), with: .color(Color(rgb: blocks.rose)))
            ctx.fill(block(r(25, 25, 17, 17)), with: .color(Color(rgb: blocks.fir)))
            ctx.fill(block(r(6, 29, 17, 13)), with: .color(Color(rgb: blocks.walnut)))
        }
        .aspectRatio(1, contentMode: .fit)
        .accessibilityHidden(true)
    }
}

/// A path drawn on a 48 grid.
struct SVGPathShape48: Shape {
    let d: String
    init(_ d: String) { self.d = d }
    func path(in rect: CGRect) -> Path {
        let scale = min(rect.width, rect.height) / 48
        return SVGPathShape.parse(d).applying(CGAffineTransform(scaleX: scale, y: scale).concatenating(CGAffineTransform(translationX: rect.minX, y: rect.minY)))
    }
}

/// The 44 pt symbol, with the name in Fraunces 22 beside it.
public struct MfpBrandLogo: View {
    let name: String
    public init(_ name: String = "My Family Pal") { self.name = name }
    public var body: some View {
        HStack(spacing: MfpSpace.s3) {
            MfpBrandSymbol().frame(width: 44, height: 44)
            Text(name).font(MfpFont.serif(22, .title2)).foregroundStyle(MfpColor.textPrimary)
        }
        .accessibilityElement(children: .combine)
    }
}

/// Block illustration of the cover (sage, rosé, fir, walnut), covering its frame.
public struct MfpBrandArt: View {
    public init() {}
    public var body: some View {
        let subtle = MfpColor.bgSubtle
        Canvas { ctx, size in
            let s = max(size.width / 480, size.height / 288)
            let dx = (size.width - 480 * s) / 2, dy = (size.height - 288 * s) / 2
            func r(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat) -> CGRect { CGRect(x: dx + x * s, y: dy + y * s, width: w * s, height: h * s) }
            let radius = 28 * s
            ctx.fill(Path(roundedRect: r(0, -28, 200, 212), cornerRadius: radius), with: .color(Color(rgb: 0x4A5539)))
            ctx.fill(Path(ellipseIn: r(208, 16, 128, 128)), with: .color(Color(rgb: 0xC58680)))
            ctx.fill(Path(roundedRect: r(344, 0, 136, 176), cornerRadius: radius), with: .color(Color(rgb: 0x437158)))
            ctx.fill(Path(roundedRect: r(0, 192, 200, 108), cornerRadius: radius), with: .color(Color(rgb: 0x8D6D52)))
            ctx.fill(Path(roundedRect: r(208, 152, 272, 148), cornerRadius: radius), with: .color(subtle))
            for row in 0..<3 {
                for col in 0..<7 {
                    ctx.fill(Path(ellipseIn: r(228 + CGFloat(col) * 32, 172 + CGFloat(row) * 32, 24, 24)), with: .color(Color(rgb: 0xD9A39B)))
                }
            }
        }
        .background(MfpColor.bgApp)
        .clipShape(.rect(cornerRadius: MfpRadius.xl))
        .overlay { RoundedRectangle(cornerRadius: MfpRadius.xl).strokeBorder(MfpColor.borderDefault) }
        .accessibilityHidden(true)
    }
}

/// Large lockup of the Login (`login-lockup`): the 44 pt symbol above the name in Fraunces 44 (56 from 840 pt),
/// 12 pt apart (16 from 840 pt).
public struct MfpBrandLockup: View {
    let name: String
    let wide: Bool
    public init(_ name: String = "My Family Pal", wide: Bool = false) { self.name = name; self.wide = wide }
    public var body: some View {
        VStack(alignment: .leading, spacing: wide ? MfpSpace.s4 : MfpSpace.s3) {
            MfpBrandSymbol().frame(width: 44, height: 44)
            // proto-wordmark has a line height of 0.95: the text box is shorter than the natural Fraunces line
            // (extra space above and below), and what comes next sits closer.
            Text(name).font(MfpFont.serif(wide ? 56 : 44, .largeTitle)).foregroundStyle(MfpColor.textPrimary)
                .mfpLineHeight(0.95, size: wide ? 56 : 44, serif: true)
                .accessibilityAddTraits(.isHeader)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }
}

/// Legal sentence with inline links (`mfp-link`: text-link, underlined), centered under the entry actions:
/// "Ao continuar, você concorda com os Termos de Uso e a Política de Privacidade." Each `links` entry names the exact
/// words of `text` that open the URL.
public struct MfpLegalNotice: View {
    let text: String
    let links: [(String, URL)]
    let small: Bool
    public init(_ text: String, links: [(String, URL)], small: Bool = true) { self.text = text; self.links = links; self.small = small }

    private var attributed: AttributedString {
        var value = AttributedString(text)
        for (words, url) in links {
            if let range = value.range(of: words) {
                value[range].link = url
                value[range].swiftUI.foregroundColor = MfpColor.textLink
                value[range].swiftUI.underlineStyle = .single
            }
        }
        return value
    }

    public var body: some View {
        Text(attributed)
            // mfp-text-caption is 12 pt weight 500 (medium), like MfpFont.caption.
            .font(small ? MfpFont.caption : MfpFont.bodySm)
            // mfp-text-caption / body-sm with line height 1.5 (12 → 18 pt; 14 → 21 pt).
            .mfpLineHeight(1.5, size: small ? 12 : 14)
            .foregroundStyle(MfpColor.textSecondary)
            .tint(MfpColor.textLink)
            .multilineTextAlignment(.center)
            .frame(maxWidth: .infinity)
    }
}

/// Entry screens without app navigation (`proto-entry`), measured by the window width like the prototype:
/// - below 600 pt: one column, 36/24/32 pt padding, groups 16 pt apart and spread over the height (justify-content:
///   space-between): `top` at the top, `middle` centered, `bottom` anchored at the bottom; `inlineArt` puts the cover
///   (220 pt) above `top`; the 36/32 pt count from the safe area (below the status bar and above the home indicator:
///   owner decision on 2026-12-11; the prototype frame is the app area);
/// - from 600 pt: the groups centered as one column of 560 pt, 40 pt apart, 48/32 pt padding (cover 260 pt);
/// - from 840 pt: the cover fills a panel on the left (1.1 : 1; 1.4 : 1 from 1200 pt) and the column narrows to 480
///   (520) pt.
public struct MfpEntryScreen<Top: View, Middle: View, Bottom: View>: View {
    let inlineArt: Bool
    let top: Top
    let middle: Middle
    let hasMiddle: Bool
    let bottom: Bottom

    public init(inlineArt: Bool = false, @ViewBuilder top: () -> Top, @ViewBuilder middle: () -> Middle,
                @ViewBuilder bottom: () -> Bottom) {
        self.inlineArt = inlineArt; self.top = top(); self.middle = middle(); self.hasMiddle = true; self.bottom = bottom()
    }

    public var body: some View {
        GeometryReader { g in
            let width = g.size.width
            let regular = width >= 600
            let wide = width >= 840
            let large = width >= 1200
            HStack(spacing: 0) {
                if wide {
                    MfpBrandArt().padding(MfpSpace.s6)
                        .frame(width: width * (large ? 1.4 / 2.4 : 1.1 / 2.1))
                }
                GeometryReader { pane in
                    ScrollView {
                        // gap: var(--mfp-space-8) from 600 pt (32; the CSS 40 is only the fallback value).
                        VStack(alignment: .leading, spacing: regular ? MfpSpace.s8 : MfpSpace.s4) {
                            VStack(alignment: .leading, spacing: MfpSpace.s4) {
                                if inlineArt && !wide { MfpBrandArt().frame(height: regular ? 260 : 220) }
                                top
                            }
                            if !regular { Spacer(minLength: 0) }
                            if hasMiddle {
                                VStack(alignment: .leading, spacing: MfpSpace.s5) { middle }
                                if !regular { Spacer(minLength: 0) }
                            }
                            // proto-entry__bottom is 16 pt; the mfp-stack of the three-group screens is 12 pt.
                            VStack(spacing: hasMiddle ? MfpSpace.s3 : MfpSpace.s4) { bottom }
                        }
                        // The pane's max width includes its side padding (box-sizing: border-box in the prototype).
                        .padding(.horizontal, regular ? MfpSpace.s8 : MfpSpace.s6)
                        .frame(maxWidth: wide ? (large ? 520 : 480) : (regular ? 560 : .infinity))
                        // From the safe area (the ScrollView is already inside it).
                        .padding(.top, regular ? 48 : 36)
                        .padding(.bottom, regular ? 48 : MfpSpace.s8)
                        // Phone: the column fills the height (space-between); wider: centered on both axes.
                        .frame(maxWidth: .infinity, minHeight: pane.size.height, alignment: regular ? .center : .top)
                    }
                    .scrollDismissesKeyboard(.immediately)
                    .scrollBounceBehavior(.basedOnSize)
                }
            }
        }
        .background(MfpColor.bgApp)
        #if os(iOS)
        .toolbar(.hidden, for: .navigationBar)
        #endif
    }
}

extension MfpEntryScreen where Middle == EmptyView {
    /// Two groups only (Login, Termos): `top` at the top and `bottom` at the bottom on the phone.
    public init(inlineArt: Bool = false, @ViewBuilder top: () -> Top, @ViewBuilder bottom: () -> Bottom = { EmptyView() }) {
        self.inlineArt = inlineArt; self.top = top(); self.middle = EmptyView(); self.hasMiddle = false; self.bottom = bottom()
    }
}
