import Foundation
import Testing
@testable import MFPNavigation

/// Destinos por variante (ADR-0051): Dev e Prod mostram só o que tem serviço implementado; a Mock mostra todos.
@MainActor @Suite struct AvailableDestinationsTests {
    private func router(_ available: [Tab], saved: [String]? = nil) -> AppRouter {
        let defaults = UserDefaults(suiteName: "mfp.tests.\(UUID().uuidString)")!
        if let saved { defaults.set(saved, forKey: AppRouter.orderKey) }
        let r = AppRouter(defaults: defaults, available: available)
        r.go(to: .home)
        return r
    }

    @Test("sem lista, todos os destinos na ordem padrão (variante Mock)")
    func allByDefault() {
        let r = router(Tab.defaultOrder)
        #expect(r.navigationOrder == Tab.defaultOrder)
        #expect(r.allows(.workouts))
    }

    @Test("só os destinos da variante, na ordem padrão, com o Início em primeiro")
    func onlyAvailable() {
        let r = router([.family, .home])
        #expect(r.available == [.home, .family])
        #expect(r.navigationOrder == [.home, .family])
        #expect(r.defaultOrder == [.home, .family])
    }

    @Test("a ordem salva perde os destinos que a variante não mostra")
    func savedOrderFiltered() {
        let r = router([.home, .family], saved: ["home", "assistant", "family", "nutrition"])
        #expect(r.navigationOrder == [.home, .family])
    }

    @Test("rota de destino escondido é ignorada; entrada, convite, conta e preferências continuam")
    func hiddenRouteIgnored() {
        let r = router([.home, .family])
        r.go(to: .family)
        r.go(to: .goals)
        #expect(r.selectedTab == .family)
        #expect(!r.allows(.goals) && !r.allows(.menu) && !r.allows(.assistant))
        #expect(r.allows(.intro) && r.allows(.invite(token: "t")) && r.allows(.account) && r.allows(.navigationSettings))
        r.select(.health)
        #expect(r.selectedTab == .family)
    }
}
