import Foundation

// What the Home panel reads: the members and the two summaries of the day and of the period (GetHomeNutritionSummary and
// GetHomeHealthSummary), the same as the web-app's (`modules/home/src/domain/summaries.ts`) and Android's. The names are the
// contracts' own, so the answers decode straight into them, and what was read last is kept on the device the same way.

public enum MemberKind: String, Codable, Sendable { case adult, dependent }
public enum MemberStatus: String, Codable, Sendable { case pending, active, removed }

public struct PanelMember: Codable, Equatable, Sendable {
    public let memberId: String, displayName: String, kind: MemberKind, status: MemberStatus
    public init(memberId: String, displayName: String, kind: MemberKind, status: MemberStatus) {
        self.memberId = memberId; self.displayName = displayName; self.kind = kind; self.status = status
    }
}

public struct MacroToday: Codable, Equatable, Sendable {
    public let consumedG: Double, targetG: Double?
    public init(consumedG: Double, targetG: Double?) { self.consumedG = consumedG; self.targetG = targetG }
}

public struct NutritionToday: Codable, Equatable, Sendable {
    public let consumedKcal: Double, targetKcal: Double?, carbs: MacroToday, protein: MacroToday, fat: MacroToday
    public init(consumedKcal: Double, targetKcal: Double?, carbs: MacroToday, protein: MacroToday, fat: MacroToday) {
        self.consumedKcal = consumedKcal; self.targetKcal = targetKcal; self.carbs = carbs; self.protein = protein; self.fat = fat
    }
}

public struct NutritionDay: Codable, Equatable, Sendable {
    public let date: LocalDate, plannedMeals: [MealSlot], loggedMeals: [MealSlot], mealsComplete: Bool
    public init(date: LocalDate, plannedMeals: [MealSlot], loggedMeals: [MealSlot], mealsComplete: Bool) {
        self.date = date; self.plannedMeals = plannedMeals; self.loggedMeals = loggedMeals; self.mealsComplete = mealsComplete
    }
}

public struct MemberNutrition: Codable, Equatable, Sendable {
    public let memberId: String, today: NutritionToday, days: [NutritionDay]
    public init(memberId: String, today: NutritionToday, days: [NutritionDay]) { self.memberId = memberId; self.today = today; self.days = days }
    func on(_ date: LocalDate) -> NutritionDay? { days.first { $0.date == date } }
}

public struct NutritionSetup: Codable, Equatable, Sendable {
    public var adultsWithTargets: Int, adults: Int, recipesReady: Int, recipesRequired: Int, everHadMenu: Bool, loggedAnyMeal: Bool
    public init(adultsWithTargets: Int, adults: Int, recipesReady: Int, recipesRequired: Int, everHadMenu: Bool, loggedAnyMeal: Bool) {
        self.adultsWithTargets = adultsWithTargets; self.adults = adults; self.recipesReady = recipesReady
        self.recipesRequired = recipesRequired; self.everHadMenu = everHadMenu; self.loggedAnyMeal = loggedAnyMeal
    }
}

public struct HomeNutritionSummary: Codable, Equatable, Sendable {
    public let date: LocalDate, from: LocalDate, members: [MemberNutrition], setup: NutritionSetup
    public init(date: LocalDate, from: LocalDate, members: [MemberNutrition], setup: NutritionSetup) {
        self.date = date; self.from = from; self.members = members; self.setup = setup
    }
    func of(_ memberId: String) -> MemberNutrition? { members.first { $0.memberId == memberId } }
}

public enum WorkoutState: String, Codable, Sendable { case noPlan = "no_plan", rest, scheduled, inProgress = "in_progress", done }

public struct HealthToday: Codable, Equatable, Sendable {
    public let state: WorkoutState, workoutId: String?, workoutName: String?, time: String?, sessionId: String?
    /// The session in progress is the one of this device, the only one it can go back to (ADR-0038). The service does not
    /// say it, and it is not kept with the summary.
    public internal(set) var onThisDevice = false
    private enum CodingKeys: CodingKey { case state, workoutId, workoutName, time, sessionId }
    public init(state: WorkoutState, workoutId: String?, workoutName: String?, time: String?, sessionId: String?) {
        self.state = state; self.workoutId = workoutId; self.workoutName = workoutName; self.time = time; self.sessionId = sessionId
    }
}

public struct HealthDay: Codable, Equatable, Sendable {
    public let date: LocalDate, sessions: Int, workoutRequired: Bool, workoutComplete: Bool
    public init(date: LocalDate, sessions: Int, workoutRequired: Bool, workoutComplete: Bool) {
        self.date = date; self.sessions = sessions; self.workoutRequired = workoutRequired; self.workoutComplete = workoutComplete
    }
}

public struct TopGoal: Codable, Equatable, Sendable {
    public let goalId: String, title: String, percentComplete: Int
    public init(goalId: String, title: String, percentComplete: Int) { self.goalId = goalId; self.title = title; self.percentComplete = percentComplete }
}

public struct MemberHealth: Codable, Equatable, Sendable {
    public let memberId: String, today: HealthToday, days: [HealthDay], topGoal: TopGoal?, activeGoals: Int
    public init(memberId: String, today: HealthToday, days: [HealthDay], topGoal: TopGoal?, activeGoals: Int) {
        self.memberId = memberId; self.today = today; self.days = days; self.topGoal = topGoal; self.activeGoals = activeGoals
    }
    func on(_ date: LocalDate) -> HealthDay? { days.first { $0.date == date } }
}

public struct HealthSetup: Codable, Equatable, Sendable {
    public var workouts: Int, hasPlan: Bool, everHadGoal: Bool, hasProgress: Bool
    public init(workouts: Int, hasPlan: Bool, everHadGoal: Bool, hasProgress: Bool) {
        self.workouts = workouts; self.hasPlan = hasPlan; self.everHadGoal = everHadGoal; self.hasProgress = hasProgress
    }
}

public struct HomeHealthSummary: Codable, Equatable, Sendable {
    public let date: LocalDate, from: LocalDate, members: [MemberHealth], setup: HealthSetup
    public init(date: LocalDate, from: LocalDate, members: [MemberHealth], setup: HealthSetup) {
        self.date = date; self.from = from; self.members = members; self.setup = setup
    }
    func of(_ memberId: String) -> MemberHealth? { members.first { $0.memberId == memberId } }
}

/// What the panel knows of Health: a widget that needs both modules never shows a partial number (INI-P-24).
public enum HealthRead: Equatable, Sendable {
    /// Hidden in this environment (DEC-330): only the diary counts.
    case hidden
    /// Still loading, or it failed.
    case unknown
    case known(HomeHealthSummary)

    var summary: HomeHealthSummary? { if case .known(let summary) = self { summary } else { nil } }
}

/// Days of a summary: `date` is today on the device; `from` at most 91 days before.
public struct SummaryPeriod: Equatable, Sendable {
    public let date: LocalDate, from: LocalDate

    /// Days one read covers, today included: the most the two queries take.
    static let days = 92

    /// Today and the 91 days before it (the current week and a streak of three months).
    public init(today: LocalDate) { date = today; from = today.adding(days: 1 - Self.days) }

    /// The period before this one: a streak that fills it goes on there.
    public var before: SummaryPeriod { SummaryPeriod(today: from.adding(days: -1)) }
}
