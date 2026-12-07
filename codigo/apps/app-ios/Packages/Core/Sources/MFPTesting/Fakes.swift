import Foundation
import MFPAuth
import MFPCommon
import MFPNetworking

/// Transporte que devolve respostas pré-definidas e registra os pedidos recebidos.
public final class StubTransport: HTTPTransport, @unchecked Sendable {
    private let lock = NSLock()
    private var _requests: [URLRequest] = []
    private let status: Int
    private let body: Data
    private let contentType: String

    public init(status: Int = 200, body: Data = Data("{}".utf8), contentType: String = "application/json") {
        self.status = status; self.body = body; self.contentType = contentType
    }

    public var requests: [URLRequest] { lock.withLock { _requests } }

    public func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
        lock.withLock { _requests.append(request) }
        let response = HTTPURLResponse(url: request.url!, statusCode: status, httpVersion: nil,
                                       headerFields: ["Content-Type": contentType])!
        return (body, response)
    }
}

public struct FixedSession: SessionProvider {
    private let token: String?
    public init(token: String?) { self.token = token }
    public func accessToken() async -> String? { token }
    public func signOut() async {}
}

/// IDs previsíveis para asserções.
public struct SequentialIDGenerator: IDGenerator {
    public init() {}
    public func uuid() -> String { "00000000-0000-4000-8000-000000000001" }
    public func randomHex(byteCount: Int) -> String { String(repeating: "ab", count: byteCount) }
}

public struct FixedClock: MFPClock {
    public let now: Date
    public init(now: Date = Date(timeIntervalSince1970: 0)) { self.now = now }
}
