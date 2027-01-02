import Foundation

/// Top-level destinations (the same 5 as ADR-0028).
public enum Tab: String, CaseIterable, Hashable, Sendable {
    case home, nutrition, health, assistant, family
}

/// Typed routes: contract between modules. Features emit routes; only the app resolves them into screens.
public enum Route: Hashable, Sendable {
    case home
    /// Intro and login (RF-IDF-AUTH-002/-003), first screen without a session.
    case intro
    /// "Sua conta está bloqueada" (RF-IDF-AUTH-012), in place of the whole app; leaves only to the intro.
    case accountBlocked
    /// Destination after login (RF-IDF-AUTH-005): decides terms, create family or home.
    case accountStart
    case accountTerms
    case account
    case family
    case familyCreate
    case familyAdd
    case familyMember(id: String)
    /// "Sobre o app" and its screens, inside Family (RF-IDF-SOBRE-001 to -006).
    case familyAbout
    case familyAboutFaq
    case familyAboutLicenses
    case familyAboutLicense(id: String)
    /// Preferências of the account that uses the app (TELA-IDF-PREFERENCIAS, RF-IDF-MEMBRO-011 and -012, r27): opened from
    /// the own profile (on top of it) or, for the dependent with a linked account, from the Family tab.
    case familyPreferences
    /// Food diary of a member (RF-ALI-DIARIO-*), a Food section (Menu · Diary · Recipes · Foods).
    case diary
    case foods
    case recipes
    case menu
    /// Diário → Adicionar alimento with a recipe chosen ("Registrar no diário" of a recipe, RF-ALI-RECEITA-002).
    case diaryLogRecipe(recipeId: String)
    /// Alimentos → Cadastrar alimento ("Cadastrar alimento" while choosing an ingredient, RF-ALI-RECEITA-003 C05).
    case foodCreate
    /// Alimentos → Ler código de barras ("Código de barras" while choosing an ingredient, RF-ALI-RECEITA-013): the food found
    /// or registered goes back to the recipe.
    case ingredientBarcode
    /// Receitas → Nova receita ("Nova receita" of the menu without recipes, RF-ALI-CARDAPIO-002 C03).
    case recipeCreate
    /// Receitas on a meal group (`breakfast`, `lunchAndDinner`, `snacks`), the web's `?meal=` ("Adicionar" of the menu
    /// guide, RF-ALI-CARDAPIO-013 C02).
    case recipesOfGroup(meal: String)
    /// Diário → Metas diárias de macros of a member ("Ver meta da Marina" of the menu warnings, RF-ALI-CARDAPIO-009).
    case memberTargets(memberId: String)
    /// Diário on a member (each ring of the Home's family diary, RF-INI-PAINEL-002).
    case memberDiary(memberId: String)
    /// The screen "Hoje" of Cardápio ("Cardápio de hoje" of the Home, RF-INI-PAINEL-003).
    case menuToday
    case workouts
    /// Treinos on the workout in progress ("Voltar ao treino" of the Home, RF-INI-PAINEL-004).
    case workoutInProgress(workoutId: String?)
    /// Summary of a workout already saved, "Abrir resumo" of the assistant (RF-SAU-EXECUCAO-017).
    case savedWorkoutSummary(sessionId: String)
    case goals
    /// Creating one's own goal, over Objetivos (the guide of a new family and the empty widget of the Home, RF-INI-PASSOS-004 C04).
    case goalCreate
    /// Measurements, a Health section (Workouts · Goals · Measurements, RN-APP-NAV-008).
    case measurements
    /// Customize navigation (RF-APP-NAV-010), next to the preferences of the own profile.
    case navigationSettings
    case assistant
    case invite(token: String)
}

extension Route {
    /// Family stack that shows a route of "Sobre o app" (the hub below FAQ and Licenses, Licenses below one license).
    public var familyStack: [Route] {
        switch self {
        case .familyAboutFaq, .familyAboutLicenses: [.familyAbout, self]
        case .familyAboutLicense: [.familyAbout, .familyAboutLicenses, self]
        default: [self]
        }
    }

    /// Entry flows, without the app navigation (the person has no family yet).
    public var isEntry: Bool {
        switch self {
        case .intro, .accountStart, .accountTerms, .familyCreate: true
        default: false
        }
    }
}

public enum DeepLinkParser {
    /// Recognizes `https://<host>/invite/{token}`. `allowedHosts` comes from the environment configuration. Any token opens
    /// the invite: the Família module shows the ones without the format of an invite as unavailable (RF-IDF-CONVITE-011).
    public static func route(for url: URL, allowedHosts: Set<String>) -> Route? {
        guard url.scheme == "https", let host = url.host(), allowedHosts.contains(host) else { return nil }
        let parts = url.pathComponents.filter { $0 != "/" }
        guard parts.count == 2, parts[0] == "invite", !parts[1].isEmpty else { return nil }
        return .invite(token: parts[1])
    }
}

/// Port for features to request navigation without knowing other features.
public protocol Navigator: Sendable {
    @MainActor func go(to route: Route)
    /// A rota existe nesta variante do app? Telas escondem atalhos para destinos que a variante não mostra (ADR-0051).
    @MainActor func allows(_ route: Route) -> Bool
    /// The person now belongs to another family, on the same account: nothing on screen may stay from the previous one.
    /// Returns when what the device kept of that family is erased.
    @MainActor func familyChanged() async
}

extension Navigator {
    @MainActor public func allows(_ route: Route) -> Bool { true }
    @MainActor public func familyChanged() async {}
}
