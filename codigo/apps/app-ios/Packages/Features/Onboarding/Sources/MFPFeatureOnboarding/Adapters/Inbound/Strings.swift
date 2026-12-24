// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão.
// en-US (idioma primário) e pt-BR. O idioma vem do aparelho (`Locale.preferredLanguages`); pt* usa pt-BR, o resto en-US (RNF-I18N-001).
// swiftlint:disable all
import Foundation

enum T {
    /// Idioma dos textos; os testes podem fixar.
    nonisolated(unsafe) static var portuguese: Bool = Locale.preferredLanguages.first?.hasPrefix("pt") ?? false
    private static func pick(_ pt: String, _ en: String) -> String { portuguese ? pt : en }

    static var onboardingDialogLabel: String { pick("Conheça o app", "Get to know the app") }
    static var onboardingContinue: String { pick("Continuar", "Continue") }
    static var onboardingStart: String { pick("Começar", "Get started") }
    static var onboardingSkip: String { pick("Pular", "Skip") }
    static var onboardingBack: String { pick("Voltar", "Back") }
    static var onboardingGotIt: String { pick("Entendi", "Got it") }
    static func onboardingProgress(_ position: Int, _ total: Int) -> String { pick("\(position) de \(total)", "\(position) of \(total)") }
    static var onboardingProgressLabel: String { pick("Progresso da apresentação", "Tour progress") }
    static func onboardingProgressValue(_ position: Int, _ total: Int) -> String { pick("Página \(position) de \(total)", "Page \(position) of \(total)") }
    static func onboardingNewsIn(_ module: String) -> String { pick("Novidade em \(module)", "New in \(module)") }
    static func onboardingManyNewsIn(_ module: String) -> String { pick("Novidades em \(module)", "New in \(module)") }
    static var onboardingNewsTitle: String { pick("O que mudou por aqui", "What changed here") }
    static var onboardingNewBadge: String { pick("Novo", "New") }
    static var onboardingWelcomeTitle: String { pick("A casa inteira num lugar só", "Your whole home in one place") }
    static var onboardingWelcomeBody: String { pick("Conheça em um minuto o que o app faz pela sua família.", "Take a minute to see what the app does for your family.") }
    static var onboardingFamilyName: String { pick("Família", "Family") }
    static var onboardingFamilyTitle: String { pick("Cada um tem o seu lugar", "Everyone has a place") }
    static var onboardingFamilyBody: String { pick("Adultos entram com a própria conta. As crianças têm um perfil cuidado pelos adultos.", "Adults sign in with their own account. Kids have a profile that the adults look after.") }
    static var onboardingNutritionName: String { pick("Alimentação", "Food") }
    static var onboardingNutritionTitle: String { pick("O jantar já está resolvido", "Dinner is already sorted") }
    static var onboardingNutritionBody: String { pick("Monte o cardápio da semana com as receitas da casa e registre o que cada um comeu.", "Plan the week's menu with your own recipes and log what each person ate.") }
    static var onboardingHealthName: String { pick("Saúde", "Health") }
    static var onboardingHealthTitle: String { pick("Treine sem perder a conta", "Train without losing count") }
    static var onboardingHealthBody: String { pick("Siga o treino série por série e veja seus objetivos avançarem.", "Follow your workout set by set and watch your goals move forward.") }
    static var onboardingTasksCalendarName: String { pick("Tarefas e calendário", "Tasks and calendar") }
    static var onboardingTasksCalendarTitle: String { pick("A semana à vista de todos", "The week, where everyone can see it") }
    static var onboardingTasksCalendarBody: String { pick("Rotinas, tarefas da casa e compromissos ficam juntos, e ninguém precisa lembrar de tudo sozinho.", "Routines, chores and events live together, so nobody has to remember it all alone.") }
    static var onboardingAssistantName: String { pick("Assistente", "Assistant") }
    static var onboardingAssistantTitle: String { pick("É só pedir", "Just ask") }
    static var onboardingAssistantBody: String { pick("Escreva o que precisa, do seu jeito. O assistente faz e confirma antes das mudanças importantes.", "Say what you need in your own words. The assistant does it, and checks with you before important changes.") }
}
