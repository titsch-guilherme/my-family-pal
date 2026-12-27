import Foundation

/// Name of a measure in the language of the app, in the singular or the plural. The one rule for Foods, Recipes, Menu and
/// the shopping list, the same of the web-app (`measure-plural.ts`, DIV-2032 to DIV-2035).
public enum MeasureText {
    /// The language decides where the plural starts: 2 in pt-BR ("1,5 porção", RF-ALI-DIARIO-005 C01; DIV-215), anything
    /// but 1 in en-US ("1.5 servings"), as the CLDR rules the web reads with `Intl.PluralRules`.
    public static func isPlural(_ quantity: Double, pt: Bool) -> Bool { pt ? quantity >= 2 : quantity != 1 }

    /// A kind ("slice") or a universal measure ("tablespoon") by its id comes in the language of the app; a food's own
    /// measure, by its name. The name the family made up takes the plural when it is a whole word ("3 escumadeiras") and
    /// stays as written when it is an abbreviation or a phrase ("2 un", "2 pote da vó"; DIV-2035).
    public static func label(_ measureName: String, quantity: Double, pt: Bool) -> String {
        let names = NutritionNames.measureKinds.map { (id: $0.id, name: $0.name(pt).lowercased()) }
            + NutritionNames.universalMeasures.map { (id: $0.id, name: $0.name(pt).lowercased()) }
        let name = kindName(measureName, pt: pt) ?? names.first { $0.id == measureName }?.name ?? measureName
        let known = kindName(measureName, pt: pt) != nil || names.contains { $0.name == name.lowercased() }
        return isPlural(quantity, pt: pt) && (known || takesPlural(name, pt: pt)) ? plural(name, pt: pt) : name
    }

    /// "fatia", "porção": the name of a kind of measure in the middle of a line, nil when the id is not one. The kind a food
    /// gets by default is "porção", as in the screens, and not the "Porção padrão" of the catalog (DIV-2224).
    public static func kindName(_ id: String, pt: Bool) -> String? {
        if id == "serving" { return pt ? "porção" : "serving" }
        return NutritionNames.measureKinds.first { $0.id == id }?.name(pt).lowercased()
    }

    /// Whether a free name, made up by the family or from the base catalog, is a whole word whose plural is safe to write.
    /// The base catalog names its measures in English also when the app is in Portuguese: there only a word that ends in a
    /// vowel changes, and "colher" and "noz" ("2 roll" stays). A name of three letters is a word when it reads as one: a vowel
    /// in the first two letters in Portuguese ("ovo"), any in English ("jar"). The same rule as the web's `takesPlural`.
    static func takesPlural(_ name: String, pt: Bool) -> Bool {
        let n = name.lowercased()
        if pt {
            if ["pé", "pá", "noz", "colher"].contains(n) { return true }
            guard n.count >= 3, n.allSatisfy(\.isLetter), isVowel(n.last) else { return false }
            return n.count > 3 || n.prefix(2).contains { isVowel($0) }
        }
        return n.count >= 3 && n.allSatisfy { $0.isASCII && $0.isLetter } && n.contains { isVowel($0) }
    }

    /// "fatia" → "fatias", "porção" → "porções", "colher de sopa" → "colheres de sopa", "onça fluida" → "onças fluidas". In
    /// English a size is an adjective ("2 large"), and of the names with two words only the ones of the catalog change.
    public static func plural(_ name: String, pt: Bool) -> String {
        guard let space = name.firstIndex(of: " ") else { return pt ? portuguese(name) : english(name) }
        guard pt else { return ["fluid ounce", "standard serving"].contains(name) ? name + "s" : name }
        // The first word takes the plural; in "onças fluidas" the adjective agrees.
        let first = String(name[..<space]), rest = name[space...]
        if rest == " fluida" { return portuguese(first) + " fluidas" }
        return rest.hasPrefix(" de ") || rest == " padrão" || rest.hasPrefix(" padrão ") ? portuguese(first) + rest : name
    }

    /// Names that are no nouns, or whose plural is the same word: "2 jumbo", "2 each", "2 goldfish".
    private static func invariable(_ n: String) -> Bool {
        n.hasSuffix("s") || n.hasSuffix("fish")
            || ["small", "medium", "large", "custom", "jumbo", "mini", "regular", "each", "shrimp"].contains(n)
    }

    private static func isVowel(_ c: Character?) -> Bool { c.map { "aeiouáéíóúâêôã".contains($0) } ?? false }
    private static func ends(_ n: String, _ endings: String...) -> Bool { endings.contains { n.hasSuffix($0) } }

    private static func english(_ name: String) -> String {
        let n = name.lowercased()
        if invariable(n) { return name }
        if n == "goose" { return name.dropLast(4) + "eese" }
        if ends(n, "leaf", "loaf", "half") { return name.dropLast() + "ves" }
        if ends(n, "ch", "sh", "x", "z", "potato", "tomato") { return name + "es" }
        if n.hasSuffix("y"), !isVowel(n.dropLast().last) { return name.dropLast() + "ies" }
        return name + "s"
    }

    private static func portuguese(_ name: String) -> String {
        let n = name.lowercased()
        if invariable(n) { return name }
        if n == "goose" { return english(name) }
        if n == "pão" { return name.dropLast(2) + "ães" }
        if n.hasSuffix("ão"), n != "grão", n != "mão" { return name.dropLast(2) + "ões" }
        return ends(n, "r", "z", "potato", "tomato") ? name + "es" : name + "s"
    }
}
