import Foundation
import MFPAuth
import MFPNavigation
import MFPTesting
import Testing
@testable import MFPFeatureAccount

/// Conta bloqueada (RF-IDF-AUTH-012) in the account module.
@MainActor @Suite(.serialized) struct RfIdfAuth012Tests {
    init() { A.portuguese = true }

    private func blockedSession() async -> FakeSessionProvider {
        let session = FakeSessionProvider()
        await session.block()
        return session
    }

    @Test("[RF-IDF-AUTH-012] C01 the screen says the account is blocked, that the data is saved and where to write")
    func content() async {
        #expect(A.blockedTitle == "Sua conta está bloqueada")
        #expect(A.blockedBody.contains("Seus dados continuam guardados."))
        #expect(A.blockedHelp.contains("escreva para o suporte"))
        #expect(await blockedSession().currentSession() == nil)
    }

    @Test("[RF-IDF-AUTH-012] C02 a blocked sign-in goes to the blocked screen, creates no session and is not shown as a failed login")
    func blockedSignIn() async {
        let session = FakeSessionProvider(signedIn: false)
        await session.setNextSignIn(.blocked)
        let google = IntroModel(session: session)
        await google.signIn()
        #expect(google.next == .accountBlocked && google.outcome == nil && !google.busy)
        #expect(await session.currentSession() == nil)

        let password = IntroModel(session: session, testSignIn: BlockedTestSignIn())
        await password.signInWithPassword(email: "a@example.test", password: "secret")
        #expect(password.next == .accountBlocked && !password.testFailed && !password.testBusy)
    }

    @Test("[RF-IDF-AUTH-012] C03 a blocked family gets the same text, without the reason nor whether it is the family", arguments: [true, false])
    func sameTextForTheFamily(portuguese: Bool) {
        A.portuguese = portuguese
        defer { A.portuguese = true }
        for text in [A.blockedTitle, A.blockedBody, A.blockedHelp] {
            let own = text.replacingOccurrences(of: "My Family Pal", with: "")
            #expect(!own.localizedCaseInsensitiveContains("family") && !own.localizedCaseInsensitiveContains("família"))
        }
    }

    @Test("[RF-IDF-AUTH-012] C04 the support address can be copied and is the recipient of the e-mail")
    func support() async {
        var copied: [String] = []
        let model = BlockedAccountModel(session: await blockedSession()) { copied.append($0) }
        model.copyAddress()
        #expect(copied == ["support@my-family-pal.com"])
        #expect(model.supportMail.absoluteString == "mailto:support@my-family-pal.com")
    }

    @Test("[RF-IDF-AUTH-012] C05 C06 back to the login goes to the intro; after the unblock, the next sign-in goes to the account destination")
    func backToSignIn() async {
        let session = await blockedSession()
        let model = BlockedAccountModel(session: session) { _ in }
        await model.backToSignIn()
        #expect(model.next == .intro)
        #expect(await !session.isBlocked())
        let intro = IntroModel(session: session)
        await intro.signIn()
        #expect(intro.next == .accountStart)
        #expect(await session.currentSession() != nil)
    }
}

private struct BlockedTestSignIn: TestSignIn {
    func isAvailable() async -> Bool { true }
    func signIn(email: String, password: String) async -> SignInOutcome { .blocked }
}
