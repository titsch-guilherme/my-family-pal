import Foundation
import MFPAuth

/// Sessão simulada da variante Mock (ADR-0051): "Continuar com Google" entra como a pessoa de teste, sem rede, e a
/// sessão fica guardada entre aberturas quando há `defaultsKey` (RF-IDF-AUTH-006). Só o app MyFamilyPalMock e os
/// testes ligam este produto; Dev e Prod usam o `CognitoSessionProvider`.
public actor InMemorySessionProvider: SessionProvider {
    public static let devUser = "dev-user"
    public static let devToken = "dev-access-token"
    /// Nome da pessoa de teste (o mesmo da família semente).
    public static let devName = "Guilherme Silva"
    public static let devEmail = "guilherme@example.test"

    private var session: Session?
    private let defaultsKey: String?
    private var blocked = false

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
    public func isBlocked() async -> Bool { blocked }
    public func block() async {
        guard session != nil else { return }
        save(nil)
        blocked = true
    }

    private func save(_ value: Session?) {
        session = value
        blocked = false
        if let key = defaultsKey { UserDefaults.standard.set(value?.userId, forKey: key) }
    }
}
