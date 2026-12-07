import Foundation

/// Domínio: regras puras e portas de saída. Sem UI, HTTP ou persistência.
public struct WorkoutsOverview: Equatable, Sendable {
    public let title: String
    public init(title: String) { self.title = title }
}

/// Porta de saída.
public protocol WorkoutsRepository: Sendable {
    func load() async throws -> WorkoutsOverview
}
