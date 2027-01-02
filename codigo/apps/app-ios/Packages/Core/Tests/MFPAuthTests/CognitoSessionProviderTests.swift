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

private struct NoNetwork: TokenEndpoint {
    func token(_ form: [String: String]) async throws -> TokenResponse? { throw TokenEndpointUnavailable() }
    func revoke(refreshToken: String) async {}
}

/// Answers only after `release()`: what happens meanwhile is up to the test.
private actor SlowEndpoint: TokenEndpoint {
    private let reply: @Sendable () throws -> TokenResponse?
    private var asked: CheckedContinuation<Void, Never>?
    private var gate: CheckedContinuation<Void, Never>?
    private var waiting = false
    init(_ reply: @escaping @Sendable () throws -> TokenResponse?) { self.reply = reply }

    func token(_ form: [String: String]) async throws -> TokenResponse? {
        // A sign-in in the browser is not held: only the renewal is.
        guard form["grant_type"] == "refresh_token" else {
            return TokenResponse(accessToken: jwt(#"{"sub":"u-2","exp":4102444800}"#), idToken: nil, refreshToken: "r-2", expiresIn: 3600)
        }
        waiting = true
        asked?.resume()
        asked = nil
        await withCheckedContinuation { gate = $0 }
        return try reply()
    }

    func revoke(refreshToken: String) async {}
    func untilAsked() async { if !waiting { await withCheckedContinuation { asked = $0 } } }
    func release() { gate?.resume(); gate = nil }
}

/// Two renewals at once: the first works once both were asked, and the second fails after the first was kept.
private actor TwoRenewals: TokenEndpoint {
    private let fresh: String
    private var asked = 0
    private var second: CheckedContinuation<Void, Never>?
    private var gate: CheckedContinuation<Void, Never>?
    private var released = false
    init(_ fresh: String) { self.fresh = fresh }
    func token(_ form: [String: String]) async throws -> TokenResponse? {
        asked += 1
        if asked == 1 {
            await withCheckedContinuation { second = $0 }
            return TokenResponse(accessToken: fresh, idToken: nil, refreshToken: nil, expiresIn: 3600)
        }
        second?.resume()
        if !released { await withCheckedContinuation { gate = $0 } }
        throw URLError(.timedOut)
    }
    func revoke(refreshToken: String) async {}
    func untilAsked() async { while second == nil { await Task.yield() } }
    func release() { released = true; gate?.resume() }
}

/// Leaving takes a while, with the session still there, and so does the token of a request that starts meanwhile.
private actor SlowExit: SessionProvider {
    private var session: Session? = Session(userId: "u-1")
    private var leaving: CheckedContinuation<Void, Never>?
    private var renewal: CheckedContinuation<Void, Never>?
    func currentSession() async -> Session? { session }
    func accessToken() async -> String? { await withCheckedContinuation { renewal = $0 }; return nil }
    func signOut() async { await withCheckedContinuation { leaving = $0 }; session = nil }
    func untilLeaving() async { while leaving == nil { await Task.yield() } }
    func untilAsked() async { while renewal == nil { await Task.yield() } }
    func leave() { leaving?.resume() }
    func answer() { renewal?.resume() }
}

private actor Ended {
    private(set) var count = 0
    func add() { count += 1 }
}

/// Answers as Cognito does for a blocked account.
private final class BlockedEndpoint: TokenEndpoint, @unchecked Sendable {
    func token(_ form: [String: String]) async throws -> TokenResponse? { throw AccountBlockedError() }
    func revoke(refreshToken: String) async {}
}

private struct BlockedPasswords: PasswordAuthAPI {
    func signIn(email: String, password: String) async throws -> TokenResponse? { throw AccountBlockedError() }
    func refresh(refreshToken: String) async throws -> TokenResponse? { throw AccountBlockedError() }
}

/// Returns the callback URL built from the login URL (to copy the `state`).
private struct FakeBrowser: WebAuthenticator {
    let reply: @Sendable (URLComponents) -> URL?
    var ephemeralSeen: (@Sendable (Bool) -> Void)? = nil
    func authenticate(url: URL, callbackScheme: String) async throws -> URL? { reply(URLComponents(url: url, resolvingAgainstBaseURL: false)!) }
    func authenticate(url: URL, callbackScheme: String, ephemeral: Bool) async throws -> URL? {
        ephemeralSeen?(ephemeral)
        return reply(URLComponents(url: url, resolvingAgainstBaseURL: false)!)
    }
}

private final class Seen: @unchecked Sendable {
    var prompts: [String] = []
    var ephemeral: [Bool] = []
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

    @Test("[RF-IDF-AUTH-010] a reautenticação pede login de novo, com prompt=login e sessão efêmera (cr01 IDF-002)")
    func reauthenticationForcesAFreshSignIn() async {
        let access = jwt(#"{"sub":"s-1","mfp:uid":"u-ana","exp":4102444800}"#)
        let endpoint = FakeEndpoint(TokenResponse(accessToken: access, idToken: nil, refreshToken: "r-1", expiresIn: 3600))
        let seen = Seen()
        let browser = FakeBrowser(reply: { login in
            seen.prompts.append(login.queryItems!.first { $0.name == "prompt" }?.value ?? "")
            return URL(string: "com.myfamilypal.app.dev:/oauth2redirect?code=abc&state=\(state(login))")
        }, ephemeralSeen: { seen.ephemeral.append($0) })
        let provider = CognitoSessionProvider(config: config, endpoint: endpoint, store: MemoryStore(), authenticator: browser)
        #expect(await provider.signIn() == .success)
        #expect(await provider.reauthenticate() == .success)
        #expect(seen.prompts == ["", "login"])
        #expect(seen.ephemeral == [false, true])
    }

    @Test("[RF-IDF-CONVITE-014] C03 (DIV-2781) entrar com outra conta pergunta qual, também no login seguinte a uma desistência, e a outra conta toma o lugar")
    func anotherAccountIsAskedFor() async {
        let ana = Tokens(accessToken: jwt(#"{"sub":"s-ana","mfp:uid":"u-ana","exp":4102444800}"#), idToken: nil, refreshToken: "r-ana", expiresAt: .distantFuture)
        let endpoint = FakeEndpoint(TokenResponse(accessToken: jwt(#"{"sub":"s-bia","mfp:uid":"u-bia","exp":4102444800}"#), idToken: nil, refreshToken: "r-bia", expiresIn: 3600))
        let seen = Seen()
        let browser = FakeBrowser(reply: { login in
            seen.prompts.append(login.queryItems!.first { $0.name == "prompt" }?.value ?? "")
            return seen.prompts.count == 1 ? nil : URL(string: "com.myfamilypal.app.dev:/oauth2redirect?code=abc&state=\(state(login))")
        }, ephemeralSeen: { seen.ephemeral.append($0) })
        let provider = CognitoSessionProvider(config: config, endpoint: endpoint, store: MemoryStore(ana), authenticator: browser)
        await provider.signOut()
        #expect(await provider.signInWithAnotherAccount() == .cancelled)
        #expect(await provider.signIn() == .success)
        #expect(await provider.currentSession()?.userId == "u-bia")
        await provider.signOut()
        #expect(await provider.signIn() == .success)
        #expect(seen.prompts == ["login select_account", "login select_account", ""])
        // The browser's own session: Google lists the accounts that are already there.
        #expect(seen.ephemeral == [false, false, false])
    }

    /// Reauthenticates a session of `u-ana` and gets the tokens with these claims.
    private func reauthenticated(_ claims: String) async -> (SignInOutcome, MemoryStore, FakeEndpoint, CognitoSessionProvider) {
        let current = Tokens(accessToken: jwt(#"{"sub":"s-ana","mfp:uid":"u-ana","exp":4102444800}"#), idToken: nil, refreshToken: "r-ana", expiresAt: .distantFuture)
        let store = MemoryStore(current)
        let endpoint = FakeEndpoint(TokenResponse(accessToken: jwt(claims), idToken: nil, refreshToken: "r-new", expiresIn: 3600))
        let browser = FakeBrowser { login in URL(string: "com.myfamilypal.app.dev:/oauth2redirect?code=abc&state=\(state(login))") }
        let provider = CognitoSessionProvider(config: config, endpoint: endpoint, store: store, authenticator: browser)
        return (await provider.reauthenticate(), store, endpoint, provider)
    }

    @Test("[RF-IDF-AUTH-010] C02 (DIV-2102) reautenticar com outra conta é recusado: a sessão continua a mesma e o token recebido é revogado")
    func reauthenticationWithAnotherAccount() async {
        let (outcome, store, endpoint, provider) = await reauthenticated(#"{"sub":"s-leo","mfp:uid":"u-leo","exp":4102444800}"#)
        #expect(outcome == .refused)
        #expect(await provider.currentSession()?.userId == "u-ana")
        #expect(store.value?.refreshToken == "r-ana")
        #expect(endpoint.revoked == ["r-new"])
    }

    @Test("[RF-IDF-AUTH-010] C08 na reautenticação, recusa no Google (também o Cancelar da tela dele) não é o mesmo que falha; a sessão continua")
    func refusedReauthenticationKeepsTheSession() async {
        let current = Tokens(accessToken: jwt(#"{"sub":"s-ana","mfp:uid":"u-ana","exp":4102444800}"#), idToken: nil, refreshToken: "r-ana", expiresAt: .distantFuture)
        let answers: [(String, any TokenEndpoint, SignInOutcome)] = [
            ("error=access_denied", FakeEndpoint(nil), .refused),
            ("error=invalid_request&error_description=PreAuthentication%20failed%20account-blocked", FakeEndpoint(nil), .refused),
            ("error=invalid_request&error_description=This%20Google%20account%20was%20not%20invited", FakeEndpoint(nil), .refused),
            // Who signed in is not known: no network in the exchange, or a code that Cognito did not take.
            ("code=abc", NoNetwork(), .failed),
            ("code=abc", FakeEndpoint(nil), .failed),
        ]
        for (query, endpoint, outcome) in answers {
            let store = MemoryStore(current)
            let browser = FakeBrowser { login in URL(string: "com.myfamilypal.app.dev:/oauth2redirect?\(query)&state=\(state(login))") }
            let provider = CognitoSessionProvider(config: config, endpoint: endpoint, store: store, authenticator: browser)
            #expect(await provider.reauthenticate() == outcome, "\(query)")
            #expect(await provider.currentSession()?.userId == "u-ana")
            #expect(store.value?.refreshToken == "r-ana")
        }
    }

    @Test("[RF-IDF-AUTH-010] C02 (DIV-2102) a mesma conta é aceita pelo `mfp:uid` ou, num token sem ele, pelo `sub`",
          arguments: [#"{"sub":"s-other","mfp:uid":"u-ana","exp":4102444800}"#, #"{"sub":"s-ana","exp":4102444800}"#])
    func reauthenticationWithTheSameAccount(claims: String) async {
        let (outcome, store, endpoint, _) = await reauthenticated(claims)
        #expect(outcome == .success)
        #expect(store.value?.refreshToken == "r-new")
        #expect(endpoint.revoked.isEmpty)
    }

    @Test("[RF-IDF-AUTH-010] C08 fechar o navegador na reautenticação não é recusa; no login comum, o Cancelar do Google continua cancelamento")
    func closingTheBrowserIsNotARefusal() async {
        let live = Tokens(accessToken: jwt(#"{"sub":"s-ana","mfp:uid":"u-ana","exp":4102444800}"#), idToken: nil, refreshToken: "r-ana", expiresAt: .distantFuture)
        let closed = CognitoSessionProvider(config: config, endpoint: FakeEndpoint(nil), store: MemoryStore(live), authenticator: FakeBrowser { _ in nil })
        #expect(await closed.reauthenticate() == .cancelled)
        let browser = FakeBrowser { login in URL(string: "com.myfamilypal.app.dev:/oauth2redirect?error=access_denied&state=\(state(login))") }
        let plain = CognitoSessionProvider(config: config, endpoint: FakeEndpoint(nil), store: MemoryStore(), authenticator: browser)
        #expect(await plain.signIn() == .cancelled)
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

    @Test("[RF-IDF-AUTH-006] C01/C02 an expired token is refreshed; a refused (revoked) refresh ends the session")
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

    /// Counts the notices of the app session over a real provider whose token has expired.
    private func appSession(_ endpoint: any TokenEndpoint, blocked: Ended = Ended()) -> (AppSession, Ended) {
        let old = Tokens(accessToken: jwt(#"{"sub":"u-1","exp":1}"#), idToken: nil, refreshToken: "r-1", expiresAt: Date(timeIntervalSince1970: 1))
        let provider = CognitoSessionProvider(config: config, endpoint: endpoint, store: MemoryStore(old), authenticator: FakeBrowser { _ in nil })
        let ended = Ended()
        return (AppSession(inner: provider, onEnd: { await ended.add() }, onBlocked: { await blocked.add() }), ended)
    }

    @Test("[RF-IDF-AUTH-006] C02 (DIV-2100) a refused refresh tells the app that the session ended, once")
    func refusedRefreshTellsTheApp() async {
        let (session, ended) = appSession(FakeEndpoint(nil))
        #expect(await session.accessToken() == nil)
        #expect(await ended.count == 1)
        #expect(await session.currentSession() == nil)
        #expect(await session.accessToken() == nil)
        #expect(await ended.count == 1)
    }

    @Test("[RF-IDF-AUTH-006] (DIV-2100) without network, or with the token renewed, the session goes on and the app is not told")
    func sessionThatGoesOn() async {
        let (offline, offlineEnded) = appSession(NoNetwork())
        #expect(await offline.accessToken() == nil)
        #expect(await offline.currentSession() != nil)
        #expect(await offlineEnded.count == 0)
        let fresh = jwt(#"{"sub":"u-1","exp":4102444800}"#)
        let (renewed, renewedEnded) = appSession(FakeEndpoint(TokenResponse(accessToken: fresh, idToken: nil, refreshToken: nil, expiresIn: 3600)))
        #expect(await renewed.accessToken() == fresh)
        #expect(await renewedEnded.count == 0)
    }

    /// A renewal in course over an expired token, in a store that outlives the provider as the Keychain does.
    private func renewing(_ reply: @escaping @Sendable () throws -> TokenResponse?) -> (CognitoSessionProvider, SlowEndpoint, MemoryStore) {
        let old = Tokens(accessToken: jwt(#"{"sub":"u-1","exp":1}"#), idToken: nil, refreshToken: "r-1", expiresAt: Date(timeIntervalSince1970: 1))
        let (endpoint, store) = (SlowEndpoint(reply), MemoryStore(old))
        let browser = FakeBrowser { URL(string: "com.myfamilypal.app.dev:/oauth2redirect?code=c&state=\(state($0))") }
        return (CognitoSessionProvider(config: config, endpoint: endpoint, store: store, authenticator: browser), endpoint, store)
    }

    @Test("[RF-IDF-AUTH-006] (DIV-2617) leaving the account while the token is renewed: the late answer does not bring the session back")
    func signOutDuringTheRenewal() async {
        let fresh = jwt(#"{"sub":"u-1","exp":4102444800}"#)
        let (provider, endpoint, store) = renewing { TokenResponse(accessToken: fresh, idToken: nil, refreshToken: nil, expiresIn: 3600) }
        async let token = provider.accessToken()
        await endpoint.untilAsked()
        await provider.signOut()
        await endpoint.release()
        #expect(await token == nil)
        #expect(store.value == nil)
        #expect(await provider.currentSession() == nil)
    }

    @Test("[RF-IDF-AUTH-006] (DIV-2617) leaving the account while the token is renewed tells the app once: a late notice would close the sign-in of who comes next")
    func signOutDuringTheRenewalTellsOnce() async {
        let (provider, endpoint, _) = renewing { nil }
        let ended = Ended()
        let session = AppSession(inner: provider, onEnd: { await ended.add() }, onBlocked: {})
        async let token = session.accessToken()
        await endpoint.untilAsked()
        await session.signOut()
        await endpoint.release()
        #expect(await token == nil)
        #expect(await ended.count == 1)
    }

    @Test("[RF-IDF-AUTH-006] (DIV-2617) a request that starts while the person is leaving does not tell the end again", arguments: [true, false])
    func requestDuringTheExitTellsOnce(answersAfterTheExit: Bool) async {
        let (inner, ended) = (SlowExit(), Ended())
        let session = AppSession(inner: inner, onEnd: { await ended.add() }, onBlocked: {})
        async let exit: Void = session.signOut()
        await inner.untilLeaving()
        async let token = session.accessToken()
        await inner.untilAsked()
        await inner.leave()
        if answersAfterTheExit { await exit }
        await inner.answer()
        #expect(await token == nil)
        await exit
        #expect(await ended.count == 1)
    }

    @Test("[RF-IDF-AUTH-006] (DIV-2617) of two renewals at once, the one that fails uses what the other one got")
    func oneOfTwoRenewalsFails() async {
        let old = Tokens(accessToken: jwt(#"{"sub":"u-1","exp":1}"#), idToken: nil, refreshToken: "r-1", expiresAt: Date(timeIntervalSince1970: 1))
        let fresh = jwt(#"{"sub":"u-1","exp":4102444800}"#)
        let endpoint = TwoRenewals(fresh)
        let provider = CognitoSessionProvider(config: config, endpoint: endpoint, store: MemoryStore(old), authenticator: FakeBrowser { _ in nil })
        async let first = provider.accessToken()
        await endpoint.untilAsked()
        async let second = provider.accessToken()
        #expect(await first == fresh)
        await endpoint.release()
        #expect(await second == fresh)
    }

    @Test("[RF-IDF-AUTH-006] (DIV-2617) another person enters while the token of the one before is renewed: no late answer touches the new session",
          arguments: ["renewed", "refused", "blocked"])
    func anotherPersonEntersDuringTheRenewal(answer: String) async {
        let fresh = jwt(#"{"sub":"u-1","exp":4102444800}"#)
        let (provider, endpoint, store) = renewing {
            if answer == "blocked" { throw AccountBlockedError() }
            return answer == "renewed" ? TokenResponse(accessToken: fresh, idToken: nil, refreshToken: nil, expiresIn: 3600) : nil
        }
        async let token = provider.accessToken()
        await endpoint.untilAsked()
        await provider.signOut()
        #expect(await provider.signIn() == .success)
        await endpoint.release()
        // Nor does the request of the first person go with the token of the second.
        #expect(await token == nil)
        #expect(store.value?.refreshToken == "r-2")
        #expect(await provider.currentSession()?.userId == "u-2")
        #expect(await provider.isBlocked() == false)
    }

    @Test("[RF-IDF-AUTH-012] C01 a refresh refused because the account is blocked tells the block, and not the end of the session")
    func blockedRefreshTellsTheBlock() async {
        let blocked = Ended()
        let (session, ended) = appSession(BlockedEndpoint(), blocked: blocked)
        #expect(await session.accessToken() == nil)
        #expect(await blocked.count == 1)
        #expect(await ended.count == 0)
        #expect(await session.isBlocked())
    }

    @Test("leaving the account still tells the app")
    func signOutTellsTheApp() async {
        let (session, ended) = appSession(FakeEndpoint(nil))
        await session.signOut()
        #expect(await ended.count == 1)
        #expect(await session.currentSession() == nil)
    }

    @Test("[RF-IDF-AUTH-006] (DIV-2100, DIV-2785) only an answer about the token is a refusal of the sign-in service; the rest may pass")
    func onlyARefusalEndsTheSession() throws {
        let refusal = Data(#"{"error":"invalid_grant"}"#.utf8)
        for status in [400, 401] { #expect(try TokenAnswer.read(status, nil, body: refusal) == nil) }
        for status in [0, 200, 302, 403, 404, 408, 429, 500, 503] {
            #expect(throws: TokenEndpointUnavailable.self) { try TokenAnswer.read(status, nil, body: refusal) }
        }
        #expect(throws: TokenEndpointUnavailable.self) { try TokenAnswer.read(400, nil) }
        // InitiateAuth: the limit of requests comes with 400, and a challenge with 200.
        #expect(throws: TokenEndpointUnavailable.self) {
            try HTTPPasswordAuthAPI.answer(400, Data(#"{"__type":"TooManyRequestsException"}"#.utf8))
        }
        // The token trigger that could not run, such as with the database out, also comes with 400 (DIV-2785).
        for type in ["UserLambdaValidationException", "UnexpectedLambdaException", "InvalidLambdaResponseException"] {
            let body = #"{"__type":"\#(type)","message":"PreTokenGeneration failed with error Service unavailable."}"#
            #expect(throws: TokenEndpointUnavailable.self, "\(type)") { try HTTPPasswordAuthAPI.answer(400, Data(body.utf8)) }
        }
        // `/oauth2/token`: the documentation does not say which `error` comes, so each one that could.
        for error in ["invalid_request", "invalid_grant", "server_error"] {
            let body = #"{"error":"\#(error)","error_description":"PreTokenGeneration failed with error Service unavailable."}"#
            #expect(throws: TokenEndpointUnavailable.self, "\(error)") { try TokenAnswer.read(400, nil, body: Data(body.utf8)) }
        }
        for error in ["invalid_client", "unauthorized_client"] {
            #expect(try TokenAnswer.read(400, nil, body: Data(#"{"error" : "\#(error)"}"#.utf8)) == nil)
        }
        // And the trigger that refused on purpose is a refusal.
        for reason in ["Password sign-in is disabled in this environment.", "This Google account was not invited to this environment."] {
            let body = #"{"__type":"UserLambdaValidationException","message":"PreTokenGeneration failed with error \#(reason)"}"#
            #expect(try HTTPPasswordAuthAPI.answer(400, Data(body.utf8)) == nil)
        }
        #expect(try HTTPPasswordAuthAPI.answer(400, Data(#"{"__type":"NotAuthorizedException","message":"Refresh Token has expired"}"#.utf8)) == nil)
        #expect(try HTTPPasswordAuthAPI.answer(400, Data(#"{"__type":"NotAuthorizedException"}"#.utf8)) == nil)
        #expect(try HTTPPasswordAuthAPI.answer(200, Data(#"{"ChallengeName":"NEW_PASSWORD_REQUIRED"}"#.utf8)) == nil)
        #expect(throws: TokenEndpointUnavailable.self) { try HTTPPasswordAuthAPI.answer(500, Data()) }
    }

    @Test func signOutRevokesTheRefreshToken() async {
        let endpoint = FakeEndpoint(nil)
        let tokens = Tokens(accessToken: jwt(#"{"sub":"u-1","exp":4102444800}"#), idToken: nil, refreshToken: "r-9", expiresAt: .distantFuture)
        let provider = CognitoSessionProvider(config: config, endpoint: endpoint, store: MemoryStore(tokens), authenticator: FakeBrowser { _ in nil })
        await provider.signOut()
        #expect(endpoint.revoked == ["r-9"])
        #expect(await provider.currentSession() == nil)
    }

    // RF-IDF-TESTE-002 / RF-IDF-TESTE-003 (ADR-0066): e-mail and password sign-in of E2E test accounts.

    @Test("(RF-IDF-TESTE-002) the password sign-in of a test account gives the same session as the Google one")
    func passwordSignIn() async {
        let access = jwt(#"{"sub":"s-9","mfp:uid":"u-test","mfp:memberships":"","exp":4102444800}"#)
        let api = FakePasswordAPI(TokenResponse(accessToken: access, idToken: nil, refreshToken: "refresh-api", expiresIn: 3600))
        let store = MemoryStore()
        let provider = CognitoSessionProvider(config: config, endpoint: FakeEndpoint(nil), store: store, authenticator: FakeBrowser { _ in nil }, passwords: api)
        #expect(await provider.signInWithPassword(email: "e2e-x@e2e.my-family-pal.test", password: "uma-senha-sorteada") == .success)
        #expect(api.signIns.count == 1 && api.signIns.first?.0 == "e2e-x@e2e.my-family-pal.test")
        #expect(await provider.currentSession() == Session(userId: "u-test"))
        #expect(await provider.accessToken() == access)
        #expect(store.value?.viaAPI == true)
    }

    @Test("(RF-IDF-TESTE-002) a refused password sign-in fails without a session, whatever the reason")
    func passwordSignInRefused() async {
        let provider = CognitoSessionProvider(config: config, endpoint: FakeEndpoint(nil), store: MemoryStore(), authenticator: FakeBrowser { _ in nil },
                                              passwords: FakePasswordAPI(nil))
        #expect(await provider.signInWithPassword(email: "e2e-x@e2e.my-family-pal.test", password: "errada") == .failed)
        #expect(await provider.currentSession() == nil)
    }

    @Test("(RF-IDF-TESTE-003) a build without the password flow refuses the sign-in before any call")
    func noPasswordFlow() async {
        let endpoint = FakeEndpoint(TokenResponse(accessToken: jwt(#"{"sub":"u-1","exp":4102444800}"#), idToken: nil, refreshToken: "r", expiresIn: 3600))
        let provider = CognitoSessionProvider(config: config, endpoint: endpoint, store: MemoryStore(), authenticator: FakeBrowser { _ in nil })
        #expect(await provider.signInWithPassword(email: "e2e-x@e2e.my-family-pal.test", password: "uma-senha-sorteada") == .failed)
        #expect(endpoint.forms.isEmpty)
        #expect(await provider.currentSession() == nil)
    }

    @Test("(RF-IDF-TESTE-002) a password session is refreshed through the API and ends when the refresh is refused")
    func passwordSessionRefresh() async {
        let old = jwt(#"{"sub":"u-1","exp":1}"#), fresh = jwt(#"{"sub":"u-1","exp":4102444800}"#)
        let store = MemoryStore(Tokens(accessToken: old, idToken: nil, refreshToken: "refresh-api", expiresAt: Date(timeIntervalSince1970: 1), viaAPI: true))
        let api = FakePasswordAPI(TokenResponse(accessToken: fresh, idToken: nil, refreshToken: nil, expiresIn: 3600))
        let endpoint = FakeEndpoint(nil)
        let provider = CognitoSessionProvider(config: config, endpoint: endpoint, store: store, authenticator: FakeBrowser { _ in nil }, passwords: api)
        #expect(await provider.accessToken() == fresh)
        #expect(api.refreshes == ["refresh-api"] && endpoint.forms.isEmpty)
        #expect(store.value?.viaAPI == true)

        // Toggle turned off on the server: the refresh is refused and the session ends (RN-IDF-TESTE-009).
        store.value = Tokens(accessToken: old, idToken: nil, refreshToken: "refresh-api", expiresAt: Date(timeIntervalSince1970: 1), viaAPI: true)
        let refused = CognitoSessionProvider(config: config, endpoint: endpoint, store: store, authenticator: FakeBrowser { _ in nil }, passwords: FakePasswordAPI(nil))
        #expect(await refused.accessToken() == nil)
        #expect(store.value == nil)
    }

    @Test("(RF-IDF-TESTE-002) the Cognito API answer is read, and a challenge or an error is a refusal")
    func apiAnswer() {
        let ok = HTTPPasswordAuthAPI.parse(Data(#"{"AuthenticationResult":{"AccessToken":"a","IdToken":"i","RefreshToken":"r","ExpiresIn":900}}"#.utf8))
        #expect(ok == TokenResponse(accessToken: "a", idToken: "i", refreshToken: "r", expiresIn: 900))
        #expect(HTTPPasswordAuthAPI.parse(Data(#"{"ChallengeName":"NEW_PASSWORD_REQUIRED","Session":"s"}"#.utf8)) == nil)
        #expect(HTTPPasswordAuthAPI.parse(Data(#"{"__type":"NotAuthorizedException"}"#.utf8)) == nil)
        #expect(HTTPPasswordAuthAPI.parse(Data("not json".utf8)) == nil)
        #expect(HTTPPasswordAuthAPI.region(of: URL(string: "https://mfp-dev-auth.auth.us-east-1.amazoncognito.com")!) == "us-east-1")
        #expect(HTTPPasswordAuthAPI.region(of: URL(string: "https://auth.dev.my-family-pal.com")!) == nil)
    }

    @Test("(RF-IDF-TESTE-002) the test sign-in only works while the toggle is on, and tokens saved before still decode")
    func toggledTestSignIn() async throws {
        let access = jwt(#"{"sub":"s-9","mfp:uid":"u-test","exp":4102444800}"#)
        let provider = CognitoSessionProvider(config: config, endpoint: FakeEndpoint(nil), store: MemoryStore(), authenticator: FakeBrowser { _ in nil },
                                              passwords: FakePasswordAPI(TokenResponse(accessToken: access, idToken: nil, refreshToken: "r", expiresIn: 3600)))
        let off = ToggledTestSignIn(passwords: provider, toggle: { false })
        #expect(await off.isAvailable() == false)
        #expect(await off.signIn(email: "e2e-x@e2e.my-family-pal.test", password: "uma-senha-sorteada") == .failed)
        #expect(await provider.currentSession() == nil)
        let on = ToggledTestSignIn(passwords: provider, toggle: { true })
        #expect(await on.signIn(email: "e2e-x@e2e.my-family-pal.test", password: "uma-senha-sorteada") == .success)
        #expect(await NoTestSignIn().isAvailable() == false)
        #expect(await NoTestSignIn().signIn(email: "a", password: "b") == .failed)
        let legacy = try JSONDecoder().decode(Tokens.self, from: Data(#"{"accessToken":"a","expiresAt":0}"#.utf8))
        #expect(legacy.viaAPI == nil)
    }
}

private final class FakePasswordAPI: PasswordAuthAPI, @unchecked Sendable {
    var next: TokenResponse?
    var signIns: [(String, String)] = []
    var refreshes: [String] = []
    init(_ next: TokenResponse?) { self.next = next }
    func signIn(email: String, password: String) async throws -> TokenResponse? { signIns.append((email, password)); return next }
    func refresh(refreshToken: String) async throws -> TokenResponse? { refreshes.append(refreshToken); return next }
}

/// Blocked account (RF-IDF-AUTH-012) in the session provider.
@Suite struct BlockedAccountSessionTests {
    private let live = Tokens(accessToken: jwt(#"{"sub":"u-1","exp":4102444800}"#), idToken: nil, refreshToken: "r-9", expiresAt: .distantFuture)
    private let refusal = "error=invalid_request&error_description=PreTokenGeneration+failed+with+error+The+account+is+blocked.+".replacingOccurrences(of: "+", with: "%20")

    private func browser(_ query: String, state forged: String? = nil) -> FakeBrowser {
        FakeBrowser { URL(string: "com.myfamilypal.app.dev:/oauth2redirect?\(query)&state=\(forged ?? state($0))") }
    }

    private func provider(_ endpoint: any TokenEndpoint, _ store: MemoryStore, _ browser: FakeBrowser = FakeBrowser { _ in nil },
                          passwords: (any PasswordAuthAPI)? = nil) -> CognitoSessionProvider {
        CognitoSessionProvider(config: config, endpoint: endpoint, store: store, authenticator: browser, passwords: passwords)
    }

    @Test("[RF-IDF-AUTH-012] C01 a service refusal ends the session as blocked, erases the tokens and revokes the refresh token")
    func blockedInUse() async {
        let endpoint = FakeEndpoint(nil), store = MemoryStore(live)
        let session = provider(endpoint, store)
        await session.block()
        #expect(await session.isBlocked())
        #expect(await session.currentSession() == nil)
        #expect(store.value == nil)
        #expect(endpoint.revoked == ["r-9"])
    }

    @Test("[RF-IDF-AUTH-012] C01 a refresh refused by the block ends the session as blocked")
    func refreshRefused() async {
        let store = MemoryStore(Tokens(accessToken: jwt(#"{"sub":"u-1","exp":1}"#), idToken: nil, refreshToken: "r-1", expiresAt: .distantPast))
        let session = provider(BlockedEndpoint(), store)
        #expect(await session.accessToken() == nil)
        #expect(await session.isBlocked())
        #expect(store.value == nil)
    }

    @Test("[RF-IDF-AUTH-012] C02 the block told in the redirect, by the token endpoint or after the right password creates no session")
    func blockedSignIn() async {
        for session in [provider(FakeEndpoint(nil), MemoryStore(), browser(refusal)), provider(BlockedEndpoint(), MemoryStore(), browser("code=abc"))] {
            #expect(await session.signIn() == .blocked)
            #expect(await session.isBlocked())
            #expect(await session.currentSession() == nil)
        }
        let byPassword = provider(FakeEndpoint(nil), MemoryStore(), passwords: BlockedPasswords())
        #expect(await byPassword.signInWithPassword(email: "a@example.test", password: "secret") == .blocked)
        #expect(await byPassword.currentSession() == nil)
    }

    @Test("[RF-IDF-AUTH-012] C02 a redirect with another state cannot end the session")
    func forgedRedirect() async {
        let session = provider(FakeEndpoint(nil), MemoryStore(live), browser(refusal, state: "forged"))
        #expect(await session.reauthenticate() == .failed)
        #expect(await !session.isBlocked())
        #expect(await session.currentSession()?.userId == "u-1")
    }

    @Test("[RF-IDF-AUTH-012] a reauthentication refused by the block keeps the session: the account may be another one (DIV-2143)")
    func blockedReauthentication() async {
        for (endpoint, reply) in [(FakeEndpoint(nil), refusal), (BlockedEndpoint(), "code=abc")] as [(any TokenEndpoint, String)] {
            let store = MemoryStore(live)
            let session = provider(endpoint, store, browser(reply))
            #expect(await session.reauthenticate() == .refused)
            #expect(await !session.isBlocked())
            #expect(await session.currentSession()?.userId == "u-1")
            #expect(store.value == live)
            // The current account is the blocked one: the next service request says so.
            await session.block()
            #expect(await session.isBlocked())
            #expect(store.value == nil)
        }
    }

    @Test("[RF-IDF-AUTH-012] C06 after the block, a new sign-in opens the session again")
    func afterTheUnblock() async {
        let endpoint = FakeEndpoint(TokenResponse(accessToken: live.accessToken, idToken: nil, refreshToken: "r-10", expiresIn: 3600))
        let session = provider(endpoint, MemoryStore(live), browser("code=abc"))
        await session.block()
        #expect(await session.signIn() == .success)
        #expect(await !session.isBlocked())
        #expect(await session.currentSession()?.userId == "u-1")
    }

    @Test("[RF-IDF-AUTH-012] a refusal that arrives after the sign-out does not bring the blocked screen")
    func lateRefusal() async {
        let session = provider(FakeEndpoint(nil), MemoryStore(live))
        await session.signOut()
        await session.block()
        #expect(await !session.isBlocked())
    }

    @Test("[RF-IDF-AUTH-012] C07 only the block message of Cognito counts as a block")
    func otherRefusals() {
        #expect(AccountBlockedError.isRefusal(#"{"message":"PreTokenGeneration failed with error The account is blocked."}"#))
        #expect(!AccountBlockedError.isRefusal(#"{"error":"invalid_grant"}"#))
        #expect(!AccountBlockedError.isRefusal("PreSignUp failed with error This Google account was not invited"))
    }
}
