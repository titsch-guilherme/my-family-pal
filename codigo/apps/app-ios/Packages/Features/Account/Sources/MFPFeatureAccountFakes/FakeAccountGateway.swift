import Foundation
import MFPFeatureAccount

/// Conta em memória (variante Mock e testes, ADR-0051). Começa igual à semente do módulo família: a pessoa de teste já
/// tem conta e família.
public actor FakeAccountGateway: AccountGateway {
    public private(set) var context: AccountContext?
    public private(set) var recentSignIn: Bool
    public private(set) var acceptedVersion: String?
    private var failNext: AccountError?
    private var termsWithoutAccount: String?

    public static let seeded = AccountContext(userId: "u-guilherme", displayName: "Guilherme Silva", familyName: "Família de Guilherme", memberId: "m-guilherme")

    public init(context: AccountContext? = FakeAccountGateway.seeded, recentSignIn: Bool = true) {
        self.context = context; self.recentSignIn = recentSignIn
    }

    public func setFailNext(_ error: AccountError?) { failNext = error }

    /// What the service says is in force to who has no account yet; `nil` as an older service.
    public func setTermsWithoutAccount(_ version: String?) { termsWithoutAccount = version }

    /// Another version of the terms comes into force for this account.
    public func setTermsInForce(_ version: String) {
        context = context.map { AccountContext(userId: $0.userId, displayName: $0.displayName, familyName: $0.familyName, memberId: $0.memberId, termsAcceptedVersion: $0.termsAcceptedVersion, currentTermsVersion: version) }
    }

    private func check() throws {
        if let error = failNext { failNext = nil; throw error }
    }

    public func getMyContext() async throws -> AccountContext? { try check(); return context }

    public func readAccount() async throws -> AccountReading { try check(); return reading }

    private var reading: AccountReading { context.map { AccountReading($0) } ?? AccountReading(withoutAccount: termsWithoutAccount) }

    public func registerUserAccount(termsVersion: String) async throws {
        try check()
        // As the service: only the version in force is accepted.
        if termsVersion != AccountRules.termsInForce(reading) { throw AccountError(AccountError.termsOutdated) }
        acceptedVersion = termsVersion
        let c = context ?? AccountContext(userId: "u-guilherme", displayName: "Guilherme Silva", familyName: nil)
        context = AccountContext(userId: c.userId, displayName: c.displayName, familyName: c.familyName, memberId: c.memberId, termsAcceptedVersion: termsVersion, currentTermsVersion: c.currentTermsVersion)
    }

    public func deleteUserAccount() async throws {
        if !recentSignIn { throw AccountError(AccountError.reauthenticationRequired) }
        try check()
        context = nil
    }
}
