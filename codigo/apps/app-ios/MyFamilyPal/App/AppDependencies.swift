import Foundation
import MFPAuth
import MFPCommon
import MFPConfig
import MFPDesignSystem
import MFPFeatureAccount
import MFPFeatureAssistant
import MFPFeatureFamily
import MFPFeatureFoods
import MFPFeatureGoals
import MFPFeatureHome
import MFPFeatureMenu
import MFPFeatureRecipes
import MFPFeatureWorkouts
import MFPNavigation
import MFPNetworking
import MFPStorage
import MFPTelemetry
import SwiftUI

/// `tint` global = action-primary-bg (abeto); o chrome do sistema (Liquid Glass) herda dele.
enum MfpTint { static let color = MfpColor.actionPrimaryBg }

/// Módulos de feature montados por uma variante do app (ADR-0051): `MyFamilyPal/Live` liga os adaptadores reais (Dev e
/// Prod) e `MyFamilyPalMock` os simulados. Este arquivo é comum às duas e não conhece nenhum adaptador simulado.
struct FeatureModules {
    let account: AccountModule
    let family: FamilyModule
    let home: HomeModule
    let foods: FoodsModule
    let recipes: RecipesModule
    let menu: MenuModule
    let workouts: WorkoutsModule
    let goals: GoalsModule
    let assistant: AssistantModule
}

/// What the end of the session erases besides the cache. The session provider is made before the modules, so they arrive here later.
@MainActor private final class SignOutCleanup {
    var workouts: WorkoutsModule?
    var home: HomeModel?
    /// What the modules keep in memory while the app runs (DIV-1995, DIV-2100).
    var memory: @MainActor () -> Void = {}
}

/// Composition root: o único lugar que conhece todos os módulos e monta as dependências (injeção manual). Cada variante
/// chama `AppDependencies.variant()` (no seu próprio target) com a sessão, os destinos e os módulos dela.
@MainActor @Observable
final class AppDependencies {
    let config: AppConfig
    let router: AppRouter
    let session: any SessionProvider
    let telemetry: any Telemetry
    let cache: any CacheStore
    let apiClient: APIClient

    let account: AccountModule
    let family: FamilyModule
    let home: HomeModule
    let foods: FoodsModule
    let recipes: RecipesModule
    let menu: MenuModule
    let workouts: WorkoutsModule
    let goals: GoalsModule
    let assistant: AssistantModule
    /// The workout in progress, above the navigation of the main screens (RF-SAU-EXECUCAO-015).
    let sessionBar: SessionBarModel
    /// The Home's state, kept while the app runs (the Home keeps its data between destinations).
    let homeModel: HomeModel
    /// Modules the Home reads and shows here: those of the destinations this variant has (ADR-0051, DEC-330).
    var homeLaunched: HomeLaunched {
        HomeLaunched(assistant: router.available.contains(.assistant), nutrition: router.available.contains(.nutrition),
                     health: router.available.contains(.health))
    }
    @ObservationIgnored private let preferencesBackend: any PreferencesBackend
    /// The connection, for the screens that go read only offline (Home, Família, Diário).
    @ObservationIgnored private(set) var connectivity: any ConnectivityMonitor
    @ObservationIgnored private let reconnect: ReconnectRegistration
    /// Link aberto ao iniciar (só a variante Mock, nos testes E2E): no simulador o link universal de convite abre no
    /// Safari, porque o domínio do ambiente não é verificado (ADR-0044).
    private let launchLink: URL?

    /// `available`: destinos que a variante mostra (Dev e Prod: só os que têm serviço implementado). `offline` abre sem
    /// conexão, como no modo avião (RF-APP-DADOS-003/-004; só a variante Mock, porque o simulador não corta a rede pelo
    /// Maestro). `modules` recebe o cliente HTTP, a sessão, o ambiente de dados da família e o cache do aparelho já montados.
    /// `preferences` gives where the member's preferences live (ADR-0070): the service in Dev and Prod, memory in Mock.
    init(config: AppConfig, session inner: any SessionProvider, available: [MFPNavigation.Tab], launchLink: URL? = nil, offline: Bool = false,
         preferences: (_ client: APIClient) -> any PreferencesBackend,
         modules: (_ client: APIClient, _ session: any SessionProvider, _ data: FamilyDataEnvironment, _ cache: any CacheStore) -> FeatureModules) {
        // The order kept only on the device before ADR-0070 is left behind: the member's order now comes from the service.
        UserDefaults.standard.removeObject(forKey: AppRouter.legacyOrderKey)
        let router = AppRouter(preferences: MemberPreferencesStore(storage: UserDefaultsPendingStorage()), available: available)
        // Último estado de cada tela no aparelho (SwiftData, ADR-0038; RF-APP-DADOS-001); apagado ao sair da conta.
        let cache: any CacheStore = (try? SwiftDataCacheStore.make()) ?? InMemoryCacheStore()
        let cleanup = SignOutCleanup()
        let session = AppSession(inner: inner, onEnd: {
            // First what is still reading, so nothing is kept again after the erase.
            await cleanup.home?.sessionEnded()
            await cache.removeAll()
            await cleanup.workouts?.signedOut()
            await cleanup.memory()
            await router.sessionEnded()
        }, onBlocked: {
            // Several requests can be refused at once; the first one does it all.
            guard await router.entry != .accountBlocked else { return }
            await router.sessionBlocked()
            await cleanup.home?.sessionEnded()
            await cache.removeAll()
            await cleanup.workouts?.accountBlocked()
            await cleanup.memory()
        })
        self.config = config
        self.session = session
        // Redaction at the source before any adapter (ADR-0014); Firebase goes behind the port (PQ-088).
        let telemetry: any Telemetry = SanitizingTelemetry(NoopTelemetry())
        self.telemetry = telemetry
        self.cache = cache
        self.router = router
        self.launchLink = launchLink
        let apiClient = APIClient(baseURL: config.baseURL, middlewares: .standard(session: session) { telemetry.setLastTraceId($0) })
        self.apiClient = apiClient

        let connectivity: any ConnectivityMonitor = offline ? FixedConnectivity(online: false) : SystemConnectivity()
        self.connectivity = connectivity
        preferencesBackend = preferences(apiClient)
        // The connection is back: what waited is sent and the service is read again (ADR-0042).
        // Kept while the app runs: dropped, the registration would be cancelled at once.
        reconnect = connectivity.onReconnect { [weak router] in
            guard let store = router?.preferences else { return }
            Task { await store.retry(); await store.refresh() }
        }
        let built = modules(apiClient, session, FamilyDataEnvironment(connectivity: connectivity, cache: cache), cache)
        account = built.account
        built.account.savedProfile = SavedProfile(memberId: { await built.family.savedOwnMember() },
                                                          hasFamily: { await built.family.hasSavedFamily() },
                                                          remember: { await built.family.rememberFamily($0) },
                                                          forget: { await cache.removeAll() })
        family = built.family
        home = built.home
        homeModel = built.home.makeModel(preferences: router.preferences, connectivity: connectivity, deviceWorkout: { [useCases = built.workouts.useCases] in
            // The workout module keeps the open session on the device; the Home shows it in progress (RN-INI-PAINEL-005).
            await useCases.ongoing(memberId: $0).map { OpenWorkout(sessionId: $0.id, workoutId: $0.workoutId) }
        })
        cleanup.home = homeModel
        foods = built.foods
        recipes = built.recipes
        menu = built.menu
        workouts = built.workouts
        sessionBar = built.workouts.makeSessionBarModel()
        cleanup.workouts = built.workouts
        goals = built.goals
        assistant = built.assistant
        cleanup.memory = {
            built.family.signedOut()
            built.foods.signedOut()
            built.recipes.signedOut()
            built.menu.signedOut()
        }
        // Another family on the same account (DIV-2101): neither the modules nor the device keep the previous one (ADR-0038).
        router.onFamilyChange = { [weak self] in
            // Only an accepted invite gets here, and it has just kept whether the app may open without a connection
            // (not with new terms to accept, RF-IDF-AUTH-011 C03): erasing the rest does not take that (DIV-2210).
            let mayOpen = await self?.family.hasSavedFamily() ?? false
            // First what is still reading, so nothing is kept again after the erase.
            self?.homeModel.reset()
            await cache.removeAll()
            guard let self else { return }
            await family.rememberFamily(mayOpen)
            await leftMainArea()
            Task { await self.family.refreshBadge() }
        }
    }

    /// Primeira tela: introdução sem sessão; com sessão, o destino da conta (RF-IDF-AUTH-005/-006).
    func launch() async {
        guard !router.launched else { return }
        router.go(to: await AppLaunch.route(session))
        if router.entry == nil { await connectPreferences() }
        if let launchLink { handle(url: launchLink) }
    }

    /// Entering the main area with a session: the member's preferences (navigation order, Home) come from the service and
    /// changes go there (ADR-0070). Another member on the device starts from their own (DEC-034).
    func connectPreferences() async {
        guard let current = await session.currentSession() else { return }
        // The Família badge is read with the session, not when Família first opens (RF-APP-NAV-006, cr01 CMP-007).
        Task { await family.refreshBadge() }
        let member = current.userId
        // The greeting while GetMyContext loads (prototype "carregando").
        homeModel.sessionName = current.name
        let store = router.preferences
        guard store.member != member else { return }
        await store.configure(preferencesBackend, member: member).value
        store.reportSystemLanguage()
    }

    /// The main area closed without signing out: the person left the family (or was removed) and goes to "Criar família".
    /// Nothing the modules keep of that family is shown in the next one (DIV-1998). Family keeps the name of the family
    /// that was left, which that screen shows.
    func leftMainArea() async {
        await homeModel.leftFamily()
        foods.signedOut()
        recipes.signedOut()
        menu.signedOut()
        await workouts.leftFamily()
    }

    func handle(url: URL) {
        if let route = DeepLinkParser.route(for: url, allowedHosts: [config.environment.host]) {
            router.go(to: route)
        }
    }
}
