import Foundation
import MFPContracts

public enum HTTPMethod: String, Sendable {
    case get = "GET", post = "POST", put = "PUT", patch = "PATCH", delete = "DELETE"
}

/// Queries are idempotent by nature; commands get an `Idempotency-Key`.
public enum RequestKind: Sendable { case query, command }

public struct APIRequest: Sendable {
    public let method: HTTPMethod
    public let path: String
    public let queryItems: [URLQueryItem]
    public let body: Data?
    public let kind: RequestKind
    /// Key per user action attempt: the caller reuses it when repeating the same command.
    public let idempotencyKey: String?

    public init(method: HTTPMethod, path: String, queryItems: [URLQueryItem] = [], body: Data? = nil,
                kind: RequestKind, idempotencyKey: String? = nil) {
        self.method = method; self.path = path; self.queryItems = queryItems; self.body = body
        self.kind = kind; self.idempotencyKey = idempotencyKey
    }

    public static func query(_ path: String, queryItems: [URLQueryItem] = []) -> APIRequest {
        APIRequest(method: .get, path: path, queryItems: queryItems, kind: .query)
    }

    /// A read whose question does not fit the address: POST, without an `Idempotency-Key` (ADR-0092).
    public static func queryByPost(_ path: String, body: Data) -> APIRequest {
        APIRequest(method: .post, path: path, body: body, kind: .query)
    }

    public static func command(_ path: String, body: Data?, idempotencyKey: String? = nil) -> APIRequest {
        APIRequest(method: .post, path: path, body: body, kind: .command, idempotencyKey: idempotencyKey)
    }
}

/// Typed client error. `problem` carries the decoded RFC 9457 body.
public enum APIError: Error, Equatable, Sendable {
    case problem(ProblemDetails)
    case unexpectedStatus(Int)
    case decoding(String)
    case transport(String)
    case invalidURL
}

/// Transport abstraction (URLSession in production, stub in tests).
public protocol HTTPTransport: Sendable {
    func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse)
}

extension URLSession: HTTPTransport {
    public func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
        let (data, response) = try await data(for: request)
        guard let http = response as? HTTPURLResponse else { throw URLError(.badServerResponse) }
        return (data, http)
    }
}

public struct APIClient: Sendable {
    private let baseURL: URL
    private let transport: any HTTPTransport
    private let middlewares: [any RequestMiddleware]
    private let decoder: JSONDecoder
    /// What the commands sent through this client wrote (ADR-0078). It belongs to the client, so every module the app
    /// builds with it waits for what the person wrote in another one (DIV-373).
    public let written: ReadYourWrites
    private let wait: @Sendable (Duration) async throws -> Void

    public init(baseURL: URL, transport: any HTTPTransport = URLSession.shared,
                middlewares: [any RequestMiddleware] = [], written: ReadYourWrites = ReadYourWrites(),
                wait: @escaping @Sendable (Duration) async throws -> Void = { try await Task.sleep(for: $0) }) {
        self.baseURL = baseURL
        self.transport = transport
        self.middlewares = middlewares
        self.decoder = JSONDecoder()
        self.written = written
        self.wait = wait
    }

    /// The same client with `extra` middlewares run after the current ones (a gateway that needs a header of its own).
    public func adding(_ extra: [any RequestMiddleware]) -> APIClient {
        APIClient(baseURL: baseURL, transport: transport, middlewares: middlewares + extra, written: written, wait: wait)
    }

    public func send<Response: Decodable & Sendable>(_ request: APIRequest, as type: Response.Type = Response.self) async throws -> Response {
        let data = try await sendRaw(request)
        do { return try decoder.decode(Response.self, from: data) }
        catch { throw APIError.decoding(String(describing: error)) }
    }

    public func sendRaw(_ request: APIRequest) async throws -> Data {
        guard var components = URLComponents(url: baseURL, resolvingAgainstBaseURL: false) else { throw APIError.invalidURL }
        components.path = request.path
        if !request.queryItems.isEmpty { components.queryItems = request.queryItems }
        guard let url = components.url else { throw APIError.invalidURL }

        var urlRequest = URLRequest(url: url)
        urlRequest.httpMethod = request.method.rawValue
        urlRequest.httpBody = request.body
        urlRequest.setValue("application/json", forHTTPHeaderField: "Accept")
        if request.body != nil { urlRequest.setValue("application/json", forHTTPHeaderField: "Content-Type") }
        for middleware in middlewares {
            urlRequest = try await middleware.adapt(urlRequest, for: request)
        }

        var (data, response) = try await answer(to: urlRequest)
        // The same request, a command's `Idempotency-Key` included: the service never saw the one the gateway refused.
        for longest in request.kind == .command ? Self.commandWaits : Self.queryWaits where Self.gatewayRefused(data, response) {
            do { try await wait(longest * Double.random(in: 0.5...1)) }
            catch { throw APIError.transport(String(describing: error)) }
            (data, response) = try await answer(to: urlRequest)
        }

        guard (200..<300).contains(response.statusCode) else {
            let contentType = response.value(forHTTPHeaderField: "Content-Type") ?? ""
            if contentType.contains("application/problem+json"),
               let problem = try? decoder.decode(ProblemDetails.self, from: data) {
                for middleware in middlewares { await middleware.refused(status: response.statusCode, problem: problem) }
                throw APIError.problem(problem)
            }
            throw APIError.unexpectedStatus(response.statusCode)
        }
        return data
    }

    private func answer(to request: URLRequest) async throws -> (Data, HTTPURLResponse) {
        do { return try await transport.send(request) }
        catch { throw APIError.transport(String(describing: error)) }
    }

    /// Longest wait before each new try of a command the gateway refused for too many requests (DIV-2125). The limit is of
    /// everybody together and frees up within a second or two; each wait is from half to the whole time, so that who was
    /// refused together does not come back together.
    static let commandWaits: [Duration] = [.milliseconds(500), .seconds(1), .seconds(2)]

    /// The same for a query, which the screen waits for still loading (PQ-2490, DIV-2492): the numbers of the Android app.
    static let queryWaits: [Duration] = [.seconds(1), .seconds(2)]

    /// The gateway's own 429 has no `code`; the ones of a service do (`too-many-attempts`), and are an answer, not a wait.
    private static func gatewayRefused(_ data: Data, _ response: HTTPURLResponse) -> Bool {
        struct Refusal: Decodable { let code: String? }
        return response.statusCode == 429 && (try? JSONDecoder().decode(Refusal.self, from: data))?.code == nil
    }
}
