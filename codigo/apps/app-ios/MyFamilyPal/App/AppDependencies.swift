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

    init(config: AppConfig, session inner: any SessionProvider, useFakes: Bool) {
        let router = AppRouter()
        let session = AppSession(inner: inner) { await router.sessionEnded() }
        self.config = config
        self.session = session
        self.telemetry = NoopTelemetry()
        self.cache = InMemoryCacheStore()
        self.router = router
        self.apiClient = APIClient(baseURL: config.baseURL, middlewares: .standard(session: session))

        let environment = config.environment
        account = useFakes ? .fake(session: session, environment: environment) : AccountModule(client: apiClient, session: session, environment: environment)
        family = useFakes ? .fake(session: session, environment: environment) : FamilyModule(client: apiClient, session: session, environment: environment)
        home = HomeModule()
        foods = FoodsModule()
        recipes = RecipesModule()
        menu = MenuModule()
        workouts = WorkoutsModule()
        goals = GoalsModule()
        assistant = AssistantModule()
    }

    /// `MFPUseFakes` (Dev: YES por padrão) liga Account e Family em memória com a sessão falsa; senão, login real
    /// no Cognito do ambiente (ADR-0015) e os serviços por HTTP.
    static func live(bundle: Bundle = .main) -> AppDependencies {
        let config = AppConfig.fromBundle(bundle)
        let info = { (key: String) in (bundle.object(forInfoDictionaryKey: key) as? String) ?? "" }
        let useFakes = info("MFPUseFakes") == "YES"
        guard !useFakes, let domain = URL(string: info("MFPAuthDomain")), domain.host() != nil else {
            return AppDependencies(config: config, session: InMemorySessionProvider(defaultsKey: "mfp.session.user"), useFakes: true)
        }
        let cognito = CognitoConfig(domain: domain, clientId: info("MFPAuthClientId"), redirectURI: info("MFPAuthRedirectURI"))
        let session = CognitoSessionProvider(config: cognito, endpoint: HTTPTokenEndpoint(config: cognito),
                                             store: KeychainTokenStore(service: "\(bundle.bundleIdentifier ?? "mfp").auth"),
                                             authenticator: SystemWebAuthenticator())
        return AppDependencies(config: config, session: session, useFakes: false)
    }

    /// Primeira tela: introdução sem sessão; com sessão, o destino da conta (RF-IDF-AUTH-005/-006).
    func launch() async {
        guard !router.launched else { return }
        router.go(to: await session.currentSession() == nil ? .intro : .accountStart)
    }

    func handle(url: URL) {
        if let route = DeepLinkParser.route(for: url, allowedHosts: [config.environment.host]) {
            router.go(to: route)
        }
    }
}
