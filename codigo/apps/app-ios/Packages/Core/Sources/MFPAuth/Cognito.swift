import CryptoKit
import Foundation
import Security

/// Public Cognito app client for the app (ADR-0015): managed login straight to Google, Authorization Code + PKCE.
public struct CognitoConfig: Sendable, Equatable {
    /// Managed login origin, e.g. `https://mfp-dev-auth.auth.us-east-1.amazoncognito.com`.
    public let domain: URL
    public let clientId: String
    /// `com.myfamilypal.app.dev:/oauth2redirect`.
    public let redirectURI: String
    public let scopes: [String]

    public init(domain: URL, clientId: String, redirectURI: String, scopes: [String] = ["openid", "email", "profile"]) {
        self.domain = domain
        self.clientId = clientId
        self.redirectURI = redirectURI
        self.scopes = scopes
    }

    public var callbackScheme: String { String(redirectURI.prefix { $0 != ":" }) }
}

/// Session tokens; the refresh token keeps the session between launches (RF-IDF-AUTH-006).
public struct Tokens: Sendable, Equatable, Codable {
    public let accessToken: String
    public let idToken: String?
    public let refreshToken: String?
    public let expiresAt: Date
    /// `true`: issued by the Cognito API (password sign-in of E2E test accounts, ADR-0066) and refreshed through it.
    /// Optional so that tokens saved before this field still decode.
    public let viaAPI: Bool?
    public init(accessToken: String, idToken: String?, refreshToken: String?, expiresAt: Date, viaAPI: Bool? = nil) {
        self.accessToken = accessToken
        self.idToken = idToken
        self.refreshToken = refreshToken
        self.expiresAt = expiresAt
        self.viaAPI = viaAPI
    }
}

public protocol TokenStore: Sendable {
    func load() -> Tokens?
    func save(_ tokens: Tokens?)
}

/// Resposta de `/oauth2/token`.
public struct TokenResponse: Sendable, Equatable {
    public let accessToken: String
    public let idToken: String?
    public let refreshToken: String?
    public let expiresIn: TimeInterval
    public init(accessToken: String, idToken: String?, refreshToken: String?, expiresIn: TimeInterval) {
        self.accessToken = accessToken
        self.idToken = idToken
        self.refreshToken = refreshToken
        self.expiresIn = expiresIn
    }
}

public struct TokenEndpointUnavailable: Error {}

/// What an answer of the sign-in service means. Only a refusal ends the session, and with it the workout in progress: too
/// many requests, a failure of the service or an answer that cannot be read may pass, as when there is no network.
enum TokenAnswer {
    static func read(_ status: Int, _ parsed: TokenResponse?, body: Data = Data()) throws -> TokenResponse? {
        if (200..<300).contains(status), let parsed { return parsed }
        guard status == 400 || status == 401, isRefusal(String(decoding: body, as: UTF8.self)) else { throw TokenEndpointUnavailable() }
        return nil
    }

    /// The errors that answer about the token, of `InitiateAuth` (`__type`) and of `/oauth2/token` (`error`).
    private static let refusals = #""(?:__type|error)"\s*:\s*"(?:[^"]*#)?(?:NotAuthorizedException|UserNotFoundException|PasswordResetRequiredException|"#
        + #"UserNotConfirmedException|invalid_grant|invalid_client|unauthorized_client)""#
    /// What the token trigger says when it refuses on purpose: a flag turned off, an e-mail not invited any more.
    private static let refusedByTrigger = "(?:disabled in|not invited to) this environment"
    /// How Cognito tells any other error of a trigger, such as a database that did not answer. The documentation of
    /// `/oauth2/token` does not say under which `error` it comes, so there the text counts more than the code.
    private static let triggerFailed = #"failed with error|\blambda\b"#

    /// A 400 is not always an answer about the token (DIV-2785); the same rule as Android (`TokenEndpointUnavailableException`).
    static func isRefusal(_ body: String) -> Bool {
        func has(_ pattern: String, _ options: String.CompareOptions = []) -> Bool { body.range(of: pattern, options: options.union(.regularExpression)) != nil }
        return has(refusedByTrigger, .caseInsensitive) || (has(refusals) && !has(triggerFailed, .caseInsensitive))
    }
}

/// `/oauth2/token` and `/oauth2/revoke`. `token` returns `nil` when Cognito refuses; throws without network, when the
/// service cannot answer now, and `AccountBlockedError` when the account is blocked.
public protocol TokenEndpoint: Sendable {
    func token(_ form: [String: String]) async throws -> TokenResponse?
    func revoke(refreshToken: String) async
}

/// Opens the login in the system browser and returns the callback URL; `nil` when the person cancels.
public protocol WebAuthenticator: Sendable {
    func authenticate(url: URL, callbackScheme: String) async throws -> URL?
    /// `ephemeral`: a browser session that shares no cookies, so a live Google or managed login session is not reused
    /// (reauthentication, cr01 IDF-002).
    func authenticate(url: URL, callbackScheme: String, ephemeral: Bool) async throws -> URL?
}

extension WebAuthenticator {
    public func authenticate(url: URL, callbackScheme: String, ephemeral: Bool) async throws -> URL? {
        try await authenticate(url: url, callbackScheme: callbackScheme)
    }
}

enum PKCE {
    static func random(_ count: Int) -> String {
        var bytes = [UInt8](repeating: 0, count: count)
        _ = SecRandomCopyBytes(kSecRandomDefault, count, &bytes)
        return base64URL(Data(bytes))
    }

    static func challenge(_ verifier: String) -> String { base64URL(Data(SHA256.hash(data: Data(verifier.utf8)))) }

    static func base64URL(_ data: Data) -> String {
        data.base64EncodedString().replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_")
            .replacingOccurrences(of: "=", with: "")
    }
}

/// Reads (without verification: the API verifies) the claims of the access token.
enum Claims {
    static func of(_ jwt: String) -> [String: Any] {
        let parts = jwt.split(separator: ".")
        guard parts.count > 1 else { return [:] }
        var payload = String(parts[1]).replacingOccurrences(of: "-", with: "+").replacingOccurrences(of: "_", with: "/")
        while payload.count % 4 != 0 { payload += "=" }
        guard let data = Data(base64Encoded: payload),
              let object = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else { return [:] }
        return object
    }

    static func session(_ jwt: String, idToken: String? = nil) -> Session? {
        let claims = of(jwt)
        let identity = idToken.map(of) ?? [:]
        func idText(_ key: String) -> String? { (identity[key] as? String).flatMap { $0.isEmpty ? nil : $0 } }
        func text(_ key: String) -> String? { (claims[key] as? String).flatMap { $0.isEmpty ? nil : $0 } }
        guard let userId = text("mfp:uid") ?? text("sub") else { return nil }
        let membership = text("mfp:memberships")?.split(separator: " ").first { $0.contains(":") }
        return Session(
            userId: userId,
            familyId: membership.map { String($0.split(separator: ":")[0]) },
            role: membership.map { String($0.split(separator: ":")[1]) },
            name: idText("name"),
            email: idText("email"),
        )
    }

    /// The reauthentication proves who is signed in (RN-IDF-AUTH-010): taking the tokens of another account would switch the
    /// session under the open screen, and "Excluir conta" would delete the other account. `sub` also counts: an old token
    /// may not carry `mfp:uid` yet.
    static func sameAccount(_ one: String, _ other: String) -> Bool {
        let (a, b) = (of(one), of(other))
        return ["mfp:uid", "sub"].contains { key in
            guard let id = a[key] as? String, !id.isEmpty else { return false }
            return id == b[key] as? String
        }
    }

    static func expiry(_ jwt: String) -> Date? { (of(jwt)["exp"] as? NSNumber).map { Date(timeIntervalSince1970: $0.doubleValue) } }
}

/// Real session (ADR-0015): Cognito managed login with Google through `WebAuthenticator`, tokens in the `TokenStore`
/// (Keychain) and refreshed with the refresh token. An account not invited in dev (PQ-073) becomes `.restricted`; closing the
/// sheet becomes `.cancelled` (RF-IDF-AUTH-007).
public actor CognitoSessionProvider: SessionProvider, PasswordSignIn {
    private let config: CognitoConfig
    private let endpoint: any TokenEndpoint
    private let store: any TokenStore
    private let authenticator: any WebAuthenticator
    private let now: @Sendable () -> Date
    /// Password flow of E2E test accounts (ADR-0066); `nil` in every build but Dev: the sign-in is then refused here.
    private let passwords: (any PasswordAuthAPI)?
    private var tokens: Tokens?
    private var blocked = false
    /// Somebody asked to enter with another account and nobody has entered yet: every sign-in until then asks which one.
    private var choosingAccount = false

    public init(config: CognitoConfig, endpoint: any TokenEndpoint, store: any TokenStore, authenticator: any WebAuthenticator,
                now: @escaping @Sendable () -> Date = Date.init, passwords: (any PasswordAuthAPI)? = nil) {
        self.passwords = passwords
        self.config = config
        self.endpoint = endpoint
        self.store = store
        self.authenticator = authenticator
        self.now = now
        self.tokens = store.load()
    }

    /// OIDC `prompt` of the sign-ins that cannot reuse a session of the browser.
    enum Prompt: String {
        /// The managed login asks for the sign-in again instead of reusing its session.
        case login
        /// And Google asks which account. Cognito only hands `select_account` to Google: alone it would not get past a live
        /// session of Cognito.
        case chooseAccount = "login select_account"
    }

    func authorizeURL(challenge: String, state: String, prompt: Prompt? = nil) -> URL {
        var components = URLComponents(url: config.domain.appending(path: "oauth2/authorize"), resolvingAgainstBaseURL: false)!
        components.queryItems = [
            .init(name: "response_type", value: "code"),
            .init(name: "client_id", value: config.clientId),
            .init(name: "redirect_uri", value: config.redirectURI),
            .init(name: "identity_provider", value: "Google"),
            .init(name: "scope", value: config.scopes.joined(separator: " ")),
            .init(name: "code_challenge", value: challenge),
            .init(name: "code_challenge_method", value: "S256"),
            .init(name: "state", value: state),
        ] + (prompt.map { [.init(name: "prompt", value: $0.rawValue)] } ?? [])
        return components.url!
    }

    public func currentSession() async -> Session? { tokens.flatMap { Claims.session($0.accessToken, idToken: $0.idToken) } }

    public func signIn() async -> SignInOutcome { await authorize(reauthenticate: false) }

    public func signInWithAnotherAccount() async -> SignInOutcome {
        choosingAccount = true
        return await signIn()
    }

    public func reauthenticate() async -> SignInOutcome { await authorize(reauthenticate: true) }

    private func authorize(reauthenticate: Bool) async -> SignInOutcome {
        let current = tokens?.accessToken
        let verifier = PKCE.random(32)
        let state = PKCE.random(16)
        let url = authorizeURL(challenge: PKCE.challenge(verifier), state: state,
                               prompt: reauthenticate ? .login : choosingAccount ? .chooseAccount : nil)
        guard let callback = try? await authenticator.authenticate(url: url, callbackScheme: config.callbackScheme, ephemeral: reauthenticate)
        else { return .cancelled }
        let query = Dictionary(
            (URLComponents(url: callback, resolvingAgainstBaseURL: false)?.queryItems ?? []).map { ($0.name, $0.value ?? "") },
            uniquingKeysWith: { first, _ in first },
        )
        guard query["state"] == state else { return .failed }
        if let error = query["error"] {
            let description = query["error_description"] ?? ""
            if AccountBlockedError.isRefusal(description) { return await refuseBlocked(reauthentication: reauthenticate) }
            // As the web: any answer of "no" to who is reauthenticating, also "Cancel" on Google's page.
            if reauthenticate { return .refused }
            if description.localizedCaseInsensitiveContains("not invited") { return .restricted }
            return error == "access_denied" ? .cancelled : .failed
        }
        guard let code = query["code"] else { return .failed }
        do {
            guard let response = try await endpoint.token([
                "grant_type": "authorization_code", "code": code, "redirect_uri": config.redirectURI, "code_verifier": verifier,
            ]) else { return .failed }
            if reauthenticate, let current, !Claims.sameAccount(current, response.accessToken) {
                if let refresh = response.refreshToken { await endpoint.revoke(refreshToken: refresh) }
                return .refused
            }
            apply(response, previousRefresh: nil)
            return .success
        } catch {
            return error is AccountBlockedError ? await refuseBlocked(reauthentication: reauthenticate) : .failed
        }
    }

    /// RF-IDF-TESTE-002: same session and claims as the Google sign-in; one outcome for every refusal.
    public func signInWithPassword(email: String, password: String) async -> SignInOutcome {
        do {
            guard let passwords, let response = try await passwords.signIn(email: email, password: password) else { return .failed }
            apply(response, previousRefresh: nil, viaAPI: true)
            return .success
        } catch {
            return error is AccountBlockedError ? await refuseBlocked() : .failed
        }
    }

    public func accessToken() async -> String? {
        guard let current = tokens else { return nil }
        if current.expiresAt.timeIntervalSince(now()) > 60 { return current.accessToken }
        guard let refresh = current.refreshToken else { return clear() }
        var response: TokenResponse?
        var failure: (any Error)?
        let viaAPI = current.viaAPI == true
        do {
            if viaAPI {
                guard let passwords else { return clear() }
                response = try await passwords.refresh(refreshToken: refresh)
            } else {
                response = try await endpoint.token(["grant_type": "refresh_token", "refresh_token": refresh])
            }
        } catch { failure = error }
        // The person may have left the account meanwhile, or another one entered: the answer is not about the session of now,
        // and keeping it would bring back who left (DIV-2617).
        guard let live = tokens else { return nil }
        guard live.refreshToken == refresh else {
            return Claims.sameAccount(live.accessToken, current.accessToken) ? live.accessToken : nil
        }
        if let failure {
            if failure is AccountBlockedError { return clear(blocked: true) }
            // Another renewal of the same session may have worked while this one failed.
            return live.expiresAt.timeIntervalSince(now()) > 60 ? live.accessToken : nil
        }
        guard let response else { return clear() }
        return apply(response, previousRefresh: refresh, viaAPI: viaAPI).accessToken
    }

    public func signOut() async {
        let refresh = tokens?.refreshToken
        _ = clear()
        if let refresh { await endpoint.revoke(refreshToken: refresh) }
    }

    public func isBlocked() async -> Bool { blocked }

    /// RN-IDF-AUTH-015: a late refusal, after the session ended, does not bring the blocked screen back.
    public func block() async {
        guard tokens != nil else { return }
        _ = await refuseBlocked()
    }

    /// Blocked account; a live session (refused request) ends with it. In a `reauthentication` the refusal does not say whose
    /// account is blocked, and it may be another one: it is a refusal and the live session goes on (RN-IDF-AUTH-013, DIV-2143).
    /// If the block is of the current account, the next service request tells it (`block()`).
    private func refuseBlocked(reauthentication: Bool = false) async -> SignInOutcome {
        if reauthentication, tokens != nil { return .refused }
        let refresh = tokens?.refreshToken
        _ = clear(blocked: true)
        if let refresh { await endpoint.revoke(refreshToken: refresh) }
        return .blocked
    }

    @discardableResult
    private func apply(_ response: TokenResponse, previousRefresh: String?, viaAPI: Bool = false) -> Tokens {
        let next = Tokens(accessToken: response.accessToken, idToken: response.idToken, refreshToken: response.refreshToken ?? previousRefresh,
                          expiresAt: Claims.expiry(response.accessToken) ?? now().addingTimeInterval(response.expiresIn),
                          viaAPI: viaAPI ? true : nil)
        tokens = next
        store.save(next)
        blocked = false
        choosingAccount = false
        return next
    }

    private func clear(blocked: Bool = false) -> String? {
        tokens = nil
        self.blocked = blocked
        store.save(nil)
        return nil
    }
}

/// `TokenEndpoint` sobre URLSession.
public struct HTTPTokenEndpoint: TokenEndpoint {
    private let config: CognitoConfig
    private let session: URLSession
    public init(config: CognitoConfig, session: URLSession = .shared) {
        self.config = config
        self.session = session
    }

    private func post(_ path: String, _ form: [String: String]) async throws -> (Int, Data) {
        var request = URLRequest(url: config.domain.appending(path: path))
        request.httpMethod = "POST"
        request.setValue("application/x-www-form-urlencoded", forHTTPHeaderField: "Content-Type")
        var allowed = CharacterSet.alphanumerics
        allowed.insert(charactersIn: "-._~")
        request.httpBody = form.map { key, value in
            "\(key.addingPercentEncoding(withAllowedCharacters: allowed) ?? key)=\(value.addingPercentEncoding(withAllowedCharacters: allowed) ?? value)"
        }.joined(separator: "&").data(using: .utf8)
        let (data, response) = try await session.data(for: request)
        return ((response as? HTTPURLResponse)?.statusCode ?? 0, data)
    }

    public func token(_ form: [String: String]) async throws -> TokenResponse? {
        let (status, data) = try await post("oauth2/token", form.merging(["client_id": config.clientId]) { $1 })
        if !(200..<300).contains(status), AccountBlockedError.isRefusal(String(decoding: data, as: UTF8.self)) { throw AccountBlockedError() }
        return try TokenAnswer.read(status, Self.parse(data), body: data)
    }

    private static func parse(_ data: Data) -> TokenResponse? {
        guard let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any], let access = json["access_token"] as? String else { return nil }
        return TokenResponse(accessToken: access, idToken: json["id_token"] as? String, refreshToken: json["refresh_token"] as? String,
                             expiresIn: (json["expires_in"] as? NSNumber)?.doubleValue ?? 3600)
    }

    public func revoke(refreshToken: String) async {
        _ = try? await post("oauth2/revoke", ["token": refreshToken, "client_id": config.clientId])
    }
}

/// Tokens in the Keychain (this device only, after the first unlock).
public struct KeychainTokenStore: TokenStore {
    private let service: String
    public init(service: String) { self.service = service }

    private var query: [String: Any] { [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: service, kSecAttrAccount as String: "tokens"] }

    public func load() -> Tokens? {
        var item: CFTypeRef?
        var search = query
        search[kSecReturnData as String] = true
        guard SecItemCopyMatching(search as CFDictionary, &item) == errSecSuccess, let data = item as? Data else { return nil }
        return try? JSONDecoder().decode(Tokens.self, from: data)
    }

    public func save(_ tokens: Tokens?) {
        SecItemDelete(query as CFDictionary)
        guard let tokens, let data = try? JSONEncoder().encode(tokens) else { return }
        var item = query
        item[kSecValueData as String] = data
        item[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
        SecItemAdd(item as CFDictionary, nil)
    }
}
