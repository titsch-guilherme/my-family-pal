import Foundation
import MFPCommon
import MFPNavigation

// Words and numbers of the menu screens in the app language (RNF-I18N-001): meal and day names, the week range, servings,
// the macro bar and the service's warning codes (DEC-104), as the web-app's menu `format.ts` and the Android `MenuFormat`.
// The language follows the texts (`T.portuguese`), so tests can fix it.

enum MFmt {
    static var pt: Bool { T.portuguese }
    static var locale: Locale { Locale(identifier: pt ? "pt_BR" : "en_US") }

    private static func capital(_ s: String) -> String { s.prefix(1).uppercased(with: locale) + s.dropFirst() }
    static func lower(_ s: String) -> String { s.lowercased(with: locale) }

    /// Up to `digits` decimals, no trailing zeros ("1,75", "2").
    static func num(_ value: Double, _ digits: Int = 2) -> String {
        // Half goes up, as the web-app and the service; the default goes to the even neighbor (DIV-1166).
        value.formatted(.number.precision(.fractionLength(0...digits)).rounded(rule: .toNearestOrAwayFromZero).locale(locale))
    }

    static func kcal(_ value: Double) -> String { num(value.rounded(), 0) }
    static func pct(_ value: Double?) -> String { String(Int((value ?? 0).rounded())) }

    static func mealName(_ meal: Meal) -> String {
        switch meal {
        case .breakfast: T.nutritionBreakfast
        case .lunch: T.nutritionLunch
        case .afternoonSnack: T.nutritionAfternoonSnack
        case .dinner: T.nutritionDinner
        case .lateSnack: T.nutritionLateSnack
        }
    }

    /// Meal name inside a sentence ("o almoço").
    static func mealInText(_ meal: Meal) -> String { lower(mealName(meal)) }

    private static func formatted(_ day: MenuDay, _ pattern: String) -> String {
        let f = DateFormatter()
        f.locale = locale
        f.timeZone = TimeZone(identifier: "UTC")
        f.dateFormat = pattern
        return f.string(from: day.date)
    }

    private static func weekday(_ day: MenuDay, long: Bool) -> String {
        formatted(day, long ? "EEEE" : "EEE").replacingOccurrences(of: ".", with: "").replacingOccurrences(of: "-feira", with: "")
    }

    private static func month(_ day: MenuDay, long: Bool) -> String { lower(formatted(day, long ? "LLLL" : "LLL").replacingOccurrences(of: ".", with: "")) }

    /// "Seg 7" (day chip).
    static func dayChip(_ day: MenuDay) -> String { "\(capital(weekday(day, long: false))) \(day.day)" }

    /// "Sábado, 12" (day group, the adjust note and the repeat list).
    static func dayLong(_ day: MenuDay) -> String { T.menuDayGroup(capital(weekday(day, long: true)), String(day.day)) }

    /// "sábado, 12" (day inside a sentence): lower case in Portuguese, as written in English.
    static func dayInText(_ day: MenuDay) -> String { T.menuDayGroup(weekday(day, long: true), String(day.day)) }

    /// "Sábado".
    static func weekdayName(_ day: MenuDay) -> String { capital(weekday(day, long: true)) }

    /// "terça" (inside a sentence).
    static func weekdayInText(_ day: MenuDay) -> String { lower(weekday(day, long: true)) }

    /// "7 a 13 de dezembro" or "30 de novembro a 6 de dezembro".
    static func weekRange(_ weekStart: MenuDay) -> String {
        let end = weekStart.adding(days: 6)
        return weekStart.month == end.month
            ? T.menuRangeSameMonth(String(weekStart.day), String(end.day), month(end, long: true))
            : T.menuRangeTwoMonths(String(weekStart.day), month(weekStart, long: true), String(end.day), month(end, long: true))
    }

    /// "14 a 20 dez" or "30 nov a 6 dez" (sheet titles and snackbars).
    static func weekRangeShort(_ weekStart: MenuDay) -> String {
        let end = weekStart.adding(days: 6)
        return weekStart.month == end.month
            ? T.menuRangeShortSameMonth(String(weekStart.day), String(end.day), month(end, long: false))
            : T.menuRangeShortTwoMonths(String(weekStart.day), month(weekStart, long: false), String(end.day), month(end, long: false))
    }

    /// "Hoje", "Amanhã", "Ontem" or nil.
    static func relativeDay(_ day: MenuDay, today: MenuDay) -> String? {
        switch today.days(until: day) {
        case 0: T.nutritionToday
        case 1: T.nutritionTomorrow
        case -1: T.nutritionYesterday
        default: nil
        }
    }

    /// Amount of a flexible ingredient without its unit, as its field shows it: "46", or "1,6" in oz. Without the thousands
    /// separator, which the field would read back as a decimal ("1.250" as 1,25).
    static func ingredientQuantity(_ value: Double, liquid: Bool, units: UnitChoice = UnitsInUse.shared.units) -> String {
        let us = units.food == .us
        let shown = us ? UnitConversion.shown(value, liquid ? .floz : .oz) : value.rounded()
        return shown.formatted(.number.precision(.fractionLength(0...(us ? 1 : 0))).grouping(.never).locale(locale))
    }

    /// What was typed in the field, kept in g or mL.
    static func storedIngredient(_ typed: Double, liquid: Bool, units: UnitChoice = UnitsInUse.shared.units) -> Double {
        units.food == .us ? UnitConversion.toSi(typed, liquid ? .floz : .oz) : typed
    }

    /// "46 g", "1,6 oz".
    static func ingredientAmount(_ value: Double, liquid: Bool, units: UnitChoice = UnitsInUse.shared.units) -> String {
        let unit = units.food == .us ? (liquid ? T.nutritionUnitFlOz : T.nutritionUnitOz) : (liquid ? "mL" : "g")
        return "\(ingredientQuantity(value, liquid: liquid, units: units)) \(unit)"
    }

    /// "gramas", "mililitros", "onças".
    static func ingredientUnitName(liquid: Bool, units: UnitChoice = UnitsInUse.shared.units) -> String {
        if units.food == .us { return liquid ? T.nutritionFluidOunces : T.nutritionOunces }
        return lower(NutritionNames.universalMeasures.first { $0.id == (liquid ? "milliliter" : "gram") }?.name(pt) ?? (liquid ? "mL" : "g"))
    }

    /// RN-ALI-CARDAPIO-018: "Para você: 60 g de arroz branco cru", only what differs from the recipe, and every item of a meal
    /// that has them (RN-ALI-CARDAPIO-026 d); nil without any.
    static func ownAmounts(_ meal: MenuMeal, _ memberId: String) -> String? {
        let items = meal.items.compactMap { item -> String? in
            let quantity = item.quantity(of: memberId)
            return quantity > 0 ? ownItem(quantity, item) : nil
        }
        let ingredients = (meal.flexible + meal.items.flatMap(\.flexible)).compactMap { i -> String? in
            guard let mine = i.members.first(where: { $0.memberId == memberId }), mine.adjusted else { return nil }
            return amountOfFood(mine.amount, i, i.name)
        }
        let own = items + ingredients
        return own.isEmpty ? nil : T.menuOwnAmounts(listText(own))
    }

    /// "265 g de arroz integral", and only the number when it is counted in units ("1,75 ovo").
    private static func ownItem(_ quantity: Double, _ item: MenuItem) -> String {
        item.serving?.measureName == "unit" ? "\(amountNumber(quantity, ItemMeasure(item))) \(nameInText(item.name))" : amountOfFood(quantity, ItemMeasure(item), item.name)
    }

    /// The name inside a sentence; an acronym stays as it is.
    static func nameInText(_ name: String) -> String {
        name.prefix(2).filter(\.isUppercase).count == 2 ? name : name.prefix(1).lowercased(with: locale) + name.dropFirst()
    }

    /// The items by name: up to three, or two and how many are left (RN-ALI-CARDAPIO-026 d).
    static func plateName(_ names: [String]) -> String {
        let inside = names.enumerated().map { $0 > 0 && pt ? nameInText($1) : $1 }
        return inside.count > 3 ? T.menuPlateMore(inside[0], inside[1], String(inside.count - 2)) : listText(inside)
    }

    static func mealTitle(_ meal: MenuMeal) -> String { meal.items.isEmpty ? meal.recipeName : plateName(meal.items.map(\.name)) }

    // The amount of a flexible ingredient: in g or mL, or in the food's own measure when the recipe uses it (RN-ALI-CARDAPIO-017).
    // And the amount of an item of a meal, in the measure it was picked in.

    private static func inMeasure(_ value: Double, _ m: IngredientMeasure) -> Double { (value / m.baseAmount * 100).rounded() / 100 }

    /// "80 g", "1,6 oz", or "1,5 fatia".
    static func amountText(_ value: Double, _ i: some Measured) -> String { "\(amountNumber(value, i)) \(amountUnit(value, i))" }

    /// The same, only the number: "80", "1,5". Without the thousands separator, as its field reads it back.
    static func amountNumber(_ value: Double, _ i: some Measured) -> String {
        guard let m = i.measure else { return ingredientQuantity(value, liquid: i.liquid) }
        return inMeasure(value, m).formatted(.number.precision(.fractionLength(0...2)).grouping(.never).locale(locale))
    }

    /// The same, only the unit: "g", "fatia".
    static func amountUnit(_ value: Double, _ i: some Measured) -> String {
        if let m = i.measure { return MeasureText.label(m.measureName, quantity: inMeasure(value, m), pt: pt) }
        return UnitsInUse.shared.units.food == .us ? (i.liquid ? T.nutritionUnitFlOz : T.nutritionUnitOz) : (i.liquid ? "mL" : "g")
    }

    /// Spoken with the field: "gramas", "fatias".
    static func amountUnitName(_ i: some Measured) -> String {
        i.measure.map { MeasureText.label($0.measureName, quantity: 2, pt: pt) } ?? ingredientUnitName(liquid: i.liquid)
    }

    /// What was typed, in g or mL; nil when it cannot be read or is over what the service stores.
    static func typedAmount(_ text: String, _ i: some Measured) -> Double? {
        guard let typed = MenuRules.parseAmount(text, portuguese: pt) else { return nil }
        let stored = i.measure.map { typed * $0.baseAmount } ?? storedIngredient(typed, liquid: i.liquid)
        return stored <= i.amountMax ? (stored * 100).rounded() / 100 : nil
    }

    /// "80 g de arroz branco cru".
    private static func amountOfFood(_ value: Double, _ i: some Measured, _ name: String) -> String { T.menuAmountOfFood(amountText(value, i), nameInText(name)) }

    /// What a member eats of a dish being planned: "80 g de arroz", or "1,25 porção" without flexible ingredients.
    static func plannedAmount(_ meal: MenuMeal, _ memberId: String) -> String {
        flexibleAmounts(meal.flexible, memberId) ?? portionText(MenuRules.servingOf(meal, memberId))
    }

    /// The same of an item of the meal: "265 g", "1,75 concha".
    static func plannedItem(_ item: MenuItem, _ memberId: String) -> String {
        flexibleAmounts(item.flexible, memberId) ?? amountText(item.quantity(of: memberId), ItemMeasure(item))
    }

    private static func flexibleAmounts(_ ingredients: [FlexibleIngredient], _ memberId: String) -> String? {
        ingredients.isEmpty ? nil : listText(ingredients.map { i in amountOfFood(i.members.first { $0.memberId == memberId }?.amount ?? i.amountPerServing, i, i.name) })
    }

    /// "+72", "−120", with the sign always.
    static func signed(_ value: Double) -> String { "\(value > 0 ? "+" : "−")\(kcal(abs(value)))" }

    /// "380 kcal · P 29 g · C 43 g · G 11 g".
    static func macrosLine(_ m: Macros) -> String { T.menuPlanMacrosLine(kcal(m.kcal), kcal(m.proteinG), kcal(m.carbsG), kcal(m.fatG)) }

    /// "1,25 porção".
    static func portionText(_ servings: Double) -> String { "\(servingText(servings)) \(servingUnit(servings))" }

    /// What to know before copying a meal: "Não combina com a dieta de Marina. Contém leite: Guilherme."; nil without anything to say.
    static func restrictionNotice(_ warnings: [String], _ members: [Member], _ restrictions: [MemberRestrictions]) -> String? {
        let codes = warnings.filter { $0.hasPrefix("diet:") } + warnings.filter { !$0.hasPrefix("diet:") }
        let notices = codes.map { code -> String in
            let parts = code.split(separator: ":", maxSplits: 1).map(String.init)
            let id = parts.count == 2 ? parts[1] : "", diet = parts.first == "diet"
            let who = members.filter { m in restrictions.contains { $0.memberId == m.memberId && (diet ? $0.diet == id : $0.excludedAllergens.contains(id)) } }
            // The restrictions may still be loading: the code alone already says what the dish has.
            guard !who.isEmpty else { return "\(restrictionCodeName(code))." }
            let names = listText(who.map(\.displayName))
            return diet ? T.menuPlanDietOf(names) : T.menuPlanContainsFor(allergenName(id), names)
        }
        return notices.isEmpty ? nil : notices.joined(separator: " ")
    }

    static func servingText(_ servings: Double) -> String { num(servings) }
    /// Portuguese takes the plural from 2 on ("1,5 porção"); English, for anything but 1 (DIV-215, as the web-app).
    static func servingUnit(_ servings: Double) -> String { (pt ? servings < 2 : servings == 1) ? T.nutritionServing : T.nutritionServings }

    /// Share of the calories of protein, carbs and fat (the meal card's bar).
    struct Shares: Equatable { let protein: Int, carbs: Int, fat: Int }

    static func macroShares(_ m: Macros) -> Shares {
        let p = m.proteinG * 4, c = m.carbsG * 4, f = m.fatG * 9
        let total = p + c + f > 0 ? p + c + f : 1
        let pp = Int((p / total * 100).rounded()), cp = Int((c / total * 100).rounded())
        return Shares(protein: pp, carbs: cp, fat: max(0, 100 - pp - cp))
    }

    static func macroName(_ macro: String) -> String {
        let name: String = switch macro {
        case "protein": T.nutritionProtein
        case "carbs": T.nutritionCarbs
        case "fat": T.nutritionFat
        default: T.nutritionCalories
        }
        return lower(name)
    }

    /// "234 kcal por porção", or "1 xícara por porção · 90 kcal" of a food (RF-ALI-ALIMENTO-019).
    static func perServing(_ meal: MenuMeal) -> String {
        guard let s = meal.serving, meal.items.count < 2 else { return T.nutritionKcalPerServing(kcal(meal.perServing.kcal)) }
        return T.menuFoodPerServing(foodPortion(s), kcal(meal.perServing.kcal))
    }

    /// One serving of a food: "1 xícara", "2 fatias", "100 g", or "3,5 oz" in the units of the preferences.
    static func foodPortion(_ s: FoodServing, units: UnitChoice = UnitsInUse.shared.units) -> String {
        if s.measureName == "gram" || s.measureName == "milliliter" {
            let liquid = s.measureName == "milliliter"
            if units.food == .us { return "\(num(UnitConversion.shown(s.quantity, liquid ? .floz : .oz))) \(liquid ? T.nutritionUnitFlOz : T.nutritionUnitOz)" }
            return "\(num(s.quantity)) \(liquid ? "mL" : "g")"
        }
        return "\(num(s.quantity)) \(MeasureText.label(s.measureName, quantity: s.quantity, pt: pt))"
    }

    static func allergenName(_ id: String) -> String { lower(NutritionNames.allergens.nameOf(id, pt)) }
    static func dietName(_ id: String) -> String { lower(NutritionNames.diets.nameOf(id, pt)) }
    static func restrictionName(_ id: String) -> String { lower(NutritionNames.restrictions.first { $0.id == id }?.name(pt) ?? id) }

    /// The restriction of the member that excludes the allergen ("lactose-intolerance").
    static func restrictionFor(_ allergen: String, _ restrictions: [String]) -> String? {
        restrictions.first { id in NutritionNames.restrictions.first { $0.id == id }?.allergens.contains(allergen) == true }
    }

    /// "alergia a amendoim", "dieta vegetariana" of `restrictions:allergen:x,diet:y`.
    static func restrictionCodeName(_ code: String) -> String {
        let parts = code.split(separator: ":", maxSplits: 1).map(String.init)
        guard parts.count == 2 else { return code }
        switch parts[0] {
        case "allergen": return allergenName(parts[1])
        case "diet": return dietName(parts[1])
        default: return code
        }
    }

    static func memberName(_ ctx: MenuContext, _ memberId: String, me: String) -> String {
        memberId == me ? T.nutritionYou : ctx.name(memberId)
    }

    /// "Esta semana", "Próxima semana", "Semana passada" or "Semana de 21 a 27 dez".
    static func weekTitle(_ weekStart: MenuDay, today: MenuDay) -> String {
        switch MenuRules.weekPosition(weekStart, today: today) {
        case .current: T.menuThisWeek
        case .next: T.menuNextWeek
        case .past: T.menuPastWeek
        default: T.menuWeekOf(weekRangeShort(weekStart))
        }
    }

    static func statusName(_ status: MenuStatus) -> String { lower(status == .approved ? T.menuStatusApproved : T.menuStatusDraft) }

    /// "7 a 13 de dezembro · aprovado", or the range alone when the week has no menu.
    static func weekLine(_ weekStart: MenuDay, menu: WeeklyMenu?) -> String {
        guard let menu else { return weekRange(weekStart) }
        return T.menuWeekLine(weekRange(weekStart), statusName(menu.status))
    }
}

/// How an amount is measured: g or mL, or a measure of the food's own.
protocol Measured {
    var liquid: Bool { get }
    var measure: IngredientMeasure? { get }
    /// The most the service stores.
    var amountMax: Double { get }
}
extension FlexibleIngredient: Measured { var amountMax: Double { MenuRules.amountMax } }

/// Grams and millilitres as an ingredient, and any other in the item's own measure ("1,75 concha", "1 porção").
struct ItemMeasure: Measured {
    let liquid: Bool, measure: IngredientMeasure?
    let amountMax = MenuRules.itemQuantityMax
    init(_ item: MenuItem) {
        liquid = item.serving?.measureId == "milliliter"
        measure = liquid || item.serving?.measureId == "gram" ? nil : IngredientMeasure(measureId: item.serving?.measureId ?? "serving", measureName: item.serving?.measureName ?? "serving", baseAmount: 1)
    }
}

/// One banner per kind of warning, the coverage ones grouped by member and macro (prototype Cardapio, `avisos`).
/// `codes` are the service's codes the banner stands for, closed together (RN-ALI-CARDAPIO-015).
struct WarningView: Equatable, Identifiable {
    let id: String, title: String, body: String
    var targetOf: String? = nil
    var recipes = false
    var setTargets = false
    var generate = false
    var codes: [String] = []
}

/// The banners in the order of RN-ALI-CARDAPIO-015: nobody has a target, target changed after the draft, empty meal, target not met (by day and member),
/// few recipes for the restrictions, few recipes to vary. Codes the app does not know are left out, and so are
/// the ones about someone who left the family, whose name is no longer known (DIV-2121). A target changed after
/// the draft was generated asks for a new one; a dependent sees only the notice of their own target (RN-ALI-MACRO-009).
func warningViews(_ codes: [String], context: MenuContext) -> [WarningView] {
    let warnings = codes.compactMap { code in MenuRules.parseWarning(code).map { (code: code, warning: $0) } }
        .filter { context.canEdit || $0.warning == .targetsChanged(memberId: context.memberId) }
        .filter { w in w.warning.memberId.map { id in context.members.contains { $0.memberId == id } } ?? true }
    var out: [WarningView] = []
    let noTargets = warnings.filter { $0.warning == .noTargets }
    if !noTargets.isEmpty {
        out.append(WarningView(id: "no-targets", title: T.menuNoTargetsTitle, body: T.menuNoTargetsBody, setTargets: true, codes: noTargets.map(\.code)))
    }
    for w in warnings {
        if case .targetsChanged(let memberId) = w.warning {
            out.append(WarningView(id: "targets-changed:\(memberId)", title: T.menuTargetChangedTitle(context.name(memberId)), body: T.menuTargetChangedBody,
                                   generate: context.canEdit, codes: [w.code]))
        }
    }
    let empty = warnings.compactMap { w -> (code: String, date: MenuDay, meal: Meal)? in
        if case let .emptyMeal(date, meal) = w.warning { (w.code, date, meal) } else { nil }
    }.sorted { $0.date != $1.date ? $0.date < $1.date : $0.meal < $1.meal }
    if let first = empty.first {
        let meal = MFmt.mealInText(first.meal), day = MFmt.weekdayInText(first.date)
        out.append(WarningView(id: "empty-meals", title: empty.count == 1 ? T.menuEmptyMealTitle : T.menuEmptyMealsTitle,
                               body: empty.count == 1 ? T.menuEmptyMealBody(day, meal) : T.menuEmptyMealsBody(String(empty.count), meal, day),
                               codes: empty.map(\.code)))
    }
    for w in warnings {
        if case .noRecipes(let meal) = w.warning {
            out.append(WarningView(id: "no-recipes:\(meal.rawValue)", title: T.menuFewCompatibleRecipes, body: T.menuNoRecipesForMeal(MFmt.mealInText(meal)),
                                   recipes: true, codes: [w.code]))
        }
    }
    typealias Low = (code: String, memberId: String, date: MenuDay, macro: String, percent: Double)
    let position = { (id: String) in context.members.firstIndex { $0.memberId == id } ?? Int.max }
    let all: [Low] = warnings.compactMap { w in
        if case let .low(memberId, date, macro, percent) = w.warning { (w.code, memberId, date, macro, percent) } else { nil }
    }.sorted { $0.date != $1.date ? $0.date < $1.date : position($0.memberId) < position($1.memberId) }
    var lows: [(key: String, items: [Low])] = []
    for l in all {
        let key = "\(l.memberId):\(l.macro)"
        if let i = lows.firstIndex(where: { $0.key == key }) { lows[i].items.append(l) } else { lows.append((key, [l])) }
    }
    for (key, list) in lows {
        let first = list[0]
        let name = context.name(first.memberId)
        let macro = MFmt.macroName(first.macro)
        let body = [T.menuTargetNotMetBody(macro, name, String(Int(first.percent.rounded())), MFmt.dayLong(first.date)),
                    list.count > 1 ? T.menuMoreDaysNotMet(String(list.count - 1)) : nil,
                    T.menuTargetNotMetHint].compactMap { $0 }.joined(separator: " ")
        out.append(WarningView(id: "coverage:\(key)", title: T.menuTargetNotMetTitle(macro, name), body: body,
                               targetOf: first.memberId != context.memberId ? first.memberId : nil, recipes: true, codes: list.map(\.code)))
    }
    for w in warnings {
        if case .restrictions(let c) = w.warning {
            out.append(WarningView(id: "restrictions", title: T.menuFewCompatibleRecipes,
                                   body: T.menuRestrictionsLimited(c.map(MFmt.restrictionCodeName).joined(separator: ", ")), recipes: true, codes: [w.code]))
            break
        }
    }
    let repeated = warnings.filter { $0.warning == .repeatedRecipes }
    if !repeated.isEmpty {
        out.append(WarningView(id: "repeated", title: T.menuFewCompatibleRecipes, body: T.menuRepeatedRecipes, recipes: true, codes: repeated.map(\.code)))
    }
    return out
}
