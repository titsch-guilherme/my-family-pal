// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão.
// en-US (idioma primário) e pt-BR. O idioma vem do aparelho (`Locale.preferredLanguages`); pt* usa pt-BR, o resto en-US (RNF-I18N-001).
// swiftlint:disable all
import Foundation

enum T {
    /// Idioma dos textos; os testes podem fixar.
    nonisolated(unsafe) static var portuguese: Bool = Locale.preferredLanguages.first?.hasPrefix("pt") ?? false
    private static func pick(_ pt: String, _ en: String) -> String { portuguese ? pt : en }

    static var commonRetry: String { pick("Tentar de novo", "Try again") }
    static var homeError: String { pick("Não foi possível carregar. Tente de novo em instantes.", "Couldn't load. Try again in a moment.") }
    static var homeTitle: String { pick("Início", "Home") }
    static var navMenu: String { pick("Alimentação", "Food") }
    static var navWorkouts: String { pick("Saúde", "Health") }
    static var navAssistant: String { pick("Assistente", "Assistant") }
    static var navFamily: String { pick("Família", "Family") }
    static var homeFoods: String { pick("Alimentos", "Foods") }
    static var homeRecipes: String { pick("Receitas", "Recipes") }
    static var homeGoals: String { pick("Objetivos", "Goals") }
    static var profileTitle: String { pick("Seu perfil", "Your profile") }
    static var homePlaceholderBody: String { pick("Painel do dia da família.", "The family's daily dashboard.") }
    static var navWorkoutsSection: String { pick("Treinos", "Workouts") }
    static var navMeasurements: String { pick("Medidas", "Measurements") }
    static var navMenuSection: String { pick("Cardápio", "Menu") }
    static var dataRefresh: String { pick("Atualizar", "Refresh") }
    static var dataRefreshing: String { pick("Atualizando", "Refreshing") }
    static var dataRefreshed: String { pick("Atualizado", "Updated") }
    static func dataOfflineShowing(_ time: String) -> String { pick("Sem conexão, mostrando dados de \(time)", "Offline, showing data from \(time)") }
    static func dataRefreshFailedShowing(_ time: String) -> String { pick("Não foi possível atualizar, mostrando dados de \(time)", "Couldn't refresh, showing data from \(time)") }
    static func dataOfflinePull(_ time: String) -> String { pick("Sem conexão. Os dados são de \(time)", "Offline. Data is from \(time)") }
    static var dataOfflineAction: String { pick("Sem conexão. Tente quando estiver online", "Offline. Try again when you're online") }
    static var nutritionBreakfast: String { pick("Café da manhã", "Breakfast") }
    static var nutritionLunch: String { pick("Almoço", "Lunch") }
    static var nutritionAfternoonSnack: String { pick("Lanche da tarde", "Afternoon snack") }
    static var nutritionDinner: String { pick("Jantar", "Dinner") }
    static var nutritionLateSnack: String { pick("Lanche da noite", "Late-night snack") }
    static var nutritionToday: String { pick("Hoje", "Today") }
    static var nutritionTomorrow: String { pick("Amanhã", "Tomorrow") }
    static var navDiary: String { pick("Diário", "Diary") }
    static var menuStatusDraft: String { pick("Rascunho", "Draft") }
    static func homeGreetingMorning(_ name: String) -> String { pick("Bom dia, \(name)", "Good morning, \(name)") }
    static func homeGreetingAfternoon(_ name: String) -> String { pick("Boa tarde, \(name)", "Good afternoon, \(name)") }
    static func homeGreetingEvening(_ name: String) -> String { pick("Boa noite, \(name)", "Good evening, \(name)") }
    static var homeLoading: String { pick("Carregando o Início", "Loading Home") }
    static var homeStepsTitle: String { pick("Primeiros passos", "Getting started") }
    static var homeStepAddMembers: String { pick("Adicionar membros", "Add members") }
    static var homeStepFirstRecipe: String { pick("Cadastrar a primeira receita", "Add your first recipe") }
    static var homeStepFirstWorkout: String { pick("Cadastrar o primeiro treino", "Add your first workout") }
    static var homeStepTalkToAssistant: String { pick("Falar com o assistente", "Talk to the assistant") }
    static var homeDismiss: String { pick("Dispensar", "Dismiss") }
    static func homeNoticePosition(_ position: Int, _ total: Int) -> String { pick("\(position) de \(total)", "\(position) of \(total)") }
    static func homeNoticeMenuWeek(_ range: String) -> String { pick("Semana de \(range)", "Week of \(range)") }
    static var homeNoticeDraftMenu: String { pick("O rascunho do cardápio está pronto para você revisar", "The menu draft is ready for you to review") }
    static var homeNoticeDraftMenuAction: String { pick("Revisar cardápio", "Review menu") }
    static var homeNoticeNoMenu: String { pick("Ainda não há cardápio para esta semana", "There's no menu for this week yet") }
    static var homeNoticeNoMenuAction: String { pick("Gerar cardápio", "Generate menu") }
    static func homeNoticeFailedInvite(_ name: String) -> String { pick("O convite para \(name) não foi entregue", "The invite for \(name) wasn't delivered") }
    static var homeNoticeFailedInviteAction: String { pick("Ver convite", "View invite") }
    static func homeNextMeal(_ meal: String) -> String { pick("Próxima refeição · \(meal)", "Next meal · \(meal)") }
    static var homeMealLoadError: String { pick("Não foi possível carregar a refeição", "Couldn't load the meal") }
    static var homeWorkoutLoadError: String { pick("Não foi possível carregar o treino", "Couldn't load the workout") }
    static var homeNoticesLoadError: String { pick("Não foi possível carregar os avisos", "Couldn't load the notices") }
    static var homeStepsLoadError: String { pick("Não foi possível carregar os primeiros passos", "Couldn't load the getting started steps") }
    static var homeShortcutsTitle: String { pick("Atalhos", "Shortcuts") }
    static var homeAssistantEntry: String { pick("Peça algo ao assistente…", "Ask the assistant something…") }
    static func menuRangeSameMonth(_ start: String, _ end: String, _ month: String) -> String { pick("\(start) a \(end) de \(month)", "\(month) \(start) to \(end)") }
    static func menuRangeTwoMonths(_ start: String, _ startMonth: String, _ end: String, _ endMonth: String) -> String { pick("\(start) de \(startMonth) a \(end) de \(endMonth)", "\(startMonth) \(start) to \(endMonth) \(end)") }
    static func workoutsNextWorkout(_ when: String) -> String { pick("Próximo treino · \(when)", "Next workout · \(when)") }
}
