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

#if canImport(UIKit)
import SwiftUI
import Testing
import UIKit
@testable import MFPDesignSystem

/// The center text (sum of a split that is not 100%, RF-ALI-MACRO-009 C02) stays inside the ring when the legend goes below
/// the donut (review of PR 812).
@MainActor
struct MacroSplitCenterTests {
    /// Dark pixels in the hole of the ring, which sits at the top left of the component when the legend is below it.
    private func inkInTheHole(center: String?, _ size: DynamicTypeSize) -> Int {
        let rows = [
            MfpMacroSplitRow(.carbs, label: "Carboidrato", percent: 48, percentText: "50%", amount: ""),
            MfpMacroSplitRow(.protein, label: "Proteína", percent: 24, percentText: "25%", amount: ""),
            MfpMacroSplitRow(.fat, label: "Gordura", percent: 28, percentText: "30%", amount: ""),
        ]
        let view = MfpMacroSplit(rows, label: "Divisão", center: center)
            .frame(width: 240, alignment: .leading).background(Color.white).dynamicTypeSize(size)
            .environment(\.colorScheme, .light)
        let renderer = ImageRenderer(content: view)
        renderer.scale = 1
        guard let image = renderer.cgImage, let data = image.dataProvider?.data as Data? else { return -1 }
        let bpr = image.bytesPerRow, bpp = image.bitsPerPixel / 8
        var ink = 0
        for y in 28..<68 { for x in 20..<76 {
            let i = y * bpr + x * bpp
            if Int(data[i]) + Int(data[i + 1]) + Int(data[i + 2]) < 300 { ink += 1 }
        } }
        return ink
    }

    @Test func theSumStaysInTheRingWhenTheLegendGoesBelow() {
        #expect(inkInTheHole(center: nil, .accessibility3) == 0)
        #expect(inkInTheHole(center: "105%", .accessibility3) > 20)
    }

    @Test func theSumStaysInTheRingBesideTheLegend() {
        #expect(inkInTheHole(center: "105%", .large) > 20)
    }
}
#endif
