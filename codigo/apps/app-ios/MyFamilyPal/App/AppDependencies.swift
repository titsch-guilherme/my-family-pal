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

/// Composition root: o único lugar que conhece todos os módulos e monta as dependências (injeção manual).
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
    /// Link aberto ao iniciar (testes E2E com os adaptadores simulados): no simulador o link universal de convite
    /// abre no Safari, porque o domínio do ambiente não é verificado (ADR-0044).
    private let launchLink: URL?

    /// `useFakes`: Account and Family in memory; `healthFakes`: Workouts and Goals in memory (only with `MFPUseFakes`,
    /// see `AdapterMode`).
    init(config: AppConfig, session inner: any SessionProvider, useFakes: Bool, healthFakes: Bool, persona: String = "admin",
         launchLink: URL? = nil, offline: Bool = false) {
        let router = AppRouter()
        // Último estado de cada tela no aparelho (SwiftData, ADR-0038; RF-APP-DADOS-001); apagado ao sair da conta.
        let cache: any CacheStore = (try? SwiftDataCacheStore.make()) ?? InMemoryCacheStore()
        let session = AppSession(inner: inner) {
            await cache.removeAll()
            await router.sessionEnded()
        }
        self.config = config
        self.session = session
        self.telemetry = NoopTelemetry()
        self.cache = cache
        self.router = router
        self.launchLink = launchLink
        self.apiClient = APIClient(baseURL: config.baseURL, middlewares: .standard(session: session))

        let environment = config.environment
        // `mfp.offline` (só com os adaptadores em memória): o app abre sem conexão, como no modo avião (RF-APP-DADOS-003/-004);
        // o simulador não tem como cortar a rede pelo Maestro.
        let connectivity: any ConnectivityMonitor = offline ? FixedConnectivity(online: false) : SystemConnectivity()
        let data = FamilyDataEnvironment(connectivity: connectivity, cache: cache)
        account = useFakes ? .fake(session: session, environment: environment, persona: persona) : AccountModule(client: apiClient, session: session, environment: environment)
        family = useFakes ? .fake(session: session, environment: environment, persona: persona, data: data) : FamilyModule(client: apiClient, session: session, environment: environment, data: data)
        home = HomeModule()
        foods = FoodsModule()
        recipes = RecipesModule()
        menu = MenuModule()
        // Simulados: o relógio do protótipo (8/12/2026 8:14), para as telas baterem com os dados de exemplo.
        if healthFakes {
            let clock = FakeWorkoutsGateway.prototypeClock()
            workouts = WorkoutsModule.fake(alerts: WorkoutsModule.systemRestAlerts(now: clock), now: clock)
        } else {
            workouts = WorkoutsModule(client: apiClient, alerts: WorkoutsModule.systemRestAlerts())
        }
        goals = healthFakes ? .fake() : .live(client: apiClient)
        assistant = AssistantModule()
    }

    /// `MFPUseFakes` (Dev: YES por padrão) liga Account, Family e Saúde em memória com a sessão falsa; senão, login real
    /// no Cognito do ambiente (ADR-0015) e os serviços por HTTP. Without a Cognito domain (Prod today) the session is the
    /// in-memory one, but Saúde stays on HTTP: the health fakes come in only with the flag (`AdapterMode`, DEC-082).
    static func live(bundle: Bundle = .main) -> AppDependencies {
        let config = AppConfig.fromBundle(bundle)
        let info = { (key: String) in (bundle.object(forInfoDictionaryKey: key) as? String) ?? "" }
        let mode = AdapterMode.resolve(useFakes: info("MFPUseFakes"), authDomain: info("MFPAuthDomain"))
        let flag = mode.healthFakes  // MFPUseFakes == YES
        guard !mode.accountFakes, let domain = URL(string: info("MFPAuthDomain")) else {
            return AppDependencies(config: config, session: InMemorySessionProvider(defaultsKey: "mfp.session.user"), useFakes: true,
                                   healthFakes: mode.healthFakes,
                                   persona: flag ? launchArgument("mfp.persona") ?? "admin" : "admin",
                                   launchLink: flag ? launchArgument("mfp.link").flatMap { URL(string: $0) } : nil,
                                   offline: flag && launchArgument("mfp.offline") == "1")
        }
        let cognito = CognitoConfig(domain: domain, clientId: info("MFPAuthClientId"), redirectURI: info("MFPAuthRedirectURI"))
        let session = CognitoSessionProvider(config: cognito, endpoint: HTTPTokenEndpoint(config: cognito),
                                             store: KeychainTokenStore(service: "\(bundle.bundleIdentifier ?? "mfp").auth"),
                                             authenticator: SystemWebAuthenticator())
        return AppDependencies(config: config, session: session, useFakes: false, healthFakes: false)
    }

    /// Argumentos de lançamento dos testes E2E (Maestro, ADR-0044), lidos só com os adaptadores em memória:
    /// `mfp.persona` (`admin`, `nova` ou `dependente`), `mfp.link` (link de convite) e `mfp.offline` (`1`: sem conexão). Aceita `-chave valor`, `chave=valor` e `chave valor`.
    static func launchArgument(_ key: String, arguments: [String] = ProcessInfo.processInfo.arguments) -> String? {
        for (i, arg) in arguments.enumerated() {
            let bare = arg.hasPrefix("-") ? String(arg.drop { $0 == "-" }) : arg
            if bare.hasPrefix(key + "=") { return String(bare.dropFirst(key.count + 1)) }
            if bare == key, i + 1 < arguments.count { return arguments[i + 1] }
        }
        return UserDefaults.standard.string(forKey: key)
    }

    /// Primeira tela: introdução sem sessão; com sessão, o destino da conta (RF-IDF-AUTH-005/-006).
    func launch() async {
        guard !router.launched else { return }
        router.go(to: await AppLaunch.route(session))
        if let launchLink { handle(url: launchLink) }
    }

    func handle(url: URL) {
        if let route = DeepLinkParser.route(for: url, allowedHosts: [config.environment.host]) {
            router.go(to: route)
        }
    }
}
