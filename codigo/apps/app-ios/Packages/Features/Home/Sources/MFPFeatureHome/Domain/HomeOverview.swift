import Foundation

/// Domain: pure rules and outbound ports. No UI, HTTP or persistence.
public struct HomeOverview: Equatable, Sendable {
    public let title: String
    public init(title: String) { self.title = title }
}

/// Outbound port.
public protocol HomeRepository: Sendable {
    func load() async throws -> HomeOverview
}
