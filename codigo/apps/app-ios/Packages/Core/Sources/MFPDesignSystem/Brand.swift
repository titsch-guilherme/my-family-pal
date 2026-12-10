import SwiftUI

// Brand pieces of the entry screens (Login, Termos, Criar sua família, Aceitar convite), as the approved prototypes
// draw them (05-design/marca): the K3 symbol on the brand tile with the name, and the block illustration of the cover.

private extension Color {
    init(rgb: UInt32) { self.init(red: Double((rgb >> 16) & 0xFF) / 255, green: Double((rgb >> 8) & 0xFF) / 255, blue: Double(rgb & 0xFF) / 255) }
}

/// K3 symbol ("F na bola rosé"); decorative, the name beside it is the accessible text.
public struct MfpBrandSymbol: View {
    static let letter = "M27.16 14.7Q27.66 14.7 27.98 14.57Q28.31 14.44 28.57 14.33Q28.83 14.21 29.1 14.21Q29.49 14.21 29.7 14.41Q29.9 14.61 30.03 15.11L31.14 19.13Q31.24 19.43 31.08 19.62Q30.92 19.82 30.63 19.87Q30.37 19.91 30.14 19.82Q29.91 19.72 29.76 19.4Q29.08 17.97 28.48 17.23Q27.89 16.5 27.25 16.23Q26.61 15.97 25.74 15.97H22.81V31.47Q22.81 31.75 22.97 31.95Q23.14 32.14 23.49 32.21L24.7 32.37Q25.03 32.43 25.16 32.58Q25.3 32.74 25.3 33.02Q25.3 33.28 25.11 33.44Q24.93 33.6 24.54 33.6H17.43Q17.03 33.6 16.85 33.44Q16.67 33.28 16.67 33.02Q16.67 32.55 17.2 32.37L17.99 32.21Q18.33 32.12 18.49 31.93Q18.65 31.75 18.65 31.47V16.83Q18.65 16.55 18.49 16.37Q18.33 16.19 17.99 16.09L17.2 15.93Q16.67 15.75 16.67 15.28Q16.67 15.01 16.85 14.86Q17.03 14.7 17.43 14.7ZM21.2 23.92H25.47Q26.35 23.92 26.72 23.58Q27.09 23.23 27.28 22.23Q27.36 21.95 27.51 21.82Q27.66 21.69 27.89 21.68Q28.41 21.64 28.55 22.19L29.56 26.28Q29.64 26.59 29.55 26.78Q29.45 26.97 29.21 27.05Q28.95 27.13 28.74 27.05Q28.52 26.96 28.33 26.7Q27.95 26.09 27.64 25.76Q27.32 25.43 26.93 25.3Q26.54 25.18 25.92 25.18H21.2Z"
    public init() {}
    public var body: some View {
        ZStack {
            Circle().fill(Color(rgb: 0xD9A39B)).scaleEffect(36.0 / 48.0)
            SVGPathShape48(Self.letter).fill(Color(rgb: 0x384129))
        }
        .aspectRatio(1, contentMode: .fit)
        .accessibilityHidden(true)
    }
}

/// The symbol's path is on a 48 grid.
struct SVGPathShape48: Shape {
    let d: String
    init(_ d: String) { self.d = d }
    func path(in rect: CGRect) -> Path {
        let scale = min(rect.width, rect.height) / 48
        return SVGPathShape.parse(d).applying(CGAffineTransform(scaleX: scale, y: scale).concatenating(CGAffineTransform(translationX: rect.minX, y: rect.minY)))
    }
}

/// Symbol on the 44 pt brand tile, with the name in Fraunces 22 beside it.
public struct MfpBrandLogo: View {
    let name: String
    public init(_ name: String = "My Family Pal") { self.name = name }
    public var body: some View {
        HStack(spacing: MfpSpace.s3) {
            MfpBrandSymbol().frame(width: 27, height: 27)
                .frame(width: 44, height: 44)
                .background(MfpColor.bgBrand, in: .rect(cornerRadius: MfpRadius.md))
            Text(name).font(MfpFont.serif(22, .title2)).foregroundStyle(MfpColor.textPrimary)
        }
        .accessibilityElement(children: .combine)
    }
}

/// Block illustration of the cover (sálvia, rosé, abeto, nogueira), covering its frame.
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

/// Entry screens without app navigation (proto-entry): content on top and actions anchored at the bottom on the
/// phone (36/24/32 pt); a centered 560 pt column in regular width; the cover illustration beside it on wide windows.
public struct MfpEntryScreen<Top: View, Bottom: View>: View {
    let inlineArt: Bool
    let top: Top
    let bottom: Bottom
    @Environment(\.horizontalSizeClass) private var sizeClass

    public init(inlineArt: Bool = false, @ViewBuilder top: () -> Top, @ViewBuilder bottom: () -> Bottom = { EmptyView() }) {
        self.inlineArt = inlineArt; self.top = top(); self.bottom = bottom()
    }

    public var body: some View {
        GeometryReader { g in
            let wide = g.size.width >= 840
            HStack(spacing: 0) {
                if wide { MfpBrandArt().padding(MfpSpace.s6).frame(width: g.size.width * (g.size.width >= 1200 ? 1.4 / 2.4 : 1.1 / 2.1)) }
                ScrollView {
                    VStack(alignment: .leading, spacing: sizeClass == .regular ? MfpSpace.s8 : MfpSpace.s4) {
                        VStack(alignment: .leading, spacing: MfpSpace.s4) {
                            if inlineArt && !wide { MfpBrandArt().frame(height: sizeClass == .regular ? 260 : 220) }
                            top
                        }
                        if sizeClass != .regular { Spacer(minLength: 0) }
                        VStack(spacing: MfpSpace.s4) { bottom }
                    }
                    // Phone: the column fills the height so the actions sit at the bottom (justify-content: space-between).
                    .frame(minHeight: sizeClass == .regular ? nil : max(0, g.size.height - 36 - MfpSpace.s8), alignment: .top)
                    .frame(maxWidth: wide ? (g.size.width >= 1200 ? 520 : 480) : (sizeClass == .regular ? 560 : .infinity))
                    .padding(.horizontal, sizeClass == .regular ? MfpSpace.s8 : MfpSpace.s6)
                    .padding(.top, sizeClass == .regular ? 48 : 36)
                    .padding(.bottom, sizeClass == .regular ? 48 : MfpSpace.s8)
                    .frame(maxWidth: .infinity, minHeight: g.size.height, alignment: sizeClass == .regular ? .center : .top)
                }
                .scrollDismissesKeyboard(.immediately)
            }
        }
        .background(MfpColor.bgApp)
        #if os(iOS)
        .toolbar(.hidden, for: .navigationBar)
        #endif
    }
}
