import Foundation

// Names of the nutrition reference catalogs (01-requisitos-funcionais/_artefatos), in pt-BR and en-US. The lists are
// generated in NutritionNames.swift; these types pick the name in the language of the device (RNF-I18N-001).

/// Whether the app speaks Portuguese (the device language), by the same rule as the text catalog. `Locale.current` does
/// not serve: the app has no `.lproj`, so its language is always the development region, `en`.
public func nutritionPortuguese(_ preferredLanguages: [String] = Locale.preferredLanguages) -> Bool {
    preferredLanguages.first?.hasPrefix("pt") ?? false
}

public struct NutritionName: Sendable, Equatable {
    public let id: String, ptBR: String, enUS: String
    public init(_ id: String, _ ptBR: String, _ enUS: String) { self.id = id; self.ptBR = ptBR; self.enUS = enUS }
    public func name(_ pt: Bool = nutritionPortuguese()) -> String { pt ? ptBR : enUS }
}

public struct NutrientName: Sendable, Equatable {
    public let id: String, unit: String, parent: String?, ptBR: String, enUS: String
    public init(_ id: String, unit: String, parent: String?, _ ptBR: String, _ enUS: String) {
        self.id = id; self.unit = unit; self.parent = parent; self.ptBR = ptBR; self.enUS = enUS
    }
    public func name(_ pt: Bool = nutritionPortuguese()) -> String { pt ? ptBR : enUS }
}

public struct UniversalMeasure: Sendable, Equatable {
    public let id: String, volume: Bool, baseAmount: Double, ptBR: String, enUS: String
    public init(_ id: String, volume: Bool, baseAmount: Double, _ ptBR: String, _ enUS: String) {
        self.id = id; self.volume = volume; self.baseAmount = baseAmount; self.ptBR = ptBR; self.enUS = enUS
    }
    public func name(_ pt: Bool = nutritionPortuguese()) -> String { pt ? ptBR : enUS }
}

public struct RestrictionName: Sendable, Equatable {
    public let id: String, kind: String, allergens: [String], ptBR: String, enUS: String
    public init(_ id: String, kind: String, allergens: [String], _ ptBR: String, _ enUS: String) {
        self.id = id; self.kind = kind; self.allergens = allergens; self.ptBR = ptBR; self.enUS = enUS
    }
    public func name(_ pt: Bool = nutritionPortuguese()) -> String { pt ? ptBR : enUS }
}

extension Array where Element == NutritionName {
    /// Name of `id` in the list, or the id itself when the catalog does not know it.
    public func nameOf(_ id: String?, _ pt: Bool = nutritionPortuguese()) -> String { first { $0.id == id }?.name(pt) ?? id ?? "" }
}

/// A weight goal of the suggested target (catalogo-de-objetivos-nutricionais): its paces, in % of the weight per week.
public struct NutritionGoalName: Sendable, Equatable {
    public let id: String, paces: [Double], recommendedPace: Double?, ptBR: String, enUS: String, descriptionPtBR: String, descriptionEnUS: String
    /// The goal's macro split, carbohydrate, protein and fat in % (RN-ALI-MACRO-011).
    public let split: [Int]
    public init(_ id: String, split: [Int], paces: [Double], recommendedPace: Double?, _ ptBR: String, _ enUS: String, _ descriptionPtBR: String, _ descriptionEnUS: String) {
        self.id = id; self.split = split; self.paces = paces; self.recommendedPace = recommendedPace; self.ptBR = ptBR; self.enUS = enUS
        self.descriptionPtBR = descriptionPtBR; self.descriptionEnUS = descriptionEnUS
    }
    public func name(_ pt: Bool = nutritionPortuguese()) -> String { pt ? ptBR : enUS }
    public func description(_ pt: Bool = nutritionPortuguese()) -> String { pt ? descriptionPtBR : descriptionEnUS }
}

/// An activity level of the suggested target and its factor over the resting energy.
public struct ActivityLevelName: Sendable, Equatable {
    public let id: String, factor: Double, ptBR: String, enUS: String, descriptionPtBR: String, descriptionEnUS: String
    public init(_ id: String, factor: Double, _ ptBR: String, _ enUS: String, _ descriptionPtBR: String, _ descriptionEnUS: String) {
        self.id = id; self.factor = factor; self.ptBR = ptBR; self.enUS = enUS; self.descriptionPtBR = descriptionPtBR; self.descriptionEnUS = descriptionEnUS
    }
    public func name(_ pt: Bool = nutritionPortuguese()) -> String { pt ? ptBR : enUS }
}
