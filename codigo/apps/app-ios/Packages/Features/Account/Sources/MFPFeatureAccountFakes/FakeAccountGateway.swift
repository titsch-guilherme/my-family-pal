import Foundation
import MFPFeatureAccount

/// Conta em memória (variante Mock e testes, ADR-0051). Começa igual à semente do módulo família: a pessoa de teste já
/// tem conta e família.
public actor FakeAccountGateway: AccountGateway {
    public private(set) var context: AccountContext?
    public private(set) var recentSignIn: Bool
    public private(set) var acceptedVersion: String?
    private var failNext: AccountError?

    public static let seeded = AccountContext(userId: "u-guilherme", displayName: "Guilherme Silva", familyName: "Família de Guilherme", memberId: "m-guilherme")

    public init(context: AccountContext? = FakeAccountGateway.seeded, recentSignIn: Bool = true) {
        self.context = context; self.recentSignIn = recentSignIn
    }

    public func setFailNext(_ error: AccountError?) { failNext = error }

    private func check() throws {
        if let error = failNext { failNext = nil; throw error }
    }

    public func getMyContext() async throws -> AccountContext? { try check(); return context }

    public func registerUserAccount(termsVersion: String) async throws {
        try check()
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
