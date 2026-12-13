import Foundation
import MFPContracts

public enum HTTPMethod: String, Sendable {
    case get = "GET", post = "POST", put = "PUT", patch = "PATCH", delete = "DELETE"
}

/// Queries são idempotentes por natureza; commands recebem `Idempotency-Key`.
public enum RequestKind: Sendable { case query, command }

public struct APIRequest: Sendable {
    public let method: HTTPMethod
    public let path: String
    public let queryItems: [URLQueryItem]
    public let body: Data?
    public let kind: RequestKind
    /// Chave por tentativa de ação do usuário: o chamador a reutiliza ao repetir o mesmo command.
    public let idempotencyKey: String?

    public init(method: HTTPMethod, path: String, queryItems: [URLQueryItem] = [], body: Data? = nil,
                kind: RequestKind, idempotencyKey: String? = nil) {
        self.method = method; self.path = path; self.queryItems = queryItems; self.body = body
        self.kind = kind; self.idempotencyKey = idempotencyKey
    }

    public static func query(_ path: String, queryItems: [URLQueryItem] = []) -> APIRequest {
        APIRequest(method: .get, path: path, queryItems: queryItems, kind: .query)
    }

    public static func command(_ path: String, body: Data?, idempotencyKey: String? = nil) -> APIRequest {
        APIRequest(method: .post, path: path, body: body, kind: .command, idempotencyKey: idempotencyKey)
    }
}

/// Erro tipado do cliente. `problem` carrega o corpo RFC 9457 decodificado.
public enum APIError: Error, Equatable, Sendable {
    case problem(ProblemDetails)
    case unexpectedStatus(Int)
    case decoding(String)
    case transport(String)
    case invalidURL
}

/// Abstração do transporte (URLSession em produção, stub em testes).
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

    public init(baseURL: URL, transport: any HTTPTransport = URLSession.shared,
                middlewares: [any RequestMiddleware] = []) {
        self.baseURL = baseURL
        self.transport = transport
        self.middlewares = middlewares
        self.decoder = JSONDecoder()
    }

    /// The same client with `extra` middlewares run after the current ones (a gateway that needs a header of its own).
    public func adding(_ extra: [any RequestMiddleware]) -> APIClient {
        APIClient(baseURL: baseURL, transport: transport, middlewares: middlewares + extra)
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
            urlRequest = await middleware.adapt(urlRequest, for: request)
        }

        let data: Data
        let response: HTTPURLResponse
        do { (data, response) = try await transport.send(urlRequest) }
        catch { throw APIError.transport(String(describing: error)) }

        guard (200..<300).contains(response.statusCode) else {
            let contentType = response.value(forHTTPHeaderField: "Content-Type") ?? ""
            if contentType.contains("application/problem+json"),
               let problem = try? decoder.decode(ProblemDetails.self, from: data) {
                throw APIError.problem(problem)
            }
            throw APIError.unexpectedStatus(response.statusCode)
        }
        return data
    }
}
