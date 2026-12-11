import Foundation
@testable import MFPAuth
import Testing

private final class MemoryStore: TokenStore, @unchecked Sendable {
    var value: Tokens?
    init(_ value: Tokens? = nil) { self.value = value }
    func load() -> Tokens? { value }
    func save(_ tokens: Tokens?) { value = tokens }
}

private final class FakeEndpoint: TokenEndpoint, @unchecked Sendable {
    var next: TokenResponse?
    var forms: [[String: String]] = []
    var revoked: [String] = []
    init(_ next: TokenResponse?) { self.next = next }
    func token(_ form: [String: String]) async throws -> TokenResponse? { forms.append(form); return next }
    func revoke(refreshToken: String) async { revoked.append(refreshToken) }
}

/// Devolve a URL de volta montada a partir da URL de login (para copiar o `state`).
private struct FakeBrowser: WebAuthenticator {
    let reply: @Sendable (URLComponents) -> URL?
    func authenticate(url: URL, callbackScheme: String) async throws -> URL? { reply(URLComponents(url: url, resolvingAgainstBaseURL: false)!) }
}

private func jwt(_ claims: String) -> String { "e30.\(PKCE.base64URL(Data(claims.utf8))).sig" }
private func state(_ c: URLComponents) -> String { c.queryItems!.first { $0.name == "state" }!.value! }
private let config = CognitoConfig(domain: URL(string: "https://auth.example.com")!, clientId: "client-1", redirectURI: "com.myfamilypal.app.dev:/oauth2redirect")

@Suite struct CognitoSessionProviderTests {
    @Test func pkceMatchesTheRfc7636Example() {
        #expect(PKCE.challenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk") == "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM")
        #expect(config.callbackScheme == "com.myfamilypal.app.dev")
    }

    @Test func signInExchangesTheCodeAndReadsTheMfpClaims() async {
        let access = jwt(#"{"sub":"s-1","mfp:uid":"u-ana","mfp:memberships":"f-1:admin","exp":4102444800}"#)
        let endpoint = FakeEndpoint(TokenResponse(accessToken: access, idToken: jwt(#"{"sub":"s-1","name":"Ana Souza","email":"ana@example.test"}"#), refreshToken: "r-1", expiresIn: 3600))
        let browser = FakeBrowser { login in
            #expect(login.queryItems!.contains(.init(name: "identity_provider", value: "Google")))
            return URL(string: "com.myfamilypal.app.dev:/oauth2redirect?code=abc&state=\(state(login))")
        }
        let provider = CognitoSessionProvider(config: config, endpoint: endpoint, store: MemoryStore(), authenticator: browser)
        #expect(await provider.signIn() == .success)
        #expect(await provider.currentSession() == Session(userId: "u-ana", familyId: "f-1", role: "admin", name: "Ana Souza", email: "ana@example.test"))
        #expect(endpoint.forms.first?["code"] == "abc")
        #expect(await provider.accessToken() == access)
    }

    @Test func cancelAndNotInvited() async {
        let cancelled = CognitoSessionProvider(config: config, endpoint: FakeEndpoint(nil), store: MemoryStore(), authenticator: FakeBrowser { _ in nil })
        #expect(await cancelled.signIn() == .cancelled)
        let browser = FakeBrowser { login in
            URL(string: "x:/oauth2redirect?error=invalid_request&error_description=PreSignUp%20failed%20This%20Google%20account%20was%20not%20invited&state=\(state(login))")
        }
        let restricted = CognitoSessionProvider(config: config, endpoint: FakeEndpoint(nil), store: MemoryStore(), authenticator: browser)
        #expect(await restricted.signIn() == .restricted)
        #expect(await restricted.currentSession() == nil)
    }

    @Test("[RF-IDF-AUTH-006] C01/C02 token vencido é renovado; renovação recusada (revogada) encerra a sessão")
    func expiredTokenIsRefreshedAndARefusedRefreshEndsTheSession() async {
        let old = Tokens(accessToken: jwt(#"{"sub":"u-1","exp":1}"#), idToken: nil, refreshToken: "r-1", expiresAt: Date(timeIntervalSince1970: 1))
        let fresh = jwt(#"{"sub":"u-1","exp":4102444800}"#)
        let store = MemoryStore(old)
        let provider = CognitoSessionProvider(config: config, endpoint: FakeEndpoint(TokenResponse(accessToken: fresh, idToken: nil, refreshToken: nil, expiresIn: 3600)),
                                              store: store, authenticator: FakeBrowser { _ in nil })
        #expect(await provider.accessToken() == fresh)
        #expect(store.value?.refreshToken == "r-1")

        let refusedStore = MemoryStore(old)
        let refused = CognitoSessionProvider(config: config, endpoint: FakeEndpoint(nil), store: refusedStore, authenticator: FakeBrowser { _ in nil })
        #expect(await refused.accessToken() == nil)
        #expect(refusedStore.value == nil)
    }

    @Test func signOutRevokesTheRefreshToken() async {
        let endpoint = FakeEndpoint(nil)
        let tokens = Tokens(accessToken: jwt(#"{"sub":"u-1","exp":4102444800}"#), idToken: nil, refreshToken: "r-9", expiresAt: .distantFuture)
        let provider = CognitoSessionProvider(config: config, endpoint: endpoint, store: MemoryStore(tokens), authenticator: FakeBrowser { _ in nil })
        await provider.signOut()
        #expect(endpoint.revoked == ["r-9"])
        #expect(await provider.currentSession() == nil)
    }
}
