import FirebaseCore
import Foundation
import MFPAuth
import MFPConfig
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

/// Variantes Dev e Prod (ADR-0051): login real no Cognito do ambiente (ADR-0015) e os serviços por HTTP. Só existem
/// os destinos com serviço implementado (Início, base da navegação, Saúde e Família); os outros ficam fora da navegação e
/// dos atalhos até o serviço deles existir. Este target não liga nenhum produto `*Fakes`.
extension AppDependencies {
    /// Destinos com serviço implementado. Um módulo novo entra aqui quando o serviço dele chegar a dev.
    /// Health stays out until the servico-saude stack is deployed in dev (DEC-121); its HTTP adapters are already wired.
    static let liveDestinations: [MFPNavigation.Tab] = [.home, .family]

    static func variant(bundle: Bundle = .main) -> AppDependencies {
        // Firebase do ambiente (Crashlytics; ADR-0012, ADR-0057). O plist vem de Firebase/<Dev|Prod> no build.
        if FirebaseApp.app() == nil, bundle.path(forResource: "GoogleService-Info", ofType: "plist") != nil {
            FirebaseApp.configure()
        }
        let config = AppConfig.fromBundle(bundle)
        let info = { (key: String) in (bundle.object(forInfoDictionaryKey: key) as? String) ?? "" }
        let session: any SessionProvider
        if let domain = URL(string: info("MFPAuthDomain")), domain.host() != nil, !info("MFPAuthClientId").isEmpty {
            let cognito = CognitoConfig(domain: domain, clientId: info("MFPAuthClientId"), redirectURI: info("MFPAuthRedirectURI"))
            session = CognitoSessionProvider(config: cognito, endpoint: HTTPTokenEndpoint(config: cognito),
                                             store: KeychainTokenStore(service: "\(bundle.bundleIdentifier ?? "mfp").auth"),
                                             authenticator: SystemWebAuthenticator())
        } else {
            // Falha fechada: sem Cognito configurado o login falha com erro; nunca cai na sessão simulada.
            session = UnconfiguredSessionProvider()
        }
        let environment = config.environment
        let unavailable = UnavailableRepository()
        return AppDependencies(config: config, session: session, available: liveDestinations) { client, session, data in
            FeatureModules(
                account: AccountModule(client: client, session: session, environment: environment),
                family: FamilyModule(client: client, session: session, environment: environment, data: data),
                home: HomeModule(repository: unavailable),
                foods: FoodsModule(repository: unavailable),
                recipes: RecipesModule(repository: unavailable),
                menu: MenuModule(repository: unavailable),
                // Health (module 03, phase 2 of ADR-0051; PR 68 review B1): the health service over HTTP.
                workouts: WorkoutsModule(client: client, alerts: WorkoutsModule.systemRestAlerts()),
                goals: .live(client: client),
                assistant: AssistantModule(repository: unavailable)
            )
        }
    }
}

/// Sessão de um build sem Cognito configurado: ninguém entra (o login responde `failed`).
private struct UnconfiguredSessionProvider: SessionProvider {
    func accessToken() async -> String? { nil }
    func currentSession() async -> Session? { nil }
    func signIn() async -> SignInOutcome { .failed }
    func signOut() async {}
}

/// Porta dos módulos ainda sem serviço: nunca é chamada, porque os destinos deles não aparecem em Dev e Prod.
private struct UnavailableRepository: HomeRepository, FoodsRepository, RecipesRepository, MenuRepository, AssistantRepository {
    struct NotImplemented: Error {}
    func load() async throws -> HomeOverview { throw NotImplemented() }
    func load() async throws -> FoodsOverview { throw NotImplemented() }
    func load() async throws -> RecipesOverview { throw NotImplemented() }
    func load() async throws -> MenuOverview { throw NotImplemented() }
    func load() async throws -> AssistantOverview { throw NotImplemented() }
}
