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
    public let errors: [FieldError]?

    public init(type: String = "about:blank", title: String, status: Int, detail: String? = nil,
                instance: String? = nil, code: String? = nil, correlationId: String? = nil,
                errors: [FieldError]? = nil) {
        self.type = type; self.title = title; self.status = status; self.detail = detail
        self.instance = instance; self.code = code; self.correlationId = correlationId; self.errors = errors
    }
}

public struct CommandAccepted: Codable, Equatable, Sendable {
    public let commandId: String
    public let status: String
    public let aggregateId: String?
    public init(commandId: String, status: String, aggregateId: String? = nil) {
        self.commandId = commandId; self.status = status; self.aggregateId = aggregateId
    }
}

// MARK: - family / queries / ListFamilyMembers

public struct FamilyMemberDTO: Codable, Equatable, Sendable {
    public let memberId: String
    public let displayName: String
    /// `admin` | `adult` | `dependent`
    public let role: String
    public init(memberId: String, displayName: String, role: String) {
        self.memberId = memberId; self.displayName = displayName; self.role = role
    }
}

public struct ListFamilyMembersResponse: Codable, Equatable, Sendable {
    public let members: [FamilyMemberDTO]
    public init(members: [FamilyMemberDTO]) { self.members = members }
}

public enum FamilyContracts {
    public static let listFamilyMembersPath = ContractPath.query(.family, "ListFamilyMembers")
}
