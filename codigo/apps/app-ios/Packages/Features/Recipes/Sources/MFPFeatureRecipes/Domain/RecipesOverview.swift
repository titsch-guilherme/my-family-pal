import Foundation

/// Domínio: regras puras e portas de saída. Sem UI, HTTP ou persistência.
public struct RecipesOverview: Equatable, Sendable {
    public let title: String
    public init(title: String) { self.title = title }
}

/// Porta de saída.
public protocol RecipesRepository: Sendable {
    func load() async throws -> RecipesOverview
}
