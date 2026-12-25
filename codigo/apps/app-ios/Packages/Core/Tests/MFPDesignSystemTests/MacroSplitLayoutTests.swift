// iOS only: macOS does not scale the text with Dynamic Type.
#if canImport(UIKit)
import SwiftUI
import Testing
import UIKit
@testable import MFPDesignSystem

/// MacroSplit legend (review of PR 773): beside the donut at the usual sizes; with an accessibility font the legend goes
/// below the donut instead of cutting "Carboidrato" with an ellipsis.
@MainActor
struct MacroSplitLayoutTests {
    private func height(width: CGFloat, _ size: DynamicTypeSize) -> CGFloat {
        let rows = [
            MfpMacroSplitRow(.carbs, label: "Carboidrato", percent: 67, percentText: "67%", amount: "77 g"),
            MfpMacroSplitRow(.protein, label: "Proteína", percent: 13, percentText: "13%", amount: "16 g"),
            MfpMacroSplitRow(.fat, label: "Gordura", percent: 20, percentText: "20%", amount: "10 g"),
        ]
        let host = UIHostingController(rootView: MfpMacroSplit(rows, label: "Divisão").dynamicTypeSize(size))
        return host.sizeThatFits(in: CGSize(width: width, height: .greatestFiniteMagnitude)).height
    }

    @Test func besideTheDonutAtTheUsualSize() {
        // The donut sets the height when the legend is beside it.
        #expect(height(width: 280, .large) <= 100)
    }

    @Test func belowTheDonutWithAnAccessibilityFont() {
        // Donut, gap and three legend lines.
        #expect(height(width: 280, .accessibility3) > 96 + 3 * 20)
    }
}
#endif
