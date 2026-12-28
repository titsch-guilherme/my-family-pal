import Foundation

// Rules of the Home (07-inicio), the same as the web-app's (`modules/home/src/domain`) and Android's (feature/home,
// HomeRules.kt): greeting, next meal and notices. Times are the device's (RN-INI-RESUMO-001).

/// A calendar day without time zone (`2026-12-08`), as the menus and the plans store them.
public struct LocalDate: Hashable, Comparable, Codable, Sendable, CustomStringConvertible {
    public let year: Int, month: Int, day: Int
    public init(_ year: Int, _ month: Int, _ day: Int) { self.year = year; self.month = month; self.day = day }

    private static let utc: Calendar = {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = TimeZone(identifier: "UTC")!
        return c
    }()

    public init?(iso: String) {
        let p = iso.prefix(10).split(separator: "-").compactMap { Int($0) }
        guard p.count == 3 else { return nil }
        self.init(p[0], p[1], p[2])
    }

    public init(from decoder: any Decoder) throws {
        let text = try decoder.singleValueContainer().decode(String.self)
        guard let date = LocalDate(iso: text) else {
            throw DecodingError.dataCorrupted(.init(codingPath: decoder.codingPath, debugDescription: "not a date: \(text)"))
        }
        self = date
    }

    public func encode(to encoder: any Encoder) throws {
        var c = encoder.singleValueContainer()
        try c.encode(iso)
    }

    public var iso: String { String(format: "%04d-%02d-%02d", year, month, day) }
    public var description: String { iso }

    private var date: Date { Self.utc.date(from: DateComponents(year: year, month: month, day: day))! }
    private init(_ date: Date) {
        let c = Self.utc.dateComponents([.year, .month, .day], from: date)
        self.init(c.year!, c.month!, c.day!)
    }

    public func adding(days: Int) -> LocalDate { LocalDate(Self.utc.date(byAdding: .day, value: days, to: date)!) }
    /// ISO weekday: 1 = Monday … 7 = Sunday.
    public var weekday: Int { (Self.utc.component(.weekday, from: date) + 5) % 7 + 1 }
    public static func < (a: LocalDate, b: LocalDate) -> Bool { (a.year, a.month, a.day) < (b.year, b.month, b.day) }
}

/// The device's local date and time, read once (the screen re-reads the clock when the greeting changes).
public struct LocalDateTime: Equatable, Sendable {
    public let date: LocalDate
    public let hour: Int, minute: Int
    public init(date: LocalDate, hour: Int, minute: Int) { self.date = date; self.hour = hour; self.minute = minute }

    public init(_ instant: Date, calendar: Calendar = .current) {
        let c = calendar.dateComponents([.year, .month, .day, .hour, .minute], from: instant)
        self.init(date: LocalDate(c.year!, c.month!, c.day!), hour: c.hour!, minute: c.minute!)
    }

    var minutes: Int { hour * 60 + minute }
}

public enum GreetingPeriod: Sendable { case morning, afternoon, evening }

/// RN-INI-RESUMO-001: Bom dia 5h00–11h59, Boa tarde 12h00–17h59, Boa noite 18h00–4h59.
public func greetingPeriod(_ now: LocalDateTime) -> GreetingPeriod {
    switch now.hour {
    case 5..<12: .morning
    case 12..<18: .afternoon
    default: .evening
    }
}

/// When the greeting changes next (the screen re-reads the clock then, RF-INI-RESUMO-001 C06), in minutes from now.
public func minutesToNextGreetingChange(_ now: LocalDateTime) -> Int {
    let m = now.minutes
    for boundary in [5 * 60, 12 * 60, 18 * 60] where m < boundary { return boundary - m }
    return 24 * 60 - m + 5 * 60
}

/// "Guilherme Titschkoski" → "Guilherme".
public func firstName(_ displayName: String) -> String {
    displayName.split(whereSeparator: \.isWhitespace).first.map(String.init) ?? ""
}

/// Monday of the week (menus start on Monday).
public func weekStartOf(_ date: LocalDate) -> LocalDate { date.adding(days: -(date.weekday - 1)) }

public enum MealSlot: String, CaseIterable, Codable, Sendable {
    case breakfast, lunch, afternoonSnack = "afternoon_snack", dinner, lateSnack = "late_snack"
}

public struct MenuMeal: Codable, Equatable, Sendable {
    public let date: LocalDate, slot: MealSlot, recipeId: String, recipeName: String
    public init(date: LocalDate, slot: MealSlot, recipeId: String, recipeName: String) {
        self.date = date; self.slot = slot; self.recipeId = recipeId; self.recipeName = recipeName
    }
}

public struct WeekMenu: Codable, Equatable, Sendable {
    public let menuId: String, weekStart: LocalDate, draft: Bool, meals: [MenuMeal]
    public init(menuId: String, weekStart: LocalDate, draft: Bool, meals: [MenuMeal]) {
        self.menuId = menuId; self.weekStart = weekStart; self.draft = draft; self.meals = meals
    }
}

public struct NextMeal: Equatable, Sendable {
    public let meal: MenuMeal, draft: Bool, tomorrow: Bool
}

/// RN-INI-RESUMO-003: current meal window and the menu day it belongs to. Up to 4h it is still yesterday's late-night
/// snack (INI-P-11); breakfast up to 11h, lunch up to 14h, afternoon snack up to 17h, dinner up to 22h.
public func currentWindow(_ now: LocalDateTime) -> (slot: MealSlot, date: LocalDate) {
    let m = now.minutes
    switch m {
    case ...(4 * 60): return (.lateSnack, now.date.adding(days: -1))
    case ...(11 * 60): return (.breakfast, now.date)
    case ...(14 * 60): return (.lunch, now.date)
    case ...(17 * 60): return (.afternoonSnack, now.date)
    case ...(22 * 60): return (.dinner, now.date)
    default: return (.lateSnack, now.date)
    }
}

/// The menu weeks that cover the current window, the next day and this week.
public func menuWeeks(_ now: LocalDateTime) -> [LocalDate] {
    let windowDate = currentWindow(now).date
    var out: [LocalDate] = []
    for w in [weekStartOf(windowDate), weekStartOf(now.date.adding(days: 1)), weekStartOf(now.date)] where !out.contains(w) { out.append(w) }
    return out
}

/// Next meal from the menus covering now and the next day; `nil`: none planned.
public func nextMeal(_ menus: [WeekMenu?], now: LocalDateTime) -> NextMeal? {
    let meals = menus.compactMap { $0 }.flatMap { m in m.meals.map { ($0, m.draft) } }
    guard !meals.isEmpty else { return nil }
    let (slot, date) = currentWindow(now)
    let all = MealSlot.allCases
    for offset in 0...1 {
        let d = date.adding(days: offset)
        let slots = offset == 0 ? Array(all[all.firstIndex(of: slot)!...]) : all
        for s in slots {
            if let hit = meals.first(where: { $0.0.date == d && $0.0.slot == s }) {
                return NextMeal(meal: hit.0, draft: hit.1, tomorrow: d > now.date)
            }
        }
    }
    return nil
}

public struct FailedInvite: Codable, Equatable, Sendable {
    public let inviteId: String, invitedName: String, targetMemberId: String
    public init(inviteId: String, invitedName: String, targetMemberId: String) {
        self.inviteId = inviteId; self.invitedName = invitedName; self.targetMemberId = targetMemberId
    }
}

public enum Notice: Equatable, Sendable {
    case failedInvite(FailedInvite)
    case draftMenu(menuId: String, weekStart: LocalDate)
    case noMenu(weekStart: LocalDate)

    /// Key of the dismissal in the member preferences (RN-INI-RESUMO-010).
    public var key: String {
        switch self {
        case .failedInvite(let i): "failed-invite:\(i.inviteId)"
        case .draftMenu(let id, _): "draft-menu:\(id)"
        case .noMenu(let week): "no-menu:\(week.iso)"
        }
    }
}

/// RN-INI-RESUMO-002 and -010: failed invites (admins), this week's menu in draft, this week without a menu. A dismissed
/// notice does not come back while the item is the same. `menuLaunched = false` (Menu hidden here, DEC-330): no menu
/// notices.
public func noticeStack(failedInvites: [FailedInvite], menu: WeekMenu?, menuLaunched: Bool, weekStart: LocalDate,
                        dismissed: (String) -> Bool) -> [Notice] {
    var out = failedInvites.map(Notice.failedInvite)
    if menuLaunched, let menu, menu.draft { out.append(.draftMenu(menuId: menu.menuId, weekStart: weekStart)) }
    if menuLaunched, menu == nil { out.append(.noMenu(weekStart: weekStart)) }
    return out.filter { !dismissed($0.key) }
}

/// Who is using the app (QRY-GetMyContext).
public struct HomeContext: Codable, Equatable, Sendable {
    public let displayName: String, familyId: String?, memberId: String?, isAdmin: Bool, isDependent: Bool
    public init(displayName: String, familyId: String?, memberId: String?, isAdmin: Bool, isDependent: Bool = false) {
        self.displayName = displayName; self.familyId = familyId; self.memberId = memberId
        self.isAdmin = isAdmin; self.isDependent = isDependent
    }
}

/// What the Home reads, each from the module that owns it (RN-INI-RESUMO-009, ADR-0042): the Home keeps no copy of its
/// own. HTTP in dev and prod, in memory in the mock variant and in the tests (ADR-0051).
public protocol HomeGateway: Sendable {
    func myContext() async throws -> HomeContext
    /// The menu of the week; `nil` when the family has none.
    func weekMenu(familyId: String, weekStart: LocalDate) async throws -> WeekMenu?
    /// Invites that were not delivered (expired), for admins (RN-INI-RESUMO-002).
    func failedInvites(familyId: String) async throws -> [FailedInvite]
    /// Every member of the family, in the order of the Family screen.
    func members(familyId: String) async throws -> [PanelMember]
    /// The diary of every member the person may see, today and in the period (QRY-GetHomeNutritionSummary).
    func nutritionSummary(familyId: String, period: SummaryPeriod) async throws -> HomeNutritionSummary
    /// Workouts and goals of the same members and period (QRY-GetHomeHealthSummary).
    func healthSummary(familyId: String, period: SummaryPeriod) async throws -> HomeHealthSummary
    /// `nil` while the assistant does not serve QRY-ListConversations (INI-P-10).
    func ownConversations() async throws -> Int?
}
