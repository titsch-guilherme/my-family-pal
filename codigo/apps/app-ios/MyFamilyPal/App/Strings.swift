// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão.
// en-US (idioma primário) e pt-BR. O idioma vem do aparelho (`Locale.preferredLanguages`); pt* usa pt-BR, o resto en-US (RNF-I18N-001).
// swiftlint:disable all
import Foundation

enum AppText {
    /// Idioma dos textos; os testes podem fixar.
    nonisolated(unsafe) static var portuguese: Bool = Locale.preferredLanguages.first?.hasPrefix("pt") ?? false
    private static func pick(_ pt: String, _ en: String) -> String { portuguese ? pt : en }

    static var navHome: String { pick("Início", "Home") }
    static var navMenu: String { pick("Cardápio", "Menu") }
    static var navWorkouts: String { pick("Treinos", "Workouts") }
    static var navAssistant: String { pick("Assistente", "Assistant") }
    static var navFamily: String { pick("Família", "Family") }
    static var navFoods: String { pick("Alimentos", "Foods") }
    static var navRecipes: String { pick("Receitas", "Recipes") }
    static var navGoals: String { pick("Objetivos", "Goals") }
    static var navNutrition: String { pick("Alimentação", "Nutrition") }
    static var navHealth: String { pick("Saúde", "Health") }
}
