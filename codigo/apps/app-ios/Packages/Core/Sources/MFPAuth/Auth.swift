import Foundation

/// Identidade da sessão atual (sem tokens).
public struct Session: Equatable, Sendable, Codable {
    public let userId: String
    /// Família e papel vindos das claims do access token (`mfp:memberships`), quando houver.
    public let familyId: String?
    public let role: String?
    /// Nome da conta Google (claim `name` do ID token), para a saudação das telas de entrada antes do cadastro.
    public let name: String?
    /// E-mail da conta Google (claim `email` do ID token), mostrado no perfil.
    public let email: String?
    public init(userId: String, familyId: String? = nil, role: String? = nil, name: String? = nil, email: String? = nil) {
        self.userId = userId
        self.familyId = familyId
        self.role = role
        self.name = name
        self.email = email
    }
}

/// Resultado do login com a conta Google (RF-IDF-AUTH-003). Cancelar não é erro (RF-IDF-AUTH-007).
public enum SignInOutcome: Equatable, Sendable {
    case success, cancelled, failed
    /// Conta não convidada no ambiente dev (allowlist do Cognito).
    case restricted
    /// Blocked account (RF-IDF-AUTH-012): no session is created.
    case blocked
    /// Only from `reauthenticate` (RF-IDF-AUTH-010 C08): Google refused, or it was another account. The live session goes on.
    /// `failed` there is what says nothing about who signed in, such as no network.
    case refused
}

/// Cognito refused the sign-in or the refresh because the account is blocked (RN-IDF-AUTH-013): the trigger that issues
/// the tokens fails with a fixed message, which Cognito passes on inside its own error text.
public struct AccountBlockedError: Error {
    private static let refusal = "The account is blocked."
    public init() {}
    static func isRefusal(_ text: String) -> Bool { text.localizedCaseInsensitiveContains(refusal) }
}

/// Porta de sessão consumida pelo networking e pelas telas. O adaptador real é `CognitoSessionProvider`
/// (ASWebAuthenticationSession + PKCE + Keychain + refresh).
public protocol SessionProvider: Sendable {
    /// Token de acesso válido (renova se preciso) ou `nil` se não autenticado.
    func accessToken() async -> String?
    func currentSession() async -> Session?
    func signIn() async -> SignInOutcome
    /// Signs in letting the person pick another Google account, after `signOut()` (RF-IDF-CONVITE-014 C03): that only ends the
    /// session of the app, and a plain `signIn()` could come back with the same account without asking, because the browser
    /// keeps its own sessions (DIV-2781). If the person gives up, the next `signIn()` still asks. Defaults to `signIn()`.
    func signInWithAnotherAccount() async -> SignInOutcome
    /// Signs in again even with a live session, so the new token carries a fresh `auth_time`: the reauthentication of
    /// destructive actions such as deleting the account (RN-IDF-AUTH-010, cr01 IDF-002). Defaults to `signIn()`.
    func reauthenticate() async -> SignInOutcome
    func signOut() async
    /// The session ended because the account is blocked; `signOut()` and a new sign-in end that state.
    func isBlocked() async -> Bool
    /// A service refused a request because the account is blocked: ends the session. Without a session, does nothing.
    func block() async
}

extension SessionProvider {
    public func currentSession() async -> Session? { await accessToken() == nil ? nil : Session(userId: "unknown") }
    public func signIn() async -> SignInOutcome { .failed }
    public func signInWithAnotherAccount() async -> SignInOutcome { await signIn() }
    public func reauthenticate() async -> SignInOutcome { await signIn() }
    public func isBlocked() async -> Bool { false }
    public func block() async {}
}

