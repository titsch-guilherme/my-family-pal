import Foundation

/// Name of a measure in the language of the app, in the singular or the plural. The one rule for Foods, Recipes, Menu and
/// the shopping list, the same of the web-app (DIV-2032 to DIV-2034).
public enum MeasureText {
    /// The language decides where the plural starts: 2 in pt-BR ("1,5 porção", RF-ALI-DIARIO-005 C01; DIV-215), anything
    /// but 1 in en-US ("1.5 servings"), as the CLDR rules the web reads with `Intl.PluralRules`.
    public static func isPlural(_ quantity: Double, pt: Bool) -> Bool { pt ? quantity >= 2 : quantity != 1 }

    /// A kind ("slice") or a universal measure ("tablespoon") by its id comes in the language of the app; a food's own
    /// measure, by its name. The name the family made up stays as written ("2 un").
    public static func label(_ measureName: String, quantity: Double, pt: Bool) -> String {
        let names = NutritionNames.measureKinds.map { (id: $0.id, name: $0.name(pt).lowercased()) }
            + NutritionNames.universalMeasures.map { (id: $0.id, name: $0.name(pt).lowercased()) }
        let name = names.first { $0.id == measureName }?.name ?? measureName
        let known = names.contains { $0.name == name.lowercased() }
        return known && isPlural(quantity, pt: pt) ? plural(name, pt: pt) : name
    }

    /// "fatia" → "fatias", "porção" → "porções", "colher de sopa" → "colheres de sopa", "onça fluida" → "onças fluidas". In
    /// English a size is an adjective ("2 large"), and of the names with two words only the ones of the catalog change.
    public static func plural(_ name: String, pt: Bool) -> String {
        if !pt {
            if name.hasSuffix("s") || ["small", "medium", "large", "custom"].contains(name) { return name }
            return name.contains(" ") && !["fluid ounce", "standard serving"].contains(name) ? name : name + "s"
        }
        if let space = name.firstIndex(of: " ") {
            let first = plural(String(name[..<space]), pt: pt), rest = name[space...]
            if rest == " fluida" { return first + " fluidas" }
            return rest.hasPrefix(" de ") || rest == " padrão" ? first + rest : name
        }
        if name.hasSuffix("s") { return name }
        if name.hasSuffix("ão") { return name.dropLast(2) + "ões" }
        if name.hasSuffix("r") || name.hasSuffix("z") { return name + "es" }
        if name.hasSuffix("l") { return name.dropLast() + "is" }
        return name + "s"
    }
}
