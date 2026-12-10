import Foundation

// Conta da pessoa logada no servico-identidade-familia (RF-IDF-AUTH-005/-008/-010/-011). A família em si é do
// módulo família; aqui só importa saber se há uma.

public struct AccountContext: Equatable, Sendable {
    public let userId: String
    public let displayName: String
    public let familyName: String?
    /// Perfil de membro na família, quando há uma.
    public let memberId: String?
    public init(userId: String, displayName: String, familyName: String?, memberId: String? = nil) {
        self.userId = userId; self.displayName = displayName; self.familyName = familyName; self.memberId = memberId
    }
}

/// Versão dos Termos de Uso e da Política de Privacidade aceita ao criar a conta (PQ-051: textos a definir).
public let currentTermsVersion = "terms-0.1+privacy-0.1"

/// Para onde a pessoa vai depois do login (RF-IDF-AUTH-005).
public enum StartDestination: Equatable, Sendable { case terms, createFamily, home }

public struct AccountError: Error, Equatable, Sendable {
    public let code: String?
    public init(_ code: String? = nil) { self.code = code }
    public static let reauthenticationRequired = "reauthentication-required"
}

public enum AccountRules {
    public static func startDestination(_ context: AccountContext?) -> StartDestination {
        guard let context else { return .terms }
        return context.familyName == nil ? .createFamily : .home
    }

    public static func firstName(_ name: String) -> String { name.split(whereSeparator: \.isWhitespace).first.map(String.init) ?? "" }
}

/// Porta para o serviço. `getMyContext` devolve `nil` quando ainda não há conta.
public protocol AccountGateway: Sendable {
    func getMyContext() async throws -> AccountContext?
    func registerUserAccount(termsVersion: String) async throws
    func deleteUserAccount() async throws
}
