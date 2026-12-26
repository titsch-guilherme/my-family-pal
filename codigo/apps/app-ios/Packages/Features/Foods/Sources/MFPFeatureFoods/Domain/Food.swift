import Foundation
import MFPCommon

// Food catalog (capability catalogo-de-alimentos, RF-ALI-ALIMENTO-*): pure rules and the shapes of the nutrition
// contracts (QRY-SearchFoods, QRY-GetFood, CMD-CreateFood...), the same as the web-app's `domain/food.ts` and the
// Android `domain/Food.kt`.

public struct Macros: Equatable, Sendable, Codable {
    public var kcal: Double, proteinG: Double, carbsG: Double, fatG: Double
    public init(_ kcal: Double, _ proteinG: Double, _ carbsG: Double, _ fatG: Double) {
        self.kcal = kcal; self.proteinG = proteinG; self.carbsG = carbsG; self.fatG = fatG
    }
    public static let zero = Macros(0, 0, 0, 0)
    public static func * (m: Macros, k: Double) -> Macros { Macros(m.kcal * k, m.proteinG * k, m.carbsG * k, m.fatG * k) }
    public static func + (a: Macros, b: Macros) -> Macros { Macros(a.kcal + b.kcal, a.proteinG + b.proteinG, a.carbsG + b.carbsG, a.fatG + b.fatG) }
}

/// A measure of a food: `kind` from catalogo-de-medidas-de-porcao (`serving`, `unit`, `slice`... or `custom`).
public struct Measure: Equatable, Sendable, Codable {
    public let measureId: String, kind: String, name: String?, baseAmount: Double
    public init(_ measureId: String, kind: String, name: String? = nil, baseAmount: Double) {
        self.measureId = measureId; self.kind = kind; self.name = name; self.baseAmount = baseAmount
    }
}

public enum FoodSource: String, Sendable, Equatable { case base, family }

/// Line of QRY-SearchFoods.
public struct FoodSummary: Equatable, Sendable, Identifiable {
    public let foodId: String, source: FoodSource, name: String, brand: String?, verified: Bool
    public let defaultMeasure: String?, defaultQuantity: Double?, perDefault: Macros, baseAmount: Double, liquid: Bool
    public let nutrients: [String: Double]
    public var id: String { foodId }
    public init(foodId: String, source: FoodSource, name: String, brand: String? = nil, verified: Bool, defaultMeasure: String? = nil,
                defaultQuantity: Double? = nil, perDefault: Macros, baseAmount: Double = 100, liquid: Bool = false, nutrients: [String: Double] = [:]) {
        self.foodId = foodId; self.source = source; self.name = name; self.brand = brand; self.verified = verified
        self.defaultMeasure = defaultMeasure; self.defaultQuantity = defaultQuantity; self.perDefault = perDefault
        self.baseAmount = baseAmount; self.liquid = liquid; self.nutrients = nutrients
    }
}

public struct FoodPage: Equatable, Sendable {
    public let items: [FoodSummary], nextCursor: String?
    public init(items: [FoodSummary], nextCursor: String?) { self.items = items; self.nextCursor = nextCursor }
}

/// Share of the calories per macro, whole percent adding up to 100 (RN-ALI-ALIMENTO-016).
public struct Split: Equatable, Sendable {
    public let carbs: Int, protein: Int, fat: Int
    public init(_ carbs: Int, _ protein: Int, _ fat: Int) { self.carbs = carbs; self.protein = protein; self.fat = fat }
    public var any: Bool { carbs + protein + fat > 0 }
}

/// Result of QRY-GetFood.
public struct FoodDetail: Equatable, Sendable, Identifiable {
    public let foodId: String, source: FoodSource, name: String, brand: String?, liquid: Bool, category: String?
    public let per100: Macros, nutrientsPer100: [String: Double], measures: [Measure], defaultMeasureId: String?
    public let split: Split, allergens: [String], notForDiets: [String], verified: Bool, barcode: String?
    public let createdBy: String?, createdAt: String?
    /// Meals where the generated menu may use the food, marked by the family (RF-ALI-ALIMENTO-019); empty: not used.
    public var menuMeals: [Meal]
    /// Only in a composite food (RF-ALI-ALIMENTO-018).
    public let composition: Composition?
    /// A product of Open Food Facts, also when copied to the family: the license asks for the source (RN-ALI-ALIMENTO-022).
    public let branded: Bool
    /// Only in a base item: the family already copied it (RF-ALI-ALIMENTO-004 C02).
    public var inFamily = false
    public var id: String { foodId }
    public init(foodId: String, source: FoodSource, name: String, brand: String? = nil, liquid: Bool, category: String? = nil, per100: Macros,
                nutrientsPer100: [String: Double] = [:], measures: [Measure], defaultMeasureId: String? = nil, split: Split,
                allergens: [String] = [], notForDiets: [String] = [], verified: Bool, barcode: String? = nil, createdBy: String? = nil, createdAt: String? = nil,
                menuMeals: [Meal] = [], composition: Composition? = nil, branded: Bool = false) {
        self.branded = branded
        self.foodId = foodId; self.source = source; self.name = name; self.brand = brand; self.liquid = liquid; self.category = category
        self.per100 = per100; self.nutrientsPer100 = nutrientsPer100; self.measures = measures; self.defaultMeasureId = defaultMeasureId
        self.split = split; self.allergens = allergens; self.notForDiets = notForDiets; self.verified = verified; self.barcode = barcode
        self.createdBy = createdBy; self.createdAt = createdAt; self.menuMeals = menuMeals; self.composition = composition
    }

    /// The groups of the screen that `menuMeals` touches (RN-ALI-ALIMENTO-021).
    public var menuGroups: Set<MenuMealGroup> { MenuMealGroup.of(menuMeals) }

    /// The default measure (QRY-GetFood); older answers without it fall back to the first measure.
    public var defaultMeasure: Measure? { defaultMeasureId.flatMap { id in measures.first { $0.measureId == id } } ?? measures.first }
}

public struct FamilyMember: Equatable, Sendable, Identifiable {
    public let memberId: String, displayName: String, dependent: Bool
    public var id: String { memberId }
    public init(_ memberId: String, _ displayName: String, dependent: Bool) { self.memberId = memberId; self.displayName = displayName; self.dependent = dependent }
}

/// Who is using the catalog: adults edit, dependents only read (RF-ALI-ALIMENTO-003 C02).
public struct FoodsContext: Equatable, Sendable {
    public let familyId: String, memberId: String, canEdit: Bool, memberNames: [String: String]
    /// Members whose diary the user may open (all for an adult, only self for a dependent; DEC-101).
    public let members: [FamilyMember]
    /// False while the member list could not be read, also when `members` is the one of an earlier read: who is not in it may
    /// have just joined, so nobody knows yet whether that member can be opened (DIV-2123).
    public let membersKnown: Bool
    public init(familyId: String, memberId: String, canEdit: Bool, memberNames: [String: String], members: [FamilyMember] = [], membersKnown: Bool = true) {
        self.familyId = familyId; self.memberId = memberId; self.canEdit = canEdit; self.memberNames = memberNames; self.members = members
        self.membersKnown = membersKnown
    }

    /// Name of who recorded something; none once they left the family, when only their id is known (DIV-2121).
    public func authorName(_ id: String) -> String? { memberNames[id].flatMap { $0.isEmpty ? nil : $0 } }
}

public struct NewMeasure: Equatable, Sendable {
    public let kind: String, baseAmount: Double, name: String?, measureId: String?
    public init(kind: String, baseAmount: Double, name: String? = nil, measureId: String? = nil) {
        self.kind = kind; self.baseAmount = baseAmount; self.name = name; self.measureId = measureId
    }
}

/// CMD-CreateFood body. `servingAmount` set means the values are per label serving (RN-ALI-ALIMENTO-018).
public struct FoodInput: Equatable, Sendable {
    public var name: String, liquid: Bool, values: Macros, category: String?, barcode: String?, brand: String?
    public var servingAmount: Double?, nutrients: [String: Double], measures: [NewMeasure], allergens: [String], notForDiets: [String]
    public init(name: String, liquid: Bool, values: Macros, category: String? = nil, barcode: String? = nil, brand: String? = nil, servingAmount: Double? = nil,
                nutrients: [String: Double] = [:], measures: [NewMeasure] = [], allergens: [String] = [], notForDiets: [String] = []) {
        self.name = name; self.liquid = liquid; self.values = values; self.category = category; self.barcode = barcode; self.brand = brand
        self.servingAmount = servingAmount; self.nutrients = nutrients; self.measures = measures; self.allergens = allergens; self.notForDiets = notForDiets
    }
}

public struct FoodChanges: Equatable, Sendable {
    public var name: String?, category: String?, values: Macros?, nutrients: [String: Double]?
    public init(name: String? = nil, category: String? = nil, values: Macros? = nil, nutrients: [String: Double]? = nil) {
        self.name = name; self.category = category; self.values = values; self.nutrients = nutrients
    }
}

public enum FoodRules {
    public static let energyCarbs = 4.0, energyProtein = 4.0, energyFat = 9.0

    public static func round1(_ n: Double) -> Double { (n * 10).rounded() / 10 }
    public static func round2(_ n: Double) -> Double { (n * 100).rounded() / 100 }

    /// RN-ALI-ALIMENTO-005: calories left blank are computed from the macros (4/4/9).
    public static func kcalFromMacros(protein: Double, carbs: Double, fat: Double) -> Double {
        round1(carbs * energyCarbs + protein * energyProtein + fat * energyFat)
    }

    /// RN-ALI-ALIMENTO-016: share of calories per macro, largest remainder so they add up to 100; zeros without calories.
    public static func calorieSplit(_ per: Macros) -> Split {
        let kcal = [per.carbsG * energyCarbs, per.proteinG * energyProtein, per.fatG * energyFat]
        let total = kcal.reduce(0, +)
        guard total > 0 else { return Split(0, 0, 0) }
        let raw = kcal.map { $0 / total * 100 }
        var floors = raw.map { Int($0.rounded(.down)) }
        var left = 100 - floors.reduce(0, +)
        let order = raw.indices.sorted { a, b in
            let ra = raw[a] - raw[a].rounded(.down), rb = raw[b] - raw[b].rounded(.down)
            return ra != rb ? ra > rb : a < b
        }
        for i in order where left > 0 { floors[i] += 1; left -= 1 }
        return Split(floors[0], floors[1], floors[2])
    }

    /// Values of `amount` g (or mL) of a food stored per 100.
    public static func scale(_ per100: Macros, _ amount: Double) -> Macros {
        Macros(round1(per100.kcal * amount / 100), round1(per100.proteinG * amount / 100), round1(per100.carbsG * amount / 100), round1(per100.fatG * amount / 100))
    }

    /// RN-ALI-ALIMENTO-018: values of a label serving become values per 100.
    public static func servingToPer100(_ values: Macros, serving: Double) -> Macros { scale(values, 100 * 100 / serving) }

    /// "4,2" and "4.2" are both 4.2, and the thousands separator of the language is read as one (DEC-2011); blank is nil; anything else is NaN.
    public static func parseDecimal(_ text: String, portuguese: Bool = false) -> Double? {
        let t = TypedNumber.normalized(text, portuguese: portuguese)
        if t.isEmpty { return nil }
        return t.wholeMatch(of: /\d+(\.\d+)?/) != nil ? Double(t) : .nan
    }

    /// RN-ALI-ALIMENTO-005 as the service checks it: the values that go in the body (one decimal), converted to per 100
    /// with the serving that goes in the body (two decimals), each rounded to one decimal, add up to at most 100.
    public static func macrosPer100Over100(_ macros: [Double], amount: Double) -> Bool {
        macros.map { round1(round1($0) * 100 / amount) }.reduce(0, +) > 100 + 1e-9
    }
}

// MARK: - Form rules

public enum FieldError: Sendable, Equatable { case required, name, positive, macrosOver100, barcode, servings, servingName }

public enum FormField: Sendable, Hashable { case name, kcal, proteinG, carbsG, fatG, servingAmount, barcode, servings, servingName }

/// How the values of a food are given; `ingredients` makes a composite one (RF-ALI-ALIMENTO-018).
public enum FormBasis: Sendable, Hashable, CaseIterable { case per100, perServing, ingredients }

public struct FoodForm: Equatable, Sendable {
    public var name = "", category = "", basis = FormBasis.per100, liquid = false
    public var kcal = "", carbsG = "", proteinG = "", fatG = ""
    public var nutrients: [String: String] = [:]
    public var barcode = "", servingAmount = "", servingName = ""
    /// "Rende (porções)" of a composite food (RF-ALI-ALIMENTO-021).
    public var servings = "1"
    public var ingredients: [FoodIngredient] = [], menuGroups: Set<MenuMealGroup> = []
    public var perServing: Bool { get { basis == .perServing } set { basis = newValue ? .perServing : .per100 } }
    public var composite: Bool { basis == .ingredients }
    public init(name: String = "", barcode: String = "") { self.name = name; self.barcode = barcode }

    /// Form filled from a family food (edit, RF-ALI-ALIMENTO-006): per 100, or by its ingredients if it is a composite one.
    public static func from(_ food: FoodDetail) -> FoodForm {
        // Two decimals at most, as the form saves: three after a comma would be read as thousands in English (DEC-2011).
        func text(_ value: Double) -> String {
            let n = FoodRules.round2(value)
            return (n == n.rounded(.down) ? String(Int(n)) : String(n)).replacingOccurrences(of: ".", with: ",")
        }
        var f = FoodForm(name: food.name, barcode: food.barcode ?? "")
        f.category = food.category ?? ""
        f.liquid = food.liquid
        f.kcal = text(food.per100.kcal); f.carbsG = text(food.per100.carbsG); f.proteinG = text(food.per100.proteinG); f.fatG = text(food.per100.fatG)
        f.nutrients = food.nutrientsPer100.mapValues(text)
        if let c = food.composition { f.basis = .ingredients; f.servingName = c.servingName; f.servings = String(c.servings); f.ingredients = c.ingredients }
        return f
    }

    public struct Validation: Equatable, Sendable {
        public let errors: [FormField: FieldError]
        public let input: FoodInput?
    }

    /// Validates the form (RF-ALI-ALIMENTO-005 C02/C03, -016) and builds the CMD-CreateFood body when valid. `stored`
    /// turns the serving typed on the screen into g or mL (oz and fl oz in US, RN-ALI-ALIMENTO-011).
    public func validate(portuguese: Bool = false, stored: (Double) -> Double = { $0 }) -> Validation {
        var errors: [FormField: FieldError] = [:]
        let cleanName = Self.clean(name)
        if cleanName.isEmpty || cleanName.count > 80 { errors[.name] = .name }
        func macro(_ field: FormField, _ text: String) -> Double {
            let v = FoodRules.parseDecimal(text, portuguese: portuguese)
            if v == nil || v!.isNaN { errors[field] = .required }
            return v.flatMap { $0.isNaN ? nil : $0 } ?? 0
        }
        let kcalTyped = FoodRules.parseDecimal(kcal, portuguese: portuguese)
        if let k = kcalTyped, k.isNaN { errors[.kcal] = .required }
        let carbs = macro(.carbsG, carbsG), protein = macro(.proteinG, proteinG), fat = macro(.fatG, fatG)
        var serving: Double?
        if perServing {
            serving = FoodRules.parseDecimal(servingAmount, portuguese: portuguese).map { $0.isNaN ? $0 : stored($0) }
            if serving == nil || serving!.isNaN || serving! <= 0 { errors[.servingAmount] = .positive }
        }
        let amount = perServing ? FoodRules.round2(serving.flatMap { $0.isNaN ? nil : $0 } ?? 0) : 100
        if errors[.carbsG] == nil, errors[.proteinG] == nil, errors[.fatG] == nil, amount > 0,
           FoodRules.macrosPer100Over100([carbs, protein, fat], amount: amount) {
            errors[.fatG] = .macrosOver100
        }
        let code = barcode.trimmingCharacters(in: .whitespaces)
        if !code.isEmpty, code.wholeMatch(of: /[0-9]{8,14}/) == nil { errors[.barcode] = .barcode }
        guard errors.isEmpty else { return Validation(errors: errors, input: nil) }
        let values = Macros(FoodRules.round1(kcalTyped ?? FoodRules.kcalFromMacros(protein: protein, carbs: carbs, fat: fat)),
                            FoodRules.round1(protein), FoodRules.round1(carbs), FoodRules.round1(fat))
        var extra: [String: Double] = [:]
        for (id, text) in nutrients { if let v = FoodRules.parseDecimal(text, portuguese: portuguese), !v.isNaN { extra[id] = FoodRules.round2(v) } }
        let servingClean = servingName.trimmingCharacters(in: .whitespaces)
        let servingValue = serving.map(FoodRules.round2)
        return Validation(errors: errors, input: FoodInput(
            name: cleanName, liquid: liquid, values: values, category: category.isEmpty ? nil : category, barcode: code.isEmpty ? nil : code,
            servingAmount: perServing ? servingValue : nil, nutrients: extra,
            measures: perServing && servingValue != nil ? [NewMeasure(kind: "serving", baseAmount: servingValue!, name: servingClean.isEmpty ? nil : servingClean)] : []
        ))
    }
}
