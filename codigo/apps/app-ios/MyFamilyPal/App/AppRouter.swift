import MFPNavigation
import Observation

/// Estado de navegação do app. Implementa a porta `Navigator` do core para as features.
@MainActor @Observable
final class AppRouter: Navigator {
    var selectedTab: Tab = .home
    /// Fluxo de entrada em tela cheia, sem as abas (introdução, destino após o login, termos, criar família).
    /// `nil` enquanto o app ainda não sabe se há sessão: mostra a abertura.
    var entry: Route? = nil
    var launched = false
    var familyPath: [Route] = []
    var showingAccount = false
    var pendingInviteToken: String?

    func go(to route: Route) {
        launched = true
        switch route {
        case .intro, .accountStart, .accountTerms, .familyCreate:
            entry = route
            showingAccount = false
            return
        case .invite(let token):
            pendingInviteToken = token
            return
        case .account:
            showingAccount = true
            return
        default:
            break
        }
        // Saindo do destino da conta (abertura com sessão), um convite recebido na abertura (link frio) continua na
        // frente; nas demais navegações (inclusive as do próprio convite) ele fecha.
        if entry != .accountStart { pendingInviteToken = nil }
        entry = nil
        showingAccount = false
        switch route {
        case .home: selectedTab = .home
        case .foods, .recipes, .menu: selectedTab = .nutrition
        case .workouts, .goals: selectedTab = .health
        case .assistant: selectedTab = .assistant
        case .family:
            selectedTab = .family
            familyPath = []
        case .familyMember, .familyAdd:
            selectedTab = .family
            familyPath = [route]
        default: break
        }
    }

    /// Sessão encerrada (sair, excluir conta): volta à introdução; um convite aberto continua na frente.
    func sessionEnded() {
        familyPath = []
        go(to: .intro)
    }
}
