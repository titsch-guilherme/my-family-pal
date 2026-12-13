import Foundation
import MFPAuthFakes
import MFPConfig
import MFPFeatureAccount
import MFPFeatureAccountFakes
import MFPFeatureAssistant
import MFPFeatureAssistantFakes
import MFPFeatureFamily
import MFPFeatureFamilyFakes
import MFPFeatureFoods
import MFPFeatureFoodsFakes
import MFPFeatureGoals
import MFPFeatureGoalsFakes
import MFPFeatureHome
import MFPFeatureHomeFakes
import MFPFeatureMenu
import MFPFeatureMenuFakes
import MFPFeatureRecipes
import MFPFeatureRecipesFakes
import MFPFeatureWorkouts
import MFPFeatureWorkoutsFakes
import MFPNavigation

/// Variante Mock (ADR-0051): tudo em memória, sem rede nem login de verdade, com todos os destinos. É a variante dos
/// testes E2E (Maestro), das capturas e das demonstrações. Só este target liga os produtos `*Fakes`.
extension AppDependencies {
    static func variant(bundle: Bundle = .main) -> AppDependencies {
        let config = AppConfig.fromBundle(bundle)
        let environment = config.environment
        let persona = launchArgument("mfp.persona") ?? "admin"
        // The prototypes' clock (8 Dec 2026, 8:14) so the health screens match the sample data.
        let clock = FakeWorkoutsGateway.prototypeClock()
        return AppDependencies(config: config, session: InMemorySessionProvider(defaultsKey: "mfp.session.user"),
                               available: MFPNavigation.Tab.defaultOrder,
                               launchLink: launchArgument("mfp.link").flatMap { URL(string: $0) },
                               offline: launchArgument("mfp.offline") == "1") { _, session, data in
            FeatureModules(
                account: .fake(session: session, environment: environment, persona: persona),
                family: .fake(session: session, environment: environment, persona: persona, data: data),
                home: HomeModule(repository: FakeHomeRepository()),
                foods: FoodsModule(repository: FakeFoodsRepository()),
                recipes: RecipesModule(repository: FakeRecipesRepository()),
                menu: MenuModule(repository: FakeMenuRepository()),
                workouts: .fake(alerts: WorkoutsModule.systemRestAlerts(now: clock), now: clock),
                goals: .fake(),
                assistant: AssistantModule(repository: FakeAssistantRepository())
            )
        }
    }

    /// Argumentos de lançamento dos testes E2E (Maestro, ADR-0044): `mfp.persona` (`admin`, `nova` ou `dependente`),
    /// `mfp.link` (link de convite) e `mfp.offline` (`1`: sem conexão). Aceita `-chave valor`, `chave=valor` e `chave valor`.
    static func launchArgument(_ key: String, arguments: [String] = ProcessInfo.processInfo.arguments) -> String? {
        for (i, arg) in arguments.enumerated() {
            let bare = arg.hasPrefix("-") ? String(arg.drop { $0 == "-" }) : arg
            if bare.hasPrefix(key + "=") { return String(bare.dropFirst(key.count + 1)) }
            if bare == key, i + 1 < arguments.count { return arguments[i + 1] }
        }
        return UserDefaults.standard.string(forKey: key)
    }
}
