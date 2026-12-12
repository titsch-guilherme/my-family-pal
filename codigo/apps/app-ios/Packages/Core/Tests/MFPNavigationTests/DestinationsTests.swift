import Testing
@testable import MFPNavigation

/// RF-APP-NAV-001, -007 e -010 (00-compartilhado, navegacao-principal) no iOS.
@Suite struct DestinationsTests {
    @Test("[RF-APP-NAV-001] C01 os cinco destinos na ordem padrão") func defaultOrder() {
        #expect(Tab.defaultOrder == [.home, .nutrition, .health, .assistant, .family])
        #expect(Tab.normalize(nil) == Tab.defaultOrder)
    }

    @Test("[RF-APP-NAV-010] C01 reordenar: Assistente em segundo; C02 Início fixo na primeira posição") func reorderKeepsHomeFirst() {
        let order = Tab.move(Tab.move(Tab.defaultOrder, .assistant, by: -1), .assistant, by: -1)
        #expect(order == [.home, .assistant, .nutrition, .health, .family])
        #expect(Tab.move(Tab.defaultOrder, .nutrition, by: -1) == Tab.defaultOrder)
        #expect(Tab.normalize(["family", "home", "ghost", "family"]) == [.home, .family, .nutrition, .health, .assistant])
    }

    @Test("[RF-APP-NAV-010] C03 mais de cinco destinos vão para Mais; C04 cinco ou menos sem Mais; C06 gaveta mostra todos") func barWithMoreAboveFive() {
        let seven = Array(1...7)
        let arranged = Tab.arrange(seven)
        #expect(arranged.bar == [1, 2, 3, 4])
        #expect(arranged.more == [5, 6, 7])
        #expect(arranged.drawer == seven)
        #expect(Tab.arrange(Tab.defaultOrder).more.isEmpty)
    }

    @Test("[RF-APP-NAV-007] C01 seções de Saúde; C05 seções de Alimentação") func sectionsAndOwners() {
        #expect(Tab.health.sections == [.workouts, .goals, .measurements])
        #expect(Tab.nutrition.sections == [.menu, .recipes, .foods])
        #expect(Tab.of(.measurements) == .health)
        #expect(Tab.of(.navigationSettings) == .family)
        #expect(Tab.of(.invite(token: "x")) == nil)
    }

    @Test("[RF-APP-NAV-002] C01 celular em retrato: barra; C02 foldable, tablet ou celular em paisagem: rail; C03 tela larga: gaveta")
    func formByWidth() {
        #expect(NavigationForm.forWidth(390) == .bar)
        #expect(NavigationForm.forWidth(673) == .rail)
        #expect(NavigationForm.forWidth(874) == .rail)   // iPhone em paisagem: altura compact não muda a forma
        #expect(NavigationForm.forWidth(1024) == .rail)
        #expect(NavigationForm.forWidth(1366) == .drawer)
    }

    @Test("[RF-APP-NAV-002] C04 a largura decide: tablet em tela dividida com largura compact usa a barra") func splitViewUsesBar() {
        #expect(NavigationForm.forWidth(507) == .bar)
        #expect(NavigationForm.forWidth(599.5) == .bar)
        #expect(NavigationForm.forWidth(600) == .rail)
    }

    @MainActor
    @Test("[RF-APP-NAV-006] C01 falha que exige ação publica o selo; C02 contagem zero não leva selo; C03 some quando resolvido")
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
        // A navegação não recebe o papel do membro: a ordem vem só da preferência salva ou da padrão.
        #expect(Tab.arrange(Tab.normalize(nil)).bar == Tab.defaultOrder)
    }
}
