import Foundation
import MFPNetworking
import Testing

/// A read the gateway refused with 429 is asked again after 1 and 2 s, as on the web (PR 463); a command is not.
@Suite struct ThrottledReadTests {
    private actor Service: HTTPTransport {
        private var statuses: [Int]
        private(set) var asked = 0
        init(_ statuses: [Int]) { self.statuses = statuses }
        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            asked += 1
            let status = statuses.isEmpty ? 200 : statuses.removeFirst()
            return (Data("{}".utf8), HTTPURLResponse(url: request.url!, statusCode: status, httpVersion: nil, headerFields: ["Content-Type": "application/json"])!)
        }
    }
    private actor Waits {
        private(set) var all: [Duration] = []
        func add(_ duration: Duration) { all.append(duration) }
    }

    private func client(_ service: Service, _ waits: Waits) -> APIClient {
        APIClient(baseURL: URL(string: "https://api.example.test")!, transport: service, wait: { await waits.add($0) })
    }

    @Test("uma leitura recusada por excesso de pedidos é refeita sozinha")
    func readIsAskedAgain() async throws {
        let service = Service([429, 429]), waits = Waits()
        _ = try await client(service, waits).sendRaw(.query("/x"))
        #expect(await service.asked == 3)
        #expect(await waits.all == [.seconds(1), .seconds(2)])
    }

    @Test("depois da terceira recusa, a tela recebe a falha")
    func givesUp() async throws {
        let service = Service([429, 429, 429]), waits = Waits()
        await #expect(throws: APIError.unexpectedStatus(429)) { try await client(service, waits).sendRaw(.query("/x")) }
        #expect(await service.asked == 3)
    }

    @Test("um comando recusado e as outras falhas não são refeitos")
    func nothingElseIsAskedAgain() async throws {
        let command = Service([429]), read = Service([500]), waits = Waits()
        await #expect(throws: APIError.unexpectedStatus(429)) { try await client(command, waits).sendRaw(.command("/x", body: nil)) }
        await #expect(throws: APIError.unexpectedStatus(500)) { try await client(read, waits).sendRaw(.query("/x")) }
        #expect(await [command.asked, read.asked] == [1, 1])
        #expect(await waits.all.isEmpty)
    }
}
