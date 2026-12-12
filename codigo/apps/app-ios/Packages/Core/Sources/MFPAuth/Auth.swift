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
    func signOut() async
}

extension SessionProvider {
    public func currentSession() async -> Session? { await accessToken() == nil ? nil : Session(userId: "unknown") }
    public func signIn() async -> SignInOutcome { .failed }
}

/// Sessão de desenvolvimento: "Continuar com Google" entra como a pessoa de teste do ambiente local, sem rede, e
/// a sessão fica guardada entre aberturas quando há `defaultsKey` (RF-IDF-AUTH-006).
public actor InMemorySessionProvider: SessionProvider {
    public static let devUser = "dev-user"
    public static let devToken = "dev-access-token"
    /// Nome da pessoa de teste (o mesmo da família semente).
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
