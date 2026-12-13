import Foundation

/// Telemetry port (ADR-0012, ADR-0014). Never send personal or health data: only codes, counters and opaque ids.
/// The Firebase adapter (Crashlytics/Performance) goes behind this port once the Firebase projects have the apps
/// registered (PQ-088); Analytics only with consent (PQ-055).
public protocol Telemetry: Sendable {
    func track(event: String, parameters: [String: String])
    func record(error: any Error, context: String)
    /// Last `trace-id` sent to the back end (Crashlytics key `last_trace_id`, padroes-obrigatorios §2).
    func setLastTraceId(_ traceId: String)
    /// Random installation id of the crash reports; never an e-mail, the Cognito `sub` or a name. The app does not hold
    /// the back end's HMAC secret, so it does not tie the installation to the account.
    func setInstallationId(_ id: String)
}

extension Telemetry {
    public func setLastTraceId(_ traceId: String) {}
    public func setInstallationId(_ id: String) {}
}

public struct NoopTelemetry: Telemetry {
    public init() {}
    public func track(event: String, parameters: [String: String]) {}
    public func record(error: any Error, context: String) {}
}

/// Allowlist at the source (ADR-0014 §1): events in snake_case `domain.action`; parameters with a snake_case key and
/// a short value, without `@`, spaces or long digit runs (e-mail, phone, free text). Anything else is dropped.
public enum TelemetryRules {
    static var eventName: some RegexComponent { #/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/# }
    static var parameterKey: some RegexComponent { #/^[a-z][a-z0-9_]{0,39}$/# }
    static var parameterValue: some RegexComponent { #/^[A-Za-z0-9_.:\/*-]{1,64}$/# }
    static var longDigits: some RegexComponent { #/\d{6,}/# }
    static var traceId: some RegexComponent { #/^[0-9a-f]{32}$/# }
    static var uuid: some RegexComponent { #/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/# }

    public static func isValidEventName(_ name: String) -> Bool { name.wholeMatch(of: eventName) != nil }

    public static func sanitize(_ parameters: [String: String]) -> [String: String] {
        parameters.filter { key, value in
            key.wholeMatch(of: parameterKey) != nil && value.wholeMatch(of: parameterValue) != nil
                && value.firstMatch(of: longDigits) == nil
        }
    }

    public static func isTraceId(_ value: String) -> Bool { value.wholeMatch(of: traceId) != nil }
    public static func isUUID(_ value: String) -> Bool { value.wholeMatch(of: uuid) != nil }
}

/// Error without the original message (which may carry user data): only its type.
public struct RedactedError: Error, CustomStringConvertible, Sendable {
    public let type: String
    public init(_ original: any Error) { type = String(reflecting: Swift.type(of: original)) }
    public var description: String { type }
}

/// Applies `TelemetryRules` before any adapter.
public struct SanitizingTelemetry: Telemetry {
    private let delegate: any Telemetry
    public init(_ delegate: any Telemetry) { self.delegate = delegate }

    public func track(event: String, parameters: [String: String]) {
        guard TelemetryRules.isValidEventName(event) else { return }
        delegate.track(event: event, parameters: TelemetryRules.sanitize(parameters))
    }

    public func record(error: any Error, context: String) {
        delegate.record(error: RedactedError(error), context: TelemetryRules.isValidEventName(context) ? context : "unknown")
    }

    public func setLastTraceId(_ traceId: String) {
        if TelemetryRules.isTraceId(traceId) { delegate.setLastTraceId(traceId) }
    }

    public func setInstallationId(_ id: String) {
        if TelemetryRules.isUUID(id) { delegate.setInstallationId(id) }
    }
}
