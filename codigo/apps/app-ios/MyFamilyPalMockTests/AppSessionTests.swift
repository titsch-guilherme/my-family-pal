import MFPAuth
import Testing
@testable import My_Family_Pal_Mock

/// The session the whole app uses wraps the real one: what it does not forward falls back to the port's default.
@Suite struct AppSessionTests {
    private actor Recorded: SessionProvider {
        private(set) var calls: [String] = []
        func accessToken() async -> String? { nil }
        func signIn() async -> SignInOutcome { calls.append("signIn"); return .success }
        func reauthenticate() async -> SignInOutcome { calls.append("reauthenticate"); return .success }
        func signOut() async { calls.append("signOut") }
    }

    @Test("[RF-IDF-AUTH-010] (DIV-2102) a reautenticação de excluir a conta chega à sessão real, e não vira um login comum")
    func reauthenticationReachesTheRealSession() async {
        let inner = Recorded()
        let session = AppSession(inner: inner, onSignOut: {}, onBlocked: {})
        #expect(await session.reauthenticate() == .success)
        #expect(await inner.calls == ["reauthenticate"])
    }
}
