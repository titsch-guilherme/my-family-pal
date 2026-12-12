import Foundation

public struct AccountUseCases: Sendable {
    public let gateway: any AccountGateway
    public init(gateway: any AccountGateway) { self.gateway = gateway }

    /// RF-IDF-AUTH-005
    public func start() async throws -> StartDestination { AccountRules.startDestination(try await gateway.getMyContext()) }
    /// RF-IDF-AUTH-011: cria a conta com a versão aceita.
    public func acceptTerms() async throws { try await gateway.registerUserAccount(termsVersion: currentTermsVersion) }
    /// RF-IDF-AUTH-010 (pede login recente; o serviço responde `reauthentication-required`).
    public func deleteAccount() async throws { try await gateway.deleteUserAccount() }
}
