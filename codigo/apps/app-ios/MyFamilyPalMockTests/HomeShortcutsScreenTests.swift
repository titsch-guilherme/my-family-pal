import MFPFeatureHome
import MFPFeatureHomeFakes
import MFPNavigation
import SwiftUI
import Testing
import ViewInspector
@testable import My_Family_Pal_Mock

/// "Atalhos no Início" on iOS, mocked layer (DEC-291): "Personalizar navegação" and the Home built over the same router
/// and in-memory member preferences, read and tapped with ViewInspector. The rule (four at most, the order) is in
/// HomeShortcutsTests (unit layer).
extension ViewInspection: @retroactive InspectionEmissary {}

@MainActor @Suite(.serialized) struct HomeShortcutsScreenTests {
    private struct NoNavigation: Navigator { func go(to route: Route) {} }

    @Test("[RF-INI-ATALHO-002] C01 escolher atalhos em Personalizar navegação e vê-los no Início")
    func chooseShortcuts() async throws {
        let router = AppRouter(preferences: MemberPreferencesStore())
        let customize = CustomizeNavigationView(router: router)
        ViewHosting.host(view: customize)
        defer { ViewHosting.expel() }
        // One checkbox per option, in the order of HomeShortcuts.options (the checkbox label is drawn by a UILabel).
        let all = HomeShortcuts.options(router.navigationOrder)
        let wanted = ["nutrition/recipes", "health/measurements"]
        let labels = all.filter { wanted.contains($0.id) }.map { $0.section?.sectionLabel ?? $0.destination.label }
        try await customize.inspection.inspect { view in
            let toggles = view.findAll(ViewType.Toggle.self)
            #expect(toggles.count == all.count)
            for id in wanted {
                let i = try #require(all.firstIndex { $0.id == id })
                try toggles[i].tap()
            }
        }
        try await customize.inspection.inspect { view in
            let save = try #require(view.findAll(ViewType.Button.self).last { b in
                (b.findAll(ViewType.Text.self).compactMap { try? $0.string() }).contains(AppText.commonSave) }, "sem o botão Salvar")
            try save.tap()
        }
        await Task.yield()
        #expect(router.homeShortcuts.map(\.id) == ["nutrition/recipes", "health/measurements"])

        let module = HomeModule(gateway: FakeHomeGateway(), clock: { FakeHomeGateway.timeOf(nil) })
        let model = module.makeModel(preferences: router.preferences, connectivity: nil, deviceWorkout: { _ in nil })
        await model.start(HomeLaunched())
        let home = module.makeRootView(model: model, navigator: NoNavigation(), shortcuts: router.homeShortcuts, launched: HomeLaunched())
        let texts = try home.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
        #expect(labels.allSatisfy(texts.contains), "atalhos no Início: \(texts)")
    }
}
