import Foundation
import MFPAuth
import MFPConfig
import MFPDesignSystem
import MFPNavigation
import MFPTesting
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureAccount

// "Sua conta está bloqueada" on the iPhone, mocked layer (TELA-IDF-CONTA-BLOQUEADA, RF-IDF-AUTH-012): the screens are
// built with the simulated session and read and tapped with ViewInspector. The model rules are in RfIdfAuth012Tests
// (unit layer) and the block during use, over the whole app, in MyFamilyPalMockTests/BlockedAccountAppTests.

@MainActor @Suite(.serialized) struct BlockedAccountScreenTests {
    private struct NoNavigation: Navigator { func go(to route: Route) {} }

    init() { A.portuguese = true }

    private func texts(_ view: some View) throws -> [String] {
        try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }

    #if !canImport(UIKit)
    // On the iPhone these texts are drawn by a `UILabel` (`MfpParagraph`), which ViewInspector does not read; on the Mac
    // they are a `Text`. The same screen is drawn in both, and the capture `conta-bloqueada` shows it on the iPhone.
    @Test("[RF-IDF-AUTH-012] C01 Bloqueio durante o uso: the screen says the account is blocked, that the data is saved and how to ask")
    func saysTheAccountIsBlocked() throws {
        let model = BlockedAccountModel(session: FakeSessionProvider(signedIn: false)) { _ in }
        let drawn = try texts(BlockedAccountView(model: model, navigator: NoNavigation()))
        for text in ["Sua conta está bloqueada",
                     "Você não pode usar o My Family Pal com esta conta agora. Seus dados continuam guardados.",
                     "Para saber o motivo ou pedir o desbloqueio, escreva para o suporte. Você também pode pedir uma cópia dos seus dados ou a exclusão da conta."] {
            #expect(drawn.contains(text), "\(drawn)")
        }
    }
    #endif

    @Test("[RF-IDF-AUTH-012] C02 Entrar com a conta bloqueada: Continuar com Google leads to the blocked screen, not to a failed login")
    func blockedSignIn() async throws {
        let session = FakeSessionProvider(signedIn: false)
        await session.setNextSignIn(.blocked)
        let model = IntroModel(session: session)
        let intro = IntroView(model: model, legal: LegalLinks(environment: .dev, language: "pt-BR"), navigator: NoNavigation())
        try intro.inspect().find(button: "Continuar com Google").tap()
        for _ in 0..<200 where model.next == nil { try await Task.sleep(for: .milliseconds(10)) }
        #expect(model.next == .accountBlocked)
        #expect(try !texts(intro).contains("Não foi possível entrar. Tente de novo."))
        #expect(await session.currentSession() == nil)
    }

    @Test("[RF-IDF-AUTH-012] C04 Falar com o suporte: the address is on the screen, is copied with a notice, and the button to write is there")
    func support() throws {
        var copied: [String] = []
        let notices = MfpSnackbarCenter()
        let model = BlockedAccountModel(session: FakeSessionProvider(signedIn: false)) { copied.append($0) }
        let screen = BlockedAccountView(model: model, navigator: NoNavigation(), notices: notices)
        #expect(try texts(screen).contains("support@my-family-pal.com"))
        // Not tapped: outside a window it would open the e-mail app of the Mac. The recipient is proved in the unit layer.
        _ = try screen.inspect().find(button: "Escrever para o suporte")
        try screen.inspect().find(ViewType.Button.self, where: { (try? $0.accessibilityLabel().string()) == "Copiar endereço de e-mail" }).tap()
        #expect(copied == ["support@my-family-pal.com"])
        #expect(notices.current?.text == "Endereço copiado")
        notices.dismiss()
    }

    @Test("[RF-IDF-AUTH-012] C05 Voltar para o login: the button ends the session and goes to the intro")
    func backToSignIn() async throws {
        let session = FakeSessionProvider()
        await session.block()
        let model = BlockedAccountModel(session: session) { _ in }
        try BlockedAccountView(model: model, navigator: NoNavigation()).inspect().find(button: "Voltar para o login").tap()
        for _ in 0..<200 where model.next == nil { try await Task.sleep(for: .milliseconds(10)) }
        #expect(model.next == .intro)
        #expect(await session.signOuts == 1)
        #expect(await !session.isBlocked())
    }
}
