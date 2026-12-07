import MFPContracts
import MFPNetworking

/// Adaptador de saída HTTP: `GET /api/family/v1/queries/ListFamilyMembers`.
public struct HTTPFamilyRepository: FamilyRepository {
    private let client: APIClient
    public init(client: APIClient) { self.client = client }

    public func listMembers() async throws -> [FamilyMember] {
        do {
            let response: ListFamilyMembersResponse = try await client.send(
                .query(FamilyContracts.listFamilyMembersPath))
            return response.members.map { dto in
                FamilyMember(id: dto.memberId, displayName: dto.displayName,
                             role: FamilyRole(rawValue: dto.role) ?? .adult)
            }
        } catch let error as APIError {
            throw Self.map(error)
        }
    }

    static func map(_ error: APIError) -> FamilyFailure {
        switch error {
        case .problem(let problem) where problem.status == 401: .unauthorized
        case .unexpectedStatus(401): .unauthorized
        case .transport: .unavailable
        case .problem(let problem) where problem.status >= 500: .unavailable
        default: .unknown
        }
    }
}
