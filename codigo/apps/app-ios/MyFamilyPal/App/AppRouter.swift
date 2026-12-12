import Foundation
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
    /// "Mais" (RN-APP-NAV-002) e Personalizar navegação (RF-APP-NAV-010).
    var showingMore = false
    var showingNavigationSettings = false
    /// Última seção usada em cada destino com seções (RN-APP-NAV-008); abre na primeira na primeira visita.
    var sections: [Tab: Route] = [:]
    /// Aumenta quando o membro toca no destino atual já na raiz: a tela rola ao topo (APP-P-01).
    var reselections = 0

    /// Ordem dos destinos do membro (RN-APP-NAV-013), guardada no aparelho. Valer em todos os aparelhos dele depende do
    /// endpoint de preferências do membro (adaptador remoto a fazer).
    var navigationOrder: [Tab] = Tab.normalize(UserDefaults.standard.stringArray(forKey: AppRouter.orderKey))

    static let orderKey = "mfp.navigation.order"

    func saveNavigationOrder(_ order: [Tab]?) {
        if let order { UserDefaults.standard.set(order.map(\.rawValue), forKey: Self.orderKey) } else { UserDefaults.standard.removeObject(forKey: Self.orderKey) }
        navigationOrder = Tab.normalize(order?.map(\.rawValue))
    }

    /// Seção atual de um destino com seções.
    func section(of tab: Tab) -> Route { sections[tab] ?? tab.root }

    /// Toque num destino da navegação (RF-APP-NAV-003): troca, preservando o estado; no atual, volta à raiz ou rola ao topo.
    func select(_ tab: Tab) {
        showingMore = false
        guard tab == selectedTab else { selectedTab = tab; return }
        if tab == .family && !familyPath.isEmpty { familyPath = [] } else { reselections += 1 }
    }

    /// Treinos fora da tela raiz (biblioteca, execução, resumo): a barra some, como nas telas empilhadas.
    var workoutsDeep = false
    /// Objetivos ou Medidas fora da tela raiz (progresso, formulário, avaliação).
    var goalsDeep = false

    /// Tela raiz do destino atual (a barra aparece só nela, RN-APP-NAV-006).
    var atRoot: Bool {
        switch selectedTab {
        case .family: familyPath.isEmpty
        case .health: !(workoutsDeep && section(of: .health) == .workouts)
            && !(goalsDeep && [.goals, .measurements].contains(section(of: .health)))
        default: true
        }
    }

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
        case .navigationSettings:
            showingMore = false
            showingNavigationSettings = true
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
        case .foods, .recipes, .menu:
            selectedTab = .nutrition
            sections[.nutrition] = route
        case .workouts, .goals, .measurements:
            selectedTab = .health
            sections[.health] = route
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
