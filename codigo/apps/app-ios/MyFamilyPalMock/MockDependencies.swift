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
import MFPFeatureOnboarding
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
        let sessionProvider = InMemorySessionProvider(defaultsKey: "mfp.session.user")
        let offline = launchArgument("mfp.offline") == "1"
        return AppDependencies(config: config, session: sessionProvider,
                               available: MFPNavigation.Tab.defaultOrder,
                               launchLink: launchArgument("mfp.link").flatMap { URL(string: $0) },
                               offline: offline,
                               onboarding: onboarding(launchArgument("mfp.tour")),
                               preferences: { _ in DeviceMemberPreferences(session: sessionProvider, offline: offline) }) { _, session, data in
            FeatureModules(
                account: .fake(session: session, environment: environment, persona: persona),
                family: .fake(session: session, environment: environment, persona: persona, data: data),
                home: HomeModule(gateway: FakeHomeGateway(), clock: { FakeHomeGateway.timeOf(nil) }),
                foods: .fake(gateway: FakeFoodsGateway(answersAfter: .seconds(launchArgument("mfp.slow").flatMap(Int.init) ?? 0))),
                recipes: .fake(),
                menu: .fake(),
                workouts: .fake(alerts: WorkoutsModule.systemRestAlerts(now: clock), now: clock),
                goals: .fake(),
                assistant: AssistantModule(repository: FakeAssistantRepository())
            )
        }
    }

    /// `mfp.tour`: `0`, everything was seen; `1`, a device where nothing was; without it, the record of this device.
    private static func onboarding(_ option: String?) -> OnboardingModule {
        switch option {
        case "0": OnboardingModule(store: EverythingSeen())
        case "1": OnboardingModule(store: FileSeenStore(folder: .temporaryDirectory.appending(path: UUID().uuidString)))
        default: OnboardingModule()
        }
    }

    /// Argumentos de lançamento dos testes E2E (Maestro, ADR-0044): `mfp.persona` (`admin`, `nova` ou `dependente`),
    /// `mfp.link` (link de convite), `mfp.offline` (`1`: sem conexão) e `mfp.slow` (segundos até registrar um alimento responder). Aceita `-chave valor`, `chave=valor` e `chave valor`.
    static func launchArgument(_ key: String, arguments: [String] = ProcessInfo.processInfo.arguments) -> String? {
        for (i, arg) in arguments.enumerated() {
            let bare = arg.hasPrefix("-") ? String(arg.drop { $0 == "-" }) : arg
            if bare.hasPrefix(key + "=") { return String(bare.dropFirst(key.count + 1)) }
            if bare == key, i + 1 < arguments.count { return arguments[i + 1] }
        }
        return UserDefaults.standard.string(forKey: key)
    }
}

/// The module tour out of the way, for the tests of the other screens.
private struct EverythingSeen: SeenStore {
    func read() async -> Seen { Dictionary(uniqueKeysWithValues: TourDefinition.packaged.pages.map { ($0.id, $0.revision) }) }
    func record(_ change: Seen) async {}
}

/// Member preferences of the Mock variant (ADR-0051): the "service" is this device's `UserDefaults`, one entry per
/// member of the simulated session, so they survive relaunching the app in the E2E tests like the real service does. `offline`: it does not answer, so the app
/// keeps the change and sends it later (RF-APP-DADOS-005).
struct DeviceMemberPreferences: PreferencesBackend, @unchecked Sendable {
    let session: InMemorySessionProvider
    let offline: Bool
    private var defaults: UserDefaults { .standard }

    private func key() async -> String { "mfp.mock.preferences.\(await session.currentSession()?.userId ?? "none")" }

    func load() async throws -> MemberPreferences {
        if offline { throw URLError(.notConnectedToInternet) }
        guard let data = defaults.data(forKey: await key()) else { return MemberPreferences() }
        return (try? JSONDecoder().decode(MemberPreferences.self, from: data)) ?? MemberPreferences()
    }

    func save(_ update: PreferencesUpdate) async throws {
        let next = try await load().applying(update)  // throws without connection
        defaults.set(try JSONEncoder().encode(next), forKey: await key())
    }
}
