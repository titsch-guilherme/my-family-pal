import Foundation
import Testing
@testable import MFPNavigation

/// Home shortcuts on iOS (07-inicio, RF-INI-ATALHO-001 to -004), the same rules as web and Android.
@MainActor @Suite struct HomeShortcutsTests {
    @Test("[RF-INI-ATALHO-002] C01 as opções são as seções de cada destino e os destinos sem seções, na ordem do membro")
    func options() {
        let ids = HomeShortcuts.options([.home, .assistant, .nutrition, .health, .family]).map(\.id)
        #expect(ids == ["assistant", "nutrition/diary", "nutrition/menu", "nutrition/recipes", "nutrition/foods",
                        "health/workouts", "health/goals", "health/measurements", "family"])
    }

    @Test("[RF-INI-ATALHO-003] C02 sem escolha e com cinco destinos ou menos não há atalho padrão")
    func noDefaultWithFive() {
        #expect(HomeShortcuts.resolve(nil, ordered: Tab.defaultOrder).isEmpty)
    }

    @Test("[RF-INI-ATALHO-003] C01 sem escolha, os destinos que ficam em Mais viram atalhos")
    func defaultFromMore() {
        let ids = HomeShortcuts.resolve(nil, ordered: [.home, .nutrition, .health, .assistant, .family], maxBar: 3).map(\.id)
        #expect(ids == ["health", "assistant", "family"])
    }

    @Test("[RF-INI-ATALHO-004] C01 a escolha guarda a ordem e perde, sem aviso, o que não existe mais")
    func keepsOrderDropsMissing() {
        let shown = HomeShortcuts.resolve(["health/measurements", "calendar", "nutrition/recipes", "health/measurements"],
                                          ordered: Tab.defaultOrder)
        #expect(shown.map(\.id) == ["health/measurements", "nutrition/recipes"])
        #expect(shown.first?.route == .measurements)
    }

    @Test("[RF-INI-ATALHO-002] C02 no máximo quatro: o quinto é recusado")
    func atMostFour() {
        let four = ["assistant", "family", "nutrition/menu", "health/goals"]
        #expect(HomeShortcuts.toggle(four, "health/workouts") == four)
        #expect(HomeShortcuts.toggle(four, "family") == ["assistant", "nutrition/menu", "health/goals"])
    }

    @Test("[RF-INI-ATALHO-002] C03 a escolha vale na hora e fica nas preferências do membro")
    func savedInPreferences() async {
        let router = AppRouter()
        await router.saveHomeShortcuts(["nutrition/recipes", "health/measurements"]).value
        #expect(router.homeShortcuts.map(\.id) == ["nutrition/recipes", "health/measurements"])
        #expect(router.preferences.preferences.homeShortcuts?.value == ["nutrition/recipes", "health/measurements"])
    }

    @Test("[RF-INI-ATALHO-003] C03 restaurar o padrão tira os atalhos escolhidos")
    func restored() async {
        let router = AppRouter()
        await router.saveHomeShortcuts(["nutrition/recipes"]).value
        await router.saveHomeShortcuts(nil).value
        #expect(router.homeShortcuts.isEmpty)
    }
}
