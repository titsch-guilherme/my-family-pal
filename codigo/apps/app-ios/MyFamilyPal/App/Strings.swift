// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão.
// en-US (idioma primário) e pt-BR. O idioma vem do aparelho (`Locale.preferredLanguages`); pt* usa pt-BR, o resto en-US (RNF-I18N-001).
// swiftlint:disable all
import Foundation

enum AppText {
    /// Idioma dos textos; os testes podem fixar.
    nonisolated(unsafe) static var portuguese: Bool = Locale.preferredLanguages.first?.hasPrefix("pt") ?? false
    private static func pick(_ pt: String, _ en: String) -> String { portuguese ? pt : en }

    static var commonCancel: String { pick("Cancelar", "Cancel") }
    static var commonSave: String { pick("Salvar", "Save") }
    static var commonClose: String { pick("Fechar", "Close") }
    static var commonBack: String { pick("Voltar", "Back") }
    static var navHome: String { pick("Início", "Home") }
    static var navMenu: String { pick("Alimentação", "Food") }
    static var navWorkouts: String { pick("Saúde", "Health") }
    static var navAssistant: String { pick("Assistente", "Assistant") }
    static var navFamily: String { pick("Família", "Family") }
    static var navFoods: String { pick("Alimentos", "Foods") }
    static var navRecipes: String { pick("Receitas", "Recipes") }
    static var navGoals: String { pick("Objetivos", "Goals") }
    static var navNutrition: String { pick("Alimentação", "Nutrition") }
    static var navHealth: String { pick("Saúde", "Health") }
    static var shellMainNavigation: String { pick("Navegação principal", "Main navigation") }
    static var navWorkoutsSection: String { pick("Treinos", "Workouts") }
    static var navMeasurements: String { pick("Medidas", "Measurements") }
    static var navMenuSection: String { pick("Cardápio", "Menu") }
    static var navMore: String { pick("Mais", "More") }
    static var navigationHealthSections: String { pick("Seções de saúde", "Health sections") }
    static var navigationNutritionSections: String { pick("Seções de alimentação", "Food sections") }
    static var navigationCustomize: String { pick("Personalizar navegação", "Customize navigation") }
    static var navigationCustomizeBody: String { pick("Arraste para mudar a ordem. O Início fica sempre em primeiro.", "Drag to change the order. Home always stays first.") }
    static var navigationInBar: String { pick("Na barra", "In the bar") }
    static var navigationInMore: String { pick("Em Mais", "In More") }
    static var navigationFixed: String { pick("Sempre em primeiro", "Always first") }
    static func navigationMoveUp(_ name: String) -> String { pick("Mover \(name) para cima", "Move \(name) up") }
    static func navigationMoveDown(_ name: String) -> String { pick("Mover \(name) para baixo", "Move \(name) down") }
    static func navigationMoved(_ name: String, _ position: String) -> String { pick("\(name), posição \(position)", "\(name), position \(position)") }
    static var navigationRestore: String { pick("Restaurar padrão", "Restore default") }
    static var navigationRestoreTitle: String { pick("Restaurar a ordem padrão?", "Restore the default order?") }
    static var navigationRestoreBody: String { pick("A navegação volta para Início, Alimentação, Saúde, Assistente e Família, e os atalhos do Início voltam ao padrão.", "The navigation goes back to Home, Food, Health, Assistant and Family, and the shortcuts on Home go back to the default.") }
    static var navigationRestoreConfirm: String { pick("Restaurar", "Restore") }
    static var navigationSaved: String { pick("Ordem da navegação salva", "Navigation order saved") }
    static func navigationDragHandle(_ name: String) -> String { pick("Arrastar \(name)", "Drag \(name)") }
    static var navDiary: String { pick("Diário", "Diary") }
    static var navigationHomeShortcutsTitle: String { pick("Atalhos no Início", "Shortcuts on Home") }
    static var navigationHomeShortcutsLimit: String { pick("Até 4 atalhos", "Up to 4 shortcuts") }
    static var sheetDiscardTitle: String { pick("Descartar o que você mudou?", "Discard what you changed?") }
    static var keyboardNext: String { pick("Próximo", "Next") }
    static var sheetKeepEditing: String { pick("Continuar editando", "Keep editing") }
    static var sheetDiscard: String { pick("Descartar", "Discard") }
}
