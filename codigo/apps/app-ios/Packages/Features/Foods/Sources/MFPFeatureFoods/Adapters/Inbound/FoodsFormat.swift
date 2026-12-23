import Foundation
import MFPNavigation
import MFPCommon

// Numbers, units and reference names of the food screens in the app language (RNF-I18N-001), as the web-app's
// `format.ts` and the Android `FoodsFormat`. The language follows the texts (`T.portuguese`), so tests can fix it.

enum Fmt {
    static var pt: Bool { T.portuguese }
    static var locale: Locale { Locale(identifier: pt ? "pt_BR" : "en_US") }

    /// Up to `digits` decimals, no trailing zeros ("2,5", "28", "0,3").
    static func num(_ value: Double, _ digits: Int = 1) -> String {
        value.formatted(.number.precision(.fractionLength(0...digits)).locale(locale))
    }

    /// Grams on a list or legend: whole grams from 1 g, one decimal below ("25 g", "0,3 g").
    static func grams(_ value: Double) -> String { num(value, abs(value) < 1 && value != 0 ? 1 : 0) }

    static func percent(_ value: Int) -> String { (Double(value) / 100).formatted(.percent.precision(.fractionLength(0)).locale(locale)) }

    static func unit(_ liquid: Bool) -> String { liquid ? "mL" : "g" }

    static func amount(_ value: Double, _ unit: String) -> String { "\(num(value, 2)) \(unit)" }

    static func categoryName(_ id: String?) -> String { NutritionNames.categories.nameOf(id, pt) }
    static func allergenName(_ id: String) -> String { NutritionNames.allergens.nameOf(id, pt) }
    static func dietName(_ id: String) -> String { NutritionNames.diets.nameOf(id, pt) }
    static func restrictionName(_ id: String) -> String {
        NutritionNames.restrictions.first { $0.id == id }.map { pt ? $0.ptBR : $0.enUS } ?? id
    }
    static func measureKindName(_ id: String) -> String { NutritionNames.measureKinds.nameOf(id, pt) }
    static func nutrientName(_ id: String) -> String { NutritionNames.nutrients.first { $0.id == id }?.name(pt) ?? id }
    static func nutrientUnit(_ id: String) -> String { NutritionNames.nutrients.first { $0.id == id }?.unit ?? "g" }
    static func nutrientParent(_ id: String) -> String? { NutritionNames.nutrients.first { $0.id == id }?.parent }

    static func lower(_ text: String) -> String { text.lowercased(with: locale) }

    /// "unidade", "copo": the measure's own name, else the kind's name in lower case.
    static func measureName(_ m: Measure) -> String { m.name ?? lower(measureKindName(m.kind)) }

    /// Kinds the list shows by name ("1 porção"); other default measures come already named.
    private static let kinds: Set<String> = ["serving", "unit", "slice", "piece", "small", "medium", "large"]

    static func defaultMeasureName(_ value: String) -> String { kinds.contains(value) ? lower(measureKindName(value)) : value }

    /// "12 nov" style short date of `createdAt`, as the web and the prototype.
    static func shortDate(_ iso: String) -> String {
        let parser = ISO8601DateFormatter()
        parser.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        guard let date = parser.date(from: iso) ?? ISO8601DateFormatter().date(from: iso) else { return iso }
        let f = DateFormatter()
        f.locale = locale
        f.timeZone = TimeZone(identifier: "UTC")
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
