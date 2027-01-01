import MFPDesignSystem
import SwiftUI
import Testing

/// Snackbar (3-aprovado): one at a time, the new one takes the place of the other. The screens and the app have a center each.
@Suite("Um aviso por vez (DIV-2609)")
@MainActor
struct SnackbarOneAtATimeTests {
    private let app = MfpSnackbarCenter(), screen = MfpSnackbarCenter()

    @Test("[RF-ALI-DIARIO-021] o aviso da tela toma o lugar do aviso do app") func screenAfterApp() {
        app.show(MfpSnackbarMessage("Banana registrada no jantar", actionLabel: "Ver diário"))
        screen.show(MfpSnackbarMessage("Item removido", actionLabel: "Desfazer"))
        screen.keepNewest(with: app)
        #expect(app.current == nil && screen.current?.text == "Item removido")
    }

    @Test("[RF-ALI-DIARIO-021] o aviso do app toma o lugar do aviso da tela") func appAfterScreen() {
        screen.show(MfpSnackbarMessage("Item removido", actionLabel: "Desfazer"))
        app.show(MfpSnackbarMessage("Banana registrada no jantar", actionLabel: "Ver diário"))
        screen.keepNewest(with: app)
        #expect(screen.current == nil && app.current?.text == "Banana registrada no jantar")
    }

    @Test("[RF-ALI-DIARIO-021] um aviso só fica onde está") func alone() {
        screen.show(MfpSnackbarMessage("Salvo"))
        screen.keepNewest(with: app)
        screen.keepNewest(with: nil)
        screen.keepNewest(with: screen)
        #expect(screen.current?.text == "Salvo")
    }

    @Test("[RF-ALI-DIARIO-021] com as duas telas montadas como no app, só o aviso novo fica") func mounted() async throws {
        let view = Color.clear.mfpSnackbar(screen).environment(\.mfpAppSnackbars, app).mfpSnackbar(app).frame(width: 390, height: 600)
        #if canImport(UIKit)
        let window = UIWindow(frame: CGRect(x: 0, y: 0, width: 390, height: 600))
        window.rootViewController = UIHostingController(rootView: view)
        window.isHidden = false
        defer { window.isHidden = true }
        #else
        let window = NSWindow(contentRect: CGRect(x: 0, y: 0, width: 390, height: 600), styleMask: .borderless, backing: .buffered, defer: false)
        window.isReleasedWhenClosed = false
        window.contentView = NSHostingView(rootView: view)
        defer { window.close() }
        #endif
        func settled(_ done: () -> Bool) async throws {
            for _ in 0..<100 where !done() {
                #if canImport(UIKit)
                window.layoutIfNeeded()
                #else
                window.contentView?.layoutSubtreeIfNeeded()
                #endif
                try await Task.sleep(for: .milliseconds(20))
            }
        }
        try await Task.sleep(for: .milliseconds(200))
        app.show(MfpSnackbarMessage("Banana registrada no jantar", actionLabel: "Ver diário"))
        screen.show(MfpSnackbarMessage("Item removido", actionLabel: "Desfazer"))
        try await settled { app.current == nil }
        #expect(app.current == nil && screen.current?.text == "Item removido")
        app.show(MfpSnackbarMessage("Maçã registrada no jantar", actionLabel: "Ver diário"))
        try await settled { screen.current == nil }
        #expect(screen.current == nil && app.current?.text == "Maçã registrada no jantar")
    }
}
