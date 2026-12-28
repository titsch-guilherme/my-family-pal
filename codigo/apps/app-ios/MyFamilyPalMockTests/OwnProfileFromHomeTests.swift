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
        let (router, controller, window) = try await openedApp()
        defer { window.isHidden = true }

        if familyVisitedBefore {
            router.go(to: .family)
            try await rest()
            router.select(.home)
            try await rest()
        }
        router.go(to: .account)  // what the avatar does

        #expect(try await button(in: window, Self.preferences) != nil, "the profile is on screen")
        // The cover's animation is over and nothing took the profile away.
        try await rest()
        #expect(controller.presentedViewController == nil && router.selectedTab == .family)
        #expect(router.familyPath == [.familyMember(id: "m-guilherme")])
        #expect(NavigationSnapshotTests.element(in: window, Self.preferences) != nil)
    }

    @Test("[RF-INI-ATALHO-001] C01 (DIV-2381) o atalho de Família abre a lista, com um perfil aberto lá antes")
    func familyShortcutOpensTheList() async throws {
        let (router, controller, window) = try await openedApp()
        defer { window.isHidden = true }
        router.go(to: .account)
        #expect(try await button(in: window, Self.preferences) != nil, "the profile is on screen")
        try await rest()
        router.select(.home)
        try await rest()
        router.go(to: .family)  // what the shortcut does

        // "Sobre o app" is at the end of the list and not in the profile.
        #expect(try await button(in: window) { $0.contains("Sobre o app") || $0.contains("About the app") } != nil, "the list is on screen")
        try await rest()
        #expect(router.selectedTab == .family && router.familyPath.isEmpty)
        #expect(NavigationSnapshotTests.element(in: window, Self.preferences) == nil, "the profile left the screen")
        #expect(Self.pushed(in: controller) == 0, "nothing, not even a blank screen, stays over the list")
    }

    /// "Preferências" is only in the person's own profile (the simulator may be in English).
    private static let preferences: @MainActor (String) -> Bool = { $0.contains("Preferências") || $0.contains("Preferences") }

    /// The Mock app on the Home, past the opening screens, in a window of the size of an iPhone.
    private func openedApp() async throws -> (AppRouter, UIViewController, UIWindow) {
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
        NavigationSnapshotTests.readable()
        // The first cold opening can take long on a busy machine: wait for its end, not for a fixed time.
        for _ in 0..<300 where router.entry != nil { try await Task.sleep(for: .milliseconds(100)) }
        try #require(router.entry == nil, "the app is past the opening screens")
        try await rest()
        return (router, controller, window)
    }

    private func button(in window: UIWindow, _ matches: @MainActor (String) -> Bool) async throws -> NSObject? {
        for _ in 0..<100 {
            if let found = NavigationSnapshotTests.element(in: window, matches) { return found }
            try await Task.sleep(for: .milliseconds(100))
        }
        return nil
    }

    /// Screens over the root of the navigation stacks of the app.
    private static func pushed(in controller: UIViewController) -> Int {
        let own = (controller as? UINavigationController).map { max(0, $0.viewControllers.count - 1) } ?? 0
        return controller.children.reduce(own) { $0 + pushed(in: $1) }
    }

    private func rest() async throws { try await Task.sleep(for: .seconds(1)) }
}
