import Foundation
import MFPContracts
import MFPNetworking
import Testing
@testable import MFPFeatureMenu

/// What the app sends to servico-alimentacao, as the contracts of `codigo/contratos/nutrition` ask.
@Suite struct HTTPMenuGatewayTests {
    final class RecordingTransport: HTTPTransport, @unchecked Sendable {
        private let lock = NSLock()
        private var _bodies: [Data] = []
        var bodies: [Data] { lock.withLock { _bodies } }
        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            lock.withLock { _bodies.append(request.httpBody ?? Data()) }
            let response = HTTPURLResponse(url: request.url!, statusCode: 200, httpVersion: nil, headerFields: ["Content-Type": "application/json"])!
            return (Data(#"{"result":{"menuId":"menu-1","warnings":[]},"version":1}"#.utf8), response)
        }
    }

    @Test("[RF-ALI-ALIMENTO-019] O cardápio é gerado com o idioma do app (DEC-1565)", arguments: ["pt-BR", "en-US"])
    func generatesInTheAppLanguage(locale: String) async throws {
        let transport = RecordingTransport()
        let gateway = HTTPMenuGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: transport), locale: locale)
        _ = try await gateway.generateMenu(familyId: "f-1", weekStart: MenuDay(2026, 12, 21), replaceExisting: false, includeLateSnack: false, choices: nil)
        let sent = try #require(transport.bodies.last)
        let body = try #require(try JSONSerialization.jsonObject(with: sent) as? [String: Any])
        #expect(body["locale"] as? String == locale)
    }
}
