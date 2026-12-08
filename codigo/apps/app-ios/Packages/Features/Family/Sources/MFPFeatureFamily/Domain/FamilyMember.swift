import Foundation

/// Domínio: regras puras e portas de saída. Sem UI, HTTP ou persistência.
public enum FamilyRole: String, Equatable, Sendable {
    case admin, adult, dependent
}

public struct FamilyMember: Equatable, Identifiable, Sendable {
    public let id: String
    public let displayName: String
    public let role: FamilyRole

    public init(id: String, displayName: String, role: FamilyRole) {
        self.id = id; self.displayName = displayName; self.role = role
    }

    public var isDependent: Bool { role == .dependent }
}

public enum FamilyFailure: Error, Equatable, Sendable {
    case unauthorized
    case unavailable
    case unknown
}

/// Porta de saída (implementada por adaptadores HTTP, cache ou fake).
public protocol FamilyRepository: Sendable {
    func listMembers() async throws -> [FamilyMember]
}
