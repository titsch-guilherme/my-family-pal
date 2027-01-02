import Foundation

/// Espelho Swift do núcleo de `codigo/contratos` (ADR-0018). Os tipos específicos
/// de cada command/query serão gerados dos JSON de contrato; por ora, à mão.

public enum ServiceSlug: String, Sendable {
    case family, nutrition, health
}

public enum ContractHeader {
    public static let authorization = "Authorization"
    public static let idempotencyKey = "Idempotency-Key"
    public static let correlationId = "X-Correlation-Id"
    public static let traceparent = "traceparent"
    /// Device IANA time zone (e.g. `America/Sao_Paulo`) on every call to the health service (DEC-120).
    public static let timeZone = "X-Time-Zone"
}

public enum ContractPath {
    public static func command(_ service: ServiceSlug, major: Int = 1, _ name: String) -> String {
        "/api/\(service.rawValue)/v\(major)/commands/\(name)"
    }
    public static func query(_ service: ServiceSlug, major: Int = 1, _ name: String) -> String {
        "/api/\(service.rawValue)/v\(major)/queries/\(name)"
    }
}

/// RFC 9457 (`application/problem+json`).
public struct ProblemDetails: Codable, Equatable, Sendable {
    public struct FieldError: Codable, Equatable, Sendable {
        public let pointer: String
        public let detail: String
        public init(pointer: String, detail: String) { self.pointer = pointer; self.detail = detail }
    }
    public let type: String
    public let title: String
    public let status: Int
    public let detail: String?
    public let instance: String?
    public let code: String?
    public let correlationId: String?
    /// W3C trace of the failed request: the code support asks for (padroes-obrigatorios §2).
    public let traceId: String?
    /// Only in the `404 account-not-registered` of GetMyContext: the version of the terms in force (RN-IDF-AUTH-011).
    public let currentTermsVersion: String?
    public let errors: [FieldError]?

    public init(type: String = "about:blank", title: String, status: Int, detail: String? = nil,
                instance: String? = nil, code: String? = nil, correlationId: String? = nil,
                traceId: String? = nil, currentTermsVersion: String? = nil, errors: [FieldError]? = nil) {
        self.type = type; self.title = title; self.status = status; self.detail = detail
        self.instance = instance; self.code = code; self.correlationId = correlationId
        self.traceId = traceId; self.currentTermsVersion = currentTermsVersion; self.errors = errors
    }
}

/// One aggregate a command changed and the version it reached (`CommandAccepted.versions`, ADR-0078).
public struct AggregateVersion: Codable, Equatable, Sendable {
    public let aggregateId: String
    public let version: Int
    public init(aggregateId: String, version: Int) { self.aggregateId = aggregateId; self.version = version }
}

public struct CommandAccepted: Codable, Equatable, Sendable {
    public let commandId: String
    public let status: String
    public let aggregateId: String?
    /// The aggregates the command changed, with their versions (ADR-0078); absent from a service that has not adopted it.
    public let versions: [AggregateVersion]?
    public init(commandId: String, status: String, aggregateId: String? = nil, versions: [AggregateVersion]? = nil) {
        self.commandId = commandId; self.status = status; self.aggregateId = aggregateId; self.versions = versions
    }
}
