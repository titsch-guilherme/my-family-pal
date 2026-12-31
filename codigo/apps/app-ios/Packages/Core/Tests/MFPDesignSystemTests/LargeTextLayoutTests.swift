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

    // MARK: The day summary of the Diário (DIV-2394)

    private func day(_ size: DynamicTypeSize, width: CGFloat = 370) -> CGSize {
        let macros = [(MfpMacroBar.Kind.carbs, "Carboidrato"), (.protein, "Proteína"), (.fat, "Gordura")].map { MfpEnergyMacro($0.0, label: $0.1, text: "163 / 220 g", percent: 50, description: "") }
        let view = MfpEnergySummary(label: "", progress: 0.5, centerLabel: "Restam", centerValue: "1.100", centerUnit: "kcal",
                                    sides: (("Consumido", "1.100"), ("Meta", "2.200")), macros: macros)
        return UIHostingController(rootView: view.dynamicTypeSize(size)).sizeThatFits(in: CGSize(width: width, height: CGFloat.greatestFiniteMagnitude))
    }

    @Test(arguments: [DynamicTypeSize.xLarge, .xxxLarge, .accessibility1, .accessibility3, .accessibility5])
    func theDaySummaryNeverPassesTheEdge(size: DynamicTypeSize) {
        #expect(day(size).width <= 370)
    }

    @Test func theSidesAndTheMacrosGoDownWithAnAccessibilityFont() {
        // The ring, the sides and the three macros one under the other: more than twice the usual height.
        #expect(day(.accessibility3).height > 2 * day(.large).height)
    }

    @Test func withoutATargetTheRingStillGrowsWithItsText() {
        func height(_ size: DynamicTypeSize) -> CGFloat {
            self.height(MfpEnergySummary(label: "", progress: 0, centerLabel: "Consumido", centerValue: "1.247", centerUnit: "kcal"), size)
        }
        #expect(height(.accessibility3) > height(.large) + 40)
    }

    @Test func theRingGrowsOnlyOverTheUsualSize() {
        func ring(_ grows: Bool) -> CGFloat {
            height(MfpRingLayout(side: 112, stroke: 12, grows: grows) { Color.clear; Color.clear.frame(width: 120, height: 90) }, .large)
        }
        #expect(ring(false) == 112)
        #expect(ring(true) == 182)
    }

    // MARK: "Quantidade" and "Medida"

    @Test func theQuantityAndTheMeasureGoOneBelowTheOtherWithAnAccessibilityFont() {
        func row(_ size: DynamicTypeSize) -> CGFloat {
            height(MfpQuantityRow { width in Color.red.frame(width: width, height: 40); Color.blue.frame(height: 40) }, size)
        }
        #expect(row(.xxxLarge) == 40)
        #expect(row(.accessibility1) == 92)
    }

    // MARK: Buttons side by side

    @Test func theButtonsGoOneBelowTheOtherOnlyWhenTheirLabelsDoNotFit() {
        func row(_ size: DynamicTypeSize, _ width: CGFloat) -> CGFloat {
            height(MfpActionRow(spacing: 4) { Text("Adicionar").font(.body).frame(minHeight: 40); Text("Copiar de outro dia").font(.body).frame(minHeight: 40) }, width: width, size)
        }
        #expect(row(.large, 370) == 40)
        #expect(row(.accessibility2, 900) < 60)
        #expect(row(.accessibility2, 370) > 80)
    }

    // MARK: The sections of a destination (DIV-2394)

    @Test func theSectionsTakeTheirRowAndStayOnOneLine() {
        func nav(_ size: DynamicTypeSize) -> CGSize {
            let view = MfpSectionNav(label: "", sections: [("Diário", true), ("Cardápio", false), ("Receitas", false), ("Alimentos", false)]) { _ in }
            return UIHostingController(rootView: view.dynamicTypeSize(size)).sizeThatFits(in: CGSize(width: 370, height: CGFloat.greatestFiniteMagnitude))
        }
        #expect(nav(.large).height == 48)
        #expect(nav(.accessibility3).width <= 370)
    }

    // MARK: The tabs of the guide and the title of a square widget (DIV-2393)

    @Test func labelsThatDoNotFitBecomeTabs() {
        func control(_ options: [String]) -> some View { MfpSegmentedControl("Passos", options: options, selected: 0, inline: true) { _ in } }
        func tabs(_ options: [String]) -> some View { MfpTabs("Passos", options: options, selected: 0) { _ in } }
        // At this size the segments are taller than the tabs; at smaller ones both can be 48 pt.
        let guide = ["Família", "Alimentação", "Saúde"], size = DynamicTypeSize.accessibility5
        #expect(height(control(guide), size) == height(tabs(guide), size))
        // Short labels still fit, so they stay segments.
        #expect(height(control(["A", "B"]), size) > height(tabs(["A", "B"]), size))
        #expect(height(control(guide), .large) == 48)
    }

    @Test func theTitleOfASquareWidgetIsNotCut() {
        func head(_ title: String) -> some View { MfpWidgetHead(title, icon: .stroke("M0 0")) }
        let short = "Semana de treinos", long = "Semana de treinos da casa"
        // Two lines and three.
        #expect(height(head(long), width: 170, .accessibility3) > height(head(short), width: 170, .accessibility3) + 10)
        #expect(height(head(long), width: 110, .large) == height(head(short), width: 110, .large))
    }

    @Test func anEndThatSqueezesTheTitleOfAWidgetGoesBelowIt() {
        func head(_ size: DynamicTypeSize, end: Bool) -> CGFloat {
            end ? height(MfpWidgetHead("Cardápio da semana", icon: .stroke("M0 0")) { MfpBadge("Rascunho", tone: .warning) }, width: 254, size)
                : height(MfpWidgetHead("Cardápio da semana", icon: .stroke("M0 0")), width: 254, size)
        }
        #expect(head(.accessibility3, end: true) > head(.accessibility3, end: false) + 20)
        #expect(head(.large, end: true) < head(.large, end: false) + 20)
    }

    // MARK: The widgets with accessibility text (DEC-2388)

    private func circle(_ text: String = "Falta o jantar e o treino") -> some View {
        MfpWidget(.circle, progress: 0.6) { MfpWidgetHead("Dia completo", icon: .stroke("M0 0")); MfpWidgetValue("3 de 5"); MfpWidgetMeta(text) }
    }

    @Test func twoCirclesShareARowOnlyAtUsualSizes() {
        let grid = MfpWidgetGrid { circle(); circle() }
        #expect(height(grid, .xxxLarge) == 179)
        let size = DynamicTypeSize.accessibility1
        #expect(abs(height(grid, size) - (2 * height(MfpWidgetGrid { circle() }, size) + 12)) <= 1)
        // On a wide panel too: each one keeps its row.
        #expect(abs(height(grid, width: 1040, size) - (2 * height(MfpWidgetGrid { circle() }, width: 1040, size) + 16)) <= 1)
    }

    @Test func aCircleBecomesACardThatGrowsWithItsText() {
        let size = DynamicTypeSize.accessibility3
        #expect(height(MfpWidgetGrid { circle("Falta o jantar, o lanche, o almoço e terminar o treino de hoje") }, size) > height(MfpWidgetGrid { circle("Completo") }, size) + 40)
    }

    @Test func theRingStaysWholeBesideAShortText() {
        func card(_ size: DynamicTypeSize, _ ring: Bool) -> CGFloat {
            height(RingCard { Color.red; if ring { EmptyView() } else { Color.blue.frame(width: 10, height: 200) } }, size)
        }
        #expect(card(.accessibility1, true) == RingCard.ring)
        #expect(card(.accessibility1, false) == 200)
    }

    @Test func theTitleOfADoneWidgetStopsBeforeTheTick() {
        func card(_ width: CGFloat, _ size: DynamicTypeSize, done: Bool) -> CGFloat {
            height(MfpWidget(.rect, done: done) { MfpWidgetHead("Treino de hoje", icon: .stroke("M0 0")) }, width: width, size)
        }
        let size = DynamicTypeSize.accessibility5, widths = Array(stride(from: CGFloat(200), through: 440, by: 8))
        #expect(widths.allSatisfy { card($0, size, done: true) == card($0 - 24, size, done: false) })
        // At some of them the tick is what breaks the title.
        #expect(widths.contains { card($0, size, done: true) > card($0, size, done: false) + 10 })
        #expect(widths.allSatisfy { card($0, .large, done: true) == card($0, .large, done: false) })
    }

    @Test func theMealsGoOneBelowTheOtherWithTheirWholeName() {
        func meals(_ dish: String, _ count: Int) -> some View { MfpWidgetMeals(Array(repeating: MfpWidgetMeal(meal: "Almoço", dish: dish, state: .later), count: count)) }
        let size = DynamicTypeSize.accessibility3, long = "Escondidinho de abóbora com carne seca"
        #expect(height(meals("Sopa", 4), .xxxLarge) == height(meals("Sopa", 1), .xxxLarge))
        #expect(height(meals("Sopa", 4), size) > 3 * height(meals("Sopa", 1), size))
        #expect(height(meals(long, 1), size) > height(meals("Sopa", 1), size) + 20)
        #expect(height(meals(long, 1), width: 90, .large) == height(meals("Sopa", 1), width: 90, .large))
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

    // MARK: ListItem (its README, "Com fonte grande"; DIV-2640)

    private func item(_ title: String = "Ana", meta: String = "Conta", badge: String? = nil) -> some View {
        MfpListItem(title, meta: meta, trailing: { if let badge { MfpBadge(badge) } })
    }

    @Test func theNameOfAnItemIsCutOnlyAtTheUsualSize() {
        let long = "Maria Aparecida dos Santos Albuquerque de Oliveira"
        #expect(height(item(long), .large) == height(item(), .large))
        #expect(height(item(long), .accessibility2) > height(item(), .accessibility2) + 20)
    }

    @Test func aBadgeThatSqueezesTheTextGoesBelowIt() {
        let badge = "Convite pendente", size = DynamicTypeSize.accessibility2
        #expect(height(item(badge: badge), .large) == height(item(), .large))
        #expect(abs(height(item(badge: badge), size) - height(item(), size) - (6 + height(MfpBadge(badge).fixedSize(), width: 1000, size))) <= 1)
    }

    @Test func aBadgeThatFitsStaysBesideTheText() {
        #expect(height(item(badge: "Ok"), .accessibility2) == height(item(), .accessibility2))
    }

    @Test func aBadgeThatWouldBreakAWordGoesBelowToo() {
        // The badge leaves more than half of the line, but not the whole word.
        let size = DynamicTypeSize.accessibility2, badge = "Falhou"
        func added(_ meta: String) -> CGFloat { height(item(meta: meta, badge: badge), width: 300, size) - height(item(meta: meta), width: 300, size) }
        #expect(added("Conta") == 0)
        #expect(abs(added("responsabilidades") - (6 + height(MfpBadge(badge).fixedSize(), width: 1000, size))) <= 1)
    }

    @Test func theSeparatorCountsWithTheWordItStaysWith() {
        // The line has room for "Google", but not for "Google ·", which does not break.
        let size = DynamicTypeSize.accessibility5, badge = "Ok"
        func wide(_ view: some View) -> CGFloat {
            UIHostingController(rootView: view.fixedSize().dynamicTypeSize(size)).sizeThatFits(in: CGSize(width: 1000, height: 1000)).width
        }
        let word = wide(Text("Google").font(MfpFont.meta)), piece = wide(Text("Google\u{00A0}·").font(MfpFont.meta))
        #expect(piece > word + 4)
        // 30: the edges of the row.
        let row = 30 + (word + piece) / 2 + MfpSpace.s3 + wide(MfpBadge(badge))
        let added = height(item(meta: "Google · Eu", badge: badge), width: row, size) - height(item(meta: "Google · Eu"), width: row, size)
        #expect(abs(added - (6 + height(MfpBadge(badge).fixedSize(), width: 1000, size))) <= 1)
    }

    /// The end of a row of "Personalizar navegação": several controls, each of them still drawn.
    @Test func severalControlsGoBelowTogether() {
        func row(_ count: Int) -> some View {
            MfpListItem("Alimentação", meta: "Na barra") { MfpListItemIcon(path: MfpGlyph.food) } trailing: {
                ForEach(0..<count, id: \.self) { _ in Color.red.frame(width: 44, height: 44) }
            }
        }
        let size = DynamicTypeSize.accessibility2
        #expect(abs(height(row(3), size) - height(row(0), size) - (6 + 44)) <= 1)
        let image = ImageRenderer(content: row(3).frame(width: 370).dynamicTypeSize(size)).uiImage
        #expect(redWidth(image) == 3 * 44)
    }

    /// How many points of a line of the picture are red, in the line with the most.
    private func redWidth(_ image: UIImage?) -> Int {
        guard let cg = image?.cgImage else { return 0 }
        var bytes = [UInt8](repeating: 0, count: cg.width * cg.height * 4)
        let context = CGContext(data: &bytes, width: cg.width, height: cg.height, bitsPerComponent: 8, bytesPerRow: cg.width * 4,
                                space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)
        context?.draw(cg, in: CGRect(x: 0, y: 0, width: cg.width, height: cg.height))
        return (0..<cg.height).map { y in
            (0..<cg.width).count { x in let i = (y * cg.width + x) * 4; return bytes[i] > 200 && bytes[i + 1] < 90 && bytes[i + 2] < 90 }
        }.max() ?? 0
    }
}
#endif
