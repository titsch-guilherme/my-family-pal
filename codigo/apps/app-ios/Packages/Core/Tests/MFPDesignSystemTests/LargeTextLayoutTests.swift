// iOS only: macOS does not scale the text with Dynamic Type.
#if canImport(UIKit)
import SwiftUI
import Testing
import UIKit
@testable import MFPDesignSystem

/// Pieces of the Home with an accessibility font (RNF-IOS-USAB-002, DIV-2392); at the usual size nothing changes.
@MainActor
struct LargeTextLayoutTests {
    private func height(_ view: some View, width: CGFloat = 370, _ size: DynamicTypeSize) -> CGFloat {
        UIHostingController(rootView: view.dynamicTypeSize(size)).sizeThatFits(in: CGSize(width: width, height: .greatestFiniteMagnitude)).height
    }

    // MARK: The letters of the macros in the one-line summary

    /// The text is one character, so that only the macros can make the summary taller.
    private func summary(macros: Bool) -> some View {
        let all = [(MfpMacroBar.Kind.carbs, "C"), (.protein, "P"), (.fat, "G")].map { MfpEnergyMacro($0.0, label: $0.1, text: "", percent: 50, description: "", short: $0.1) }
        return MfpEnergySummaryCompact(label: "", progress: 0.5, main: AttributedString("1"), macros: macros ? all : [])
    }

    @Test func theMacroRowsKeepTheirHeightAtTheUsualSize() {
        #expect(height(summary(macros: true), .large) == height(summary(macros: false), .large))
    }

    @Test func theMacroRowsGrowWithTheirLetters() {
        // Three rows of about 26 pt and two gaps, instead of 40 pt with the letters over each other.
        #expect(height(summary(macros: true), .accessibility3) > height(summary(macros: false), .accessibility3) + 20)
    }

    // MARK: "Dispensar" in the header of the guide

    private func guide(dismiss: Bool, action: String? = nil) -> some View {
        MfpSetupGuide(overline: "Primeiros passos", title: "Prepare a saúde",
                      steps: [MfpSetupGuideStep("1", title: "Meta", meta: "0 de 1", done: false, actionTitle: action, action: action == nil ? nil : {})],
                      progressText: { "\($0) de \($1)" }, doneText: "Feito", dismissTitle: dismiss ? "Dispensar" : nil,
                      onDismiss: dismiss ? {} : nil, displayTitle: true, tabs: { EmptyView() }, footer: { EmptyView() })
    }

    @Test func dismissStaysBesideTheTitleAtTheUsualSize() {
        #expect(height(guide(dismiss: true), .large) == height(guide(dismiss: false), .large))
    }

    @Test func dismissGoesBelowTheTitleOnOneLine() {
        let size = DynamicTypeSize.accessibility3
        let oneLine = height(MfpButton("Dispensar", variant: .text, size: .small, fullWidth: false) {}.fixedSize(), width: 1000, size)
        let added = height(guide(dismiss: true), size) - height(guide(dismiss: false), size)
        #expect(abs(added - (MfpSpace.s3 + oneLine)) <= 1)
    }

    // MARK: The action of a step of the guide

    @Test(arguments: [DynamicTypeSize.accessibility2, .accessibility3])
    func theActionOfAStepGoesBelowItsTextOnOneLine(size: DynamicTypeSize) {
        let oneLine = height(MfpButton("Registrar", variant: .secondary, size: .small, fullWidth: false) {}.fixedSize(), width: 1000, size)
        // 2 is the gap between the lines of the step.
        let added = height(guide(dismiss: false, action: "Registrar"), size) - height(guide(dismiss: false), size)
        #expect(abs(added - (2 + MfpSpace.s2 + oneLine)) <= 1)
    }

    // MARK: "Dispensar" in the card of the notices

    private func actions() -> some View {
        MfpCluster(spacing: MfpSpace.s2) {
            MfpButton("Ver o convite", variant: .onBrandSecondary, fullWidth: false) {}
            MfpButton("Dispensar", variant: .onBrandText, fullWidth: false) {}
        }
    }

    @Test func theTwoActionsShareALineOnlyWhileTheyFit() {
        func one(_ title: String, _ size: DynamicTypeSize) -> CGFloat {
            height(MfpButton(title, variant: .onBrandText, fullWidth: false) {}.fixedSize(), width: 1000, size)
        }
        #expect(height(actions(), width: 330, .large) == one("Dispensar", .large))
        let size = DynamicTypeSize.accessibility3
        #expect(abs(height(actions(), width: 330, size) - (one("Ver o convite", size) + MfpSpace.s2 + one("Dispensar", size))) <= 1)
    }
}
#endif
