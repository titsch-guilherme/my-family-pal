import Foundation
import MFPCommon
import MFPNavigation

extension MFmt {
    /// Rounded up to a multiple of `step`; the noise of adding decimals does not count as more.
    private static func upTo(_ value: Double, _ step: Double) -> Double { (value / step - 1e-6).rounded(.up) * step }

    /// Plural of a measure in the app language ("grande" → "grandes", "porção" → "porções"); sizes and compound names stay
    /// as they are in en-US.
    private static func plural(_ name: String) -> String {
        if name.contains(" ") || name.hasSuffix("s") { return name }
        if !pt { return ["small", "medium", "large", "custom"].contains(name) ? name : name + "s" }
        if name.hasSuffix("ão") { return name.dropLast(2) + "ões" }
        if name.hasSuffix("r") || name.hasSuffix("z") { return name + "es" }
        if name.hasSuffix("l") { return name.dropLast() + "is" }
        return name + "s"
    }

    /// An amount easy to buy, always rounded up (RN-ALI-COMPRAS-006): "2 grandes", "325 g", "1,4 kg", or "30,9 oz" in the
    /// US units of the preferences.
    static func shoppingAmount(_ amount: ShoppingAmount, units: UnitChoice = UnitsInUse.shared.units) -> String {
        if let m = amount.measure {
            let quantity = upTo(m.quantity, 1)
            let name = NutritionNames.measureKinds.first { $0.id == m.measureName }.map { lower($0.name(pt)) } ?? m.measureName
            return "\(num(quantity)) \(quantity == 1 ? name : plural(name))"
        }
        if units.food == .us {
            let shown = UnitConversion.fromSi(amount.value, amount.liquid ? .floz : .oz)
            return "\(num(upTo(shown, 0.1), 1)) \(amount.liquid ? T.nutritionUnitFlOz : T.nutritionUnitOz)"
        }
        let rounded = upTo(amount.value, 5)
        return rounded < 1000 ? "\(num(rounded)) \(amount.liquid ? "mL" : "g")" : "\(num(upTo(amount.value / 1000, 0.01))) \(amount.liquid ? "L" : "kg")"
    }

    /// Time of the stored list, in the format of the device (14:32 or 2:32 PM).
    static func dataTime(_ date: Date) -> String { date.formatted(date: .omitted, time: .shortened) }

    static func checkedCount(_ count: Int) -> String { count == 1 ? T.shoppingCheckedOne : T.shoppingCheckedMany(String(count)) }
}

func shoppingNoticeText(_ notice: ShoppingNotice) -> String {
    switch notice {
    case .removed(let name, _): T.shoppingRemoved(name)
    case .cleared(let undo): undo.count == 1 ? T.shoppingClearedOne : T.shoppingClearedMany(String(undo.count))
    case .refused(let code): commandErrorText(ActionError(code))
    }
}
