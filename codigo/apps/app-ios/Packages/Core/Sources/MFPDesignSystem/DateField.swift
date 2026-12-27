import SwiftUI

/// The field of the DatePicker (`mfp-date-field__button`): label 13/700 and a button that looks like the Field (48 pt,
/// border, 14 pt of padding), with the short date of the language in 16/1.4, "Hoje"/"Ontem" in 700 before it, and the 20 pt
/// calendar glyph in `text-secondary`, 10 pt from the text. The caller formats the date and shows `MfpCalendar` below
/// while `isOpen`, as wide as it needs when the field is half of a pair.
public struct MfpDateField: View {
    let label: String
    let optionalLabel: String?
    let relative: String?
    let text: String
    let showsIcon: Bool
    let error: String?
    @Binding var isOpen: Bool

    /// `relative`: the part of `text` in bold ("Hoje" in "Hoje · 8 dez 2026").
    public init(_ label: String, text: String, relative: String? = nil, optionalLabel: String? = nil, showsIcon: Bool = true, error: String? = nil,
                isOpen: Binding<Bool>) {
        self.label = label; self.text = text; self.relative = relative; self.optionalLabel = optionalLabel
        self.showsIcon = showsIcon; self.error = error; self._isOpen = isOpen
    }

    private var value: AttributedString {
        var out = AttributedString(text)
        if let relative, let r = out.range(of: relative) { out[r].font = MfpFont.sans(16, .body, .bold) }
        return out
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 4) {
                Text(label).font(MfpFont.label).foregroundStyle(MfpColor.textPrimary)
                if let optionalLabel { Text(optionalLabel).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary) }
            }
            HStack(spacing: 10) {
                Text(value).font(MfpFont.body).foregroundStyle(MfpColor.textPrimary)
                    .frame(maxWidth: .infinity, alignment: .leading)
                if showsIcon {
                    MfpStrokeIcon("M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM16 3v4M8 3v4M3 10h18", size: 20, lineWidth: 2)
                        .foregroundStyle(MfpColor.textSecondary)
                }
            }
            .padding(.horizontal, 14)
            .frame(minHeight: 48)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.md))
            .overlay {
                RoundedRectangle(cornerRadius: MfpRadius.md)
                    .strokeBorder(error == nil ? MfpColor.borderControl : MfpColor.dangerFg, lineWidth: 1)  // the error only changes the color
            }
            .contentShape(.rect)
            .onTapGesture { isOpen.toggle() }
            // Its own element, never combined from the children: an empty field without the glyph has nothing to combine and
            // would vanish from VoiceOver (DIV-253).
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(label)
            .accessibilityValue(text)
            .accessibilityAddTraits(.isButton)
            .accessibilityAction { isOpen.toggle() }
            if let error { MfpFieldMessage(error, error: true) }
        }
    }
}

/// The system calendar that `MfpDateField` opens; days outside `range` are disabled.
public struct MfpCalendar: View {
    @Binding var date: Date
    let range: ClosedRange<Date>
    let timeZone: TimeZone
    public init(date: Binding<Date>, in range: ClosedRange<Date> = Date.distantPast...Date.distantFuture, timeZone: TimeZone) {
        self._date = date; self.range = range; self.timeZone = timeZone
    }
    public var body: some View {
        DatePicker("", selection: $date, in: range, displayedComponents: .date)
            .datePickerStyle(.graphical)
            .environment(\.timeZone, timeZone)
    }
}
