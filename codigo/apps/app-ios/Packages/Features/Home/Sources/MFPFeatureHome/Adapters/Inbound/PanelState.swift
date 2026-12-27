import Foundation

/// One card's or widget's data: loading for the first time, failed (with "Tentar de novo" in its place) or loaded.
public enum Load<Value> {
    case loading, failed, ready(Value)
    var value: Value? { if case .ready(let v) = self { v } else { nil } }
    public var isReady: Bool { value != nil }
    func map<R>(_ f: (Value) -> R) -> Load<R> {
        switch self {
        case .loading: .loading
        case .failed: .failed
        case .ready(let v): .ready(f(v))
        }
    }
}

extension Load: Equatable where Value: Equatable {}
extension Load: Sendable where Value: Sendable {}

/// What the panel shows: the reads it is made of, each one loading, failed or ready on its own (RN-INI-PAINEL-011).
public struct PanelState: Equatable {
    public let me: String
    public var now: LocalDateTime
    /// From `panelOrder`: a module hidden here has no widget.
    public var order: [PanelSlot]
    public var members: Load<[PanelMember]> = .loading
    public var menus: Load<[WeekMenu?]> = .loading
    public var nutrition: Load<HomeNutritionSummary> = .loading
    /// `nil`: Health is hidden here (DEC-330), so the day counts only the diary.
    public var health: Load<HomeHealthSummary>? = .loading
    /// Complete days before the period that was read; only asked for when the streak fills that period.
    public var earlierDays: Load<Int> = .loading
    /// The record kept in the member's preferences (INI-P-21).
    public var keptBest: Int?
    public var celebrating = false

    public init(me: String, now: LocalDateTime, order: [PanelSlot]) { self.me = me; self.now = now; self.order = order }

    private var healthRead: HealthRead {
        guard let health else { return .hidden }
        return health.value.map(HealthRead.known) ?? .unknown
    }

    /// The streak inside the period that was read; `nil` while one of the two modules has no answer.
    private var nearStreak: Streak? {
        guard healthRead != .unknown, let nutrition = nutrition.value else { return nil }
        return streakOf(me: me, nutrition: nutrition, health: health?.value)
    }

    public var today: DayProgress? { todayOf(me: me, nutrition: nutrition.value, health: healthRead) }

    public var streak: Streak? {
        guard var near = nearStreak else { return nil }
        guard near.openEnded else { return near }
        guard let earlier = earlierDays.value else { return nil }
        near.days += earlier
        return near
    }

    public var best: Int { streak.map { bestStreak(kept: keptBest, days: $0.days) } ?? 0 }

    /// One read as far as a widget cares: without its value.
    enum Answer: Equatable { case loading, failed, ready }

    /// One widget: failed if any of its reads failed, loading while one is missing. A partial number never shows.
    func answer(_ slot: PanelSlot) -> Answer {
        func of<T>(_ load: Load<T>?) -> Answer? {
            switch load {
            case nil: nil
            case .loading: .loading
            case .failed: .failed
            case .ready: .ready
            }
        }
        let sources: [Answer?] = switch slot {
        case .diary: [of(members), of(nutrition)]
        case .menuToday: [of(menus)]
        case .menuWeek: [of(menus), of(nutrition)]
        case .workoutToday, .workoutWeek, .goals: [of(members), of(health)]
        case .celebration, .fullDay: [of(nutrition), of(health)]
        case .streak: [of(nutrition), of(health), of(members), nearStreak?.openEnded == true ? of(earlierDays) : nil]
        }
        return sources.contains(.failed) ? .failed : sources.contains(.loading) ? .loading : .ready
    }

    /// The energy of the day needs only the diary; its failure is told by the family diary, right below.
    var energy: Load<HomeNutritionSummary>? {
        guard order.contains(.diary) else { return nil }
        if case .failed = nutrition { return nil }
        return nutrition
    }

    func rings(_ nutrition: HomeNutritionSummary) -> [DiaryRing] { diaryRings(members.value ?? [], nutrition: nutrition, health: healthRead) }
}
