import SwiftUI
#if canImport(UIKit)
import UIKit
#endif

// Slider (05-design/design-system/componentes/3-aprovado/Slider): a compact bar to change an amount, with the mark of
// the recipe and the value to type. Texts and number formats come from the caller; measures from mfp-components.css.

/// The bar without its drawing: where a drag lands and where a step goes.
public struct MfpSliderScale: Equatable, Sendable {
    public let min: Double, max: Double, step: Double
    /// The reference amount: a line in the bar, and dragging near it lands on the exact value, even off the step.
    public let mark: Double?

    public init(min: Double, max: Double, step: Double, mark: Double? = nil) {
        self.min = min; self.max = max; self.step = step; self.mark = mark
    }

    /// Rounded: 0.1 + 0.2 must not reach the caller as 0.30000000000000004.
    private func inside(_ value: Double) -> Double { Swift.min(max, Swift.max(min, (value * 1e6).rounded() / 1e6)) }

    /// The value of a point of the bar: the mark when it is within half a step, else a multiple of the step.
    public func snap(_ raw: Double) -> Double {
        if let mark, mark >= min, mark <= max, abs(raw - mark) <= step / 2 { return mark }
        return inside((raw / step).rounded() * step)
    }

    /// The next multiple of the step, stopping at the mark on the way.
    public func moved(_ value: Double, by steps: Int) -> Double {
        let from = Swift.min(max, Swift.max(min, value))
        let up = steps > 0
        let grid = ((up ? (from / step + 1e-6).rounded(.down) : (from / step - 1e-6).rounded(.up)) + Double(steps)) * step
        if let mark, abs(steps) == 1, up ? mark > from && grid > mark : mark < from && grid < mark { return mark }
        return inside(grid)
    }

    /// 0 to 1, for the drawing; a value typed past the end stays at the end.
    public func part(_ value: Double) -> Double { max > min ? Swift.min(1, Swift.max(0, (value - min) / (max - min))) : 0 }
}

public struct MfpSlider: View {
    let label: String
    let value: Double
    let scale: MfpSliderScale
    let valueText: String
    let format: (Double) -> String
    let parse: (String) -> Double?
    let unit: String
    let numberLabel: String
    let reference: String
    let effect: String?
    let note: String?
    let onChange: (Double) -> Void

    /// What is being typed; the value formatted takes its place when the field loses the focus.
    @State private var draft: String?
    @State private var selection: TextSelection?
    @FocusState private var typing: Bool
    @FocusState private var onBar: Bool
    @Environment(\.isEnabled) private var enabled

    /// - Parameters:
    ///   - valueText: what VoiceOver says for the value: "80 g, na receita 46 g".
    ///   - format: the number of the field, without the unit.
    ///   - parse: the value typed, or nil when it cannot be read. It may go past the end of the bar.
    ///   - numberLabel: name of the number field: "Arroz branco cru, em gramas".
    ///   - effect: "290 kcal", or "Não entra".
    public init(_ label: String, value: Double, scale: MfpSliderScale, valueText: String, format: @escaping (Double) -> String,
                parse: @escaping (String) -> Double?, unit: String, numberLabel: String, reference: String, effect: String? = nil,
                note: String? = nil, onChange: @escaping (Double) -> Void) {
        self.label = label; self.value = value; self.scale = scale; self.valueText = valueText; self.format = format; self.parse = parse
        self.unit = unit; self.numberLabel = numberLabel; self.reference = reference; self.effect = effect; self.note = note; self.onChange = onChange
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 12) {
                Text(label).font(MfpFont.sans(15, .body, .medium)).foregroundStyle(MfpColor.textPrimary)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .accessibilityHidden(true)
                number
            }
            // The 44 pt target reaches over the space of the lines around it (`margin: -4px 0 -8px`).
            bar.padding(.top, -4).padding(.bottom, -8)
            HStack(alignment: .firstTextBaseline, spacing: 12) {
                Text(reference).frame(maxWidth: .infinity, alignment: .leading)
                if let effect { Text(effect).multilineTextAlignment(.trailing) }
            }
            .font(MfpFont.meta).monospacedDigit().foregroundStyle(MfpColor.textSecondary)
            .frame(minHeight: 17.5)   // 13/1.35 as the CSS
            if let note {
                Text(note).font(MfpFont.meta).monospacedDigit().foregroundStyle(MfpColor.textSecondary).frame(minHeight: 18.5)   // 13/1.4 rounded up to the pixel, straight under the hint
            }
        }
        .opacity(enabled ? 1 : 0.5)
    }

    private var number: some View {
        MfpAmountInput(numberLabel, text: text, selection: $selection, typing: $typing, unit: unit)
        .onChange(of: typing) { _, now in
            draft = nil
            let shown = format(value)
            if now, !shown.isEmpty { selection = TextSelection(range: shown.startIndex..<shown.endIndex) }
        }
    }

    private var text: Binding<String> {
        Binding {
            draft ?? format(value)
        } set: { typed in
            // The field also writes back what it was given: only a change counts, or 46.25 shown as "46" would become 46.
            guard typed != draft ?? format(value) else { return }
            draft = typed
            if let new = parse(typed), new != value { onChange(new) }
        }
    }

    private var bar: some View {
        GeometryReader { geo in
            let track = geo.size.width - Self.thumb
            let at = Self.thumb / 2 + track * scale.part(value)
            ZStack(alignment: .leading) {
                Capsule().fill(MfpColor.progressTrack).frame(height: 8)
                Capsule().fill(MfpColor.actionPrimaryBg).frame(width: at, height: 8)
                Circle().fill(MfpColor.bgSurface).overlay { Circle().strokeBorder(MfpColor.actionPrimaryBg, lineWidth: 3) }
                    .frame(width: Self.thumb, height: Self.thumb)
                    .overlay { if onBar { Circle().stroke(MfpColor.borderFocus, lineWidth: 2).padding(-4) } }
                    .offset(x: at - Self.thumb / 2)
                // Over the thumb, as in the prototype: with the amount of the recipe, the mark is still seen.
                if let mark = scale.mark {
                    RoundedRectangle(cornerRadius: 1).fill(MfpColor.textSecondary).frame(width: 2, height: 18)
                        .offset(x: Self.thumb / 2 + track * scale.part(mark) - 1)
                }
            }
            .frame(maxHeight: .infinity)
            .contentShape(.rect)
            #if canImport(UIKit)
            .gesture(HorizontalPan(enabled: enabled) { drag(to: $0, track: track) })
            #endif
            .onTapGesture { drag(to: $0.x, track: track) }
        }
        .frame(height: 44)
        .focusable(enabled).focused($onBar).focusEffectDisabled()
        .onKeyPress(keys: [.leftArrow, .downArrow]) { _ in change(scale.moved(value, by: -1)); return .handled }
        .onKeyPress(keys: [.rightArrow, .upArrow]) { _ in change(scale.moved(value, by: 1)); return .handled }
        .accessibilityElement()
        .accessibilityLabel(label)
        .accessibilityValue(valueText)
        .accessibilityAdjustableAction { direction in
            switch direction {
            case .increment: change(scale.moved(value, by: 1))
            case .decrement: change(scale.moved(value, by: -1))
            @unknown default: break
            }
        }
    }

    private static let thumb: CGFloat = 22

    private func drag(to x: CGFloat, track: CGFloat) {
        guard enabled, track > 0 else { return }
        change(scale.snap(scale.min + (scale.max - scale.min) * min(1, max(0, (x - Self.thumb / 2) / track))))
    }

    private func change(_ next: Double) {
        guard enabled else { return }
        typing = false
        draft = nil
        if next != value { onChange(next) }
    }
}

/// `.mfp-slider__value`: the small number field of an amount with its unit, in the Slider and beside an item of a list.
public struct MfpAmountInput: View {
    let label: String
    @Binding var text: String
    @Binding var selection: TextSelection?
    let typing: FocusState<Bool>.Binding
    let unit: String
    @ScaledMetric(relativeTo: .body) private var numberWidth: CGFloat = 36   // `.mfp-slider__number`: 3.4ch
    @Environment(\.isEnabled) private var enabled

    /// - Parameter label: its name for VoiceOver: "Arroz branco cru, em gramas".
    public init(_ label: String, text: Binding<String>, selection: Binding<TextSelection?>, typing: FocusState<Bool>.Binding, unit: String) {
        self.label = label; _text = text; _selection = selection; self.typing = typing; self.unit = unit
    }

    public var body: some View {
        let focused = typing.wrappedValue
        HStack(spacing: 4) {
            TextField("", text: $text, selection: $selection)
                .multilineTextAlignment(.trailing)
                .fixedSize()
                .frame(minWidth: numberWidth, alignment: .trailing)
                .focused(typing)
                #if canImport(UIKit)
                .keyboardType(.decimalPad)
                #endif
                .autocorrectionDisabled()
                .accessibilityLabel(label)
            // One line, as in Field: in a narrow box the unit shrinks and never breaks inside the word (DIV-2614).
            Text(unit).lineLimit(1).minimumScaleFactor(0.5).accessibilityHidden(true)
        }
        .font(MfpFont.sans(15, .body, .semibold)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
        .padding(.horizontal, 9)   // 8 and the border
        .frame(minHeight: 32)
        .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.sm))
        .overlay {
            RoundedRectangle(cornerRadius: MfpRadius.sm)
                .strokeBorder(focused ? MfpColor.borderFocus : MfpColor.borderControl, lineWidth: focused ? 2 : 1)
        }
        // 44 pt to the finger, 32 to the eye; the whole box opens the keyboard.
        .padding(.vertical, 6).contentShape(.rect).onTapGesture { typing.wrappedValue = true }.padding(.vertical, -6)
        .mfpAdvances(typing, numeric: true, reachable: enabled)
        .mfpKeptInView(focused)
    }
}

#if canImport(UIKit)
/// Only a sideways drag moves the bar: an up and down one that starts on it still scrolls the screen (or the sheet).
private struct HorizontalPan: UIGestureRecognizerRepresentable {
    let enabled: Bool
    let moved: (CGFloat) -> Void

    func makeCoordinator(converter: CoordinateSpaceConverter) -> Coordinator { Coordinator() }

    func makeUIGestureRecognizer(context: Context) -> UIPanGestureRecognizer {
        let pan = UIPanGestureRecognizer()
        pan.maximumNumberOfTouches = 1
        pan.delegate = context.coordinator
        return pan
    }

    func updateUIGestureRecognizer(_ pan: UIPanGestureRecognizer, context: Context) { pan.isEnabled = enabled }

    func handleUIGestureRecognizerAction(_ pan: UIPanGestureRecognizer, context: Context) {
        if pan.state == .began || pan.state == .changed { moved(context.converter.localLocation.x) }
    }

    final class Coordinator: NSObject, UIGestureRecognizerDelegate {
        func gestureRecognizerShouldBegin(_ recognizer: UIGestureRecognizer) -> Bool {
            guard let pan = recognizer as? UIPanGestureRecognizer else { return true }
            let speed = pan.velocity(in: pan.view)
            return abs(speed.x) > abs(speed.y)
        }
    }
}
#endif

#Preview("Slider") {
    @Previewable @State var rice = 80.0
    MfpSlider("Arroz branco cru", value: rice, scale: MfpSliderScale(min: 0, max: 140, step: 5, mark: 46), valueText: "\(Int(rice)) g, na receita 46 g",
              format: { String(Int($0)) }, parse: { Double($0) }, unit: "g", numberLabel: "Arroz branco cru, em gramas", reference: "Na receita: 46 g",
              effect: "\(Int(rice * 3.6)) kcal") { rice = $0 }
        .padding()
}
