import Foundation
import MFPContracts
import MFPNetworking
import MFPTesting
import Testing
@testable import MFPFeatureHome

/// ADR-0078, RN-APP-DADOS-008 (DIV-373): this module reads the members of the family, and waits for the version that a
/// command of Família wrote on the client the modules share.
@Suite struct Adr0078FamilyTests {
    @Test("[RNF-CQRS-CONS-001] ADR-0078: o Início conta quem acabou de entrar na família")
    func waitsForTheFamily() async throws {
        let (client, service) = await FamilyBehindTransport.client()
        #expect(try await HTTPHomeGateway(client: client).otherMembers(familyId: "f-1", memberId: "m-1") == 1)
        #expect(await service.asked == ["2", "2"])
    }

    @Test("[RF-INI-PASSOS-001] C01 logo depois de criar a família, o Início espera a conta que já tem a família")
    func waitsForTheAccount() async throws {
        let written = ReadYourWrites(wait: { _ in })
        await written.record([AggregateVersion(aggregateId: "u-1", version: 2)])
        let service = AccountBehind()
        let client = APIClient(baseURL: URL(string: "https://api.example.test")!, transport: service, written: written)
        let context = try await HTTPHomeGateway(client: client).myContext()
        #expect(context.familyId == "f-1" && context.isAdmin, "\"Adicionar membros\" is a step of the admin")
        #expect(await service.asked == [nil, "2", "2"])
    }

    /// The Família badge reads the same account when the member enters; if it catches up while the Home's first read
    /// travels, that answer without the family is already old (DIV-1999).
    @Test("[RF-INI-PASSOS-001] C01 o selo da Família alcança a conta antes, e o Início não fica com a resposta sem a família")
    func anotherReadCatchesUpFirst() async throws {
        let written = ReadYourWrites(wait: { _ in })
        await written.record([AggregateVersion(aggregateId: "u-1", version: 2)])
        let service = AccountBehind(whileFirstTravels: { _ = try? await written.read("u-1") { _ in } })
        let client = APIClient(baseURL: URL(string: "https://api.example.test")!, transport: service, written: written)
        let context = try await HTTPHomeGateway(client: client).myContext()
        #expect(context.familyId == "f-1" && context.isAdmin)
        #expect(await service.asked == [nil, nil])
    }

    @Test("[RF-INI-PASSOS-001] C01 sem escrita nesta sessão, uma leitura só")
    func readsOnce() async throws {
        let service = AccountBehind(behind: 0)
        let client = APIClient(baseURL: URL(string: "https://api.example.test")!, transport: service, written: ReadYourWrites(wait: { _ in }))
        #expect(try await HTTPHomeGateway(client: client).myContext().familyId == "f-1")
        #expect(await service.asked == [nil])
    }
}

/// GetMyContext while the projection is `behind` reads late: without `minVersion` it still has no family.
private actor AccountBehind: HTTPTransport {
    private(set) var asked: [String?] = []
    private var behind: Int
    /// Runs once the first read has its late answer, before that answer arrives; the projection has caught up by then.
    private var whileFirstTravels: (@Sendable () async -> Void)?
    init(behind: Int = 1) { self.behind = behind }
    init(whileFirstTravels: @escaping @Sendable () async -> Void) { behind = 1; self.whileFirstTravels = whileFirstTravels }

    func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
        let url = request.url!
        let minVersion = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first { $0.name == "minVersion" }?.value
        asked.append(minVersion)
        func answer(_ status: Int, _ body: String) -> (Data, HTTPURLResponse) {
            (Data(body.utf8), HTTPURLResponse(url: url, statusCode: status, httpVersion: nil,
                                              headerFields: ["Content-Type": status == 200 ? "application/json" : "application/problem+json"])!)
        }
        if behind > 0 {
            guard minVersion != nil else {
                if let catchUp = whileFirstTravels { whileFirstTravels = nil; behind = 0; await catchUp() }
                return answer(200, #"{"userId":"u-1","displayName":"Guilherme","family":null}"#)
            }
            behind -= 1
            return answer(409, #"{"type":"about:blank","title":"Conflict","status":409,"code":"projection-behind"}"#)
        }
        return answer(200, #"{"userId":"u-1","displayName":"Guilherme","family":{"familyId":"f-1","name":"Silva","memberId":"m-1","kind":"adult","role":"admin"}}"#)
    }
}
