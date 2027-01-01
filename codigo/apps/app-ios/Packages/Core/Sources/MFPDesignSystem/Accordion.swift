import SwiftUI

// MARK: - Accordion

/// One question and its answer.
public struct MfpAccordionItem: Identifiable, Equatable, Sendable {
    public let id: String
    public let question: String
    public let answer: String
    public init(id: String, question: String, answer: String) { self.id = id; self.question = question; self.answer = answer }
}

/// Accordion (approved `Accordion`; SobreApp, RF-IDF-SOBRE-006) on the native `DisclosureGroup`: dividers above,
/// between and below the items, question 17 pt 700 in rows of at least 60 pt (16/4 pt padding), 32 pt `bg-subtle`
/// disc with the chevron turning 180°, answer 16 pt with 1.6 line height below the question (0/4/20 pt, 600 pt max).
/// Several answers may stay open; `expanded` is the caller's, so it survives a rotation or a trip back.
public struct MfpAccordion: View {
    let items: [MfpAccordionItem]
    @Binding var expanded: Set<String>

    public init(items: [MfpAccordionItem], expanded: Binding<Set<String>>) {
        self.items = items; self._expanded = expanded
    }

    public var body: some View {
        VStack(spacing: 0) {
            MfpListDivider()
            ForEach(items) { item in
                DisclosureGroup(isExpanded: binding(item.id)) {
                    // The lines sit where CSS puts them; the approximate line height moved them by half a point (DIV-2601).
                    MfpParagraph(item.answer, size: 16, lineHeight: 1.6, color: MfpColor.textSecondary)
                        .frame(maxWidth: 600, alignment: .leading)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.horizontal, 4)
                        .padding(.bottom, MfpSpace.s5)
                } label: {
                    Text(item.question)
                }
                .disclosureGroupStyle(MfpAccordionStyle())
                MfpListDivider()
            }
        }
    }

    private func binding(_ id: String) -> Binding<Bool> {
        Binding(get: { expanded.contains(id) }, set: { open in
            withAnimation(.easeInOut(duration: 0.2)) { if open { expanded.insert(id) } else { expanded.remove(id) } }
        })
    }
}

/// Summary row and panel of the Accordion; VoiceOver reads the question as a button and the answer right after it.
struct MfpAccordionStyle: DisclosureGroupStyle {
    func makeBody(configuration: Configuration) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Button { configuration.isExpanded.toggle() } label: {
                HStack(spacing: MfpSpace.s4) {
                    configuration.label
                        .font(MfpFont.sans(17, .headline, .bold))
                        .foregroundStyle(MfpColor.textPrimary)
                        .multilineTextAlignment(.leading)
                        .mfpLineHeight(1.3, size: 17)
                        .frame(maxWidth: .infinity, alignment: .leading)
                    StrokeGlyph("M6 9l6 6 6-6")
                        .frame(width: 20, height: 20)
                        .foregroundStyle(MfpColor.textSecondary)
                        .rotationEffect(.degrees(configuration.isExpanded ? 180 : 0))
                        .frame(width: 32, height: 32)
                        .background(MfpColor.bgSubtle, in: .circle)
                        .accessibilityHidden(true)
                }
                .padding(.vertical, MfpSpace.s4)
                .padding(.horizontal, 4)
                .frame(minHeight: 60)
                .contentShape(.rect)
            }
            .buttonStyle(.plain)
            if configuration.isExpanded { configuration.content.transition(.opacity) }
        }
    }
}
