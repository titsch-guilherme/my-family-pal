import Foundation

/// Domínio: regras puras e portas de saída. Sem UI, HTTP ou persistência.
public struct AccountOverview: Equatable, Sendable {
    public let title: String
    public init(title: String) { self.title = title }
}

/// Porta de saída.
public protocol AccountRepository: Sendable {
    func load() async throws -> AccountOverview
}
