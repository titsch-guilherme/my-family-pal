import Foundation
import MFPNetworking
import Testing
@testable import MFPFeatureFoods

/// DIV-2135: a base-catalog food comes in English unless the call says the app's language (DEC-347).
@Suite struct Div2135AppLanguageTests {
    private final class RecordingTransport: HTTPTransport, @unchecked Sendable {
        private let lock = NSLock()
        private var _requests: [URLRequest] = []
        private let reply: String
        init(_ reply: String) { self.reply = reply }
        var last: URLRequest? { lock.withLock { _requests.last } }
        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            lock.withLock { _requests.append(request) }
            return (Data(reply.utf8), HTTPURLResponse(url: request.url!, statusCode: 200, httpVersion: nil, headerFields: ["Content-Type": "application/json"])!)
        }
    }

    private func gateway(_ transport: RecordingTransport, _ locale: String) -> HTTPFoodsGateway {
        HTTPFoodsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: transport), locale: locale)
    }

    @Test("[RF-ALI-MACRO-013] C01 os alimentos do dia a dia são pedidos no idioma do app (DIV-2135)", arguments: ["pt-BR", "en-US"])
    func dailyFoods(locale: String) async throws {
        let transport = RecordingTransport(#"{"targets":null}"#)
        _ = try await gateway(transport, locale).targets(familyId: "f-1", memberId: "m-1", includeHistory: false)
        let url = try #require(transport.last?.url)
        let sent = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first { $0.name == "locale" }?.value
        #expect(sent == locale)
    }

    @Test("[RF-ALI-DIARIO-006] C05 o alimento registrado no lugar do planejado guarda o nome no idioma do app (DIV-2135)", arguments: ["pt-BR", "en-US"])
    func plannedMeal(locale: String) async throws {
        let transport = RecordingTransport(#"{"result":{"entryIds":["e-1"]},"version":1}"#)
        _ = try await gateway(transport, locale).logPlannedMeal(familyId: "f-1", memberId: "m-1", date: DiaryDay(2026, 12, 21), meal: .breakfast, servings: nil,
                                                                replacement: .food(foodId: "base-1", measureId: "g", quantity: 100), ingredientAmounts: [])
        let sent = try #require(transport.last?.httpBody)
        let body = try #require(try JSONSerialization.jsonObject(with: sent) as? [String: Any])
        #expect(body["locale"] as? String == locale)
    }
}
