import MFPDesignSystem
import SwiftUI

/// The bar and the rail with "Mais" when there are more destinations than fit (RN-APP-NAV-002), and what "Mais" lists.
/// Over navigation items, not destinations, so a test can draw it with more than the app has today.
enum MoreDestinations {
    static let id = "more"

    /// The items of the bar; "Mais" closes it, with the badges of what it holds.
    static func barItems(_ bar: [MfpNavItem], more: [MfpNavItem]) -> [MfpNavItem] {
        guard !more.isEmpty else { return bar }
        let count = more.compactMap(\.badge).reduce(0, +)
        let labels = more.compactMap(\.badgeLabel)
        return bar + [MfpNavItem(id: id, label: AppText.navMore, glyph: MfpGlyph.more, badge: count > 0 ? count : nil,
                                 badgeLabel: labels.isEmpty ? nil : labels.joined(separator: ", "))]
    }
}

/// What "Mais" opens: the other destinations, in the member's order, and "Personalizar navegação" (RF-APP-NAV-010).
struct MoreDestinationsView: View {
    let items: [MfpNavItem]
    let selected: String
    let onSelect: (MfpNavItem) -> Void
    let onCustomize: () -> Void
    let onClose: () -> Void

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: MfpSpace.s2) {
                    ForEach(items) { item in
                        Button { onSelect(item) } label: {
                            MfpListItem(item.label, meta: item.badgeLabel, selected: item.id == selected, chevron: true) {
                                MfpListItemIcon(path: item.glyph, module: item.module)
                            }
                        }
                        .buttonStyle(.plain)
                    }
                    Button(action: onCustomize) { MfpListItem(AppText.navigationCustomize, chevron: true) }.buttonStyle(.plain)
                }
                .padding(MfpSpace.s4)
            }
            .background(MfpColor.bgApp)
            .navigationTitle(AppText.navMore)
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button(AppText.commonClose, action: onClose) } }
        }
        .presentationDetents([.medium, .large])
    }
}
