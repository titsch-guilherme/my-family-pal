import Foundation

/// Identity of the current session (no tokens).
public struct Session: Equatable, Sendable, Codable {
    public let userId: String
    /// Family and role from the access token claims (`mfp:memberships`), when present.
    public let familyId: String?
    public let role: String?
    /// Name of the Google account (`name` claim of the ID token), for the greeting of the entry screens before sign-up.
    public let name: String?
    /// E-mail of the Google account (`email` claim of the ID token), shown on the profile.
    public let email: String?
    public init(userId: String, familyId: String? = nil, role: String? = nil, name: String? = nil, email: String? = nil) {
        self.userId = userId
        self.familyId = familyId
        self.role = role
        self.name = name
        self.email = email
    }
}

/// Result of the login with the Google account (RF-IDF-AUTH-003). Cancelling is not an error (RF-IDF-AUTH-007).
public enum SignInOutcome: Equatable, Sendable {
    case success, cancelled, failed
    /// Account not invited in the dev environment (Cognito allowlist).
    case restricted
}

/// Session port consumed by networking and the screens. The real adapter is `CognitoSessionProvider`
/// (ASWebAuthenticationSession + PKCE + Keychain + refresh).
public protocol SessionProvider: Sendable {
    /// Valid access token (refreshes if needed) or `nil` if not authenticated.
    func accessToken() async -> String?
    func currentSession() async -> Session?
    func signIn() async -> SignInOutcome
    func signOut() async
}

extension SessionProvider {
    public func currentSession() async -> Session? { await accessToken() == nil ? nil : Session(userId: "unknown") }
    public func signIn() async -> SignInOutcome { .failed }
}

/// Development session: "Continuar com Google" signs in as the test person of the local environment, without network, and
/// the session is kept between launches when there is a `defaultsKey` (RF-IDF-AUTH-006).
public actor InMemorySessionProvider: SessionProvider {
    public static let devUser = "dev-user"
    public static let devToken = "dev-access-token"
    /// Name of the test person (the same as the seed family).
    public static let devName = "Guilherme Silva"
    public static let devEmail = "guilherme@example.test"

    private var session: Session?
    private let defaultsKey: String?

    public init(token: String? = nil, defaultsKey: String? = nil) {
        self.defaultsKey = defaultsKey
        if let key = defaultsKey, let user = UserDefaults.standard.string(forKey: key) {
            session = Session(userId: user, name: Self.devName, email: Self.devEmail)
        } else {
            session = token.map { _ in Session(userId: Self.devUser, name: Self.devName, email: Self.devEmail) }
        }
    }

    public func setToken(_ token: String?) { save(token.map { _ in Session(userId: Self.devUser, name: Self.devName, email: Self.devEmail) }) }
    public func accessToken() async -> String? { session == nil ? nil : Self.devToken }
    public func currentSession() async -> Session? { session }

    public func signIn() async -> SignInOutcome {
        save(Session(userId: Self.devUser, name: Self.devName, email: Self.devEmail))
        return .success
    }

    public func signOut() async { save(nil) }

    private func save(_ value: Session?) {
        session = value
        if let key = defaultsKey { UserDefaults.standard.set(value?.userId, forKey: key) }
    }
}
