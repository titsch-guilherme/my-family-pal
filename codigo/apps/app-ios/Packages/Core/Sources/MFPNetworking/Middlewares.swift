import Foundation
import MFPAuth
import MFPCommon
import MFPContracts

/// Cada middleware ajusta o `URLRequest` já montado (cabeçalhos obrigatórios do ADR-0018).
public protocol RequestMiddleware: Sendable {
    func adapt(_ request: URLRequest, for api: APIRequest) async -> URLRequest
}

public struct AuthorizationMiddleware: RequestMiddleware {
    private let session: any SessionProvider
    public init(session: any SessionProvider) { self.session = session }

    public func adapt(_ request: URLRequest, for api: APIRequest) async -> URLRequest {
        guard let token = await session.accessToken() else { return request }
        var request = request
        request.setValue("Bearer \(token)", forHTTPHeaderField: ContractHeader.authorization)
        return request
    }
}

public struct CorrelationIdMiddleware: RequestMiddleware {
    private let ids: any IDGenerator
    public init(ids: any IDGenerator = SystemIDGenerator()) { self.ids = ids }

    public func adapt(_ request: URLRequest, for api: APIRequest) async -> URLRequest {
        var request = request
        request.setValue(ids.uuid(), forHTTPHeaderField: ContractHeader.correlationId)
        return request
    }
}

/// Recebe o `trace-id` de cada requisição enviada (telemetria: `last_trace_id`, ADR-0012).
public typealias TraceObserver = @Sendable (String) -> Void

/// W3C Trace Context: `00-<trace-id 32 hex>-<parent-id 16 hex>-01`.
public struct TraceparentMiddleware: RequestMiddleware {
    private let ids: any IDGenerator
    private let onTrace: TraceObserver
    public init(ids: any IDGenerator = SystemIDGenerator(), onTrace: @escaping TraceObserver = { _ in }) {
        self.ids = ids
        self.onTrace = onTrace
    }

    public func adapt(_ request: URLRequest, for api: APIRequest) async -> URLRequest {
        var request = request
        let traceId = ids.randomHex(byteCount: 16)
        request.setValue("00-\(traceId)-\(ids.randomHex(byteCount: 8))-01", forHTTPHeaderField: ContractHeader.traceparent)
        onTrace(traceId)
        return request
    }
}

/// Só commands. Usa a chave fornecida pelo chamador (reuso em retentativas) ou gera uma.
public struct IdempotencyKeyMiddleware: RequestMiddleware {
    private let ids: any IDGenerator
    public init(ids: any IDGenerator = SystemIDGenerator()) { self.ids = ids }

    public func adapt(_ request: URLRequest, for api: APIRequest) async -> URLRequest {
        guard api.kind == .command else { return request }
        var request = request
        request.setValue(api.idempotencyKey ?? ids.uuid(), forHTTPHeaderField: ContractHeader.idempotencyKey)
        return request
    }
}

extension Array where Element == any RequestMiddleware {
    /// Cadeia padrão do app.
    public static func standard(
        session: any SessionProvider,
        ids: any IDGenerator = SystemIDGenerator(),
        onTrace: @escaping TraceObserver = { _ in }
    ) -> [any RequestMiddleware] {
        [AuthorizationMiddleware(session: session), CorrelationIdMiddleware(ids: ids),
         TraceparentMiddleware(ids: ids, onTrace: onTrace), IdempotencyKeyMiddleware(ids: ids)]
    }
}
