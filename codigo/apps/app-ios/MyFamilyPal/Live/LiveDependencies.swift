import FirebaseCore
#if MFP_TEST_SIGN_IN
import FirebaseRemoteConfig
#endif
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
/// os destinos com serviço implementado e liberados no ambiente (Início, Saúde e Família; Alimentação só em dev); os outros ficam fora da navegação e
/// dos atalhos até o serviço deles existir. Este target não liga nenhum produto `*Fakes`.
extension AppDependencies {
    /// Destinos com serviço implementado e liberado no ambiente (`LiveDestinations`, DEC-343).
    static func liveDestinations(_ environment: AppEnvironment) -> [MFPNavigation.Tab] { LiveDestinations.tabs(isDev: environment == .dev) }

    static func variant(bundle: Bundle = .main) -> AppDependencies {
        // Firebase do ambiente (Crashlytics; ADR-0012, ADR-0057). O plist vem de Firebase/<Dev|Prod> no build.
        if FirebaseApp.app() == nil, bundle.path(forResource: "GoogleService-Info", ofType: "plist") != nil {
            FirebaseApp.configure()
        }
        let config = AppConfig.fromBundle(bundle)
        let info = { (key: String) in (bundle.object(forInfoDictionaryKey: key) as? String) ?? "" }
        let session: any SessionProvider
        var testSignIn: any TestSignIn = NoTestSignIn()
        if let domain = URL(string: info("MFPAuthDomain")), domain.host() != nil, !info("MFPAuthClientId").isEmpty {
            let cognito = CognitoConfig(domain: domain, clientId: info("MFPAuthClientId"), redirectURI: info("MFPAuthRedirectURI"))
            let store = KeychainTokenStore(service: "\(bundle.bundleIdentifier ?? "mfp").auth")
            #if MFP_TEST_SIGN_IN
            // Dev build only (ADR-0066): password flow of E2E test accounts, shown behind the Remote Config toggle.
            if config.environment == .dev {
                let provider = CognitoSessionProvider(config: cognito, endpoint: HTTPTokenEndpoint(config: cognito), store: store,
                                                      authenticator: SystemWebAuthenticator(), passwords: HTTPPasswordAuthAPI(config: cognito))
                session = provider
                testSignIn = ToggledTestSignIn(passwords: provider, toggle: TestSignInToggle.isOn)
            } else {
                session = CognitoSessionProvider(config: cognito, endpoint: HTTPTokenEndpoint(config: cognito), store: store, authenticator: SystemWebAuthenticator())
            }
            #else
            session = CognitoSessionProvider(config: cognito, endpoint: HTTPTokenEndpoint(config: cognito), store: store, authenticator: SystemWebAuthenticator())
            #endif
        } else {
            // Falha fechada: sem Cognito configurado o login falha com erro; nunca cai na sessão simulada.
            session = UnconfiguredSessionProvider()
        }
        let environment = config.environment
        let unavailable = UnavailableRepository()
        return AppDependencies(config: config, session: session, available: liveDestinations(environment),
                               preferences: { HTTPPreferencesBackend(client: $0) }) { client, session, data, cache in
            FeatureModules(
                account: AccountModule(client: client, session: session, environment: environment, testSignIn: testSignIn),
                family: FamilyModule(client: client, session: session, environment: environment, data: data),
                home: .live(client: client, cache: cache),
                foods: FoodsModule(client: client),
                recipes: RecipesModule(client: client),
                menu: MenuModule(client: client, cache: data.cache),
                // Health (module 03, phase 2 of ADR-0051; PR 68 review B1): the health service over HTTP.
                workouts: WorkoutsModule(client: client, alerts: WorkoutsModule.systemRestAlerts(), currentUser: { await session.currentSession()?.userId }),
                goals: .live(client: client),
                assistant: AssistantModule(repository: unavailable)
            )
        }
    }
}

#if MFP_TEST_SIGN_IN
/// Toggle `auth_password_sign_in_ui_enabled` of Firebase Remote Config (ADR-0066, RN-IDF-TESTE-006). Only compiled in
/// the Dev configuration. Off by default, without Firebase (no GoogleService-Info.plist) and when the fetch fails.
enum TestSignInToggle {
    static let key = "auth_password_sign_in_ui_enabled"

    @Sendable static func isOn() async -> Bool {
        guard FirebaseApp.app() != nil else { return false }
        let remote = RemoteConfig.remoteConfig()
        let settings = RemoteConfigSettings()
        #if DEBUG
        settings.minimumFetchInterval = 0
        #else
        settings.minimumFetchInterval = 3600
        #endif
        remote.configSettings = settings
        remote.setDefaults([key: false as NSObject])
        _ = try? await remote.fetchAndActivate()
        return remote.configValue(forKey: key).boolValue
    }
}
#endif

/// Sessão de um build sem Cognito configurado: ninguém entra (o login responde `failed`).
private struct UnconfiguredSessionProvider: SessionProvider {
    func accessToken() async -> String? { nil }
    func currentSession() async -> Session? { nil }
    func signIn() async -> SignInOutcome { .failed }
    func signOut() async {}
}

/// Porta dos módulos ainda sem serviço: nunca é chamada, porque os destinos deles não aparecem em Dev e Prod.
private struct UnavailableRepository: AssistantRepository {
    struct NotImplemented: Error {}
    func load() async throws -> AssistantOverview { throw NotImplemented() }
}
