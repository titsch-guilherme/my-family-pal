import MFPDesignSystem
import MFPNavigation
import SwiftUI
import Testing
import ViewInspector
@testable import My_Family_Pal_Mock

/// "Mais" on iOS, mocked layer (RF-APP-NAV-010): the app has five destinations, so the bar, the drawer and the list of
/// "Mais" are drawn here with seven, arranged by the same rule as the app.
@MainActor struct MoreDestinationsScreenTests {
    private let order = ["Início", "Calendário", "Tarefas", "Alimentação", "Saúde", "Assistente", "Família"]
    private var arranged: (bar: [MfpNavItem], more: [MfpNavItem], drawer: [MfpNavItem]) {
        MFPNavigation.Tab.arrange(order.map { MfpNavItem(id: $0, label: $0, glyph: MfpGlyph.home) })
    }

    private func bar(current: String, tap: @escaping (MfpNavItem) -> Void = { _ in }) -> MfpTabBar {
        let a = arranged
        return MfpTabBar(items: MoreDestinations.barItems(a.bar, more: a.more),
                         selected: MFPNavigation.Tab.barCurrent(current, in: order) ?? MoreDestinations.id,
                         label: AppText.shellMainNavigation, onSelect: tap)
    }

    private func labels(_ view: some View) throws -> [String] {
        try view.inspect().findAll(ViewType.Button.self).map { b in
            try b.findAll(ViewType.Text.self).compactMap { try? $0.string() }.first { $0.count > 1 } ?? ""
        }
    }

    @Test("[RF-APP-NAV-010] C03 Mais de cinco destinos na barra")
    func fourAndMore() throws {
        var tapped: [String] = []
        let bar = bar(current: "Início") { tapped.append($0.id) }
        #expect(try labels(bar) == ["Início", "Calendário", "Tarefas", "Alimentação", "Mais"])
        try #require(bar.inspect().findAll(ViewType.Button.self).last).tap()
        #expect(tapped == [MoreDestinations.id])

        var customized = 0
        let list = MoreDestinationsView(items: arranged.more, selected: "Início", onSelect: { tapped.append($0.id) },
                                        onCustomize: { customized += 1 }, onClose: {})
        let rows = try list.inspect().findAll(ViewType.Button.self).filter { b in
            b.findAll(ViewType.Text.self).contains { (try? $0.string()) != AppText.commonClose }
        }
        let names = rows.map { r in r.findAll(ViewType.Text.self).compactMap { try? $0.string() } }
        for (i, name) in ["Saúde", "Assistente", "Família", "Personalizar navegação"].enumerated() {
            #expect(names[i].contains(name), "\(names)")
        }
        try rows[0].tap()
        #expect(tapped.last == "Saúde")
        try rows[3].tap()
        #expect(customized == 1)
    }

    @Test("[RF-APP-NAV-010] C05 Destino atual dentro de \"Mais\"")
    func moreIsCurrent() throws {
        #expect(bar(current: "Saúde").selected == MoreDestinations.id)
        #expect(bar(current: "Tarefas").selected == "Tarefas")
    }

    @Test("[RF-APP-NAV-010] C06 Gaveta mostra todos")
    func drawerShowsAll() throws {
        let drawer = MfpNavRail(items: arranged.drawer, selected: "Família", expanded: true, label: AppText.shellMainNavigation, brand: nil,
                                onSelect: { _ in })
        #expect(try labels(drawer) == order)
    }
}
