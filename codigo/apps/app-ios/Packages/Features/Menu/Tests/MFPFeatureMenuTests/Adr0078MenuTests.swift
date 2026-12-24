import Foundation
import MFPNetworking
import Testing
@testable import MFPFeatureMenu

/// ADR-0078 in the menu (DEC-900): GenerateWeeklyMenu answers the version of the week it wrote, and the read of the week
/// that follows sends it back in `versions` and reads again while the service answers 409 `projection-behind`. Without it
/// the screen kept the empty week after "Gerar" (journey of RF-ALI-ALIMENTO-019 against dev, 2026-12-24).
@Suite struct Adr0078MenuTests {
    /// The nutrition service while its projection is one read behind the week it just generated.
    actor MenuBehindTransport: HTTPTransport {
        private(set) var asked: [String: [String?]] = [:]
        var behind = 1
        var commandVersions = #"[{"aggregateId":"menu/2026-12-21","version":1}]"#

        func set(versions: String) { commandVersions = versions }

        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            let url = request.url!
            func answer(_ status: Int, _ body: String) -> (Data, HTTPURLResponse) {
                (Data(body.utf8), HTTPURLResponse(url: url, statusCode: status, httpVersion: nil,
                                                  headerFields: ["Content-Type": status == 200 ? "application/json" : "application/problem+json"])!)
            }
            let name = url.lastPathComponent
            if request.httpMethod == "POST" {
                return answer(200, #"{"commandId":"c-1","status":"completed","aggregateId":"m-1","versions":\#(commandVersions),"result":{"menuId":"m-1","warnings":[]}}"#)
            }
            let versions = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first { $0.name == "versions" }?.value
            asked[name, default: []].append(versions)
            if versions != nil, behind > 0 {
                behind -= 1
                return answer(409, #"{"type":"https://my-family-pal.com/errors/projection-behind","title":"Conflict","status":409,"code":"projection-behind"}"#)
            }
            switch name {
            case "GetWeeklyMenu": return answer(200, #"{"menu":null}"#)
            case "SearchRecipes": return answer(200, #"{"items":[],"nextCursor":null}"#)
            default: return answer(404, #"{"type":"about:blank","title":"Not found","status":404}"#)
            }
        }
    }

    private func gateway() -> (HTTPMenuGateway, MenuBehindTransport) {
        let transport = MenuBehindTransport()
        let client = APIClient(baseURL: URL(string: "https://api.example.test")!, transport: transport, written: ReadYourWrites(wait: { _ in }))
        return (HTTPMenuGateway(client: client), transport)
    }

    private let week = MenuDay(iso: "2026-12-21")!

    @Test("[RNF-CQRS-CONS-001] ADR-0078: a semana lida depois de Gerar leva a versão e repete enquanto a projeção está atrás")
    func weekAfterGenerate() async throws {
        let (gateway, service) = gateway()
        _ = try await gateway.generateMenu(familyId: "f-1", weekStart: week, replaceExisting: false, includeLateSnack: false)
        _ = try await gateway.weeklyMenu(familyId: "f-1", weekStart: week)
        #expect(await service.asked["GetWeeklyMenu"] == ["menu/2026-12-21:1", "menu/2026-12-21:1"])
        // Read once, it is forgotten: the next read goes out plainly.
        _ = try await gateway.weeklyMenu(familyId: "f-1", weekStart: week)
        #expect(await service.asked["GetWeeklyMenu"]?.last == .some(nil))
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: uma leitura só leva os tipos que lê")
    func onlyTheKindsItReads() async throws {
        let (gateway, service) = gateway()
        try await gateway.approveMenu(familyId: "f-1", menuId: "m-1")
        _ = try await gateway.listRecipes(familyId: "f-1")
        #expect(await service.asked["SearchRecipes"] == [nil])
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: a tabela de tipos é a dos contratos")
    func tableOfTheContracts() throws {
        var dir = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
        while !FileManager.default.fileExists(atPath: dir.appendingPathComponent("codigo/contratos/nutrition/read-scopes.json").path) { dir.deleteLastPathComponent() }
        let data = try Data(contentsOf: dir.appendingPathComponent("codigo/contratos/nutrition/read-scopes.json"))
        let queries = try #require((try JSONSerialization.jsonObject(with: data) as? [String: Any])?["queries"] as? [String: [String: Any]])
        #expect(queries.mapValues { $0["kinds"] as? [String] ?? [] } == NutritionReadScopes.table)
    }
}
