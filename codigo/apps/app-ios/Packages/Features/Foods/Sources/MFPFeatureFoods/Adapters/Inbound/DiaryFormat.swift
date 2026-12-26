import Foundation
import MFPCommon
import MFPDesignSystem

// Words and numbers of the diary screens in the app language, as the web-app's `diary-format.ts` and the Android
// `DiaryFormat`: meal names, the day title, an entry's line, the restriction warnings (the service sends codes) and the
// summary values (RN-ALI-DIARIO-003).

enum DiaryFmt {
    /// "você" or the member who logged the entry.
    @MainActor static func who(_ day: DiaryModel.Day, _ entry: DiaryEntry) -> String {
        entry.recordedBy == day.context.memberId ? T.diaryYouLower : day.context.memberNames[entry.recordedBy] ?? entry.recordedBy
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

    /// Plural of a measure name in pt-BR or en-US ("fatia" → "fatias", "porção" → "porções"); compound names stay.
    private static func plural(_ name: String) -> String {
        // "colher de sopa" → "colheres de sopa" (prototype AdicionarAlimento: "3 colheres de sopa · 30 g").
        if Fmt.pt, let of = name.range(of: " de ") { return plural(String(name[..<of.lowerBound])) + name[of.lowerBound...] }
        if name.contains(" ") { return name }
        if !Fmt.pt { return name.hasSuffix("s") ? name : name + "s" }
        if name.hasSuffix("ão") { return String(name.dropLast(2)) + "ões" }
        if name.hasSuffix("s") { return name }
        if name.hasSuffix("r") || name.hasSuffix("z") { return name + "es" }
        if name.hasSuffix("l") { return String(name.dropLast()) + "is" }
        return name + "s"
    }

    /// The language decides where the plural starts: 2 in pt-BR ("1,5 porção", RF-ALI-DIARIO-005 C01; DIV-215), anything
    /// but 1 in en-US ("1.5 servings"), as the CLDR rules the web reads with `Intl.PluralRules`.
    static func isPlural(_ quantity: Double) -> Bool { Fmt.pt ? quantity >= 2 : quantity != 1 }

    /// Name of the measure of an entry: the custom name, a kind ("fatia") or a universal one ("g", "xícara").
    static func measureLabel(_ measureName: String?, _ quantity: Double?) -> String {
        guard let measureName, !measureName.isEmpty else { return "" }
        let many = quantity.map(Self.isPlural) ?? false
        if measureName == "serving" { return many ? Fmt.lower(T.nutritionServings) : T.nutritionServing }
        if let kind = NutritionNames.measureKinds.first(where: { $0.id == measureName }) {
            let name = Fmt.lower(kind.name(Fmt.pt))
            return many ? plural(name) : name
        }
        if let u = NutritionNames.universalMeasures.first(where: { $0.id == measureName }) {
            if let plain = FoodUnits.plainBase(u.id) { return FoodUnits.label(plain) }
            let name = Fmt.lower(u.name(Fmt.pt))
            return many ? plural(name) : name
        }
        // A food names its own measures; one written as a known measure ("colher de chá") takes the plural as it does (DIV-2032).
        let known = (NutritionNames.measureKinds.map { $0.name(Fmt.pt) } + NutritionNames.universalMeasures.map { $0.name(Fmt.pt) }).contains { Fmt.lower($0) == measureName }
        return many && known ? plural(measureName) : measureName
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

    /// A quantity typed with comma or point ("1.500" is 1500 in Portuguese), above 0 and up to 9999, with two decimals at most; else nil.
    static func parseQuantity(_ text: String) -> Double? {
        guard let n = Double(TypedNumber.normalized(text, portuguese: Fmt.pt)), n > 0, n <= 9999 else { return nil }
        return (n * 100).rounded() / 100
    }
}
