import Foundation

/// Domínio: regras puras e portas de saída. Sem UI, HTTP ou persistência.
public struct HomeOverview: Equatable, Sendable {
    public let title: String
    public init(title: String) { self.title = title }
}

/// Porta de saída.
public protocol HomeRepository: Sendable {
    func load() async throws -> HomeOverview
}
