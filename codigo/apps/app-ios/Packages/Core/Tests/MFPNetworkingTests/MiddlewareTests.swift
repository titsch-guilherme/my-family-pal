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

    /// The session is on and its token could not be renewed.
    private struct Unrenewed: SessionProvider {
        func accessToken() async -> String? { nil }
        func currentSession() async -> Session? { Session(userId: "u-1") }
        func signOut() async {}
    }

    @Test("[RF-IDF-AUTH-006] (DIV-2778) with the session on and no token, the request does not go, and fails as the network does")
    func noTokenWithTheSessionOnSendsNothing() async throws {
        let transport = StubTransport()
        let client = APIClient(baseURL: URL(string: "https://dev.my-family-pal.com")!, transport: transport,
                               middlewares: .standard(session: Unrenewed(), ids: SequentialIDGenerator()))
        for request in [APIRequest.query(FamilyContracts.getMyContextPath), .command(FamilyContracts.createFamily, body: Data("{}".utf8))] {
            let error = await #expect(throws: APIError.self) { _ = try await client.sendRaw(request) }
            guard case .transport = error else { Issue.record("\(String(describing: error)) is not a failure of the network"); continue }
        }
        #expect(transport.requests.isEmpty)
        // The invite is read also by who has no session: it goes, without the token.
        _ = try await client.sendRaw(.query(FamilyContracts.getInvitePreviewPath))
        #expect(transport.requests.count == 1)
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

    @Test("B3 health calls carry the device time zone in X-Time-Zone (DEC-120)")
    func healthCallsCarryTimeZone() async throws {
        let transport = StubTransport()
        let client = APIClient(baseURL: URL(string: "https://dev.my-family-pal.com")!, transport: transport,
                               middlewares: [TimeZoneMiddleware(timeZone: { TimeZone(identifier: "America/Sao_Paulo")! })])
        _ = try await client.sendRaw(.query(ContractPath.query(.health, "ListGoals")))
        _ = try await client.sendRaw(.command(ContractPath.command(.health, "RecordProgress"), body: Data("{}".utf8)))
        _ = try await client.sendRaw(.query(ContractPath.query(.family, "GetMyContext")))
        // DEC-333: the nutrition service computes "today" of the diary and the menu in the device time zone too.
        _ = try await client.sendRaw(.command(ContractPath.command(.nutrition, "LogFood"), body: Data("{}".utf8)))
        let headers = transport.requests.map { $0.value(forHTTPHeaderField: "X-Time-Zone") }
        #expect(headers == ["America/Sao_Paulo", "America/Sao_Paulo", nil, "America/Sao_Paulo"])
    }

    @Test("B3 the standard chain sends the current IANA time zone to the health service")
    func standardChainSendsCurrentTimeZone() async throws {
        let transport = StubTransport()
        _ = try await client(transport).sendRaw(.query(ContractPath.query(.health, "GetWorkoutPlan")))
        #expect(transport.requests.first?.value(forHTTPHeaderField: "X-Time-Zone") == TimeZone.current.identifier)
    }

    @Test("adding a middleware keeps the existing chain and runs the new one after it")
    func addingKeepsChain() async throws {
        let transport = StubTransport()
        let base = APIClient(baseURL: URL(string: "https://dev.my-family-pal.com")!, transport: transport,
                             middlewares: [AuthorizationMiddleware(session: FixedSession(token: "tok"))])
        _ = try await base.adding([TimeZoneMiddleware(timeZone: { TimeZone(identifier: "Asia/Tokyo")! })])
            .sendRaw(.query(ContractPath.query(.health, "ListGoals")))
        let request = try #require(transport.requests.first)
        #expect(request.value(forHTTPHeaderField: "Authorization") == "Bearer tok")
        #expect(request.value(forHTTPHeaderField: "X-Time-Zone") == "Asia/Tokyo")
    }
}

/// Coleta os trace-ids informados pelo middleware (last_trace_id, ADR-0012).
final class TraceBox: @unchecked Sendable {
    private let lock = NSLock()
    private var stored: [String] = []
    func append(_ value: String) { lock.withLock { stored.append(value) } }
    var values: [String] { lock.withLock { stored } }
}
