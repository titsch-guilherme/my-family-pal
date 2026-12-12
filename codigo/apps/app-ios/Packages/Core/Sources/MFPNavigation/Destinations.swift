import Foundation
import Observation

// Destinos da navegação principal (01-requisitos-funcionais/00-compartilhado, navegacao-principal, RF-APP-NAV-*).
// Mesmas regras do web-app (`@mfp/web-navigation`) e do Android (`MfpDestination`): ordem padrão e do membro,
// barra com "Mais", destino dono de uma rota e seções.

extension Tab {
    /// Ordem padrão (RN-APP-NAV-001); módulo novo entra no fim, na ordem de lançamento.
    public static let defaultOrder: [Tab] = [.home, .nutrition, .health, .assistant, .family]

    /// O Início fica fixo na primeira posição (APP-P-07).
    public static let fixedFirst: Tab = .home

    /// A barra mostra no máximo cinco itens (RN-APP-NAV-002).
    public static let maxBarItems = 5

    /// Seções, na ordem do seletor (vazio: o destino é uma tela só). APP-P-03 para Alimentação.
    public var sections: [Route] {
        switch self {
        case .nutrition: [.menu, .recipes, .foods]
        case .health: [.workouts, .goals, .measurements]
        default: []
        }
    }

    /// Tela raiz: a primeira seção, quando há seções.
    public var root: Route {
        switch self {
        case .home: .home
        case .nutrition: .menu
        case .health: .workouts
        case .assistant: .assistant
        case .family: .family
        }
    }

    /// Destino dono de uma rota; `nil` nos fluxos de entrada e no convite. Perfil, conta e preferências ficam em Família.
    public static func of(_ route: Route) -> Tab? {
        switch route {
        case .home: .home
        case .menu, .recipes, .foods: .nutrition
        case .workouts, .goals, .measurements: .health
        case .assistant: .assistant
        case .family, .familyAdd, .familyMember, .account, .navigationSettings: .family
        default: nil
        }
    }

    /// Ordem do membro, válida: tira nomes desconhecidos ou repetidos, Início em primeiro, novos no fim.
    public static func normalize(_ saved: [String]?, available: [Tab] = defaultOrder) -> [Tab] {
        var out: [Tab] = []
        for name in saved ?? [] {
            if let tab = available.first(where: { $0.rawValue == name }), tab != fixedFirst, !out.contains(tab) { out.append(tab) }
        }
        for tab in available where tab != fixedFirst && !out.contains(tab) { out.append(tab) }
        return available.contains(fixedFirst) ? [fixedFirst] + out : out
    }

    /// Move uma posição (alternativa ao arrastar); o Início não sai do primeiro lugar.
    public static func move(_ order: [Tab], _ tab: Tab, by delta: Int) -> [Tab] {
        guard let from = order.firstIndex(of: tab), tab != fixedFirst else { return order }
        let to = from + delta
        guard order.indices.contains(to), order[to] != fixedFirst else { return order }
        var next = order
        next.remove(at: from)
        next.insert(tab, at: to)
        return next
    }

    /// RN-APP-NAV-002: até cinco itens mostram todos; com mais, os quatro primeiros e "Mais". A gaveta lista todos.
    public static func arrange<T>(_ ordered: [T], max: Int = maxBarItems) -> (bar: [T], more: [T], drawer: [T]) {
        ordered.count <= max ? (ordered, [], ordered) : (Array(ordered.prefix(max - 1)), Array(ordered.dropFirst(max - 1)), ordered)
    }

    /// RF-APP-NAV-010 C05: destino aberto pelo "Mais" marca o "Mais" como atual na barra (`nil` = "Mais").
    public static func barCurrent<T: Equatable>(_ current: T, in ordered: [T], max: Int = maxBarItems) -> T? {
        arrange(ordered, max: max).more.contains(current) ? nil : current
    }
}

/// Forma da navegação pela largura da janela (RF-APP-NAV-002, ADR-0028): barra abaixo de 600 pt, rail de 600 a 1199 e
/// gaveta a partir de 1200. Só a largura decide, não o tipo de aparelho nem a altura.
public enum NavigationForm: Sendable, Equatable {
    case bar, rail, drawer
    public static func forWidth(_ width: Double) -> NavigationForm {
        width >= 1200 ? .drawer : (width >= 600 ? .rail : .bar)
    }
}

/// Selo de atenção num destino (RF-APP-NAV-006): itens que falharam e exigem ação, com o texto do leitor de tela.
public struct DestinationBadge: Sendable, Hashable {
    public let count: Int
    public let label: String
    public init(count: Int, label: String) { self.count = count; self.label = label }
}

/// Selos publicados pelos módulos donos e lidos pela navegação (RN-APP-NAV-007). `nil` apaga (resolvido).
@MainActor @Observable
public final class DestinationBadges {
    public static let shared = DestinationBadges()
    public private(set) var badges: [Tab: DestinationBadge] = [:]
    public init() {}
    public func publish(_ tab: Tab, _ badge: DestinationBadge?) {
        if let badge, badge.count > 0 { badges[tab] = badge } else { badges[tab] = nil }
    }
}
