import Foundation
import MFPCommon

public struct AccountUseCases: Sendable {
    public let gateway: any AccountGateway
    /// Pausa entre leituras enquanto a projeção alcança a conta nova (os testes trocam).
    let wait: @Sendable (Duration) async -> Void
    /// Tells the next screen whether the new account still waits for a read (`NewAccount`; the tests replace it).
    let awaitingRead: @Sendable (Bool) -> Void
    public init(gateway: any AccountGateway) { self.init(gateway: gateway, wait: { try? await Task.sleep(for: $0) }) }
    init(
        gateway: any AccountGateway,
        wait: @escaping @Sendable (Duration) async -> Void,
        awaitingRead: @escaping @Sendable (Bool) -> Void = { NewAccount.awaitingRead = $0 }
    ) {
        self.gateway = gateway
        self.wait = wait
        self.awaitingRead = awaitingRead
    }

    /// Pausas entre leituras do GetMyContext depois de criar a conta (consistência eventual).
    static let settleDelays: [Duration] = [.milliseconds(250), .milliseconds(500), .milliseconds(750), .seconds(1), .milliseconds(1500), .seconds(2)]

    /// RF-IDF-AUTH-005
    public func start() async throws -> StartDestination { AccountRules.startDestination(try await gateway.getMyContext()) }
    /// RF-IDF-AUTH-011: cria a conta com a versão aceita. The command answers before GetMyContext sees the account,
    /// and "Criar sua família" sent the person back to the terms (manual test of 2026-12-13, B8): wait until the read
    /// model has the account, then go on anyway, leaving word that the account exists (`NewAccount`). Answers where the person
    /// goes next: who already had a family and accepted a new version goes to the home (C03).
    /// `accepted` is the version the terms screen showed: what is recorded is what the person read. If another one came into
    /// force meanwhile, the service refuses it (`AccountError.termsOutdated`) and the screen shows the new number (DIV-2842).
    /// `account` is the one that screen read: no later read failing may send who has a family to "Criar sua família".
    @discardableResult
    public func acceptTerms(_ accepted: String, of account: AccountContext?) async throws -> StartDestination {
        try await gateway.registerUserAccount(termsVersion: accepted)
        awaitingRead(true)
        for pause in Self.settleDelays {
            if let now = try? await gateway.getMyContext(), (now.termsAcceptedVersion ?? accepted) == accepted {
                awaitingRead(false)
                return AccountRules.afterTerms(now)
            }
            await wait(pause)
        }
        return AccountRules.afterTerms(account)
    }
    /// RF-IDF-AUTH-010 (pede login recente; o serviço responde `reauthentication-required`).
    public func deleteAccount() async throws { try await gateway.deleteUserAccount() }
}
