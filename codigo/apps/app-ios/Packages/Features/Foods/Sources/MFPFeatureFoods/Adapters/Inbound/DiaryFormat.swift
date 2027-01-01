import Foundation
import MFPCommon
import MFPDesignSystem

// Words and numbers of the diary screens in the app language, as the web-app's `diary-format.ts` and the Android
// `DiaryFormat`: meal names, the day title, an entry's line, the restriction warnings (the service sends codes) and the
// summary values (RN-ALI-DIARIO-003).

enum DiaryFmt {
    /// "você" or the member who logged the entry; none when they left the family (DIV-2121).
    @MainActor static func who(_ day: DiaryModel.Day, _ entry: DiaryEntry) -> String? {
        entry.recordedBy == day.context.memberId ? T.diaryYouLower : day.context.authorName(entry.recordedBy)
    }

    /// The line of an entry in the day: in someone else's diary, or in the person's own, what another adult logged says
    /// who (prototype Diario, `lia`; RN-ALI-DIARIO-008).
    @MainActor static func dayMeta(_ day: DiaryModel.Day, _ entry: DiaryEntry) -> String {
        let other = entry.recordedBy != day.context.memberId && entry.recordedBy != day.memberId
        let author = other ? day.context.authorName(entry.recordedBy).map(T.diaryMemberLogged) : nil
        return [entryMeta(entry), author ?? ""].filter { !$0.isEmpty }.joined(separator: " · ")
    }

    /// "Café da manhã · registrado por você às 7:42", or the meal and the time without the author.
    static func entryLine(_ entry: DiaryEntry, who: String?) -> String {
        let time = timeOf(entry.recordedAt)
        let place = entry.fromMenu ? "\(mealName(entry.meal)) · \(T.diaryFromMenu)" : mealName(entry.meal)
        return who.map { T.diaryEntryLoggedBy(place, $0, time) } ?? "\(place) · \(time)"
    }

    static func mealName(_ meal: Meal) -> String {
        switch meal {
        case .breakfast: T.nutritionBreakfast
        case .lunch: T.nutritionLunch
        case .afternoonSnack: T.nutritionAfternoonSnack
        case .dinner: T.nutritionDinner
        case .lateSnack: T.nutritionLateSnack
        }
    }

    /// Whole kilocalories with the thousands separator ("1.247").
    static func kcal(_ value: Double) -> String { Fmt.num(value.rounded(), 0) }

    private static func capitalize(_ text: String) -> String { text.prefix(1).uppercased(with: Fmt.locale) + text.dropFirst() }

    private static func format(_ day: DiaryDay, _ pattern: String) -> String {
        let f = DateFormatter()
        f.locale = Fmt.locale
        f.timeZone = TimeZone(identifier: "UTC")
        f.dateFormat = pattern
        return f.string(from: day.date)
    }

    /// "Hoje", "Ontem", "Amanhã" or the weekday ("Quinta"), and the long date under it ("sábado, 12 de dezembro").
    static func dayTitle(_ date: DiaryDay, today: DiaryDay) -> (String, String) {
        let long = format(date, Fmt.pt ? "EEEE, d 'de' MMMM" : "EEEE, MMMM d")
        let named: String? = switch today.days(until: date) {
        case 0: T.nutritionToday
        case -1: T.nutritionYesterday
        case 1: T.nutritionTomorrow
        default: nil
        }
        return (named ?? capitalize(format(date, "EEEE")), long)
    }

    /// "Segunda, 14", a day of the menu.
    static func menuDay(_ date: DiaryDay) -> String {
        T.menuDayGroup(capitalize(format(date, "EEEE").replacingOccurrences(of: "-feira", with: "")), String(date.day))
    }

    /// "almoço", inside a sentence.
    static func mealInText(_ meal: Meal) -> String { Fmt.lower(mealName(meal)) }

    /// "A receita é de café da manhã: a categoria não combina com o jantar", one of the reasons of a warning (RN-ALI-CARDAPIO-009).
    static func otherMeal(_ meals: [Meal], _ meal: Meal) -> String {
        let text = T.menuIncompatibleMeal(Fmt.joinNames(meals.map(mealInText)), mealInText(meal))
        return text.hasSuffix(".") ? String(text.dropLast()) : text
    }

    /// "Ontem" or "Quinta, 10 dez" (copy sources).
    static func shortDay(_ date: DiaryDay, today: DiaryDay) -> String {
        let (title, _) = dayTitle(date, today: today)
        if title == T.nutritionYesterday || title == T.nutritionToday { return title }
        let text = format(date, Fmt.pt ? "EEEE, d MMM" : "EEEE, MMM d").replacingOccurrences(of: ".", with: "").replacingOccurrences(of: "-feira", with: "")
        return capitalize(text)
    }

    /// "7:42" in pt-BR, "7:42 AM" in en-US.
    static func clock(hour: Int, minute: Int) -> String {
        if Fmt.pt { return String(format: "%d:%02d", hour, minute) }
        return String(format: "%d:%02d %@", hour % 12 == 0 ? 12 : hour % 12, minute, hour < 12 ? "AM" : "PM")
    }

    /// Hour of a record on the clock of who reads it ("7:42"): the service writes it in UTC (DIV-1177, as the web-app).
    static func timeOf(_ iso: String, timeZone: TimeZone = .current) -> String {
        guard let date = try? Date(iso, strategy: Date.ISO8601FormatStyle(includingFractionalSeconds: iso.contains("."))) else { return iso }
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = timeZone
        return clock(hour: cal.component(.hour, from: date), minute: cal.component(.minute, from: date))
    }

    static func isPlural(_ quantity: Double) -> Bool { MeasureText.isPlural(quantity, pt: Fmt.pt) }

    /// Name of the measure of an entry: the custom name, a kind ("fatia") or a universal one ("g", "xícara").
    static func measureLabel(_ measureName: String?, _ quantity: Double?) -> String {
        guard let measureName, !measureName.isEmpty else { return "" }
        if measureName == "serving" { return quantity.map(isPlural) ?? false ? Fmt.lower(T.nutritionServings) : T.nutritionServing }
        if let plain = FoodUnits.plainBase(measureName) { return FoodUnits.label(plain) }
        return MeasureText.label(measureName, quantity: quantity ?? 1, pt: Fmt.pt)
    }

    /// RF-ALI-DIARIO-006 (DEC-2363): "Comi o planejado" only while the meal has no record at all; it is back when the last one
    /// is removed.
    static func offered(_ day: DiaryModel.Day, _ diary: FoodDiary, _ meal: Meal) -> PlannedMeal? {
        guard !day.future, day.canLog, diary.entries(of: meal).isEmpty else { return nil }
        return diary.plannedMeals.first { $0.meal == meal }
    }

    /// "2 fatias · 100 g", "1 porção · do cardápio", "80 g"; nothing for quick calories.
    static func entryMeta(_ e: DiaryEntry) -> String {
        if e.kind == .quick { return "" }
        let q = e.quantity ?? 1
        // An amount in grams or millilitres shows in the unit of the preferences ("80 g", "2,8 oz"; RN-ALI-ALIMENTO-011).
        let plain = FoodUnits.plainBase(e.measureName)
        var parts = [quantityText(q, e.measureName)]
        if e.fromMenu {
            parts.append(T.diaryFromMenu)
        } else if let base = e.baseAmount, plain == nil {
            parts.append(FoodUnits.baseAmountText(base, Fmt.unit(e.liquid)))
        }
        return parts.joined(separator: " · ")
    }

    /// "2 fatias", "80 g" or "2,8 oz": a quantity in its measure, grams and millilitres in the unit of the preferences.
    static func quantityText(_ q: Double, _ measureName: String?) -> String {
        if let plain = FoodUnits.plainBase(measureName) { return Fmt.amount(q, plain) }
        return "\(Fmt.num(q, 2)) \(measureLabel(measureName, q))".trimmingCharacters(in: .whitespaces)
    }

    /// Restriction warning of an entry, in words (codes `allergen:<id>` and `diet:<id>` from the service).
    static func warningText(_ code: String, member: String) -> String {
        let parts = code.split(separator: ":", maxSplits: 1).map(String.init)
        let id = parts.count > 1 ? parts[1] : ""
        switch parts.first {
        case "allergen": return T.diaryAllergyWarning(Fmt.lower(Fmt.allergenName(id)), member)
        case "diet": return T.diaryDietWarning(Fmt.lower(Fmt.dietName(id)), member)
        default: return code
        }
    }

    /// Banner of a warned entry: "Paçoca: Contém amendoim, que está nas alergias de Lia. O aviso apareceu ao registrar…".
    static func warningNote(_ entryName: String, code: String, member: String) -> String {
        if code.hasPrefix("allergen:") {
            return T.diaryAllergyNote(entryName, Fmt.lower(Fmt.allergenName(String(code.dropFirst("allergen:".count)))), member)
        }
        return "\(entryName): \(warningText(code, member: member))."
    }

    /// "1,25 porção" of the menu strip and the Snackbar.
    /// A food of the menu shows its servings in its default measure: "2 xícaras", "150 g" (RF-ALI-ALIMENTO-019).
    static func plannedPortion(_ portion: Double, _ serving: FoodServing? = nil) -> String {
        quantityText(FoodRules.round2(portion * (serving?.quantity ?? 1)), serving?.measureName ?? "serving")
    }

    /// The dish of a planned meal; of one with several items, up to three names, or two and how many are left (RN-ALI-CARDAPIO-026 d).
    static func plannedName(_ p: PlannedMeal) -> String {
        guard let items = p.items else { return p.recipeName }
        let names = items.enumerated().map { i, item in
            // Inside a sentence; an acronym stays as it is.
            i == 0 || !Fmt.pt || item.name.prefix(2).filter(\.isUppercase).count == 2 ? item.name : Fmt.lower(String(item.name.prefix(1))) + item.name.dropFirst()
        }
        return names.count > 3 ? T.menuPlateMore(names[0], names[1], String(names.count - 2)) : Fmt.joinNames(names)
    }

    /// The measure of a planned item: "porção", "xícara" or "porção (150 g)".
    static func plannedUnit(_ serving: FoodServing?) -> String {
        guard let serving else { return T.nutritionServing }
        return serving.quantity == 1 && FoodUnits.plainBase(serving.measureName) == nil
            ? measureLabel(serving.measureName, 1) : "\(T.nutritionServing) (\(plannedPortion(1, serving)))"
    }

    /// "1,5 porções · Planejado" of a planned meal on a future day.
    static func plannedMeta(_ portion: Double, _ serving: FoodServing? = nil) -> String { "\(plannedPortion(portion, serving)) · \(T.diaryPlanned)" }

    struct SummaryNumbers: Equatable { let target: Double?, consumed: Double, remaining: Double?, over: Bool }

    static func summaryNumbers(_ targets: Targets?, _ totals: Macros) -> SummaryNumbers {
        let target = targets?.effectiveKcal
        let consumed = totals.kcal.rounded()
        let remaining = target.map { $0 - consumed }
        return SummaryNumbers(target: target, consumed: consumed, remaining: remaining, over: (remaining ?? 0) < 0)
    }

    struct MacroLine: Equatable {
        let kind: MfpMacroBar.Kind, label: String, consumed: Double, target: Double
        var percent: Int { target > 0 ? Int((consumed / target * 100).rounded()) : 0 }
    }

    /// One line per macro the target defines (RN-ALI-MACRO-002: a partial target shows only its macros).
    static func hasTarget(_ targets: Targets?) -> Bool {
        targets.map { $0.effectiveKcal != nil || $0.carbsG != nil || $0.proteinG != nil || $0.fatG != nil } ?? false
    }

    static func macroLines(_ targets: Targets?, _ totals: Macros) -> [MacroLine] {
        guard let t = targets else { return [] }
        return [
            t.carbsG.map { MacroLine(kind: .carbs, label: T.nutritionCarbs, consumed: totals.carbsG, target: $0) },
            t.proteinG.map { MacroLine(kind: .protein, label: T.nutritionProtein, consumed: totals.proteinG, target: $0) },
            t.fatG.map { MacroLine(kind: .fat, label: T.nutritionFat, consumed: totals.fatG, target: $0) },
        ].compactMap { $0 }
    }

    /// Units a food is recorded in: its own measures, then the universal ones of its unit (grams or milliliters first).
    static func recordableMeasures(_ food: FoodDetail) -> [Measure] {
        food.measures + NutritionNames.universalMeasures.filter { $0.volume == food.liquid }.map { Measure($0.id, kind: "custom", name: $0.id, baseAmount: $0.baseAmount) }
    }

    /// "pote (170 g)", "gramas".
    static func measureOption(_ m: Measure, liquid: Bool) -> String {
        if let plain = FoodUnits.plainBase(m.measureId) {
            return FoodUnits.plainMeasureName(plain, metricName: Fmt.lower(NutritionNames.universalMeasures.first { $0.id == m.measureId }?.name(Fmt.pt) ?? m.measureId))
        }
        return "\(measureLabel(m.name ?? m.kind, 1)) (\(Fmt.amount(m.baseAmount, Fmt.unit(liquid))))"
    }

    /// "Receita da família · rende 4 porções · contém leite: …" of a recipe with a restriction of the member (ALI-P-74).
    static func recipeSubtitle(servings: Int, _ allergen: String, _ restriction: String, _ member: String) -> String {
        servings == 1 ? T.addFoodRecipeSubtitleOne(allergen, restriction, member) : T.addFoodRecipeSubtitle(String(servings), allergen, restriction, member)
    }

    /// A quantity typed with comma or point ("1.500" is 1500 in Portuguese), above 0 and up to the most of an ingredient, with two decimals at most; else nil.
    /// `FoodUnits.storedQuantity` has the last word: the diary takes less.
    static func parseQuantity(_ text: String) -> Double? {
        guard let n = Double(TypedNumber.normalized(text, portuguese: Fmt.pt)), n > 0, n <= FoodUnits.maxQuantity else { return nil }
        return (n * 100).rounded() / 100
    }
}

// MARK: - Ingredients of a dish (RF-ALI-DIARIO-018, -019)

extension DiaryFmt {
    private static func base(_ i: DishIngredient) -> String { Fmt.unit(i.liquid) }
    private static func inMeasure(_ value: Double, _ m: IngredientMeasure) -> Double { FoodRules.round2(value / m.baseAmount) }

    static func lowerFirst(_ text: String) -> String { text.prefix(1).lowercased(with: Fmt.locale) + text.dropFirst() }

    /// The number of an amount, as its field shows it: "80", "1,5". Whole grams, as the recipe writes them; one decimal in a
    /// pinch ("1,5 g") and in ounces.
    static func ingredientNumber(_ value: Double, _ of: DishIngredient) -> String {
        let shown = of.measure.map { inMeasure(value, $0) } ?? FoodUnits.shown(value, base(of))
        let digits = of.measure != nil ? 2 : FoodUnits.us || value < 10 ? 1 : 0
        return shown.formatted(.number.precision(.fractionLength(0...digits)).rounded(rule: .toNearestOrAwayFromZero).grouping(.never).locale(Fmt.locale))
    }

    /// The unit of an amount: "g", "fatias".
    static func ingredientUnit(_ value: Double, _ of: DishIngredient) -> String {
        of.measure.map { measureLabel($0.measureName, inMeasure(value, $0)) } ?? FoodUnits.label(base(of))
    }

    /// "80 g", "1,6 oz", or "2 fatias" when the recipe uses the food's own measure.
    static func ingredientText(_ value: Double, _ of: DishIngredient) -> String { "\(ingredientNumber(value, of)) \(ingredientUnit(value, of))" }

    /// Spoken with the field: "gramas", "fatias".
    static func ingredientUnitName(_ of: DishIngredient) -> String {
        if let m = of.measure { return measureLabel(m.measureName, 2) }
        let plain = of.liquid ? "milliliter" : "gram"
        return FoodUnits.plainMeasureName(base(of), metricName: Fmt.lower(NutritionNames.universalMeasures.first { $0.id == plain }?.name(Fmt.pt) ?? plain))
    }

    /// What was typed, in g or mL; nil when it cannot be read.
    static func typedIngredient(_ text: String, _ of: DishIngredient) -> Double? {
        guard let n = Double(TypedNumber.normalized(text, portuguese: Fmt.pt)), n.isFinite, n >= 0 else { return nil }
        let kept = of.measure.map { FoodRules.round2(n * $0.baseAmount) } ?? FoodUnits.stored(n, base(of))
        return kept <= FoodUnits.maxQuantity ? kept : nil
    }

    /// 0 to 3 times the recipe, by 5 g or mL, or by a quarter of the food's own measure (RN-ALI-DIARIO-022).
    static func ingredientBar(_ i: DishIngredient) -> MfpSliderScale {
        let step = i.measure.map { $0.baseAmount / 4 } ?? 5
        return MfpSliderScale(min: 0, max: max(1, (i.recipeAmount * 3 / step - 1e-6).rounded(.up)) * step, step: step, mark: FoodRules.round2(i.recipeAmount))
    }

    /// The ingredients under a dish of the diary (RF-ALI-DIARIO-018); nil in an entry from before the list.
    static func entryIngredients(_ entry: DiaryEntry) -> MfpMealLogIngredients? {
        guard let all = entry.ingredients else { return nil }
        let (list, shown) = Dish.listed(all)
        let more = list.count - shown
        return MfpMealLogIngredients(
            label: T.recipesIngredients,
            items: list.map { .init(id: $0.foodId, name: $0.name, amount: ingredientText($0.amount, $0), kcal: T.menuKcalAmount(kcal($0.values.kcal))) },
            shown: shown, more: more == 1 ? T.diaryMoreIngredient : T.diaryMoreIngredients(String(more)), less: T.menuFewerWarnings)
    }

    // With one item the text is in the singular (DIV-2475).
    static func logChosen(_ count: Int) -> String { count == 1 ? T.addFoodLogCountOne : T.addFoodLogCount(String(count)) }
    static func chosenSummary(_ count: Int, kcal total: Double) -> String {
        count == 1 ? T.addFoodChosenSummaryOne(kcal(total)) : T.addFoodChosenSummary(String(count), kcal(total))
    }
    /// The same two, for a meal of the menu: what was chosen is where everyone's quantity starts.
    static func addChosen(_ count: Int) -> String { count == 1 ? T.addFoodAddCountOne : T.addFoodAddCount(String(count)) }
    static func startingSummary(_ count: Int, kcal total: Double) -> String {
        count == 1 ? T.addFoodStartingSummaryOne(kcal(total)) : T.addFoodStartingSummary(String(count), kcal(total))
    }
    static func discardTitle(_ count: Int) -> String { count == 1 ? T.addFoodDiscardTitleOne : T.addFoodDiscardTitle(String(count)) }
    static func discardBody(_ names: [String]) -> String {
        names.count == 1 ? T.addFoodDiscardBodyOne(names[0]) : T.addFoodDiscardBody(Fmt.joinNames(names))
    }
    static func copied(_ count: Int, to meal: Meal) -> String {
        let meal = Fmt.lower(mealName(meal))
        return count == 1 ? T.diaryCopiedCountOne(meal) : T.diaryCopiedCount(String(count), meal)
    }

    /// What changed among the ingredients that are not flexible: "Sem creme de leite. Azeite em outra quantidade".
    static func ingredientChanges(_ ingredients: [DishIngredient]) -> String? {
        let gone = ingredients.filter { !$0.isEaten }.map { lowerFirst($0.name) }
        let moved = ingredients.filter { $0.isEaten && $0.isChanged }.map(\.name)
        var parts = gone.isEmpty ? [] : [T.diaryWithoutIngredients(Fmt.joinNames(gone))]
        if !moved.isEmpty { parts.append(moved.count == 1 ? T.diaryIngredientChanged(moved[0]) : T.diaryIngredientsChanged(Fmt.joinNames(moved))) }
        return parts.isEmpty ? nil : parts.joined(separator: ". ")
    }
}
