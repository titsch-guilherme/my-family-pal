import MFPDesignSystem
import MFPNavigation

/// Aparência de cada destino da navegação principal, como a TabBar aprovada desenha (rótulo, ícone e cor do módulo).
extension MFPNavigation.Tab {
    var label: String {
        switch self {
        case .home: AppText.navHome
        case .nutrition: AppText.navMenu
        case .health: AppText.navWorkouts
        case .assistant: AppText.navAssistant
        case .family: AppText.navFamily
        }
    }

    var glyph: String {
        switch self {
        case .home: MfpGlyph.home
        case .nutrition: MfpGlyph.food
        case .health: MfpGlyph.health
        case .assistant: MfpGlyph.assistant
        case .family: MfpGlyph.family
        }
    }

    var module: MfpModule? {
        switch self {
        case .nutrition: .alimentacao
        case .health: .saude
        case .assistant: .assistente
        default: nil
        }
    }
}
