// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão.
// en-US (idioma primário) e pt-BR. O idioma vem do aparelho (`Locale.preferredLanguages`); pt* usa pt-BR, o resto en-US (RNF-I18N-001).
// swiftlint:disable all
import Foundation

enum T {
    /// Idioma dos textos; os testes podem fixar.
    nonisolated(unsafe) static var portuguese: Bool = Locale.preferredLanguages.first?.hasPrefix("pt") ?? false
    private static func pick(_ pt: String, _ en: String) -> String { portuguese ? pt : en }

    static var goalsTitle: String { pick("Objetivos", "Goals") }
    static var goalsPlaceholderBody: String { pick("Objetivos e progresso.", "Goals and progress.") }
    static var navMeasurements: String { pick("Medidas", "Measurements") }
    static var goalsMeasurementsEmpty: String { pick("Nenhuma medida registrada", "No measurements recorded") }
}
