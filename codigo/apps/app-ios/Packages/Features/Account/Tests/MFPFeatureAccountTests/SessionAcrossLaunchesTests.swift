import Foundation
import MFPAuth
import MFPNavigation
import MFPNetworking
import MFPTesting
import Testing
@testable import MFPFeatureAccount
import MFPFeatureAccountFakes

/// Integração da abertura do app com o provedor de sessão real (RF-IDF-AUTH-006, camada mockada): `CognitoSessionProvider`
/// e `HTTPTokenEndpoint` de verdade, com o `/oauth2/token` do Cognito simulado num `URLProtocol` e os tokens num cofre em
/// memória que sobrevive à "nova abertura" (outro provedor lendo o mesmo cofre, como o Keychain entre aberturas).
@MainActor @Suite struct SessionAcrossLaunchesTests {
    @Test("[RF-IDF-AUTH-006] C01 reabrir o app com sessão válida: o token vencido é renovado pelo /oauth2/token e o app vai ao início sem a introdução")
    func reopenWithValidSession() async {
        let cognito = StubCognito(status: 200, body: #"{"access_token":"\#(jwt(#"{"sub":"s-1","mfp:uid":"u-1","exp":4102444800}"#))","expires_in":3600}"#)
        let vault = Vault(Tokens(accessToken: jwt(#"{"sub":"s-1","mfp:uid":"u-1","exp":1}"#), idToken: nil, refreshToken: "r-1",
                                 expiresAt: Date(timeIntervalSince1970: 1)))
        let launch = cognito.provider(vault)
        #expect(await launch.accessToken() != nil)
        #expect(cognito.requests == ["grant_type=refresh_token&refresh_token=r-1"])
        #expect(vault.value?.refreshToken == "r-1")
        // Nova abertura: outro provedor lê o mesmo cofre.
        let route = await AppLaunch.route(cognito.provider(vault))
        #expect(route == .accountStart)
        let start = AccountStartModel(useCases: AccountUseCases(gateway: FakeAccountGateway(context: FakeAccountGateway.seeded)))
        await start.start()
        #expect(start.next == .home)
    }

    @Test("[RF-IDF-AUTH-006] C02 sessão expirada ou revogada: o /oauth2/token recusa a renovação, o cofre é limpo e o app abre na introdução")
    func revokedSessionShowsTheIntro() async {
        let cognito = StubCognito(status: 400, body: #"{"error":"invalid_grant"}"#)
        let vault = Vault(Tokens(accessToken: jwt(#"{"sub":"s-1","mfp:uid":"u-1","exp":1}"#), idToken: nil, refreshToken: "r-revogado",
                                 expiresAt: Date(timeIntervalSince1970: 1)))
        #expect(await cognito.provider(vault).accessToken() == nil)
        #expect(vault.value == nil)
        #expect(await AppLaunch.route(cognito.provider(vault)) == .intro)
    }

    @Test("[RF-IDF-AUTH-006] C01 uma falha passageira do /oauth2/token na renovação não é recusa: a sessão continua e o app não é avisado de um fim",
          arguments: [(429, ""), (500, ""), (503, "<html></html>"), (200, "<html></html>")])
    func passingFailureKeepsTheSession(status: Int, body: String) async {
        let cognito = StubCognito(status: status, body: body)
        let vault = Vault(Tokens(accessToken: jwt(#"{"sub":"s-1","mfp:uid":"u-1","exp":1}"#), idToken: nil, refreshToken: "r-1",
                                 expiresAt: Date(timeIntervalSince1970: 1)))
        let ended = Vault(nil)
        let session = AppSession(inner: cognito.provider(vault), onEnd: { ended.save(vault.value ?? Tokens(accessToken: "", idToken: nil, refreshToken: nil, expiresAt: .now)) },
                                 onBlocked: { Issue.record("a failure that passes is not a block") })
        #expect(await session.accessToken() == nil)
        #expect(vault.value?.refreshToken == "r-1")
        #expect(await session.currentSession()?.userId == "u-1")
        #expect(ended.value == nil)
    }

    @Test("[RF-IDF-AUTH-006] C01 (DIV-2778) reabrir o app com a renovação falhando: nenhum pedido sai sem token, e o app abre com o que está guardado",
          arguments: [(429, ""), (400, #"{"error":"invalid_request","error_description":"PreTokenGeneration failed with error db down."}"#)])
    func reopenWhileTheRenewalFails(status: Int, body: String) async {
        let vault = Vault(Tokens(accessToken: jwt(#"{"sub":"s-1","mfp:uid":"u-1","exp":1}"#), idToken: nil, refreshToken: "r-1",
                                 expiresAt: Date(timeIntervalSince1970: 1)))
        // What the service answers to a request without a token.
        let service = StubTransport(status: 401, body: Data(#"{"message":"Unauthorized"}"#.utf8))
        let session = StubCognito(status: status, body: body).provider(vault)
        let client = APIClient(baseURL: URL(string: "https://dev.example.test")!, transport: service, middlewares: .standard(session: session))
        let saved = SavedProfile(memberId: { "m-1" }, hasFamily: { true }, remember: { _ in }, forget: {})
        #expect(await AppLaunch.route(session) == .accountStart)
        let start = AccountStartModel(useCases: AccountUseCases(gateway: HTTPAccountGateway(client: client)), saved: saved)
        await start.start()
        #expect(start.next == .home)
        #expect(!start.failed)
        #expect(service.requests.isEmpty)
        #expect(vault.value?.refreshToken == "r-1")
    }
}

private func jwt(_ claims: String) -> String {
    let payload = Data(claims.utf8).base64EncodedString().replacingOccurrences(of: "=", with: "")
        .replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_")
    return "e30.\(payload).sig"
}

private final class Vault: TokenStore, @unchecked Sendable {
    var value: Tokens?
    init(_ value: Tokens?) { self.value = value }
    func load() -> Tokens? { value }
    func save(_ tokens: Tokens?) { value = tokens }
}

private struct NoBrowser: WebAuthenticator {
    func authenticate(url: URL, callbackScheme: String) async throws -> URL? { nil }
}

/// Cognito simulado: cada instância tem o próprio host, para os testes rodarem em paralelo.
private final class StubCognito: @unchecked Sendable {
    let host = "auth-\(UUID().uuidString.lowercased()).example.test"
    init(status: Int, body: String) { StubProtocol.set(host, status: status, body: body) }
    var requests: [String] { StubProtocol.requests(host).map { $0.split(separator: "&").filter { !$0.hasPrefix("client_id=") }.sorted().joined(separator: "&") } }

    func provider(_ vault: Vault) -> CognitoSessionProvider {
        let config = CognitoConfig(domain: URL(string: "https://\(host)")!, clientId: "client-1", redirectURI: "com.myfamilypal.app.dev:/oauth2redirect")
        let configuration = URLSessionConfiguration.ephemeral
        configuration.protocolClasses = [StubProtocol.self]
        return CognitoSessionProvider(config: config, endpoint: HTTPTokenEndpoint(config: config, session: URLSession(configuration: configuration)),
                                      store: vault, authenticator: NoBrowser())
    }
}

private final class StubProtocol: URLProtocol, @unchecked Sendable {
    private static let lock = NSLock()
    nonisolated(unsafe) private static var replies: [String: (Int, String)] = [:]
    nonisolated(unsafe) private static var bodies: [String: [String]] = [:]

    static func set(_ host: String, status: Int, body: String) { lock.withLock { replies[host] = (status, body) } }
    static func requests(_ host: String) -> [String] { lock.withLock { bodies[host] ?? [] } }

    override class func canInit(with request: URLRequest) -> Bool { true }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }

    override func startLoading() {
        let host = request.url?.host ?? ""
        var body = request.httpBody
        if body == nil, let stream = request.httpBodyStream {
            stream.open()
            var data = Data()
            var buffer = [UInt8](repeating: 0, count: 4096)
            while stream.hasBytesAvailable { let n = stream.read(&buffer, maxLength: buffer.count); if n <= 0 { break }; data.append(buffer, count: n) }
            stream.close()
            body = data
        }
        let reply = Self.lock.withLock { () -> (Int, String) in
            Self.bodies[host, default: []].append(String(decoding: body ?? Data(), as: UTF8.self))
            return Self.replies[host] ?? (404, "")
        }
        let response = HTTPURLResponse(url: request.url!, statusCode: reply.0, httpVersion: "HTTP/1.1", headerFields: ["Content-Type": "application/json"])!
        client?.urlProtocol(self, didReceive: response, cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: Data(reply.1.utf8))
        client?.urlProtocolDidFinishLoading(self)
    }

    override func stopLoading() {}
}
