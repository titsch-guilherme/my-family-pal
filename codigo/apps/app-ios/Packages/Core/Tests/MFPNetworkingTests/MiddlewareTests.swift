import Foundation
import Testing
import MFPAuth
import MFPContracts
import MFPNetworking
import MFPTesting

@Suite struct MiddlewareTests {
    private func client(_ transport: StubTransport, token: String? = "tok") -> APIClient {
        APIClient(baseURL: URL(string: "https://dev.my-family-pal.com")!, transport: transport,
                  middlewares: .standard(session: FixedSession(token: token), ids: SequentialIDGenerator()))
    }

    @Test func queryCarriesAuthCorrelationAndTraceparentButNoIdempotencyKey() async throws {
        let transport = StubTransport()
        _ = try await client(transport).sendRaw(.query("/api/family/v1/queries/ListFamilyMembers"))
        let request = try #require(transport.requests.first)
        #expect(request.value(forHTTPHeaderField: "Authorization") == "Bearer tok")
        #expect(request.value(forHTTPHeaderField: "X-Correlation-Id") == "00000000-0000-4000-8000-000000000001")
        let traceparent = try #require(request.value(forHTTPHeaderField: "traceparent"))
        #expect(traceparent.hasPrefix("00-") && traceparent.hasSuffix("-01"))
        #expect(traceparent.split(separator: "-").map(\.count) == [2, 32, 16, 2])
        #expect(request.value(forHTTPHeaderField: "Idempotency-Key") == nil)
        #expect(request.url?.path == "/api/family/v1/queries/ListFamilyMembers")
    }

    @Test func eachRequestReportsTheTraceIdItSent() async throws {
        let transport = StubTransport()
        let traces = TraceBox()
        let client = APIClient(baseURL: URL(string: "https://dev.my-family-pal.com")!, transport: transport,
                               middlewares: .standard(session: FixedSession(token: "tok"), ids: SequentialIDGenerator()) { traces.append($0) })
        _ = try await client.sendRaw(.query("/x"))
        let traceparent = try #require(transport.requests.first?.value(forHTTPHeaderField: "traceparent"))
        #expect(traces.values == [String(traceparent.split(separator: "-")[1])])
    }

    @Test func commandUsesProvidedIdempotencyKey() async throws {
        let transport = StubTransport()
        _ = try await client(transport).sendRaw(.command("/api/family/v1/commands/CreateInvite", body: Data("{}".utf8), idempotencyKey: "key-1"))
        #expect(transport.requests.first?.value(forHTTPHeaderField: "Idempotency-Key") == "key-1")
        #expect(transport.requests.first?.httpMethod == "POST")
    }

    @Test func noTokenMeansNoAuthorizationHeader() async throws {
        let transport = StubTransport()
        _ = try await client(transport, token: nil).sendRaw(.query("/x"))
        #expect(transport.requests.first?.value(forHTTPHeaderField: "Authorization") == nil)
    }

    @Test func problemJsonBecomesTypedError() async throws {
        let body = Data(#"{"type":"about:blank","title":"Forbidden","status":403,"code":"FAMILY_FORBIDDEN"}"#.utf8)
        let transport = StubTransport(status: 403, body: body, contentType: "application/problem+json")
        do {
            _ = try await client(transport).sendRaw(.query("/x"))
            Issue.record("deveria lançar")
        } catch let error as APIError {
            #expect(error == .problem(ProblemDetails(title: "Forbidden", status: 403, code: "FAMILY_FORBIDDEN")))
        }
    }
}

/// Coleta os trace-ids informados pelo middleware (last_trace_id, ADR-0012).
final class TraceBox: @unchecked Sendable {
    private let lock = NSLock()
    private var stored: [String] = []
    func append(_ value: String) { lock.withLock { stored.append(value) } }
    var values: [String] { lock.withLock { stored } }
}
