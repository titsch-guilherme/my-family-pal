import Foundation
import Testing
@testable import MFPFeatureHome

/// Guide per module on iOS, the same scenarios as the web-app's and Android's.
@Suite struct SetupGuideTests {
    private static let ready = HealthSetup(workouts: 1, hasPlan: true, everHadGoal: true, hasProgress: true)

    /// A new family, with what the test changes.
    private func facts(_ change: (inout GuideFacts) -> Void = { _ in }) -> GuideFacts {
        var facts = GuideFacts(
            isAdmin: true, otherMembers: 0, ownConversations: 0, assistantLaunched: true,
            nutrition: NutritionSetup(adultsWithTargets: 0, adults: 1, recipesReady: 0, recipesRequired: 7, everHadMenu: false, loggedAnyMeal: false),
            health: HealthSetup(workouts: 0, hasPlan: false, everHadGoal: false, hasProgress: false)
        )
        change(&facts)
        return facts
    }
    private func tabs(_ facts: GuideFacts) -> [GuideTabId]? { setupGuide(facts, dismissed: false)?.map(\.id) }
    private func steps(_ facts: GuideFacts, _ tab: GuideTabId) -> [GuideStep]? { setupGuide(facts, dismissed: false)?.first { $0.id == tab }?.steps }

    @Test("[RF-INI-PASSOS-004] C01 um guia por módulo na família nova")
    func newFamily() {
        let guide = setupGuide(facts(), dismissed: false)
        #expect(guide?.map(\.id) == [.family, .nutrition, .health])
        #expect(guide?.map(\.steps.count) == [2, 4, 4])
        #expect(guide?.map(\.done) == [0, 0, 0])
        // Only an admin adds members; without the assistant either, there is no Family tab.
        #expect(steps(facts { $0.isAdmin = false }, .family) == [GuideStep(.talkToAssistant, 0, of: 1)])
        #expect(tabs(facts { $0.isAdmin = false; $0.assistantLaunched = false }) == [.nutrition, .health])
    }

    @Test("[RF-INI-PASSOS-004] C02 guia de Alimentação")
    func nutrition() {
        let some = facts { $0.nutrition?.adultsWithTargets = 1; $0.nutrition?.adults = 2; $0.nutrition?.recipesReady = 4 }
        #expect(steps(some, .nutrition) == [GuideStep(.adultTargets, 1, of: 2), GuideStep(.recipesPerMeal, 4, of: 7), GuideStep(.firstMenu, 0, of: 1), GuideStep(.firstMeal, 0, of: 1)])
    }

    @Test("[RF-INI-PASSOS-004] C03 guia de Saúde")
    func health() {
        let some = facts { $0.health?.workouts = 3; $0.health?.hasPlan = true }
        #expect(steps(some, .health) == [GuideStep(.firstWorkout, 1, of: 1), GuideStep(.workoutPlan, 1, of: 1), GuideStep(.firstGoal, 0, of: 1), GuideStep(.firstProgress, 0, of: 1)])
    }

    @Test("[RF-INI-PASSOS-004] C05 módulo pronto sai do guia")
    func readyModule() {
        #expect(tabs(facts { $0.health = Self.ready }) == [.family, .nutrition])
        #expect(tabs(facts {
            $0.health = Self.ready; $0.otherMembers = 1; $0.ownConversations = 1
            $0.nutrition = NutritionSetup(adultsWithTargets: 2, adults: 2, recipesReady: 9, recipesRequired: 7, everHadMenu: true, loggedAnyMeal: true)
        }) == nil)
    }

    @Test("[RF-INI-PASSOS-004] C06 vale a contagem do serviço com o cardápio já gerado")
    func menuAlreadyGenerated() {
        let done = steps(facts { $0.nutrition?.recipesReady = 7; $0.nutrition?.everHadMenu = true }, .nutrition)?.filter(\.done).map(\.id)
        #expect(done == [.recipesPerMeal, .firstMenu])
    }

    @Test("[RF-INI-PASSOS-003] dispensar esconde o guia inteiro e módulo sem resposta não mostra a aba")
    func dismissed() {
        #expect(setupGuide(facts(), dismissed: true) == nil)
        #expect(tabs(facts { $0.health = nil }) == [.family, .nutrition])
    }
}
