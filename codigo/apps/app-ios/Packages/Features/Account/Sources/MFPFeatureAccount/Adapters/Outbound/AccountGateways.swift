import Foundation
import MFPContracts
import MFPNetworking

/// HTTP adapter. GetMyContext answers 404 `account-not-registered` without an account.
public struct HTTPAccountGateway: AccountGateway {
    private let client: APIClient
    public init(client: APIClient) { self.client = client }

    private func command(_ path: String, _ body: Data) async throws {
        do { _ = try await client.sendRaw(.command(path, body: body)) }
        catch let APIError.problem(p) { throw AccountError(p.code) }
        catch { throw AccountError() }
    }

    public func getMyContext() async throws -> AccountContext? {
        do {
            let d: MyContextDTO = try await client.send(.query(FamilyContracts.getMyContextPath))
            return AccountContext(userId: d.userId, displayName: d.displayName, familyName: d.family?.name, memberId: d.family?.memberId, termsAcceptedVersion: d.termsAcceptedVersion)
        } catch let APIError.problem(p) where p.status == 404 {
            return nil
        } catch APIError.unexpectedStatus(404) {
            return nil
        } catch let APIError.problem(p) {
            throw AccountError(p.code)
        } catch {
            throw AccountError()
        }
    }

    public func registerUserAccount(termsVersion: String) async throws {
        try await command(FamilyContracts.registerUserAccount, try JSONEncoder().encode(["termsVersion": termsVersion]))
    }

    public func deleteUserAccount() async throws { try await command(FamilyContracts.deleteUserAccount, Data("{}".utf8)) }
}

/// In-memory account (dev without a service, and tests). Starts like the family module seed: the test person already
/// has an account and a family.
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
        context = AccountContext(userId: c.userId, displayName: c.displayName, familyName: c.familyName, memberId: c.memberId, termsAcceptedVersion: termsVersion)
    }

    public func deleteUserAccount() async throws {
        if !recentSignIn { throw AccountError(AccountError.reauthenticationRequired) }
        try check()
        context = nil
    }
}
