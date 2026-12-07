import Foundation

/// Porta de telemetria (ADR-0012/0014). Nunca enviar dados pessoais ou de saúde.
public protocol Telemetry: Sendable {
    func track(event: String, parameters: [String: String])
    func record(error: any Error, context: String)
}

public struct NoopTelemetry: Telemetry {
    public init() {}
    public func track(event: String, parameters: [String: String]) {}
    public func record(error: any Error, context: String) {}
}
