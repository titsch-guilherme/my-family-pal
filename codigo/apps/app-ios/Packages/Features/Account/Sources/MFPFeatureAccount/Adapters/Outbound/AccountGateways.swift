import Foundation
import MFPContracts
import MFPNetworking

/// Adaptador HTTP. GetMyContext responde 404 `account-not-registered` sem conta, com a versão dos termos em vigor.
public struct HTTPAccountGateway: AccountGateway {
    private let client: APIClient
    public init(client: APIClient) { self.client = client }

    private func command(_ path: String, _ body: Data) async throws {
        do { _ = try await client.sendRaw(.command(path, body: body)) }
        catch let APIError.problem(p) { throw AccountError(p.code) }
        catch { throw AccountError() }
    }

    public func getMyContext() async throws -> AccountContext? { try await readAccount().account }

    public func readAccount() async throws -> AccountReading {
        do {
            // Right after "Criar família" or an accepted invite, a plain read could come without the family (DIV-2346).
            let d = try await client.myContext()
            return AccountReading(AccountContext(userId: d.userId, displayName: d.displayName, familyName: d.family?.name, memberId: d.family?.memberId, termsAcceptedVersion: d.termsAcceptedVersion, currentTermsVersion: d.currentTermsVersion))
        } catch let APIError.problem(p) where p.status == 404 {
            return AccountReading(withoutAccount: p.currentTermsVersion)
        } catch APIError.unexpectedStatus(404) {
            return AccountReading(withoutAccount: nil)
        } catch let APIError.problem(p) {
            throw AccountError(p.code)
        } catch APIError.transport {
            throw AccountError(AccountError.noConnection)
        } catch {
            throw AccountError()
        }
    }

    public func registerUserAccount(termsVersion: String) async throws {
        try await command(FamilyContracts.registerUserAccount, try JSONEncoder().encode(["termsVersion": termsVersion]))
    }

    public func deleteUserAccount() async throws { try await command(FamilyContracts.deleteUserAccount, Data("{}".utf8)) }
}
