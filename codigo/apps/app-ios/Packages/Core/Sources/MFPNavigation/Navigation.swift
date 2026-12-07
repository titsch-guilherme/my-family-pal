import Foundation

/// Destinos de topo (mesmos 5 do ADR-0028).
public enum Tab: String, CaseIterable, Hashable, Sendable {
    case home, nutrition, health, assistant, family
}

/// Rotas tipadas: contrato entre módulos. Features emitem rotas; só o app as resolve em telas.
public enum Route: Hashable, Sendable {
    case home
    case account
    case family
    case familyMember(id: String)
    case foods
    case recipes
    case menu
    case workouts
    case goals
    case assistant
    case invite(token: String)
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
}
