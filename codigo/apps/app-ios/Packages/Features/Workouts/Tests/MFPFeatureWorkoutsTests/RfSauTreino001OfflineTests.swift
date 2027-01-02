#if canImport(AppKit)
import AppKit
import MFPDesignSystem
import MFPNetworking
import SwiftUI
import Testing
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

/// Opened without a connection and with nothing stored, a screen of Treinos reads on its own when the connection returns
/// (RF-APP-DADOS-003 C02, DIV-2768). In a window: the reading follows a change of the environment.
@MainActor @Suite(.serialized) struct RfSauTreino001OfflineTests {
    init() { T.portuguese = true }

    private struct Online<Screen: View>: View {
        let connectivity: FixedConnectivity
        let screen: Screen
        var body: some View { screen.environment(\.mfpOnline, connectivity.isOnline) }
    }

    private func check(_ w: World, _ screen: some View, failed: () -> Bool, read: () -> Bool) async {
        let connectivity = FixedConnectivity(online: false)
        let window = NSWindow(contentRect: .init(x: 0, y: 0, width: 400, height: 800), styleMask: [.borderless], backing: .buffered, defer: false)
        window.contentView = NSHostingView(rootView: Online(connectivity: connectivity, screen: screen))
        window.layoutIfNeeded()
        for _ in 0..<200 where !failed() { try? await Task.sleep(for: .milliseconds(5)) }
        #expect(failed() && !read())
        await w.gateway.setOffline(false)
        try? await Task.sleep(for: .milliseconds(50))
        #expect(!read(), "nothing is read before the connection returns")
        connectivity.set(true)
        window.layoutIfNeeded()
        for _ in 0..<400 where !read() { window.layoutIfNeeded(); try? await Task.sleep(for: .milliseconds(5)) }
        #expect(read())
        window.contentView = nil
    }

    private func offline() async -> World { let w = await World(); await w.gateway.setOffline(true); return w }

    @Test("[RF-SAU-TREINO-001] C04 Abrir sem conexão e sem nada guardado: os treinos aparecem sozinhos quando a conexão volta")
    func plan() async {
        let w = await offline()
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow())
        await check(w, TrainingView(model: m, sectionNav: AnyView(EmptyView()))) { m.data == nil && m.state != .loading } read: { m.data != nil }
    }

    @Test("[RF-SAU-TREINO-001] C04 a biblioteca aberta sem conexão diz isso e lê sozinha quando a conexão volta")
    func library() async {
        let w = await offline()
        let m = LibraryModel(purpose: .browse, useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await check(w, LibraryView(model: m, training: nil, onBack: {}, onOpen: { _ in }, onDone: {})) { m.notRead } read: { !m.results.isEmpty && !m.notRead }
    }

    @Test("[RF-SAU-TREINO-001] C04 os planos lêem sozinhos quando a conexão volta")
    func plans() async {
        let w = await offline()
        let training = TrainingModel(useCases: w.uc, flow: WorkoutsFlow())
        let m = PlansModel(training: training)
        await check(w, PlansView(model: m, onBack: {})) { m.state == .failed(WorkoutsError(.network)) } read: { m.state.value != nil }
    }
}
#endif
