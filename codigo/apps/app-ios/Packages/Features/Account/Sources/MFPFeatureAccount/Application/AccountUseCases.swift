import Foundation

public struct AccountUseCases: Sendable {
    public let gateway: any AccountGateway
    /// Pausa entre leituras enquanto a projeção alcança a conta nova (os testes trocam).
    let wait: @Sendable (Duration) async -> Void
    public init(gateway: any AccountGateway) { self.init(gateway: gateway, wait: { try? await Task.sleep(for: $0) }) }
    init(gateway: any AccountGateway, wait: @escaping @Sendable (Duration) async -> Void) {
        self.gateway = gateway
        self.wait = wait
    }

    /// Pausas entre leituras do GetMyContext depois de criar a conta (consistência eventual).
    static let settleDelays: [Duration] = [.milliseconds(250), .milliseconds(500), .milliseconds(750), .seconds(1), .milliseconds(1500), .seconds(2)]

    /// RF-IDF-AUTH-005
    public func start() async throws -> StartDestination { AccountRules.startDestination(try await gateway.getMyContext()) }
    /// RF-IDF-AUTH-011: cria a conta com a versão aceita. The command answers before GetMyContext sees the account,
    /// and "Criar sua família" sent the person back to the terms (manual test of 2026-12-13, B8): wait until the read
    /// model has the account, then go on anyway.
    public func acceptTerms() async throws {
        let accepted = AccountRules.termsInForce((try? await gateway.getMyContext()) ?? nil)
        try await gateway.registerUserAccount(termsVersion: accepted)
        for pause in Self.settleDelays {
            if let now = try? await gateway.getMyContext(), (now.termsAcceptedVersion ?? accepted) == accepted { return }
            await wait(pause)
        }
    }
    /// RF-IDF-AUTH-010 (pede login recente; o serviço responde `reauthentication-required`).
    public func deleteAccount() async throws { try await gateway.deleteUserAccount() }
}
