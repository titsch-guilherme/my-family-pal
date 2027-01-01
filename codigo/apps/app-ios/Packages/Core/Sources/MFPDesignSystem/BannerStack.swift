import SwiftUI

/// `mfp-banner-stack` (DS-COMP-BANNERSTACK): two or more attention banners become one, the first in full with one or two
/// layers behind it and "Mais N avisos"; a tap opens the list, "Mostrar menos" folds it. A single item is drawn alone.
/// The screen opens folded. Each banner keeps its own Fechar; closing the first brings the next to the top.
public struct MfpBannerStack<Item: Identifiable, Banner: View>: View {
    let items: [Item]
    let more: (Int) -> String
    let less: String
    let banner: (Item) -> Banner
    @State private var expanded = false

    /// - Parameters:
    ///   - more: the toggle's text for N hidden banners ("Mais 2 avisos", "Mais 1 aviso").
    ///   - expanded: opens already unfolded (the prototype state `avisos` shows the list open).
    public init(_ items: [Item], more: @escaping (Int) -> String, less: String, expanded: Bool = false,
                @ViewBuilder banner: @escaping (Item) -> Banner) {
        self.items = items; self.more = more; self.less = less; self.banner = banner
        _expanded = State(initialValue: expanded)
    }

    public var body: some View {
        if items.count < 2 {
            ForEach(items) { banner($0) }
        } else {
            VStack(alignment: .leading, spacing: 0) {
                if expanded {
                    // --expanded: every banner, space-2 apart.
                    VStack(spacing: MfpSpace.s2) { ForEach(items) { banner($0) } }
                } else {
                    banner(items[0]).zIndex(1)
                    // __peek: 6 pt layers in the warning tone, 12 pt in, the second 24 pt in and at 70%.
                    ForEach(0..<min(2, items.count - 1), id: \.self) { i in
                        UnevenRoundedRectangle(bottomLeadingRadius: MfpRadius.md, bottomTrailingRadius: MfpRadius.md)
                            .fill(MfpColor.warningBg)
                            .overlay {
                                UnevenRoundedRectangle(bottomLeadingRadius: MfpRadius.md, bottomTrailingRadius: MfpRadius.md)
                                    .strokeBorder(MfpColor.warningFg.opacity(0.28), lineWidth: 1)
                                    .padding(.top, -1).clipped()
                            }
                            .frame(height: 6)
                            .padding(.horizontal, i == 0 ? MfpSpace.s3 : MfpSpace.s6)
                            .opacity(i == 0 ? 1 : 0.7)
                            .accessibilityHidden(true)
                    }
                }
                // __toggle: text button, small, 4 pt above (more the gap of the open list), chevron of 18.
                Button { withAnimation(.easeOut(duration: 0.2)) { expanded.toggle() } } label: {
                    HStack(spacing: MfpSpace.s2) {
                        Text(expanded ? less : more(items.count - 1))
                        StrokeGlyph(expanded ? "M18 15l-6-6-6 6" : "M6 9l6 6 6-6").frame(width: 18, height: 18)
                    }
                }
                .buttonStyle(.mfp(.text, size: .small, fullWidth: false))
                .padding(.top, expanded ? MfpSpace.s2 + MfpSpace.s1 : MfpSpace.s1)
                // The state is in the button's own text from the catalog ("Mais 2 avisos" or "Mostrar menos"), in the app's
                // language: no fixed value in Portuguese (review of PR 402, finding 5).
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }
}
