import Foundation
import MFPNavigation
import MFPCommon

// Numbers, units and reference names of the food screens in the app language (RNF-I18N-001), as the web-app's
// `format.ts` and the Android `FoodsFormat`. The language follows the texts (`T.portuguese`), so tests can fix it.

enum Fmt {
    static var pt: Bool { T.portuguese }
    static var locale: Locale { Locale(identifier: pt ? "pt_BR" : "en_US") }

    /// "Almoço e jantar": a group of "Usar ao gerar o cardápio".
    static func menuGroupName(_ group: MenuMealGroup) -> String {
        switch group {
        case .breakfast: T.nutritionBreakfast
        case .lunchAndDinner: T.recipesLunchAndDinner
        case .snacks: T.recipesSnacks
        }
    }

    /// Up to `digits` decimals, no trailing zeros ("2,5", "28", "0,3").
    static func num(_ value: Double, _ digits: Int = 1) -> String {
        // Half goes up, as the web-app and the service; the default goes to the even neighbor (DIV-1166).
        value.formatted(.number.precision(.fractionLength(0...digits)).rounded(rule: .toNearestOrAwayFromZero).locale(locale))
    }

    /// A number the app writes in a field, without the thousands separator: the field reads "1.500" as one and a half.
    static func typed(_ value: Double) -> String {
        value.formatted(.number.precision(.fractionLength(0...2)).rounded(rule: .toNearestOrAwayFromZero).grouping(.never).locale(locale))
    }

    /// Grams on a list or legend: whole grams from 1 g, one decimal below ("25 g", "0,3 g").
    static func grams(_ value: Double) -> String { num(value, abs(value) < 1 && value != 0 ? 1 : 0) }

    static func percent(_ value: Int) -> String { (Double(value) / 100).formatted(.percent.precision(.fractionLength(0)).locale(locale)) }

    static func unit(_ liquid: Bool) -> String { liquid ? "mL" : "g" }

    /// A food amount in the unit of the preferences: "250 g", or "8,8 oz" in US (RN-ALI-ALIMENTO-011, DIV-336).
    static func amount(_ value: Double, _ unit: String) -> String {
        guard unit == "g" || unit == "mL" else { return "\(num(value, 2)) \(unit)" }
        return "\(num(FoodUnits.shown(value, unit), FoodUnits.us ? 1 : 2)) \(FoodUnits.label(unit))"
    }

    /// The basis of the nutrient values, always 100 g or 100 mL: the nutrients keep the unit of the label.
    static func basis(_ unit: String) -> String { "\(num(100, 0)) \(unit)" }

    static func categoryName(_ id: String?) -> String { NutritionNames.categories.nameOf(id, pt) }
    static func allergenName(_ id: String) -> String { NutritionNames.allergens.nameOf(id, pt) }
    static func dietName(_ id: String) -> String { NutritionNames.diets.nameOf(id, pt) }
    static func restrictionName(_ id: String) -> String {
        NutritionNames.restrictions.first { $0.id == id }.map { pt ? $0.ptBR : $0.enUS } ?? id
    }
    static func measureKindName(_ id: String) -> String { MeasureText.kindName(id, pt: pt) ?? id }
    static func nutrientName(_ id: String) -> String { NutritionNames.nutrients.first { $0.id == id }?.name(pt) ?? id }
    static func nutrientUnit(_ id: String) -> String { NutritionNames.nutrients.first { $0.id == id }?.unit ?? "g" }
    static func nutrientParent(_ id: String) -> String? { NutritionNames.nutrients.first { $0.id == id }?.parent }

    static func lower(_ text: String) -> String { text.lowercased(with: locale) }

    /// "unidade", "copo": the measure's own name, else the kind's name in lower case.
    static func measureName(_ m: Measure) -> String { m.name ?? lower(measureKindName(m.kind)) }

    /// Kinds the list shows by name ("1 porção"); other default measures come already named.
    private static let kinds: Set<String> = ["serving", "unit", "slice", "piece", "small", "medium", "large"]

    static func defaultMeasureName(_ value: String) -> String { kinds.contains(value) ? lower(measureKindName(value)) : value }

    /// "12 nov" style short date of `createdAt`, as the web and the prototype, in the device time zone.
    static func shortDate(_ iso: String, timeZone: TimeZone = .current) -> String {
        let parser = ISO8601DateFormatter()
        parser.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        guard let date = parser.date(from: iso) ?? ISO8601DateFormatter().date(from: iso) else { return iso }
        let f = DateFormatter()
        f.locale = locale
        f.timeZone = timeZone
        f.dateFormat = pt ? "d MMM" : "MMM d"
        return f.string(from: date).replacingOccurrences(of: ".", with: "")
    }

    /// Names joined as a sentence ("leite e ovo"; "milk and egg").
    static func joinNames(_ names: [String]) -> String {
        let and = pt ? " e " : " and "
        switch names.count {
        case 0: return ""
        case 1: return names[0]
        default: return names.dropLast().joined(separator: ", ") + and + names.last!
        }
    }
}

/// Body weights of the suggested target, in the unit of the preferences (kg or lb) and kept in kg (DEC-647), as the web's
/// `food-units.ts`: one decimal in lb.
enum FoodWeight {
    static var lb: Bool { UnitsInUse.shared.units.bodyWeight == .lb }
    static var unit: String { lb ? T.healthUnitLb : T.healthUnitKg }
    static func stored(_ typed: Double) -> Double { lb ? UnitConversion.toSi(typed, .lb) : typed }
    static func shown(_ kg: Double) -> Double { lb ? UnitConversion.shown(kg, .lb) : kg }
}

/// Unit of the food amounts on the food screens (RN-ALI-ALIMENTO-011, DIV-336), as the web's `food-units.ts`: the
/// preference of whoever uses the app, else the default of the app language (RN-IDF-MEMBRO-018). The service keeps grams
/// and millilitres; the screen converts on the way out and on the way in. Nutrients (g, mg, kcal) keep their units.
enum FoodUnits {
    static var us: Bool { UnitsInUse.shared.units.food == .us }

    /// "g", "mL", "oz" or "fl oz".
    static func label(_ base: String) -> String { us ? (base == "mL" ? T.nutritionUnitFlOz : T.nutritionUnitOz) : base }

    /// A food amount kept in g or mL, as the screen shows it (one decimal in oz and fl oz, DEC-647).
    static func shown(_ value: Double, _ base: String) -> Double { us ? UnitConversion.shown(value, base == "mL" ? .floz : .oz) : value }

    /// A food amount typed on the screen, as kept in g or mL.
    static func stored(_ typed: Double, _ base: String) -> Double { us ? UnitConversion.toSi(typed, base == "mL" ? .floz : .oz) : typed }

    /// The base of the measures that are a plain amount: "gram" → g, "milliliter" → mL.
    static func plainBase(_ measureId: String?) -> String? { measureId == "gram" ? "g" : measureId == "milliliter" ? "mL" : nil }

    /// Name of the plain measure in a list of measures, in the unit of the preferences: "gramas" or "onças".
    static func plainMeasureName(_ base: String, metricName: String) -> String {
        us ? Fmt.lower(base == "mL" ? T.nutritionFluidOunces : T.nutritionOunces) : metricName
    }

    /// The quantity of a measure as typed on the screen: in oz or fl oz for the plain measures in US, else as kept.
    static func typedQuantity(_ stored: Double, _ measureId: String?) -> Double { plainBase(measureId).map { shown(stored, $0) } ?? stored }

    /// The most of an ingredient that the service takes, as kept (`maximum` of `quantity` in `codigo/contratos/nutrition`).
    static let maxQuantity = 10_000.0
    /// The most the diary takes in one entry, as kept (RN-ALI-DIARIO-006).
    static let maxDiaryQuantity = 9_999.0

    /// The quantity typed for a measure, as kept: back to g or mL for the plain measures. Nil above the limit, which in oz
    /// comes sooner.
    static func storedQuantity(_ typed: Double, _ measureId: String?, max: Double = maxDiaryQuantity) -> Double? {
        let kept = plainBase(measureId).map { stored(typed, $0) } ?? typed
        return kept <= max ? kept : nil
    }

    /// What is wrong with a typed quantity that was refused: too much of it, or none (RF-ALI-DIARIO-003 C05).
    static func quantityError(_ text: String) -> String {
        (Double(TypedNumber.normalized(text, portuguese: Fmt.pt)) ?? 0) > 0 ? T.addFoodQuantityTooLarge : T.addFoodQuantityInvalid
    }

    /// The weight of a measure in a line, whole in g or mL, one decimal in oz or fl oz ("100 g", "3,5 oz").
    static func baseAmountText(_ value: Double, _ base: String) -> String { "\(Fmt.num(shown(value, base), us ? 1 : 0)) \(label(base))" }
}
