import Foundation

// Home shortcuts (07-inicio, atalhos, RF-INI-ATALHO-*), the same rules as the web-app (`@mfp/web-navigation`,
// shortcuts.ts) and Android (core/navigation, HomeShortcuts.kt). A shortcut points to a destination (`assistant`) or to
// a section of a destination (`nutrition/recipes`, `health/measurements`) and opens it as the navigation would
// (RN-INI-ATALHO-001). Ids are the ones the service stores, shared by the three apps.

public struct ShortcutOption: Identifiable, Equatable, Sendable {
    /// `destination` or `destination/section`.
    public let id: String
    public let destination: Tab
    public let section: Route?
    /// Where the shortcut opens: the section, or the destination's root.
    public var route: Route { section ?? destination.root }
}

extension Route {
    /// Id of a section in the member preferences (`recipes`, `measurements`); `nil` for a route that is not a section.
    public var sectionId: String? {
        switch self {
        case .menu: "menu"
        case .diary: "diary"
        case .recipes: "recipes"
        case .foods: "foods"
        case .workouts: "workouts"
        case .goals: "goals"
        case .measurements: "measurements"
        default: nil
        }
    }
}

public enum HomeShortcuts {
    /// At most four shortcuts on the Home (RN-INI-ATALHO-001).
    public static let max = 4

    /// What can be a shortcut, in member order: each section of a destination with sections, the destination otherwise.
    public static func options(_ ordered: [Tab]) -> [ShortcutOption] {
        ordered.filter { $0 != Tab.fixedFirst }.flatMap { d -> [ShortcutOption] in
            d.sections.isEmpty
                ? [ShortcutOption(id: d.rawValue, destination: d, section: nil)]
                : d.sections.compactMap { s in s.sectionId.map { ShortcutOption(id: "\(d.rawValue)/\($0)", destination: d, section: s) } }
        }
    }

    /// Shortcuts to show (RN-INI-ATALHO-003, -004): `nil` (never chosen) gives the destinations in "More", up to four, in
    /// member order; with five destinations or fewer there is no default. A chosen list keeps its order and drops what
    /// no longer exists, without warning.
    public static func resolve(_ saved: [String]?, ordered: [Tab], maxBar: Int = Tab.maxBarItems) -> [ShortcutOption] {
        guard let saved else {
            return Array(Tab.arrange(ordered, max: maxBar).more.map { ShortcutOption(id: $0.rawValue, destination: $0, section: nil) }.prefix(max))
        }
        let byId = Dictionary(options(ordered).map { ($0.id, $0) }, uniquingKeysWith: { a, _ in a })
        var seen = Set<String>()
        return Array(saved.filter { seen.insert($0).inserted }.compactMap { byId[$0] }.prefix(max))
    }

    /// Toggles a shortcut in the chosen list; a fifth one is refused (the screen disables it, RF-INI-ATALHO-002).
    public static func toggle(_ current: [String], _ id: String) -> [String] {
        if current.contains(id) { return current.filter { $0 != id } }
        return current.count >= max ? current : current + [id]
    }
}

extension AppRouter {
    /// Home shortcuts of whoever is using the app (RN-INI-ATALHO-001, -003, -004), from their preferences (ADR-0070).
    public var homeShortcuts: [ShortcutOption] {
        HomeShortcuts.resolve(preferences.preferences.homeShortcuts?.value ?? nil, ordered: navigationOrder)
    }

    /// Saves the chosen shortcuts (`nil` = never chosen) in the member's preferences.
    @discardableResult
    public func saveHomeShortcuts(_ ids: [String]?) -> Task<Void, Never> {
        preferences.update(homeShortcuts: .set(ids))
    }
}
