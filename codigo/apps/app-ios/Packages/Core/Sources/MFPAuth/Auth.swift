import Foundation

/// Porta de sessão consumida pelo networking. O adaptador real (ASWebAuthenticationSession +
/// PKCE + Keychain + refresh) é implementado depois; aqui só o contrato e uma sessão em memória.
public protocol SessionProvider: Sendable {
    /// Token de acesso válido (renova se preciso) ou `nil` se não autenticado.
    func accessToken() async -> String?
    func signOut() async
}

public actor InMemorySessionProvider: SessionProvider {
    private var token: String?
    public init(token: String? = nil) { self.token = token }
    public func setToken(_ token: String?) { self.token = token }
    public func accessToken() async -> String? { token }
    public func signOut() async { token = nil }
}
