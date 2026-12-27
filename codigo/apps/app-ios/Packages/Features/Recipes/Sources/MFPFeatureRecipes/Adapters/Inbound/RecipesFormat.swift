import Foundation
import MFPCommon

// Numbers, units and reference names of the recipe screens in the app language (RNF-I18N-001), as the web-app's recipes
// `format.ts` and the Android `RecipesFormat`. The language follows the texts (`T.portuguese`), so tests can fix it.

enum RFmt {
    static var pt: Bool { T.portuguese }
    static var locale: Locale { Locale(identifier: pt ? "pt_BR" : "en_US") }

    /// Up to `digits` decimals, no trailing zeros ("2,5", "28").
    static func num(_ value: Double, _ digits: Int = 1) -> String {
        // Half goes up, as the web-app and the service; the default goes to the even neighbor (DIV-1166).
        value.formatted(.number.precision(.fractionLength(0...digits)).rounded(rule: .toNearestOrAwayFromZero).locale(locale))
    }

    /// A number the app writes in a field, without the thousands separator: the field reads "1.500" as one and a half.
    static func typed(_ value: Double) -> String {
        value.formatted(.number.precision(.fractionLength(0...2)).rounded(rule: .toNearestOrAwayFromZero).grouping(.never).locale(locale))
    }

    static func kcal(_ value: Double) -> String { num(value, 0) }
    static func grams(_ value: Double) -> String { num(value, abs(value) < 1 && value != 0 ? 1 : 0) }
    static func percent(_ value: Int) -> String { (Double(value) / 100).formatted(.percent.precision(.fractionLength(0)).locale(locale)) }
    static func lower(_ text: String) -> String { text.lowercased(with: locale) }
    static func unit(_ liquid: Bool) -> String { liquid ? "mL" : "g" }

    static func allergenName(_ id: String) -> String { NutritionNames.allergens.nameOf(id, pt) }
    static func restrictionName(_ id: String) -> String { NutritionNames.restrictions.first { $0.id == id }?.name(pt) ?? id }
    static func nutrientName(_ id: String) -> String { NutritionNames.nutrients.first { $0.id == id }?.name(pt) ?? id }
    static func nutrientUnit(_ id: String) -> String { NutritionNames.nutrients.first { $0.id == id }?.unit ?? "g" }
    static func nutrientParent(_ id: String) -> String? { NutritionNames.nutrients.first { $0.id == id }?.parent }
    static var nutrientOrder: [String] { NutritionNames.nutrients.map(\.id) }

    /// The member's restriction that excludes the allergen ("intolerância à lactose").
    static func restrictionFor(_ allergen: String, _ restrictions: [String]) -> String? {
        restrictions.first { id in NutritionNames.restrictions.first { $0.id == id }?.allergens.contains(allergen) == true }
    }

    static func groupName(_ g: MealGroup) -> String {
        switch g {
        case .breakfast: T.nutritionBreakfast
        case .lunchAndDinner: T.recipesLunchAndDinner
        case .snacks: T.recipesSnacks
        }
    }

    /// Names joined as a sentence ("Almoço e jantar e Lanches", as the web's Intl.ListFormat).
    static func joinNames(_ names: [String]) -> String {
        let and = pt ? " e " : " and "
        switch names.count {
        case 0: return ""
        case 1: return names[0]
        default: return names.dropLast().joined(separator: ", ") + and + names.last!
        }
    }

    static func mealsText(_ meals: [Meal]) -> String { joinNames(RecipeRules.groupsOfMeals(meals).map(groupName)) }

    /// "40 min", "3 h", "1 h 30 min".
    static func prepText(_ minutes: Int) -> String {
        if minutes < 60 { return T.recipesMinutes(String(minutes)) }
        let h = minutes / 60, m = minutes % 60
        return m == 0 ? T.recipesHours(String(h)) : T.recipesHoursMinutes(String(h), String(m))
    }

    private static func plural(_ name: String) -> String {
        guard pt else { return name.hasSuffix("s") ? name : name + "s" }
        if let last = name.lowercased().last {
            if "aeiouáéíóú".contains(last) { return name + "s" }
            if "rsz".contains(last) { return name + "es" }
        }
        return name
    }

    /// Name of a measure in a line: "g", "mL", "xícara", "colheres de sopa"; universal ones by their catalog name.
    static func measureLabel(_ measureName: String?, quantity: Double) -> String {
        guard let measureName, !measureName.isEmpty else { return "" }
        let universal = NutritionNames.universalMeasures.first { $0.id == measureName }
        if universal?.id == "gram" { return "g" }
        if universal?.id == "milliliter" { return "mL" }
        let kind = NutritionNames.measureKinds.first { $0.id == measureName }
        let name = universal.map { lower($0.name(pt)) } ?? kind.map { lower($0.name(pt)) } ?? measureName
        if quantity < 2 { return name }
        // "colher de sopa" -> "colheres de sopa": the first word takes the plural.
        var words = name.split(separator: " ").map(String.init)
        words[0] = plural(words[0])
        return words.joined(separator: " ")
    }

    /// "500 g", "1 xícara · 185 g".
    static func ingredientMeta(_ i: RecipeIngredient) -> String {
        let unit = measureLabel(i.measureName, quantity: i.quantity)
        let main = "\(num(i.quantity, 2)) \(unit)".trimmingCharacters(in: .whitespaces)
        guard unit != "g", unit != "mL", let base = i.baseAmount else { return main }
        return "\(main) · \(num(base, 1)) \(self.unit(i.liquid))"
    }

    /// "mililitros", "xícara (240 mL)", "garrafa (200 mL)".
    static func measureOption(_ m: Measure, liquid: Bool) -> String {
        let universal = NutritionNames.universalMeasures.first { $0.id == m.measureId }
        if let universal, m.measureId == "gram" || m.measureId == "milliliter" { return lower(universal.name(pt)) }
        let name = universal.map { lower($0.name(pt)) } ?? m.name ?? lower(NutritionNames.measureKinds.nameOf(m.kind, pt))
        return "\(name) (\(num(m.baseAmount, 2)) \(unit(liquid)))"
    }

    /// Measures of a food for an ingredient: grams or milliliters, its own, then the other universal ones of its unit
    /// (RF-ALI-RECEITA-008 C02: a solid has no spoon).
    static func ingredientMeasures(_ food: FoodDetail) -> [Measure] {
        let universal = NutritionNames.universalMeasures.filter { $0.volume == food.liquid }.map { Measure($0.id, kind: "custom", name: $0.id, baseAmount: $0.baseAmount) }
        let base = universal.filter { $0.measureId == "gram" || $0.measureId == "milliliter" }
        return base + food.measures + universal.filter { !base.contains($0) }
    }

    private static func longMonth(_ date: Date) -> String {
        let f = DateFormatter()
        f.locale = locale
        f.timeZone = TimeZone(identifier: "UTC")
        f.dateFormat = "LLLL"
        return f.string(from: date)
    }

    /// "7 a 13 de dezembro", or "30 de novembro a 6 de dezembro" (as the prototype); several weeks joined as a list.
    static func weeksText(_ weekStarts: [String]) -> String {
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = TimeZone(identifier: "UTC")!
        let parser = DateFormatter()
        parser.calendar = cal
        parser.timeZone = cal.timeZone
        parser.locale = Locale(identifier: "en_US_POSIX")
        parser.dateFormat = "yyyy-MM-dd"
        return joinNames(weekStarts.compactMap { parser.date(from: $0) }.map { start in
            let end = cal.date(byAdding: .day, value: 6, to: start)!
            let s = cal.component(.day, from: start), e = cal.component(.day, from: end)
            return cal.component(.month, from: start) == cal.component(.month, from: end)
                ? T.menuRangeSameMonth(String(s), String(e), longMonth(end))
                : T.menuRangeTwoMonths(String(s), longMonth(start), String(e), longMonth(end))
        })
    }
}
