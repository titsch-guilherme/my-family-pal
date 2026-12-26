import Foundation
import Testing
import MFPContracts
import MFPNetworking
import MFPTesting

/// Answers `refusals` times with `refusal`, then accepts.
private final class ThrottledTransport: HTTPTransport, @unchecked Sendable {
    private let lock = NSLock()
    private var sent: [URLRequest] = []
    private let refusals: Int
    private let refusal: (status: Int, body: String, type: String)

    init(_ refusals: Int, status: Int = 429, body: String = #"{"message":"Too Many Requests"}"#, type: String = "application/json") {
        self.refusals = refusals; refusal = (status, body, type)
    }

    var requests: [URLRequest] { lock.withLock { sent } }

    func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
        let n = lock.withLock { sent.append(request); return sent.count }
        let a = n <= refusals ? refusal : (202, #"{"status":"accepted"}"#, "application/json")
        return (Data(a.1.utf8), HTTPURLResponse(url: request.url!, statusCode: a.0, httpVersion: nil, headerFields: ["Content-Type": a.2])!)
    }
}

private final class Waits: @unchecked Sendable {
    private let lock = NSLock()
    private var all: [Duration] = []
    var values: [Duration] { lock.withLock { all } }
    func add(_ d: Duration) { lock.withLock { all.append(d) } }
}

@Suite("DIV-2125 Comando recusado pelo gateway por excesso de pedidos") struct ThrottledCommandTests {
    private let waits = Waits()

    private func client(_ transport: any HTTPTransport) -> APIClient {
        APIClient(baseURL: URL(string: "https://dev.my-family-pal.com")!, transport: transport,
                  middlewares: .standard(session: FixedSession(token: "tok"), ids: SequentialIDGenerator()), wait: { [waits] in waits.add($0) })
    }

    private let command = APIRequest.command("/api/nutrition/v1/commands/CreateRecipe", body: Data(#"{"name":"Bolo"}"#.utf8))

    @Test("vai de novo com a mesma Idempotency-Key e o mesmo corpo até ser aceito, também no cliente com outros cabeçalhos")
    func goesAgain() async throws {
        let t = ThrottledTransport(3)
        _ = try await client(t).adding([]).sendRaw(command)
        #expect(t.requests.count == 4)
        let keys = Set(t.requests.map { $0.value(forHTTPHeaderField: "Idempotency-Key") })
        #expect(keys.count == 1 && keys.first??.isEmpty == false)
        #expect(Set(t.requests.map(\.httpBody)).count == 1)
    }

    @Test("desiste depois de mais três tentativas, em no máximo 3,5 s, com esperas de meia a uma vez o tempo de cada uma")
    func givesUp() async {
        let t = ThrottledTransport(.max)
        await #expect(throws: APIError.unexpectedStatus(429)) { _ = try await client(t).sendRaw(command) }
        #expect(t.requests.count == 4)
        let longest: [Duration] = [.milliseconds(500), .seconds(1), .seconds(2)]
        #expect(waits.values.count == 3 && zip(waits.values, longest).allSatisfy { $0 >= $1 / 2 && $0 <= $1 })
    }

    @Test("o 429 do serviço, com code, é uma resposta: não vai de novo")
    func serviceAnswer() async {
        let t = ThrottledTransport(1, body: #"{"type":"x","title":"Too many","status":429,"code":"too-many-attempts"}"#, type: "application/problem+json")
        await #expect(throws: APIError.problem(ProblemDetails(type: "x", title: "Too many", status: 429, code: "too-many-attempts"))) {
            _ = try await client(t).sendRaw(command)
        }
        #expect(t.requests.count == 1 && waits.values.isEmpty)
    }

    @Test("uma consulta não vai de novo por aqui")
    func queries() async {
        let t = ThrottledTransport(1)
        await #expect(throws: APIError.unexpectedStatus(429)) { _ = try await client(t).sendRaw(.query("/x")) }
        #expect(t.requests.count == 1)
    }

    @Test("outra falha de um comando não vai de novo: o serviço pode tê-lo recebido")
    func otherFailures() async {
        let t = ThrottledTransport(1, status: 503, body: "{}")
        await #expect(throws: APIError.unexpectedStatus(503)) { _ = try await client(t).sendRaw(command) }
        #expect(t.requests.count == 1)
    }

    @Test("quem desiste durante a espera não envia outra vez")
    func cancelled() async {
        let t = ThrottledTransport(1)
        let c = APIClient(baseURL: URL(string: "https://dev.my-family-pal.com")!, transport: t, wait: { _ in throw CancellationError() })
        await #expect(throws: APIError.self) { _ = try await c.sendRaw(command) }
        #expect(t.requests.count == 1)
    }
}
