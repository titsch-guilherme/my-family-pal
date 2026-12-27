import Foundation
import MFPFeatureHome
import MFPNavigation
import SwiftUI
import Testing
import ViewInspector
@testable import My_Family_Pal_Mock

/// The block during use on iOS, mocked layer (RF-IDF-AUTH-012): the app put together, with the simulated session and
/// modules. The screen on its own is in the account package (BlockedAccountScreenTests).
@MainActor @Suite(.serialized) struct BlockedAccountAppTests {
    @Test("[RF-IDF-AUTH-012] C01 Bloqueio durante o uso: the screen takes the place of the whole app and nothing of the family stays")
    func blockedDuringUse() async throws {
        let defaults = UserDefaults.standard
        defaults.set("admin", forKey: "mfp.persona")
        defaults.set("0", forKey: "mfp.offline")
        defaults.set("dev-user", forKey: "mfp.session.user")
        let d = AppDependencies.variant()
        await d.launch()
        await d.homeModel.start(d.homeLaunched)
        await d.cache.set(Data("old".utf8), forKey: "old")
        #expect(d.router.entry == nil && d.homeModel.context.isReady)

        await d.session.block()
        #expect(d.router.entry == .accountBlocked)
        #expect(!d.homeModel.context.isReady && d.homeModel.sessionName == nil)
        #expect(await d.cache.value(forKey: "old") == nil)
        #expect(await d.session.currentSession() == nil)

        // A link does not take the person out of the screen.
        d.router.go(to: .invite(token: "t"))
        let drawn = try RootView(dependencies: d, router: d.router).inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
        // In the language of the simulator.
        #expect(drawn.contains("Sua conta está bloqueada") || drawn.contains("Your account is blocked"), "\(drawn)")
        for destination in [AppText.navHome, AppText.navFamily] { #expect(!drawn.contains(destination), "\(drawn)") }
        await d.session.signOut()
    }
}
