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
            "/GetMyContext": #"{"userId":"u-1","displayName":"Marina","family":null,"removedFromFamilyName":"Silva","guardianOf":[]}"#,
            "/CreateFamily": reply(#"{"familyId":"f-9"}"#),
            "/AddDependent": reply(#"{"memberId":"m-9"}"#),
            "/CreateInvite": reply(#"{"inviteId":"i-9","memberId":"m-8","type":"adult","url":"https://dev.my-family-pal.com/invite/t","expiresAt":"2026-12-21T00:00:00Z","validityDays":7}"#),
        ])
    ))

    @Test("[RF-IDF-FAMILIA-001] C02 CreateFamily lê o id da família em result")
    func createFamily() async throws {
        #expect(try await gateway.createFamily(name: "Silva") == "f-9")
    }

    @Test("[RF-IDF-FAMILIA-006] C01 GetMyContext traz a família de que a pessoa foi removida")
    func removedFromFamily() async throws {
        #expect(try await gateway.getMyContext()?.removedFromFamilyName == "Silva")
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

    /// Answers the invite preview with each state in turn, and keeps the waits asked for instead of sleeping.
    private actor Previews: HTTPTransport {
        private var states: [String]
        private(set) var reads = 0
        private(set) var waits: [Duration] = []
        init(_ states: [String]) { self.states = states }
        func wait(_ duration: Duration) { waits.append(duration) }
        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            reads += 1
            return (Data(states.removeFirst().utf8), HTTPURLResponse(url: request.url!, statusCode: 200, httpVersion: nil,
                                                                    headerFields: ["Content-Type": "application/json"])!)
        }
    }

    private static let unavailable = #"{"state":"unavailable"}"#
    private static let valid = #"{"state":"valid","type":"join","familyName":"Silva","inviterFirstName":"Ana","invitedName":"Rui"}"#

    private func gateway(_ previews: Previews) -> HTTPFamilyGateway {
        HTTPFamilyGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: previews),
                          wait: { await previews.wait($0) })
    }

    @Test("[RF-IDF-CONVITE-009] C01 Convite aberto antes de ser projetado é lido de novo e volta válido")
    func previewBeforeProjection() async throws {
        let previews = Previews([Self.unavailable, Self.valid])
        #expect(try await gateway(previews).getInvitePreview("t") == .valid(type: .join, familyName: "Silva", inviterFirstName: "Ana", invitedName: "Rui"))
        #expect(await previews.reads == 2)
    }

    @Test("[RF-IDF-CONVITE-011] C01 Convite que continua indisponível é respondido como indisponível depois de 2 segundos")
    func previewStaysUnavailable() async throws {
        let previews = Previews([Self.unavailable, Self.unavailable, Self.unavailable])
        #expect(try await gateway(previews).getInvitePreview("t") == .unavailable)
        #expect(await previews.reads == 3)
        #expect(await previews.waits.reduce(.zero, +) == .seconds(2))
    }
}
