#if canImport(UIKit)
import SwiftUI
import Testing
import UIKit
@testable import MFPDesignSystem

/// `MfpCluster` (DIV-2040, review of PR 781): an item wider than the container wraps its text inside it instead of
/// running past the card, as the "Contém cereais com glúten (centeio, cevada, aveia contaminada)" badge of a recipe.
@MainActor
struct ClusterLayoutTests {
    private let long = "Contém cereais com glúten (centeio, cevada, aveia contaminada)"

    private func size(width: CGFloat, _ texts: [String]) -> CGSize {
        let view = MfpCluster(spacing: MfpSpace.s2) { ForEach(texts, id: \.self) { MfpBadge($0, tone: .danger) } }
            .frame(width: width, alignment: .leading)
        return UIHostingController(rootView: view).sizeThatFits(in: CGSize(width: width, height: .greatestFiniteMagnitude))
    }

    @Test func shortItemsStayOnOneLine() {
        // Two short badges side by side: one badge high.
        #expect(size(width: 327, ["Contém leite", "Contém ovo"]).height < 30)
    }

    @Test func aLongItemWrapsInsideTheContainer() {
        // Alone it would take about 405 pt; at 327 pt it takes two lines and the cluster does not grow wider.
        let s = size(width: 327, [long])
        #expect(s.width <= 327)
        #expect(s.height > 30)
    }
}
#endif
