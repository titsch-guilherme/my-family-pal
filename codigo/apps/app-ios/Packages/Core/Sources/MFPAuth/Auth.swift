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
}

/// Porta de sessão consumida pelo networking e pelas telas. O adaptador real é `CognitoSessionProvider`
/// (ASWebAuthenticationSession + PKCE + Keychain + refresh).
public protocol SessionProvider: Sendable {
    /// Token de acesso válido (renova se preciso) ou `nil` se não autenticado.
    func accessToken() async -> String?
    func currentSession() async -> Session?
    func signIn() async -> SignInOutcome
    /// Signs in again even with a live session, so the new token carries a fresh `auth_time`: the reauthentication of
    /// destructive actions such as deleting the account (RN-IDF-AUTH-010, cr01 IDF-002). Defaults to `signIn()`.
    func reauthenticate() async -> SignInOutcome
    func signOut() async
}

extension SessionProvider {
    public func currentSession() async -> Session? { await accessToken() == nil ? nil : Session(userId: "unknown") }
    public func signIn() async -> SignInOutcome { .failed }
    public func reauthenticate() async -> SignInOutcome { await signIn() }
}

