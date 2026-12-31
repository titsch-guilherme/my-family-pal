import SwiftUI

// SetupGuide (05-design/design-system/componentes/3-aprovado/SetupGuide).

/// A step of the SetupGuide: its title, its own count ("1 de 2 adultos") and the action that solves it.
public struct MfpSetupGuideStep: Identifiable {
    public let id: String
    public let title: String
    public let meta: String
    public let done: Bool
    /// Action that leads to the screen that solves the step (Button secondary, small); a done step shows none.
    public let actionTitle: String?
    public let action: (() -> Void)?
    /// What the action says to VoiceOver ("Calcular a meta de Marina"); the short title is not enough alone.
    public let actionLabel: String?
    public init(_ id: String, title: String, meta: String, done: Bool, actionTitle: String? = nil, actionLabel: String? = nil,
                action: (() -> Void)? = nil) {
        self.id = id; self.title = title; self.meta = meta; self.done = done; self.actionTitle = actionTitle
        self.actionLabel = actionLabel; self.action = action
    }
}

/// The steps that make an area ready for use, each with its own count. Steps to do keep their order and the done ones
/// go to the end, so the next action stays on top; the first step to do is the current one. `dismissTitle` is the
/// Button text, small at the right of the header; `displayTitle` draws the title in the display font (Home); `tabs` is a
/// SegmentedControl between the header and the progress, when the guide has one part per module; `footer` holds the area's main action, still available with steps to do.
public struct MfpSetupGuide<Tabs: View, Footer: View>: View {
    let overline: String
    let title: String
    let body_: String?
    let steps: [MfpSetupGuideStep]
    let progressText: (Int, Int) -> String
    let doneText: String
    let dismissTitle: String?
    let onDismiss: (() -> Void)?
    let displayTitle: Bool
    let tabs: Tabs
    let footer: Footer
    @Environment(\.dynamicTypeSize) private var typeSize

    public init(overline: String, title: String, body: String? = nil, steps: [MfpSetupGuideStep],
                progressText: @escaping (Int, Int) -> String, doneText: String,
                dismissTitle: String? = nil, onDismiss: (() -> Void)? = nil, displayTitle: Bool = false,
                @ViewBuilder tabs: () -> Tabs, @ViewBuilder footer: () -> Footer) {
        self.overline = overline; self.title = title; self.body_ = body; self.steps = steps; self.progressText = progressText
        self.doneText = doneText; self.dismissTitle = dismissTitle; self.onDismiss = onDismiss
        self.displayTitle = displayTitle; self.tabs = tabs(); self.footer = footer()
    }

    public var body: some View {
        let done = steps.filter(\.done).count
        let ordered = steps.filter { !$0.done } + steps.filter(\.done)
        MfpCard {
            VStack(alignment: .leading, spacing: MfpSpace.s3) {
                // With an accessibility font the button goes below the title: beside it, both would break mid-word (DIV-2392).
                if typeSize.isAccessibilitySize {
                    header
                    dismissButton
                } else {
                    HStack(alignment: .top, spacing: MfpSpace.s3) {
                        header.frame(maxWidth: .infinity, alignment: .leading)
                        dismissButton.fixedSize(horizontal: true, vertical: false)
                    }
                }
                tabs
                if let body_ { MfpParagraph(body_, size: 14, style: .subheadline, lineHeight: 1.45, color: MfpColor.textSecondary) }
                // The approved prototypes keep the label's paragraph margin (13 pt) between the progress and the steps.
                progress(done).padding(.bottom, 13)
                VStack(spacing: 0) {
                    ForEach(Array(ordered.enumerated()), id: \.element.id) { i, step in
                        if i > 0 { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) }
                        row(step, current: !step.done && i == 0)
                    }
                }
                footer
            }
        }
    }

    @ViewBuilder private var dismissButton: some View {
        if let dismissTitle, let onDismiss {
            MfpButton(dismissTitle, variant: .text, size: .small, fullWidth: false, action: onDismiss)
        }
    }

    /// `mfp-card__overline` (700 12/1.3, 0.06 em, text-secondary) and, 4 below, `mfp-card__title` (700 17/1.3).
    private var header: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(overline.uppercased()).font(MfpFont.badge).tracking(0.72).foregroundStyle(MfpColor.textSecondary)
                .mfpLineHeight(1.3, size: 12)
            if displayTitle {
                Text(title).font(MfpFont.h3).accessibilityAddTraits(.isHeader)
            } else {
                MfpParagraph(title, .sans(.bold), size: 17, style: .headline, lineHeight: 1.3).accessibilityAddTraits(.isHeader)
            }
        }
    }

    /// The bar says its label to VoiceOver; the visible text, 6 below (13/1.4), is only for the eyes.
    private func progress(_ done: Int) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            MfpProgressBar(progressText(done, steps.count), value: steps.isEmpty ? 0 : Double(done) / Double(steps.count),
                           showLabel: false)
            Text(progressText(done, steps.count)).font(MfpFont.meta).foregroundStyle(MfpColor.textSecondary)
                .mfpLineHeight(1.4, size: 13).accessibilityHidden(true)
        }
    }

    private func row(_ step: MfpSetupGuideStep, current: Bool) -> some View {
        HStack(spacing: MfpSpace.s3) {
            ZStack {
                if step.done {
                    Circle().fill(MfpColor.successFg)
                    StrokeGlyph(MfpGlyph.check, lineWidth: 3).foregroundStyle(MfpColor.bgSurface).frame(width: 16, height: 16)
                } else {
                    Circle().strokeBorder(current ? MfpColor.actionPrimaryBg : MfpColor.borderStrong, lineWidth: 2)
                }
            }
            .frame(width: 24, height: 24)
            .accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 2) {
                MfpParagraph(step.title, .sans(.medium), size: 15, style: .subheadline, lineHeight: 1.35,
                             color: step.done ? MfpColor.textSecondary : MfpColor.textPrimary)
                Text(step.meta).font(MfpFont.meta).foregroundStyle(MfpColor.textSecondary)
                    .mfpLineHeight(1.4, size: 13)
                    .accessibilityLabel(step.done ? doneText + step.meta : step.meta)
                // Below the text with an accessibility font, for the same reason as `dismissButton` (DIV-2392).
                if typeSize.isAccessibilitySize { actionButton(step).padding(.top, MfpSpace.s2) }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            if !typeSize.isAccessibilitySize { actionButton(step) }
        }
        .padding(.vertical, MfpSpace.s3)
        .frame(minHeight: 48)
    }

    @ViewBuilder private func actionButton(_ step: MfpSetupGuideStep) -> some View {
        if !step.done, let actionTitle = step.actionTitle, let action = step.action {
            MfpButton(actionTitle, variant: .secondary, size: .small, fullWidth: false, action: action)
                .accessibilityLabel(step.actionLabel ?? actionTitle)
        }
    }
}

extension MfpSetupGuide where Tabs == EmptyView {
    public init(overline: String, title: String, body: String? = nil, steps: [MfpSetupGuideStep],
                progressText: @escaping (Int, Int) -> String, doneText: String,
                dismissTitle: String? = nil, onDismiss: (() -> Void)? = nil, @ViewBuilder footer: () -> Footer) {
        self.init(overline: overline, title: title, body: body, steps: steps, progressText: progressText, doneText: doneText,
                  dismissTitle: dismissTitle, onDismiss: onDismiss, tabs: { EmptyView() }, footer: footer)
    }
}
