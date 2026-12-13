import Foundation

/// Destinos de topo (mesmos 5 do ADR-0028).
public enum Tab: String, CaseIterable, Hashable, Sendable {
    case home, nutrition, health, assistant, family
}

/// Rotas tipadas: contrato entre módulos. Features emitem rotas; só o app as resolve em telas.
public enum Route: Hashable, Sendable {
    case home
    /// Introdução e login (RF-IDF-AUTH-002/-003), primeira tela sem sessão.
    case intro
    /// Destino após o login (RF-IDF-AUTH-005): decide termos, criar família ou início.
    case accountStart
    case accountTerms
    case account
    case family
    case familyCreate
    case familyAdd
    case familyMember(id: String)
    case foods
    case recipes
    case menu
    case workouts
    case goals
    /// Medidas, seção de Saúde (Treinos · Objetivos · Medidas, RN-APP-NAV-008).
    case measurements
    /// Personalizar navegação (RF-APP-NAV-010), junto das preferências do próprio perfil.
    case navigationSettings
    case assistant
    case invite(token: String)
}

extension Route {
    /// Fluxos de entrada, sem a navegação do app (a pessoa ainda não tem família).
    public var isEntry: Bool {
        switch self {
        case .intro, .accountStart, .accountTerms, .familyCreate: true
        default: false
        }
    }
}

public enum DeepLinkParser {
    /// Reconhece `https://<host>/invite/{token}`. `allowedHosts` vem da configuração do ambiente.
    public static func route(for url: URL, allowedHosts: Set<String>) -> Route? {
        guard url.scheme == "https", let host = url.host(), allowedHosts.contains(host) else { return nil }
        let parts = url.pathComponents.filter { $0 != "/" }
        guard parts.count == 2, parts[0] == "invite", !parts[1].isEmpty else { return nil }
        return .invite(token: parts[1])
    }
}

/// Porta para features pedirem navegação sem conhecer outras features.
public protocol Navigator: Sendable {
    @MainActor func go(to route: Route)
    /// A rota existe nesta variante do app? Telas escondem atalhos para destinos que a variante não mostra (ADR-0051).
    @MainActor func allows(_ route: Route) -> Bool
}

extension Navigator {
    @MainActor public func allows(_ route: Route) -> Bool { true }
}
