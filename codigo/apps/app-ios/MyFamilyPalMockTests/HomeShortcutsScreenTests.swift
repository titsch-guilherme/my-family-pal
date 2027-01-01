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

extension CustomizeNavigationView {
    /// Marks these options of "Atalhos no Início", in this order. One checkbox per option, in the order of
    /// `HomeShortcuts.options` (the checkbox label is drawn by a UILabel).
    @MainActor func pick(_ ids: [String]) async throws {
        let all = HomeShortcuts.options(router.navigationOrder)
        try await inspection.inspect { view in
            let toggles = view.findAll(ViewType.Toggle.self)
            #expect(toggles.count == all.count)
            for id in ids { try toggles[try #require(all.firstIndex { $0.id == id })].tap() }
        }
    }

    /// The options that cannot be marked now.
    @MainActor func unavailable() async throws -> [String] {
        let all = HomeShortcuts.options(router.navigationOrder)
        @MainActor final class Found { var ids: [String] = [] }
        let found = Found()
        try await inspection.inspect { view in
            found.ids = zip(all, view.findAll(ViewType.Toggle.self)).filter { $0.1.isDisabled() }.map(\.0.id)
        }
        return found.ids
    }

    @MainActor func press(_ label: String) async throws {
        try await inspection.inspect { view in
            let button = try #require(view.findAll(ViewType.Button.self).last { b in
                (b.findAll(ViewType.Text.self).compactMap { try? $0.string() }).contains(label) }, "sem o botão \(label)")
            try button.tap()
        }
    }
}

/// The preferences service, as two devices of the same member see it (ADR-0070).
private actor PreferencesService: PreferencesBackend {
    private(set) var kept = MemberPreferences()
    func load() async throws -> MemberPreferences { kept }
    func save(_ update: PreferencesUpdate) async throws { kept = kept.applying(update) }
}

@MainActor @Suite(.serialized) struct HomeShortcutsScreenTests {
    private struct NoNavigation: Navigator { func go(to route: Route) {} }

    @Test("[RF-INI-ATALHO-002] C01 escolher atalhos em Personalizar navegação e vê-los no Início")
    func chooseShortcuts() async throws {
        let router = AppRouter(preferences: MemberPreferencesStore())
        let customize = CustomizeNavigationView(router: router)
        ViewHosting.host(view: customize)
        defer { ViewHosting.expel() }
        let wanted = ["nutrition/recipes", "health/measurements"]
        try await customize.pick(wanted)
        try await customize.press(AppText.commonSave)
        await Task.yield()
        #expect(router.homeShortcuts.map(\.id) == wanted)
        try await expectOnHome(router, wanted)
    }

    @Test("[RF-INI-ATALHO-002] C02 com quatro atalhos as outras opções ficam indisponíveis")
    func atMostFour() async throws {
        let customize = CustomizeNavigationView(router: AppRouter(preferences: MemberPreferencesStore()))
        ViewHosting.host(view: customize)
        defer { ViewHosting.expel() }
        #expect(try await customize.unavailable().isEmpty)
        let four = ["nutrition/recipes", "health/measurements", "health/workouts", "nutrition/diary"]
        try await customize.pick(four)
        let others = HomeShortcuts.options(Tab.defaultOrder).map(\.id).filter { !four.contains($0) }
        #expect(try await customize.unavailable() == others)
    }

    @Test("[RF-INI-ATALHO-002] C03 os atalhos escolhidos num aparelho aparecem no outro")
    func onEveryDevice() async throws {
        let service = PreferencesService()
        let here = AppRouter(preferences: MemberPreferencesStore())
        await here.preferences.configure(service, member: "u-1").value
        let customize = CustomizeNavigationView(router: here)
        ViewHosting.host(view: customize)
        defer { ViewHosting.expel() }
        try await customize.pick(["nutrition/recipes"])
        try await customize.press(AppText.commonSave)
        for _ in 0..<200 where here.preferences.pending { try await Task.sleep(for: .milliseconds(10)) }
        #expect(!here.preferences.pending)

        let other = AppRouter(preferences: MemberPreferencesStore())
        await other.preferences.configure(service, member: "u-1").value
        #expect(other.homeShortcuts.map(\.id) == ["nutrition/recipes"])
        try await expectOnHome(other, ["nutrition/recipes"])
    }

    @Test("[RF-APP-NAV-010] salvar a ordem igual à padrão manda a lista; só Restaurar padrão manda o vazio")
    func theDefaultOrderChosenByHand() async throws {
        let router = AppRouter(preferences: MemberPreferencesStore())
        let moved = Tab.move(router.defaultOrder, router.defaultOrder[1], by: 1)
        await router.saveNavigationOrder(moved).value
        let customize = CustomizeNavigationView(router: router)
        ViewHosting.host(view: customize)
        defer { ViewHosting.expel() }
        try await customize.inspection.inspect { view in
            let up = AppText.navigationMoveUp(router.defaultOrder[1].label)
            try #require(view.findAll(ViewType.Button.self).first { (try? $0.accessibilityLabel().string()) == up }, "sem o botão \(up)").tap()
        }
        try await customize.press(AppText.commonSave)
        await Task.yield()
        #expect(router.navigationOrder == router.defaultOrder)
        #expect(router.preferences.preferences.navigationOrder?.value == router.defaultOrder.map(\.rawValue).filter { $0 != Tab.fixedFirst.rawValue })
    }

    @Test("[RF-INI-ATALHO-003] C03 Restaurar padrão também volta os atalhos")
    func restored() async throws {
        let router = AppRouter(preferences: MemberPreferencesStore())
        await router.saveHomeShortcuts(["assistant"]).value
        let customize = CustomizeNavigationView(router: router)
        ViewHosting.host(view: customize)
        defer { ViewHosting.expel() }
        try await customize.press(AppText.navigationRestore)
        try await customize.inspection.inspect { view in
            try view.find(ViewType.Alert.self).actions().find(button: AppText.navigationRestoreConfirm).tap()
        }
        await Task.yield()
        #expect(router.homeShortcuts.isEmpty)
        #expect(router.preferences.preferences.homeShortcuts?.value == .some(nil))
    }

    /// The Home of this device shows these shortcuts.
    private func expectOnHome(_ router: AppRouter, _ ids: [String], at: SourceLocation = #_sourceLocation) async throws {
        let labels = HomeShortcuts.options(router.navigationOrder).filter { ids.contains($0.id) }.map { $0.section?.sectionLabel ?? $0.destination.label }
        let module = HomeModule(gateway: FakeHomeGateway(), clock: { FakeHomeGateway.timeOf(nil) })
        let model = module.makeModel(preferences: router.preferences, connectivity: nil, deviceWorkout: { _ in nil })
        await model.start(HomeLaunched())
        let home = module.makeRootView(model: model, navigator: NoNavigation(), shortcuts: router.homeShortcuts, launched: HomeLaunched())
        let texts = try home.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
        #expect(labels.allSatisfy(texts.contains), "atalhos no Início: \(texts)", sourceLocation: at)
    }
}
