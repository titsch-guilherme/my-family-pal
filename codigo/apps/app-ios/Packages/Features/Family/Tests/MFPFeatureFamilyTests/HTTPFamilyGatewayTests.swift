import Foundation
import MFPNetworking
import MFPTesting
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

/// The 404 of who has no account yet also says which terms are in force (DIV-2765).
@Suite struct HTTPFamilyGatewayTermsTests {
    private struct NotRegistered: HTTPTransport {
        let extra: String
        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            (Data(#"{"type":"about:blank","title":"Not Found","status":404,"code":"account-not-registered"\#(extra)}"#.utf8),
             HTTPURLResponse(url: request.url!, statusCode: 404, httpVersion: nil, headerFields: ["Content-Type": "application/problem+json"])!)
        }
    }

    @Test("[RF-IDF-AUTH-011] C01 (DIV-2765) o 404 de quem ainda não tem conta traz a versão em vigor; de um serviço antigo, vale a do app",
          arguments: [(#","currentTermsVersion":"terms-0.4+privacy-0.2""#, "terms-0.4+privacy-0.2"), ("", currentTermsVersion)])
    func accountNotRegistered(extra: String, terms: String) async throws {
        let client = APIClient(baseURL: URL(string: "https://api.example.test")!, transport: NotRegistered(extra: extra))
        let reading = try await HTTPFamilyGateway(client: client).readContext()
        #expect(reading.context == nil && reading.termsInForce == terms)
    }
}

/// ADR-0078 (DEC-801): the reads after a command wait for the version it wrote.
@Suite struct HTTPFamilyGatewayVersionTests {
    /// A family service that has projected `projected` of the family f-1: older reads with `minVersion` get 409.
    private actor Service: HTTPTransport {
        var projected: Int
        let versioned: Bool
        private(set) var minVersions: [String?] = []
        private(set) var waits: [Duration] = []
        private(set) var contextMinVersions: [String?] = []
        var contextUser = "u-a"
        func signIn(_ user: String) { contextUser = user }
        init(projected: Int, versioned: Bool = true) { self.projected = projected; self.versioned = versioned }
        func wait(_ duration: Duration) { waits.append(duration) }
        func project(_ version: Int) { projected = version }
        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            let url = request.url!
            let minVersion = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first { $0.name == "minVersion" }?.value
            let ok = { (body: String) in (Data(body.utf8), HTTPURLResponse(url: url, statusCode: 200, httpVersion: nil, headerFields: ["Content-Type": "application/json"])!) }
            switch url.lastPathComponent {
            case "RenameFamily":
                return ok(versioned ? #"{"commandId":"c-1","status":"completed","aggregateId":"f-1","versions":[{"aggregateId":"f-1","version":7}]}"# : #"{"commandId":"c-1","status":"completed"}"#)
            case "AcceptInvite":
                return ok(#"{"commandId":"c-3","status":"completed","aggregateId":"f-1","result":{"familyId":"f-1"},"versions":[{"aggregateId":"f-1","version":7},{"aggregateId":"u-b","version":2}]}"#)
            case "DeleteUserAccount":
                return ok(#"{"commandId":"c-2","status":"completed","aggregateId":"u-a","versions":[{"aggregateId":"u-a","version":9}]}"#)
            case "GetMyContext":
                contextMinVersions.append(minVersion)
                return ok(#"{"userId":"\#(contextUser)","displayName":"Pessoa"}"#)
            case "GetFamily":
                minVersions.append(minVersion)
                if let minVersion, Int(minVersion)! > projected {
                    return (Data(#"{"type":"https://my-family-pal.com/errors/projection-behind","title":"Conflict","status":409,"code":"projection-behind"}"#.utf8),
                            HTTPURLResponse(url: url, statusCode: 409, httpVersion: nil, headerFields: ["Content-Type": "application/problem+json"])!)
                }
                return ok(#"{"familyId":"f-1","name":"Casa Silva","adminMemberIds":[],"activeMemberCount":1}"#)
            default:
                return (Data("{}".utf8), HTTPURLResponse(url: url, statusCode: 404, httpVersion: nil, headerFields: nil)!)
            }
        }
    }

    private func gateway(_ service: Service) -> HTTPFamilyGateway {
        HTTPFamilyGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: service,
                                            written: ReadYourWrites(wait: { duration in
                                                await service.wait(duration)
                                                // The projection reaches the version after the first wait.
                                                await service.project(7)
                                            })))
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: a família é lida com a versão que o renomear gravou, de novo depois de 1 s, e depois como antes")
    func waitsForTheVersion() async throws {
        let service = Service(projected: 6)
        let gateway = gateway(service)
        try await gateway.renameFamily("f-1", name: "Casa Silva")
        #expect(await gateway.versionedCommands() == 1)
        #expect(try await gateway.getFamily("f-1").name == "Casa Silva")
        #expect(await service.minVersions == ["7", "7"])
        #expect(await service.waits == [.seconds(1)])
        _ = try await gateway.getFamily("f-1")
        #expect(await service.minVersions.last == .some(nil))
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: nunca prende a tela: depois de 1, 2, 4 e 8 s lê sem minVersion")
    func neverHoldsTheScreen() async throws {
        let service = Service(projected: 0)
        let gateway = HTTPFamilyGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: service,
                                                          written: ReadYourWrites(wait: { await service.wait($0) })))
        try await gateway.renameFamily("f-1", name: "Casa Silva")
        #expect(try await gateway.getFamily("f-1").name == "Casa Silva")
        #expect(await service.minVersions == ["7", "7", "7", "7", "7", nil])
        #expect(await service.waits == [.seconds(1), .seconds(2), .seconds(4), .seconds(8)])
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: depois de excluir a conta, a próxima conta lê o próprio contexto sem a versão da conta excluída")
    func deletedAccountVersionDoesNotReachTheNextAccount() async throws {
        let service = Service(projected: 0)
        let gateway = gateway(service)
        _ = try await gateway.getMyContext()
        try await gateway.deleteUserAccount()
        await service.signIn("u-b")
        #expect(try await gateway.getMyContext()?.userId == "u-b")
        #expect(await service.contextMinVersions == [nil, nil])
        #expect(await service.waits.isEmpty)
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: depois de aceitar um convite, o contexto é lido com a versão da conta que o aceite gravou")
    func acceptInviteKnowsWhoThePersonIs() async throws {
        let service = Service(projected: 7)
        let gateway = gateway(service)
        await service.signIn("u-b")
        try await gateway.acceptInvite(token: "t", leaveCurrentFamily: false)
        _ = try await gateway.getMyContext()
        #expect(await service.contextMinVersions == ["2"])
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: serviço sem versões é lido como antes")
    func withoutVersions() async throws {
        let service = Service(projected: 0, versioned: false)
        let gateway = gateway(service)
        try await gateway.renameFamily("f-1", name: "Casa Silva")
        #expect(await gateway.versionedCommands() == 0)
        _ = try await gateway.getFamily("f-1")
        #expect(await service.minVersions == [nil])
    }

    /// The health service: keeps what was asked, and answers the command with the version it wrote.
    private actor Health: HTTPTransport {
        private(set) var requests: [URLRequest] = []
        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            requests.append(request)
            let body = request.url!.path.contains("/commands/")
                ? #"{"commandId":"c-1","status":"completed","aggregateId":"m-1","versions":[{"aggregateId":"trainingdefaults/m-1","version":3}]}"#
                : #"{"sets":4,"reps":10,"durationSeconds":45,"restSeconds":120,"updatedAt":"2026-12-24T12:00:00Z"}"#
            return (Data(body.utf8), HTTPURLResponse(url: request.url!, statusCode: 200, httpVersion: nil,
                                                    headerFields: ["Content-Type": "application/json"])!)
        }
    }

    @Test("[RF-SAU-TREINO-019] C01 os quatro valores vão como o SetTrainingDefaults v1 pede, e a leitura seguinte espera por eles")
    func trainingDefaults() async throws {
        let health = Health()
        let gateway = HTTPFamilyGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: health))
        let mine = TrainingDefaults(sets: 4, reps: 10, durationSeconds: 45, restSeconds: 120)
        try await gateway.setTrainingDefaults("f-1", memberId: "m-1", mine)
        #expect(try await gateway.getTrainingDefaults("f-1", memberId: "m-1") == mine)
        _ = try await gateway.getTrainingDefaults("f-1", memberId: "m-1")

        let requests = await health.requests
        #expect(requests.map { $0.url!.path } == ["/api/health/v1/commands/SetTrainingDefaults", "/api/health/v1/queries/GetTrainingDefaults",
                                                  "/api/health/v1/queries/GetTrainingDefaults"])
        let violations = ContractSchema.violations(of: try #require(requests[0].httpBody), against: try ContractSchema.load("health", "commands", "SetTrainingDefaults"))
        #expect(violations.isEmpty, "\(violations)")
        let reads = requests.dropFirst().map { r in
            (URLComponents(url: r.url!, resolvingAgainstBaseURL: false)?.queryItems ?? []).map { "\($0.name)=\($0.value ?? "")" }
        }
        #expect(reads == [["familyId=f-1", "memberId=m-1", "versions=trainingdefaults/m-1:3"], ["familyId=f-1", "memberId=m-1"]])
    }
}
