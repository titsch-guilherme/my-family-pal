import Testing
@testable import MFPNavigation

/// RF-APP-NAV-001, -007 and -010 (00-compartilhado, navegacao-principal) on iOS.
@Suite struct DestinationsTests {
    @Test("[RF-APP-NAV-001] C01 the five destinations in the default order") func defaultOrder() {
        #expect(Tab.defaultOrder == [.home, .nutrition, .health, .assistant, .family])
        #expect(Tab.normalize(nil) == Tab.defaultOrder)
    }

    @Test("[RF-APP-NAV-010] C01 reorder: Assistant second; C02 Home fixed in the first position") func reorderKeepsHomeFirst() {
        let order = Tab.move(Tab.move(Tab.defaultOrder, .assistant, by: -1), .assistant, by: -1)
        #expect(order == [.home, .assistant, .nutrition, .health, .family])
        #expect(Tab.move(Tab.defaultOrder, .nutrition, by: -1) == Tab.defaultOrder)
        #expect(Tab.normalize(["family", "home", "ghost", "family"]) == [.home, .family, .nutrition, .health, .assistant])
    }

    @Test("[RF-APP-NAV-010] C03 more than five destinations go to More; C04 five or fewer without More; C06 drawer shows all") func barWithMoreAboveFive() {
        let seven = Array(1...7)
        let arranged = Tab.arrange(seven)
        #expect(arranged.bar == [1, 2, 3, 4])
        #expect(arranged.more == [5, 6, 7])
        #expect(arranged.drawer == seven)
        #expect(Tab.arrange(Tab.defaultOrder).more.isEmpty)
    }

    @Test("[RF-APP-NAV-007] C01 Health sections; C05 Food sections") func sectionsAndOwners() {
        #expect(Tab.health.sections == [.workouts, .goals, .measurements])
        #expect(Tab.nutrition.sections == [.diary, .menu, .recipes, .foods])
        #expect(Tab.nutrition.root == .diary)
        #expect(Tab.of(.measurements) == .health)
        #expect(Tab.of(.navigationSettings) == .family)
        #expect(Tab.of(.invite(token: "x")) == nil)
    }

    @Test("[RF-APP-NAV-002] C01 phone in portrait: bar; C02 foldable, tablet or phone in landscape: rail; C03 wide screen: drawer")
    func formByWidth() {
        #expect(NavigationForm.forWidth(390) == .bar)
        #expect(NavigationForm.forWidth(673) == .rail)
        #expect(NavigationForm.forWidth(874) == .rail)   // iPhone in landscape: compact height does not change the form
        #expect(NavigationForm.forWidth(1024) == .rail)
        #expect(NavigationForm.forWidth(1366) == .drawer)
    }

    @Test("[RF-APP-NAV-002] C04 the width decides: tablet in split screen with compact width uses the bar") func splitViewUsesBar() {
        #expect(NavigationForm.forWidth(507) == .bar)
        #expect(NavigationForm.forWidth(599.5) == .bar)
        #expect(NavigationForm.forWidth(600) == .rail)
    }

    @MainActor
    @Test("[RF-APP-NAV-006] C01 a failure that needs action publishes the badge; C02 zero count gets no badge; C03 goes away when resolved")
    func badges() {
        let badges = DestinationBadges()
        badges.publish(.family, DestinationBadge(count: 1, label: "1 convite falhou"))
        #expect(badges.badges[.family] == DestinationBadge(count: 1, label: "1 convite falhou"))
        badges.publish(.family, DestinationBadge(count: 0, label: "nada"))
        #expect(badges.badges[.family] == nil)
        badges.publish(.family, DestinationBadge(count: 2, label: "2 convites falharam"))
        badges.publish(.family, nil)
        #expect(badges.badges[.family] == nil)
    }

    @Test("[RF-APP-NAV-008] C01 dependente vê os mesmos destinos, na mesma ordem") func dependentSameDestinations() {
        // The navigation does not receive the member role: the order comes only from the saved preference or the default.
        #expect(Tab.arrange(Tab.normalize(nil)).bar == Tab.defaultOrder)
    }
}
