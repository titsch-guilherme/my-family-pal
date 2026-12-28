import MFPNavigation
import SwiftUI
import Testing
import UIKit
@testable import My_Family_Pal_Mock

/// The avatar of the Home in the whole app (Mock variant, in-memory adapters): the profile cover finds the person's own
/// member and hands over to the Family tab. The parts have their own tests; this one proves that the profile is drawn.
@MainActor @Suite(.serialized) struct OwnProfileFromHomeTests {
    @Test("[RF-INI-RESUMO-001] C08 (DIV-2381) o avatar abre o próprio perfil", arguments: [false, true])
    func avatarOpensTheProfile(familyVisitedBefore: Bool) async throws {
        let defaults = UserDefaults.standard
        defaults.set("admin", forKey: "mfp.persona")
        defaults.set("0", forKey: "mfp.offline")
        defaults.set("dev-user", forKey: "mfp.session.user")
        let d = AppDependencies.variant()
        await d.cache.removeAll()
        await d.launch()
        let router = d.router

        let controller = UIHostingController(rootView: RootView(dependencies: d, router: router))
        controller.traitOverrides.horizontalSizeClass = .compact
        let scene = try #require(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first)
        let window = UIWindow(windowScene: scene)
        window.frame = CGRect(x: 0, y: 0, width: 390, height: 844)
        window.rootViewController = controller
        window.isHidden = false
        defer { window.isHidden = true }
        NavigationSnapshotTests.readable()
        // The first cold opening can take long on a busy machine: wait for its end, not for a fixed time.
        for _ in 0..<300 where router.entry != nil { try await Task.sleep(for: .milliseconds(100)) }
        try #require(router.entry == nil, "the app is past the opening screens")
        try await rest()

        if familyVisitedBefore {
            router.go(to: .family)
            try await rest()
            router.select(.home)
            try await rest()
        }
        router.go(to: .account)  // what the avatar does

        // "Preferências" is only in the person's own profile (the simulator may be in English).
        let preferences: (String) -> Bool = { $0.contains("Preferências") || $0.contains("Preferences") }
        var entry: NSObject?
        for _ in 0..<100 where entry == nil {
            try await Task.sleep(for: .milliseconds(100))
            entry = NavigationSnapshotTests.element(in: window, preferences)
        }
        #expect(entry != nil, "the profile is on screen")
        // The cover's animation is over and nothing took the profile away.
        try await rest()
        #expect(controller.presentedViewController == nil && router.selectedTab == .family)
        #expect(router.familyPath == [.familyMember(id: "m-guilherme")])
        #expect(NavigationSnapshotTests.element(in: window, preferences) != nil)
    }

    private func rest() async throws { try await Task.sleep(for: .seconds(1)) }
}
