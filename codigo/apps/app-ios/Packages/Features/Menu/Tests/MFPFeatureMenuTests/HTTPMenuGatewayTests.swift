import Foundation
import MFPContracts
import MFPNetworking
import Testing
@testable import MFPFeatureMenu

/// What the app sends to servico-alimentacao, as the contracts of `codigo/contratos/nutrition` ask.
@Suite struct HTTPMenuGatewayTests {
    final class RecordingTransport: HTTPTransport, @unchecked Sendable {
        private let lock = NSLock()
        private var _bodies: [Data] = [], _urls: [URL] = []
        private let reply: String
        init(_ reply: String = #"{"result":{"menuId":"menu-1","warnings":[]},"version":1}"#) { self.reply = reply }
        var bodies: [Data] { lock.withLock { _bodies } }
        var urls: [URL] { lock.withLock { _urls } }
        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            lock.withLock { _bodies.append(request.httpBody ?? Data()); _urls.append(request.url!) }
            let response = HTTPURLResponse(url: request.url!, statusCode: 200, httpVersion: nil, headerFields: ["Content-Type": "application/json"])!
            return (Data(reply.utf8), response)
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

    @Test("[RF-ALI-ALIMENTO-019] O alimento trocado numa refeição entra no cardápio no idioma do app (DEC-1565, DIV-2135)", arguments: ["pt-BR", "en-US"])
    func changesAMealInTheAppLanguage(locale: String) async throws {
        let transport = RecordingTransport()
        let gateway = HTTPMenuGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: transport), locale: locale)
        try await gateway.updateMeal(familyId: "f-1", menuId: "menu-1", change: MealChange(Slot(MenuDay(2026, 12, 21), .breakfast), recipeId: "base-1"))
        let sent = try #require(transport.bodies.last)
        let body = try #require(try JSONSerialization.jsonObject(with: sent) as? [String: Any])
        #expect(body["locale"] as? String == locale)
    }

    @Test("[RF-ALI-ALIMENTO-019] O alimento do cardápio é lido no idioma do app (DIV-2135)", arguments: ["pt-BR", "en-US"])
    func readsTheFoodInTheAppLanguage(locale: String) async throws {
        let transport = RecordingTransport("{}")
        let gateway = HTTPMenuGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: transport), locale: locale)
        // Only what is asked matters here: the reply has no food.
        _ = try? await gateway.food(familyId: "f-1", foodId: "base-1")
        let url = try #require(transport.urls.last)
        #expect(URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first { $0.name == "locale" }?.value == locale)
    }
}
