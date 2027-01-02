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
        let sessionProvider = InMemorySessionProvider(defaultsKey: "mfp.session.user")
        let offline = launchArgument("mfp.offline") == "1"
        return AppDependencies(config: config, session: sessionProvider,
                               available: MFPNavigation.Tab.defaultOrder,
                               launchLink: launchArgument("mfp.link").flatMap { URL(string: $0) },
                               offline: offline,
                               preferences: { _ in DeviceMemberPreferences(session: sessionProvider, offline: offline) }) { _, session, data, cache in
            FeatureModules(
                account: .fake(session: session, environment: environment, persona: persona),
                family: .fake(session: session, environment: environment, persona: persona, data: data),
                home: HomeModule(gateway: FakeHomeGateway(), store: DeviceHomeStore(cache: cache), clock: { FakeHomeGateway.timeOf(nil) }),
                foods: .fake(gateway: foods()),
                recipes: .fake(),
                menu: .fake(cache: data.cache),
                workouts: .fake(alerts: WorkoutsModule.systemRestAlerts(now: clock), now: clock),
                goals: .fake(),
                assistant: AssistantModule(repository: FakeAssistantRepository())
            )
        }
    }

    private static func seconds(_ key: String) -> Duration { .seconds(launchArgument(key).flatMap(Int.init) ?? 0) }

    private static func foods() -> FakeFoodsGateway {
        let gateway = FakeFoodsGateway(answersAfter: seconds("mfp.slow")), check = seconds("mfp.slowcheck")
        if check > .zero {
            Task {
                while !Task.isCancelled {
                    await gateway.holdReads(of: "guilherme")
                    while await gateway.waitingReads(of: "guilherme") == 0 { try? await Task.sleep(for: .milliseconds(100)) }
                    try? await Task.sleep(for: check)
                    await gateway.answerReads(of: "guilherme")
                }
            }
        }
        return gateway
    }

    /// Argumentos de lançamento dos testes E2E (Maestro, ADR-0044): `mfp.persona` (`admin`, `nova` ou `dependente`),
    /// `mfp.link` (link de convite), `mfp.offline` (`1`: sem conexão), `mfp.slow` (segundos até registrar um alimento ou a refeição planejada responder)
    /// e `mfp.slowcheck` (segundos até as restrições do Guilherme serem lidas). Aceita `-chave valor`, `chave=valor` e `chave valor`.
    static func launchArgument(_ key: String, arguments: [String] = ProcessInfo.processInfo.arguments) -> String? {
        for (i, arg) in arguments.enumerated() {
            let bare = arg.hasPrefix("-") ? String(arg.drop { $0 == "-" }) : arg
            if bare.hasPrefix(key + "=") { return String(bare.dropFirst(key.count + 1)) }
            if bare == key, i + 1 < arguments.count { return arguments[i + 1] }
        }
        return UserDefaults.standard.string(forKey: key)
    }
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
