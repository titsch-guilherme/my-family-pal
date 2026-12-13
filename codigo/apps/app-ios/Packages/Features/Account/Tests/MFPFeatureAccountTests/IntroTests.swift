import Foundation
import MFPAuth
import MFPConfig
import MFPNavigation
import MFPTesting
import Testing
@testable import MFPFeatureAccount
import MFPFeatureAccountFakes

/// Intro and Google login (TELA-IDF-LOGIN, RF-IDF-AUTH-002/-007) and the guidance to whoever has an invite
/// (RF-IDF-CONVITE-004). The screen content is the text catalog's (`A`), which `IntroView` shows.
@MainActor @Suite(.serialized) struct IntroTests {
    init() { A.portuguese = true }

    @Test("(RF-IDF-AUTH-002) C01 the intro has the name, a single button, the invite hint and the legal notice with the links")
    func introContent() {
        #expect(A.brand == "My Family Pal")
        #expect(A.introContinue == "Continuar com Google")
        #expect(A.introInviteHint == "Tem um convite? Abra o link recebido.")
        #expect(A.introLegal == "Ao continuar, você concorda com os Termos de Uso e a Política de Privacidade.")
        // The two terms of the notice are links to the public pages of the same environment.
        #expect(A.introLegal.contains(A.termsTerms) && A.introLegal.contains(A.termsPolicy))
        let legal = LegalLinks(environment: .dev, language: "pt-BR")
        #expect(legal.terms.absoluteString == "https://dev.my-family-pal.com/pt-br/terms/")
        #expect(legal.privacy.absoluteString == "https://dev.my-family-pal.com/pt-br/privacy/")
    }

    @Test("(RF-IDF-AUTH-002) C02 there is only Google sign-in: no e-mail and password, other providers or sign-up")
    func onlyGoogle() async {
        // The model's only entry path is `signIn()` without credentials: the session provider's Google login.
        let session = FakeSessionProvider(signedIn: false)
        let model = IntroModel(session: session)
        await model.signIn()
        #expect(model.next == .accountStart)
        #expect(await session.currentSession()?.email == "guilherme@example.test")
        // No intro text talks about password, e-mail, sign-up or another provider.
        for text in [A.introContinue, A.introInviteHint, A.introLegal, A.introFailed] {
            for word in ["senha", "Senha", "Cadastr", "cadastr", "Apple", "Facebook", "e-mail"] {
                #expect(!text.contains(word), "\(text) contains \(word)")
            }
        }
    }

    @Test("(RF-IDF-AUTH-007) C02 a network or provider failure shows the notice and allows trying again, without creating an account")
    func signInFails() async {
        let session = FakeSessionProvider(signedIn: false)
        let gateway = FakeAccountGateway(context: nil)
        await session.setNextSignIn(.failed)
        let model = IntroModel(session: session)
        await model.signIn()
        #expect(model.outcome == .failed)
        #expect(model.next == nil && !model.busy)
        #expect(A.introFailed == "Não foi possível entrar. Tente de novo.")
        // No partial account: the account is only born when accepting the terms.
        let context = await gateway.context, accepted = await gateway.acceptedVersion
        #expect(context == nil && accepted == nil)
        #expect(await session.currentSession() == nil)
        // Trying again: the same button, now succeeding.
        await session.setNextSignIn(.success)
        await model.signIn()
        #expect(model.outcome == nil && model.next == .accountStart)
    }

    @Test("(RF-IDF-CONVITE-004) C03 without recovering the invite after installing, the intro guides to open the link again")
    func introGuidesToReopenLink() async {
        // On iOS the app does not recover the invite after installation: it opens on the intro, which guides to open the link.
        #expect(await AppLaunch.route(FakeSessionProvider(signedIn: false)) == .intro)
        #expect(A.introInviteHint.contains("Abra o link recebido"))
    }

    // RF-IDF-TESTE-002 (ADR-0066): e-mail and password of an E2E test account, Dev build only, behind the toggle.

    @Test("(RF-IDF-TESTE-002) the form is hidden by default and appears only when the test sign-in says it is available")
    func testSignInAvailability() async {
        let hidden = IntroModel(session: FakeSessionProvider(signedIn: false))
        await hidden.loadTestSignIn()
        #expect(!hidden.testSignInAvailable)
        let shown = IntroModel(session: FakeSessionProvider(signedIn: false), testSignIn: StubTestSignIn(available: true, outcome: .success))
        #expect(!shown.testSignInAvailable)
        await shown.loadTestSignIn()
        #expect(shown.testSignInAvailable)
        #expect(A.introTestSignIn == "Entrar com e-mail" && A.introTestOnly == "Só para contas de teste neste ambiente.")
    }

    @Test("(RF-IDF-TESTE-002) signing in with the test account goes to the account destination, like the Google sign-in")
    func testSignInSucceeds() async {
        let model = IntroModel(session: FakeSessionProvider(signedIn: false), testSignIn: StubTestSignIn(available: true, outcome: .success))
        await model.signInWithPassword(email: " e2e-x@e2e.my-family-pal.test ", password: "uma-senha-sorteada")
        #expect(model.next == .accountStart && !model.testFailed && !model.testBusy)
    }

    @Test("(RF-IDF-TESTE-002) a wrong e-mail or password shows one message, without saying which")
    func testSignInFails() async {
        let model = IntroModel(session: FakeSessionProvider(signedIn: false), testSignIn: StubTestSignIn(available: true, outcome: .failed))
        await model.signInWithPassword(email: "e2e-x@e2e.my-family-pal.test", password: "errada")
        #expect(model.testFailed && model.next == nil && !model.testBusy)
        #expect(A.introTestSignInFailed == "E-mail ou senha incorretos.")
        // Empty fields never call the sign-in.
        let empty = IntroModel(session: FakeSessionProvider(signedIn: false), testSignIn: StubTestSignIn(available: true, outcome: .success))
        await empty.signInWithPassword(email: "  ", password: "x")
        await empty.signInWithPassword(email: "e2e-x@e2e.my-family-pal.test", password: "")
        #expect(empty.next == nil && !empty.testFailed)
    }
}

private struct StubTestSignIn: TestSignIn {
    let available: Bool
    let outcome: SignInOutcome
    func isAvailable() async -> Bool { available }
    func signIn(email: String, password: String) async -> SignInOutcome { outcome }
}
