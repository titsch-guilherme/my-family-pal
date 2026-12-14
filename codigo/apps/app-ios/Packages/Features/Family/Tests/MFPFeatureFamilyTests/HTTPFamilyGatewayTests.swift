import Foundation
import MFPNetworking
import Testing
@testable import MFPFeatureFamily

/// The HTTP adapter reads command replies the way the service sends them: the service-kit envelope
/// `{ commandId, status, aggregateId, result }`, with the command output in `result`. The E2E of journey 01 found the
/// adapter decoding the output at the top level (PR 106); these keep it from coming back.
@Suite struct HTTPFamilyGatewayTests {
    final class RoutedTransport: HTTPTransport, @unchecked Sendable {
        private let routes: [String: String]
        init(_ routes: [String: String]) { self.routes = routes }
        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            let path = request.url!.path
            let body = routes.first { path.hasSuffix($0.key) }?.value
            let response = HTTPURLResponse(url: request.url!, statusCode: body == nil ? 404 : 200, httpVersion: nil,
                                           headerFields: ["Content-Type": "application/json"])!
            return (Data((body ?? "{}").utf8), response)
        }
    }

    private static func reply(_ result: String) -> String {
        #"{"commandId":"c-1","status":"accepted","aggregateId":"agg-1","result":"# + result + "}"
    }

    private let gateway = HTTPFamilyGateway(client: APIClient(
        baseURL: URL(string: "https://api.example.test")!,
        transport: RoutedTransport([
            "/CreateFamily": reply(#"{"familyId":"f-9"}"#),
            "/AddDependent": reply(#"{"memberId":"m-9"}"#),
            "/CreateInvite": reply(#"{"inviteId":"i-9","memberId":"m-8","type":"adult","url":"https://dev.my-family-pal.com/invite/t","expiresAt":"2026-12-21T00:00:00Z","validityDays":7}"#),
        ])
    ))

    @Test("[RF-IDF-FAMILIA-001] C01 CreateFamily lê o id da família em result")
    func createFamily() async throws {
        #expect(try await gateway.createFamily(name: "Silva") == "f-9")
    }

    @Test("[RF-IDF-MEMBRO-001] C01 AddDependent lê o id do membro em result")
    func addDependent() async throws {
        #expect(try await gateway.addDependent("f-1", displayName: "Theo") == "m-9")
    }

    @Test("[RF-IDF-CONVITE-001] C01 CreateInvite lê o link em result")
    func createInvite() async throws {
        let link = try await gateway.createInvite("f-1", invitedName: "Marina")
        #expect(link.inviteId == "i-9")
        #expect(link.url.absoluteString == "https://dev.my-family-pal.com/invite/t")
    }
}
