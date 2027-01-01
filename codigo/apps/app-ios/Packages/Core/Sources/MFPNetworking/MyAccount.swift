import Foundation
import MFPContracts

extension APIClient {
    /// QRY-GetMyContext waiting for the version this run wrote (ADR-0078): right after "Criar família" or an accepted invite
    /// the read could still bring no family (DIV-1616) or the previous one (DIV-2108). The first read says whose account it is.
    /// The other services may still not know a family the account is seen in for the first time (DIV-2761).
    public func myContext() async throws -> MyContextDTO {
        let context = try await readContext()
        await written.accountRead(context.userId, familyId: context.family?.familyId)
        return context
    }

    private func readContext() async throws -> MyContextDTO {
        let mark = await written.mark()
        let first: MyContextDTO = try await send(.query(FamilyContracts.getMyContextPath))
        guard await written.mayBeOld(first.userId, since: mark) else { return first }
        return try await written.read(first.userId) { minVersion in
            let params = [String: String]().withMinVersion(minVersion)
            return try await self.send(.query(FamilyContracts.getMyContextPath, queryItems: params.map { URLQueryItem(name: $0.key, value: $0.value) }))
        }
    }
}
