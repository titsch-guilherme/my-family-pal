import Foundation

/// Domain: pure rules and outbound ports. No UI, HTTP or persistence.
public struct AssistantOverview: Equatable, Sendable {
    public let title: String
    public init(title: String) { self.title = title }
}

/// Outbound port.
public protocol AssistantRepository: Sendable {
    func load() async throws -> AssistantOverview
}
