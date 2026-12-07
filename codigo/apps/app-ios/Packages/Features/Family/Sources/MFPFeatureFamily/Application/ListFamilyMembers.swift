/// Caso de uso: listar os membros da família (admins primeiro, depois por nome).
public struct ListFamilyMembers: Sendable {
    private let repository: any FamilyRepository
    public init(repository: any FamilyRepository) { self.repository = repository }

    public func callAsFunction() async throws -> [FamilyMember] {
        let members = try await repository.listMembers()
        return members.sorted { lhs, rhs in
            if (lhs.role == .admin) != (rhs.role == .admin) { return lhs.role == .admin }
            return lhs.displayName.localizedCaseInsensitiveCompare(rhs.displayName) == .orderedAscending
        }
    }
}
