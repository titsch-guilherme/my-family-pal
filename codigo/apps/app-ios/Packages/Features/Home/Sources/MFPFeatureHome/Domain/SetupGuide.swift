import Foundation

// Guide per module (RN-INI-PASSOS-004 and -005): Family, Nutrition and Health tabs, each step with its count. A tab leaves
// when its steps are done, and the guide when no tab is left or the member dismissed it (RN-INI-PASSOS-003).

public enum GuideTabId: Sendable { case family, nutrition, health }

public enum GuideStepId: Sendable {
    case addMembers, talkToAssistant
    case adultTargets, recipesPerMeal, firstMenu, firstMeal
    case firstWorkout, workoutPlan, firstGoal, firstProgress
}

public struct GuideStep: Equatable, Sendable {
    public let id: GuideStepId, count: Int, total: Int
    public var done: Bool { count >= total }

    init(_ id: GuideStepId, _ count: Int, of total: Int) { self.id = id; self.count = min(count, total); self.total = total }
    init(_ id: GuideStepId, done: Bool) { self.init(id, done ? 1 : 0, of: 1) }
}

public struct GuideTab: Equatable, Sendable {
    public let id: GuideTabId, steps: [GuideStep]
    public var done: Int { steps.count(where: \.done) }
}

/// A module the environment hides (DEC-330) or whose query did not answer comes `nil`: its tab does not show.
public struct GuideFacts: Equatable, Sendable {
    public var isAdmin: Bool
    public var otherMembers: Int?
    /// Own conversations with the assistant; `nil` while the service does not serve them: the step stays open (INI-P-10).
    public var ownConversations: Int?
    public var assistantLaunched: Bool
    public var nutrition: NutritionSetup?
    public var health: HealthSetup?
}

public func setupGuide(_ facts: GuideFacts, dismissed: Bool) -> [GuideTab]? {
    if dismissed { return nil }
    var family: [GuideStep] = []
    if facts.isAdmin, let others = facts.otherMembers { family.append(GuideStep(.addMembers, done: others > 0)) }
    if facts.assistantLaunched { family.append(GuideStep(.talkToAssistant, done: (facts.ownConversations ?? 0) > 0)) }
    let nutrition = facts.nutrition.map { [
        GuideStep(.adultTargets, $0.adultsWithTargets, of: $0.adults),
        GuideStep(.recipesPerMeal, $0.recipesReady, of: $0.recipesRequired),
        GuideStep(.firstMenu, done: $0.everHadMenu),
        GuideStep(.firstMeal, done: $0.loggedAnyMeal),
    ] }
    let health = facts.health.map { [
        GuideStep(.firstWorkout, done: $0.workouts > 0),
        GuideStep(.workoutPlan, done: $0.hasPlan),
        GuideStep(.firstGoal, done: $0.everHadGoal),
        GuideStep(.firstProgress, done: $0.hasProgress),
    ] }
    let open = [GuideTab(id: .family, steps: family), GuideTab(id: .nutrition, steps: nutrition ?? []), GuideTab(id: .health, steps: health ?? [])]
        .filter { !$0.steps.allSatisfy(\.done) }
    return open.isEmpty ? nil : open
}
