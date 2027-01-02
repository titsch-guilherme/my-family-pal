#if canImport(AppKit)
import AppKit
import MFPDesignSystem
import MFPNetworking
import SwiftUI
import Testing
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

/// Objetivos and Medidas opened without a connection and with nothing stored read on their own when it returns
/// (RF-APP-DADOS-003 C02, SAU-P-63, DIV-2768). In a window: the reading follows a change of the environment.
@Suite("DIV-2768 A conexão volta em Objetivos e Medidas", .serialized) @MainActor struct SemConexaoTests {
    init() { T.portuguese = true }

    private struct Online<Screen: View>: View {
        let connectivity: FixedConnectivity
        let screen: Screen
        var body: some View { screen.environment(\.mfpOnline, connectivity.isOnline) }
    }

    private func check(_ w: World, _ model: GoalsActionModel, _ screen: some View) async {
        await w.gateway.setOffline(true)
        await model.refresh()
        #expect(model.state == .failed(GoalsError(.network)))
        let connectivity = FixedConnectivity(online: false)
        let window = NSWindow(contentRect: .init(x: 0, y: 0, width: 400, height: 800), styleMask: [.borderless], backing: .buffered, defer: false)
        window.contentView = NSHostingView(rootView: Online(connectivity: connectivity, screen: screen))
        window.layoutIfNeeded()
        await w.gateway.setOffline(false)
        try? await Task.sleep(for: .milliseconds(50))
        #expect(model.data == nil, "nothing is read before the connection returns")
        connectivity.set(true)
        for _ in 0..<400 where model.data == nil { window.layoutIfNeeded(); try? await Task.sleep(for: .milliseconds(5)) }
        #expect(model.data != nil)
        window.contentView = nil
    }

    @Test("[RF-SAU-OBJETIVO-001][RF-APP-DADOS-003] C02 a lista de objetivos lê sozinha quando a conexão volta")
    func goals() async {
        let w = World()
        let m = GoalsListModel(useCases: w.useCases, session: GoalsSession())
        await check(w, m, GoalsListView(model: m, sectionNav: AnyView(EmptyView())))
    }

    @Test("[RF-SAU-PROGRESSO-001][RF-APP-DADOS-003] C02 Medidas lê sozinha quando a conexão volta")
    func measures() async {
        let w = World()
        let m = MeasuresModel(useCases: w.useCases, session: GoalsSession())
        await check(w, m, MeasuresView(model: m, sectionNav: AnyView(EmptyView())))
    }
}
#endif
