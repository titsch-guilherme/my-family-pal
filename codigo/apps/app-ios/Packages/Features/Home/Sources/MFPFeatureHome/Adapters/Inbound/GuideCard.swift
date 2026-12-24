import MFPDesignSystem
import MFPNavigation
import SwiftUI

extension EnvironmentValues {
    /// The tab the guide opens on, instead of the first with steps to do: only for the captures.
    @Entry var homeGuideModule: GuideTabId?
}

/// Guide per module of a new family (RF-INI-PASSOS-004): the design system's SetupGuide, one tab per module with steps to do.
struct GuideCard: View {
    let tabs: [GuideTab]
    let me: String
    let navigate: (Route) -> Void
    let dismiss: () -> Void
    @State private var asked: GuideTabId?
    @Environment(\.homeGuideModule) private var opening

    var body: some View {
        // The first tab with steps to do, until the person picks another; a tab that got done gives way to the first again.
        if let at = tabs.firstIndex(where: { $0.id == asked ?? opening }) ?? tabs.indices.first {
            MfpSetupGuide(overline: T.homeStepsTitle, title: Self.title(tabs[at].id), steps: tabs[at].steps.map(step),
                          progressText: { T.homeGuideProgress("\($0)", "\($1)") }, doneText: T.menuGuideDoneStep,
                          dismissTitle: T.homeDismiss, onDismiss: dismiss, displayTitle: true) {
                MfpSegmentedControl(T.homeStepsTitle, options: tabs.map { Self.tab($0.id) }, selected: at, inline: true) { asked = tabs[$0].id }
            } footer: { EmptyView() }
            .accessibilityIdentifier(HomeTags.steps)
        }
    }

    private func step(_ s: GuideStep) -> MfpSetupGuideStep {
        let title = Self.title(s.id), action = Self.action(s.id)
        return MfpSetupGuideStep("\(s.id)", title: title, meta: Self.meta(s), done: s.done, actionTitle: action, actionLabel: "\(action): \(title)") {
            navigate(Self.route(s.id, me: me))
        }
    }

    private static func tab(_ id: GuideTabId) -> String {
        switch id { case .family: T.homeGuideTabFamily; case .nutrition: T.homeGuideTabNutrition; case .health: T.homeGuideTabHealth }
    }

    private static func title(_ id: GuideTabId) -> String {
        switch id { case .family: T.homeGuideTitleFamily; case .nutrition: T.homeGuideTitleNutrition; case .health: T.homeGuideTitleHealth }
    }

    private static func title(_ id: GuideStepId) -> String {
        switch id {
        case .addMembers: T.homeStepAddMembers
        case .talkToAssistant: T.homeStepTalkToAssistant
        case .adultTargets: T.homeGuideStepTargets
        case .recipesPerMeal: T.homeGuideStepRecipes
        case .firstMenu: T.homeGuideStepFirstMenu
        case .firstMeal: T.homeGuideStepFirstMeal
        case .firstWorkout: T.homeStepFirstWorkout
        case .workoutPlan: T.homeGuideStepPlan
        case .firstGoal: T.homeGuideStepGoal
        case .firstProgress: T.homeGuideStepProgress
        }
    }

    private static func action(_ id: GuideStepId) -> String {
        switch id {
        case .addMembers, .recipesPerMeal: T.homeGuideActionAdd
        case .talkToAssistant: T.homeGuideActionTalk
        case .adultTargets: T.homeGuideActionCalculate
        case .firstMenu: T.homeGuideActionGenerate
        case .firstMeal, .firstProgress: T.homeGuideActionLog
        case .firstWorkout, .firstGoal: T.homeGuideActionCreate
        case .workoutPlan: T.homeGuideActionBuild
        }
    }

    private static func meta(_ s: GuideStep) -> String {
        switch s.id {
        case .addMembers: T.homeGuideMembers("\(s.count)")
        case .talkToAssistant: s.done ? "" : T.homeGuideNoConversation
        case .adultTargets: T.homeGuideAdults("\(s.count)", "\(s.total)")
        case .recipesPerMeal: T.homeGuideRecipes("\(s.count)", "\(s.total)")
        case .firstMenu: s.done ? T.homeGuideMenuReady : T.homeGuideNoMenu
        case .firstMeal: s.done ? T.homeGuideMealLogged : T.homeGuideNoMeal
        case .firstWorkout: s.done ? T.homeGuideWorkoutReady : T.homeGuideNoWorkout
        case .workoutPlan: s.done ? T.homeGuidePlanReady : T.homeGuideNoPlan
        case .firstGoal: s.done ? T.homeGuideGoalReady : T.homeGuideNoGoal
        case .firstProgress: s.done ? T.homeGuideProgressReady : T.homeGuideNoProgress
        }
    }

    private static func route(_ id: GuideStepId, me: String) -> Route {
        switch id {
        case .addMembers: .family
        case .talkToAssistant: .assistant
        case .adultTargets: .memberTargets(memberId: me)
        case .recipesPerMeal: .recipes
        case .firstMenu: .menu
        case .firstMeal: .diary
        // Creating a workout or a goal opens from the module's own screen, as on Android.
        case .firstWorkout, .workoutPlan: .workouts
        case .firstGoal: .goals
        case .firstProgress: .measurements
        }
    }
}
