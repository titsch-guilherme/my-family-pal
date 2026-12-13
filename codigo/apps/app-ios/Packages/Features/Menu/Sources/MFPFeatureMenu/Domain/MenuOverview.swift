import Foundation

/// Domain: pure rules and outbound ports. No UI, HTTP or persistence.
public struct MenuOverview: Equatable, Sendable {
    public let title: String
    public init(title: String) { self.title = title }
}

/// Outbound port.
public protocol MenuRepository: Sendable {
    func load() async throws -> MenuOverview
}
