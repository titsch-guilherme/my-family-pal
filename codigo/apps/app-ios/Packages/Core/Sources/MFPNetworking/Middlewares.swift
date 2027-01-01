import Foundation
import MFPAuth
import MFPCommon
import MFPContracts

/// Cada middleware ajusta o `URLRequest` já montado (cabeçalhos obrigatórios do ADR-0018).
public protocol RequestMiddleware: Sendable {
    /// Throws when the request cannot go: nothing is sent.
    func adapt(_ request: URLRequest, for api: APIRequest) async throws -> URLRequest
    /// The service refused the request; called before the caller gets the error.
    func refused(status: Int, problem: ProblemDetails) async
}

extension RequestMiddleware {
    public func refused(status: Int, problem: ProblemDetails) async {}
}

public struct AuthorizationMiddleware: RequestMiddleware {
    private let session: any SessionProvider
    public init(session: any SessionProvider) { self.session = session }

    /// With the session on and its token not renewed now (no connection, or Cognito unable to answer), the request does not
    /// go: the service would answer 401, and the screen would take it for a session that is over. It fails as any other
    /// failure of the network (DIV-2778).
    public func adapt(_ request: URLRequest, for api: APIRequest) async throws -> URLRequest {
        guard let token = await session.accessToken() else {
            if !FamilyContracts.publicPaths.contains(api.path), await session.currentSession() != nil {
                throw APIError.transport("The token of the session could not be renewed")
            }
            return request
        }
        var request = request
        request.setValue("Bearer \(token)", forHTTPHeaderField: ContractHeader.authorization)
        return request
    }

    /// RN-IDF-AUTH-013: the blocked account (or family) is the only refusal that ends the session as blocked, from any
    /// service and any screen. Its own task: the screen that asked may close, and cancel, before the session ends.
    public func refused(status: Int, problem: ProblemDetails) async {
        guard status == 403, problem.code == "account-blocked" else { return }
        await Task { [session] in await session.block() }.value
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

/// Receives the `trace-id` of every request sent (telemetry: `last_trace_id`, ADR-0012).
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

/// DEC-120: every call to the health service (`/api/health/...`) carries the device's IANA time zone, so the service
/// computes "today", the weekday and the local time of a plan day in the member's zone. DEC-333: the nutrition service
/// (`/api/nutrition/...`) too, for "today" of the diary and the menu. Other services don't get it.
public struct TimeZoneMiddleware: RequestMiddleware {
    public static let healthPathPrefix = "/api/\(ServiceSlug.health.rawValue)/"
    public static let nutritionPathPrefix = "/api/\(ServiceSlug.nutrition.rawValue)/"
    private let timeZone: @Sendable () -> TimeZone
    public init(timeZone: @escaping @Sendable () -> TimeZone = { TimeZone.current }) { self.timeZone = timeZone }

    public func adapt(_ request: URLRequest, for api: APIRequest) async -> URLRequest {
        guard api.path.hasPrefix(Self.healthPathPrefix) || api.path.hasPrefix(Self.nutritionPathPrefix) else { return request }
        var request = request
        request.setValue(timeZone().identifier, forHTTPHeaderField: ContractHeader.timeZone)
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
         TraceparentMiddleware(ids: ids, onTrace: onTrace), IdempotencyKeyMiddleware(ids: ids), TimeZoneMiddleware()]
    }
}
