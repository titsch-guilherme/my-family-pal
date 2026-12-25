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
