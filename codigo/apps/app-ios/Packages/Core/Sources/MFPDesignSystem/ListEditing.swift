import SwiftUI

// Pieces of a list whose lines are checked, edited in place and folded (prototype ListaDeCompras): the box of the Checkbox
// on its own, the input of the Field without its label, and the Accordion with any content.

/// The box of the Checkbox on its own (`.mfp-checkbox__box`), in a 44 pt target; `label` names it for VoiceOver.
public struct MfpCheckboxMark: View {
    let label: String
    @Binding var isOn: Bool
    @Environment(\.isEnabled) private var enabled

    public init(_ label: String, isOn: Binding<Bool>) { self.label = label; _isOn = isOn }

    public var body: some View {
        Button { isOn.toggle() } label: {
            MfpCheckboxBox(on: isOn, error: false, enabled: enabled).frame(width: 44, height: 44).contentShape(.rect)
        }
        .buttonStyle(MfpBareButtonStyle())
        .accessibilityRepresentation { Toggle(label, isOn: $isOn) }
    }
}

/// Only the label: a disabled box has its own colors, and `.plain` would fade them too.
private struct MfpBareButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View { configuration.label }
}

/// The same box, empty and out of the accessibility tree: a line that is still being written.
public struct MfpCheckboxPlaceholder: View {
    public init() {}
    public var body: some View { MfpCheckboxBox(on: false, error: false, enabled: true) }
}

extension View {
    /// The look of the Field's input (`.mfp-field__input`: 48 pt, 12 pt corners, `border-control`) for a `TextField` with no
    /// visible label. The caller names it for VoiceOver.
    public func mfpInlineInput(focused: Bool) -> some View {
        font(MfpFont.body)
            .foregroundStyle(MfpColor.textPrimary)
            .padding(.horizontal, 15)
            .frame(minHeight: 48)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.md))
            .overlay {
                RoundedRectangle(cornerRadius: MfpRadius.md)
                    .strokeBorder(focused ? MfpColor.borderFocus : MfpColor.borderControl, lineWidth: focused ? 2 : 1.5)
            }
            .mfpKeptInView(focused)
    }
}

/// One item of the Accordion with any content (`.mfp-accordion`): the 60 pt summary with the chevron, and the dividers.
public struct MfpAccordionSection<Content: View>: View {
    let title: String
    @Binding var isExpanded: Bool
    let content: () -> Content

    public init(_ title: String, isExpanded: Binding<Bool>, @ViewBuilder content: @escaping () -> Content) {
        self.title = title; _isExpanded = isExpanded; self.content = content
    }

    public var body: some View {
        VStack(spacing: 0) {
            MfpListDivider()
            DisclosureGroup(isExpanded: Binding(get: { isExpanded }, set: { open in withAnimation(.easeInOut(duration: 0.2)) { isExpanded = open } })) {
                content()
            } label: {
                Text(title)
            }
            .disclosureGroupStyle(MfpAccordionStyle())
            MfpListDivider()
        }
    }
}
