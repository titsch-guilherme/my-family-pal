import Foundation

/// Porta de telemetria (ADR-0012, ADR-0014). Nunca enviar dados pessoais ou de saúde: só códigos, contadores e
/// identificadores opacos. O adaptador Firebase (Crashlytics/Performance) entra atrás desta porta quando os projetos
/// Firebase tiverem os apps registrados (PQ-088); Analytics só com consentimento (PQ-055).
public protocol Telemetry: Sendable {
    func track(event: String, parameters: [String: String])
    func record(error: any Error, context: String)
    /// Último `trace-id` enviado ao back-end (chave `last_trace_id` do Crashlytics, padroes-obrigatorios §2).
    func setLastTraceId(_ traceId: String)
    /// Id aleatório da instalação para o relatório de falhas; nunca e-mail, `sub` do Cognito ou nome. O app não tem o
    /// segredo do HMAC do back-end, então não liga a instalação à conta.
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

/// Allowlist na origem (ADR-0014 §1): eventos `dominio.acao` em snake_case; parâmetros com chave snake_case e valor
/// curto, sem `@`, espaços ou sequências longas de dígitos (e-mail, telefone, texto livre). O resto é descartado.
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

/// Erro sem a mensagem original (que pode ter dados do usuário): só o tipo.
public struct RedactedError: Error, CustomStringConvertible, Sendable {
    public let type: String
    public init(_ original: any Error) { type = String(reflecting: Swift.type(of: original)) }
    public var description: String { type }
}

/// Aplica `TelemetryRules` antes de qualquer adaptador.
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
