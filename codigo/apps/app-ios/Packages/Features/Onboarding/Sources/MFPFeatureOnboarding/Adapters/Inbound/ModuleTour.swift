import MFPDesignSystem
import SwiftUI

/// The measures of the prototype for the window (`.onb` and its container queries).
struct TourLayout: Equatable {
    /// iPhone in landscape.
    let short: Bool
    let twoPanes: Bool
    let artHeight: CGFloat

    init(size: CGSize, largeText: Bool) {
        short = size.width >= 560 && size.height <= 480
        twoPanes = size.width >= 840 || short
        artHeight = largeText || size.height <= 640 ? 200 : size.width >= 600 ? 380 : 340
    }

    var barInsets: EdgeInsets {
        if short { return EdgeInsets(top: 4, leading: 12, bottom: 0, trailing: 12) }
        if twoPanes { return EdgeInsets(top: 24, leading: 36, bottom: 0, trailing: 24) }
        return EdgeInsets(top: 12, leading: 12, bottom: 4, trailing: 12)
    }
    var barHeight: CGFloat { short ? 56 : 64 }
    var artMargin: CGFloat { short ? 12 : 24 }
    var textInsets: EdgeInsets {
        short ? EdgeInsets(top: 4, leading: 24, bottom: 4, trailing: 24) : EdgeInsets(top: 16, leading: 48, bottom: 16, trailing: 48)
    }
    var textGap: CGFloat { short ? 8 : 12 }
    var footGap: CGFloat { short ? 8 : 16 }
    var footTop: CGFloat { short ? 8 : 12 }
    var footSides: CGFloat { twoPanes && !short ? 48 : 24 }
    var footBottom: CGFloat { short ? 12 : twoPanes ? 48 : 28 }
}

/// Which way a finger turned the page: 56 pt or more, and mostly sideways.
enum TourSwipe {
    case next, back

    init?(_ travel: CGSize) {
        guard abs(travel.width) >= 56, abs(travel.width) > abs(travel.height) else { return nil }
        self = travel.width < 0 ? .next : .back
    }
}

/// Full-screen tour, one page per module (approved prototype onboarding/ApresentacaoModulos, RF-ONB-MODULOS-001 to -005).
/// Nothing advances by itself.
struct ModuleTour: View {
    let pages: [PageView]
    let index: Int
    /// Scenes already drawn, for the captures; otherwise "Reduzir movimento" decides.
    var still: Bool?
    let onNext: () -> Void
    let onBack: () -> Void
    let onClose: () -> Void
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.dynamicTypeSize) private var typeSize
    /// The first page starts at the brand symbol, so its scene also forms before the person's eyes.
    @State private var formed = false

    private var page: PageView { pages[index] }
    private var isLast: Bool { index == pages.count - 1 }
    private var isStill: Bool { still ?? reduceMotion }

    var body: some View {
        GeometryReader { geo in
            let layout = TourLayout(size: geo.size, largeText: typeSize.isAccessibilitySize)
            Group {
                if layout.twoPanes { twoPanes(layout, width: geo.size.width, bottom: geo.safeAreaInsets.bottom) } else { onePane(layout, bottom: geo.safeAreaInsets.bottom) }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .background { MfpColor.bgApp.ignoresSafeArea() }
        .contentShape(.rect)
        .simultaneousGesture(DragGesture(minimumDistance: 20).onEnded { swiped($0.translation) })
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.onboardingDialogLabel)
        .accessibilityAddTraits(.isModal)
        // The two-finger scrub goes back, and does nothing on the first page.
        .accessibilityAction(.escape) { if index > 0 { onBack() } }
        .task {
            try? await Task.sleep(for: .milliseconds(250))
            formed = true
        }
    }

    func swiped(_ travel: CGSize) {
        switch TourSwipe(travel) {
        case .next where !isLast: onNext()
        case .back where index > 0: onBack()
        default: break
        }
    }

    private func onePane(_ layout: TourLayout, bottom: CGFloat) -> some View {
        VStack(spacing: 0) {
            bar(layout)
            ScrollView {
                VStack(alignment: .leading, spacing: 28) {
                    art(maxWidth: 420).frame(height: layout.artHeight)
                    text(layout)
                }
                .padding(EdgeInsets(top: 8, leading: 24, bottom: 16, trailing: 24))
                .frame(maxWidth: 560)
                .frame(maxWidth: .infinity)
            }
            .scrollBounceBehavior(.basedOnSize)
            foot(layout, bottom: bottom).frame(maxWidth: 560)
        }
    }

    private func twoPanes(_ layout: TourLayout, width: CGFloat, bottom: CGFloat) -> some View {
        HStack(spacing: 0) {
            art(maxWidth: 520)
                .padding([.top, .leading, .bottom], layout.artMargin)
                .frame(width: width * 1.1 / 2.1)
            VStack(alignment: .leading, spacing: 0) {
                bar(layout)
                GeometryReader { area in
                    ScrollView {
                        text(layout).padding(layout.textInsets).frame(maxWidth: 520, minHeight: area.size.height, alignment: .leading)
                    }
                    .scrollBounceBehavior(.basedOnSize)
                }
                foot(layout, bottom: bottom).frame(maxWidth: 520)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }

    private func bar(_ layout: TourLayout) -> some View {
        HStack(spacing: 0) {
            if index > 0 { MfpIconButton(T.onboardingBack, glyph: "M15 5l-7 7 7 7", action: onBack) }
            Spacer(minLength: 0)
            if !isLast { MfpButton(T.onboardingSkip, variant: .text, fullWidth: false, action: onClose) }
        }
        .padding(layout.barInsets)
        .frame(minHeight: layout.barHeight)
    }

    private func art(maxWidth: CGFloat) -> some View {
        MfpModuleScene(formed || isStill ? page.scene : .welcome, still: isStill)
            .frame(maxWidth: maxWidth, maxHeight: .infinity)
            .padding(24)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(MfpColor.bgSubtle, in: .rect(cornerRadius: 28))
    }

    private func text(_ layout: TourLayout) -> some View {
        TourText(page: page, still: isStill, gap: layout.textGap, short: layout.short).id(index)
    }

    private func foot(_ layout: TourLayout, bottom: CGFloat) -> some View {
        VStack(spacing: layout.footGap) {
            if pages.count > 1 {
                MfpProgressBar(T.onboardingProgressLabel, value: Double(index + 1) / Double(pages.count),
                               caption: T.onboardingProgress(index + 1, pages.count), valueText: T.onboardingProgressValue(index + 1, pages.count))
            }
            MfpButton(action, large: true, action: isLast ? onClose : onNext)
        }
        // The safe area already gives part of the space below.
        .padding(EdgeInsets(top: layout.footTop, leading: layout.footSides, bottom: max(layout.footBottom - bottom, 0), trailing: layout.footSides))
    }

    private var action: String {
        if !isLast { return T.onboardingContinue }
        return pages.contains(where: \.firstTime) ? T.onboardingStart : T.onboardingGotIt
    }
}

/// The words of a page: they come in with each page, and VoiceOver starts at the title (RF-ONB-MODULOS-005 C01).
private struct TourText: View {
    let page: PageView
    let still: Bool
    let gap: CGFloat
    let short: Bool
    @State private var shown = false
    @AccessibilityFocusState private var titleFocused: Bool

    private var visible: Bool { shown || still }

    var body: some View {
        VStack(alignment: .leading, spacing: gap) {
            if let kicker = page.kicker {
                HStack(spacing: 8) {
                    Text(kicker).font(MfpFont.sans(14, .subheadline, .bold)).foregroundStyle(MfpColor.actionSecondaryFg)
                    if page.isNew { MfpBadge(T.onboardingNewBadge, tone: .success) }
                }
                .frame(minHeight: 22)
            }
            if page.entries.count == 1, let entry = page.entries.first {
                title(entry.title, size: 38, style: .largeTitle, lineHeight: 1.1)
                paragraph(entry.body)
            } else {
                title(T.onboardingNewsTitle, size: 28, style: .title, lineHeight: 1.15)
                VStack(alignment: .leading, spacing: 16) {
                    ForEach(page.entries, id: \.title) { entry in
                        VStack(alignment: .leading, spacing: 4) {
                            MfpParagraph(entry.title, .sans(.bold), size: 17, style: .headline, lineHeight: 1.3).accessibilityAddTraits(.isHeader)
                            paragraph(entry.body)
                        }
                    }
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .opacity(visible ? 1 : 0)
        .offset(y: visible ? 0 : 8)
        .onAppear {
            withAnimation(.timingCurve(0, 0, 0, 1, duration: 0.32)) { shown = true }
            titleFocused = true
        }
    }

    private func title(_ text: String, size: CGFloat, style: Font.TextStyle, lineHeight: CGFloat) -> some View {
        MfpParagraph(text, .serif, size: short ? 26 : size, style: style, lineHeight: short ? 1.1 : lineHeight)
            .accessibilityAddTraits(.isHeader)
            .accessibilityFocused($titleFocused)
    }

    private func paragraph(_ text: String) -> some View {
        MfpParagraph(text, size: 16, lineHeight: 1.5, color: MfpColor.textSecondary)
    }
}
