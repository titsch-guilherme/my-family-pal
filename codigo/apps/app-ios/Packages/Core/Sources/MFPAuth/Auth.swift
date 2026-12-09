import Foundation

/// Identidade da sessão atual (sem tokens).
public struct Session: Equatable, Sendable, Codable {
    public let userId: String
    public init(userId: String) { self.userId = userId }
}

/// Resultado do login com a conta Google (RF-IDF-AUTH-003). Cancelar não é erro (RF-IDF-AUTH-007).
public enum SignInOutcome: Equatable, Sendable {
    case success, cancelled, failed
    /// Conta não convidada no ambiente dev (allowlist do Cognito).
    case restricted
}

/// Porta de sessão consumida pelo networking e pelas telas. O adaptador real (ASWebAuthenticationSession + PKCE +
/// Keychain + refresh) entra atrás desta porta quando o pool do Cognito existir.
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

    private var session: Session?
    private let defaultsKey: String?

    public init(token: String? = nil, defaultsKey: String? = nil) {
        self.defaultsKey = defaultsKey
        if let key = defaultsKey, let user = UserDefaults.standard.string(forKey: key) {
            session = Session(userId: user)
        } else {
            session = token.map { _ in Session(userId: Self.devUser) }
        }
    }

    public func setToken(_ token: String?) { save(token.map { _ in Session(userId: Self.devUser) }) }
    public func accessToken() async -> String? { session == nil ? nil : Self.devToken }
    public func currentSession() async -> Session? { session }

    public func signIn() async -> SignInOutcome {
        save(Session(userId: Self.devUser))
        return .success
    }

    public func signOut() async { save(nil) }

    private func save(_ value: Session?) {
        session = value
        if let key = defaultsKey { UserDefaults.standard.set(value?.userId, forKey: key) }
    }
}
