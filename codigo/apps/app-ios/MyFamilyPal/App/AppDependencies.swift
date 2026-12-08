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

    init(config: AppConfig, session: any SessionProvider, useFakes: Bool) {
        self.config = config
        self.session = session
        self.telemetry = NoopTelemetry()
        self.cache = InMemoryCacheStore()
        self.router = AppRouter()
        self.apiClient = APIClient(baseURL: config.baseURL, middlewares: .standard(session: session))

        account = AccountModule()
        family = useFakes ? .fake() : FamilyModule(client: apiClient)
        home = HomeModule()
        foods = FoodsModule()
        recipes = RecipesModule()
        menu = MenuModule()
        workouts = WorkoutsModule()
        goals = GoalsModule()
        assistant = AssistantModule()
    }

    /// Dev usa o repositório fake de Family até o back-end e o login existirem; prod usa HTTP.
    static func live(bundle: Bundle = .main) -> AppDependencies {
        let config = AppConfig.fromBundle(bundle)
        return AppDependencies(config: config, session: InMemorySessionProvider(),
                               useFakes: config.environment == .dev)
    }

    func handle(url: URL) {
        if let route = DeepLinkParser.route(for: url, allowedHosts: [config.environment.host]) {
            router.go(to: route)
        }
    }
}
