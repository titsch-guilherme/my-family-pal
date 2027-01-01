import MFPDesignSystem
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
}
