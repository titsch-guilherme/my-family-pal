import Foundation
import Observation

// Main navigation destinations (01-requisitos-funcionais/00-compartilhado, navegacao-principal, RF-APP-NAV-*).
// Same rules as the web-app (`@mfp/web-navigation`) and Android (`MfpDestination`): default and member order,
// bar with "Mais", owning destination of a route and sections.

extension Tab {
    /// Default order (RN-APP-NAV-001); a new module goes at the end, in launch order.
    public static let defaultOrder: [Tab] = [.home, .nutrition, .health, .assistant, .family]

    /// Home stays fixed in the first position (APP-P-07).
    public static let fixedFirst: Tab = .home

    /// The bar shows at most five items (RN-APP-NAV-002).
    public static let maxBarItems = 5

    /// Sections, in selector order (empty: the destination is a single screen). APP-P-03 for Food; Diary first (DEC-526).
    public var sections: [Route] {
        switch self {
        case .nutrition: [.diary, .menu, .recipes, .foods]
        case .health: [.workouts, .goals, .measurements]
        default: []
        }
    }

    /// Root screen: the first section, when there are sections.
    public var root: Route {
        switch self {
        case .home: .home
        case .nutrition: .diary
        case .health: .workouts
        case .assistant: .assistant
        case .family: .family
        }
    }

    /// Destination that owns a route; `nil` in the entry flows and the invite. Profile, account and preferences live in Family.
    public static func of(_ route: Route) -> Tab? {
        switch route {
        case .home: .home
        case .menu, .diary, .recipes, .foods, .diaryLogRecipe, .foodCreate, .ingredientBarcode, .recipeCreate, .recipesOfGroup,
             .memberTargets, .memberDiary, .menuToday: .nutrition
        case .workouts, .workoutInProgress, .savedWorkoutSummary, .goals, .goalCreate, .measurements: .health
        case .assistant: .assistant
        case .family, .familyAdd, .familyMember, .account, .navigationSettings,
             .familyAbout, .familyAboutFaq, .familyAboutLicenses, .familyAboutLicense, .familyPreferences: .family
        default: nil
        }
    }

    /// Member order, validated: drops unknown or repeated names, Home first, new ones at the end.
    public static func normalize(_ saved: [String]?, available: [Tab] = defaultOrder) -> [Tab] {
        var out: [Tab] = []
        for name in saved ?? [] {
            if let tab = available.first(where: { $0.rawValue == name }), tab != fixedFirst, !out.contains(tab) { out.append(tab) }
        }
        for tab in available where tab != fixedFirst && !out.contains(tab) { out.append(tab) }
        return available.contains(fixedFirst) ? [fixedFirst] + out : out
    }

    /// Moves one position (alternative to dragging); Home does not leave the first place.
    public static func move(_ order: [Tab], _ tab: Tab, by delta: Int) -> [Tab] {
        guard let from = order.firstIndex(of: tab), tab != fixedFirst else { return order }
        let to = from + delta
        guard order.indices.contains(to), order[to] != fixedFirst else { return order }
        var next = order
        next.remove(at: from)
        next.insert(tab, at: to)
        return next
    }

    /// RN-APP-NAV-002: up to five items shows them all; with more, the first four and "Mais". The drawer lists all.
    public static func arrange<T>(_ ordered: [T], max: Int = maxBarItems) -> (bar: [T], more: [T], drawer: [T]) {
        ordered.count <= max ? (ordered, [], ordered) : (Array(ordered.prefix(max - 1)), Array(ordered.dropFirst(max - 1)), ordered)
    }

    /// RF-APP-NAV-010 C05: a destination opened from "Mais" marks "Mais" as current in the bar (`nil` = "Mais").
    public static func barCurrent<T: Equatable>(_ current: T, in ordered: [T], max: Int = maxBarItems) -> T? {
        arrange(ordered, max: max).more.contains(current) ? nil : current
    }
}

/// Navigation form by window width (RF-APP-NAV-002, ADR-0028): bar below 600 pt, rail from 600 to 1199 and
/// drawer from 1200. Only the width decides, not the device type or the height.
public enum NavigationForm: Sendable, Equatable {
    case bar, rail, drawer
    public static func forWidth(_ width: Double) -> NavigationForm {
        width >= 1200 ? .drawer : (width >= 600 ? .rail : .bar)
    }
}

/// Member whose data the sections of a destination show (RN-APP-NAV-008): chosen in one section, it follows the person
/// to the others (Treinos · Objetivos · Medidas). `nil` is the signed-in member. The ended session clears it, so the
/// next account on the device starts on its own data.
@MainActor @Observable
public final class DestinationMember {
    public static let shared = DestinationMember()
    public var memberId: String?
    public init() {}
}

/// Attention badge on a destination (RF-APP-NAV-006): items that failed and need action, with the screen reader text.
public struct DestinationBadge: Sendable, Hashable {
    public let count: Int
    public let label: String
    public init(count: Int, label: String) { self.count = count; self.label = label }
}

/// Badges published by the owning modules and read by the navigation (RN-APP-NAV-007). `nil` clears it (resolved).
@MainActor @Observable
public final class DestinationBadges {
    public static let shared = DestinationBadges()
    public private(set) var badges: [Tab: DestinationBadge] = [:]
    public init() {}
    public func publish(_ tab: Tab, _ badge: DestinationBadge?) {
        if let badge, badge.count > 0 { badges[tab] = badge } else { badges[tab] = nil }
    }
    /// Sessão encerrada: os selos eram do membro que saiu.
    public func clearAll() { badges = [:] }
}

/// Destinos dos apps Dev e Prod (ADR-0051, decisão 6): só o que tem serviço e foi liberado no ambiente. A Alimentação
/// (02) entrou na main sem o G0 (DEC-330) e aparece só em dev, mesmo parcial, para o responsável validar (DEC-336,
/// DEC-343); prod a recebe com o G0 do módulo. O Assistente segue fora dos dois.
public enum LiveDestinations {
    public static func tabs(isDev: Bool) -> [Tab] {
        isDev ? [.home, .nutrition, .health, .family] : [.home, .health, .family]
    }
}
