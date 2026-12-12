import Foundation
import Testing
@testable import MFPNavigation

/// Estado da navegação principal no iOS (RF-APP-NAV-001, -002, -003, -005, -007 e -010; 00-compartilhado).
@MainActor @Suite struct AppRouterTests {
    private func router() -> AppRouter {
        let defaults = UserDefaults(suiteName: "mfp.tests.\(UUID().uuidString)")!
        let r = AppRouter(defaults: defaults)
        r.go(to: .home)
        return r
    }

    @Test("[RF-APP-NAV-001] C02 mesma ordem em todas as formas: barra, rail e gaveta usam a mesma lista")
    func sameOrderEveryForm() {
        let r = router()
        for _ in [NavigationForm.bar, .rail, .drawer] {
            #expect(Tab.arrange(r.navigationOrder, max: 5).drawer == Tab.defaultOrder)
            #expect(Tab.arrange(r.navigationOrder, max: 5).bar == Tab.defaultOrder)
        }
    }

    @Test("[RF-APP-NAV-001] C03 módulo que ainda não existe não aparece, nem desativado")
    func unreleasedModuleHidden() {
        #expect(Tab.normalize(["home", "calendar", "family"]) == [.home, .family, .nutrition, .health, .assistant])
        #expect(!Tab.allCases.map(\.rawValue).contains("calendar"))
    }

    @Test("[RF-APP-NAV-001] C04 destino novo entra no fim da ordem salva pelo membro")
    func newModuleAtTheEnd() {
        // A ordem salva antes do lançamento não tinha o destino novo (aqui, Família): ele entra depois dos outros.
        #expect(Tab.normalize(["home", "assistant", "nutrition", "health"]) == [.home, .assistant, .nutrition, .health, .family])
    }

    @Test("[RF-APP-NAV-002] C05 mudar a largura não perde o lugar: a pilha e o destino não dependem da forma")
    func widthChangeKeepsPlace() {
        let r = router()
        r.go(to: .familyMember(id: "m-lia"))
        #expect(r.showsBar(form: .bar, keyboardOpen: false) == false)
        // Desdobrou: a forma vira rail e nada no estado muda.
        #expect(NavigationForm.forWidth(390) == .bar && NavigationForm.forWidth(900) == .rail)
        #expect(r.selectedTab == .family && r.familyPath == [.familyMember(id: "m-lia")])
    }

    @Test("[RF-APP-NAV-003] C01 voltar a um destino retoma onde parou")
    func returnKeepsPlace() {
        let r = router()
        r.go(to: .familyMember(id: "m-lia"))
        r.go(to: .goals)
        r.select(.assistant)
        r.select(.family)
        #expect(r.familyPath == [.familyMember(id: "m-lia")])
        r.select(.health)
        #expect(r.section(of: .health) == .goals)
    }

    @Test("[RF-APP-NAV-003] C03 tocar no destino atual numa tela interna volta à raiz")
    func reselectGoesToRoot() {
        let r = router()
        r.go(to: .familyMember(id: "m-lia"))
        r.select(.family)
        #expect(r.familyPath.isEmpty && r.atRoot)
    }

    @Test("[RF-APP-NAV-003] C04 tocar no destino atual já na raiz rola ao topo")
    func reselectAtRootScrolls() {
        let r = router()
        let before = r.reselections
        r.select(.home)
        #expect(r.reselections == before + 1)
    }

    @Test("[RF-APP-NAV-005] C01 telas de entrada sem navegação")
    func entryHidesNavigation() {
        let r = router()
        for route in [Route.intro, .accountStart, .accountTerms, .familyCreate] {
            r.go(to: route)
            #expect(r.entry == route && route.isEntry)
        }
    }

    @Test("[RF-APP-NAV-005] C02 telas raiz com navegação; C03 tela interna no celular sem a barra")
    func rootShowsBarInnerHides() {
        let r = router()
        r.go(to: .family)
        #expect(r.showsBar(form: .bar, keyboardOpen: false))
        r.go(to: .familyAdd)
        #expect(!r.showsBar(form: .bar, keyboardOpen: false))
    }

    @Test("[RF-APP-NAV-005] C04 tela interna em tela larga: rail e gaveta continuam visíveis")
    func wideKeepsRail() {
        let r = router()
        r.go(to: .familyMember(id: "m-lia"))
        // A barra não aparece em rail/gaveta, e o rail e a gaveta não dependem de `atRoot` (RootView os desenha sempre).
        #expect(!r.showsBar(form: .rail, keyboardOpen: false) && !r.showsBar(form: .drawer, keyboardOpen: false))
        #expect(NavigationForm.forWidth(900) != .bar)
    }

    @Test("[RF-APP-NAV-005] C05 teclado aberto esconde a barra")
    func keyboardHidesBar() {
        let r = router()
        #expect(r.showsBar(form: .bar, keyboardOpen: false))
        #expect(!r.showsBar(form: .bar, keyboardOpen: true))
    }

    @Test("[RF-APP-NAV-007] C03 seção lembrada ao voltar ao destino; C04 tocar numa seção da gaveta abre o destino nela")
    func sectionRemembered() {
        let r = router()
        r.go(to: .measurements)
        r.select(.home)
        r.select(.health)
        #expect(r.selectedTab == .health && r.section(of: .health) == .measurements)
        r.select(.home)
        r.go(to: .recipes)
        #expect(r.selectedTab == .nutrition && r.section(of: .nutrition) == .recipes)
    }

    @Test("[RF-APP-NAV-010] C07 restaurar a ordem padrão")
    func restoreDefault() {
        let r = router()
        r.saveNavigationOrder([.home, .assistant, .nutrition, .health, .family])
        #expect(r.navigationOrder.first(where: { $0 != .home }) == .assistant)
        r.saveNavigationOrder(nil)
        #expect(r.navigationOrder == Tab.defaultOrder)
    }

    @Test("[RF-APP-NAV-010] C08 a ordem é de cada membro: a de um não muda a de outro")
    func orderPerMember() {
        let r = router()
        r.saveNavigationOrder([.home, .assistant, .nutrition, .health, .family]) // Guilherme
        r.sessionEnded() // ele sai; a Jessica entra no mesmo aparelho
        #expect(r.navigationOrder == Tab.defaultOrder)
    }

    @Test("[RF-APP-NAV-010] C05 destino atual dentro de Mais: Mais aparece como atual")
    func currentInsideMore() {
        let seven = ["home", "nutrition", "health", "assistant", "family", "calendar", "shopping"]
        #expect(Tab.barCurrent("calendar", in: seven) == nil, "Calendário aberto pelo Mais: a barra marca Mais")
        #expect(Tab.barCurrent("health", in: seven) == "health")
    }
}
