import MFPNavigation
import Observation

/// Estado de navegação do app. Implementa a porta `Navigator` do core para as features.
@MainActor @Observable
final class AppRouter: Navigator {
    var selectedTab: Tab = .home
    var pendingInviteToken: String?

    func go(to route: Route) {
        switch route {
        case .home: selectedTab = .home
        case .foods, .recipes, .menu: selectedTab = .nutrition
        case .workouts, .goals: selectedTab = .health
        case .assistant: selectedTab = .assistant
        case .account, .family, .familyMember: selectedTab = .family
        case .invite(let token):
            pendingInviteToken = token
            selectedTab = .family
        }
    }
}
