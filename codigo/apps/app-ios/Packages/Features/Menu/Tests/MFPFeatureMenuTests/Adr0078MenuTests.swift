import MFPTesting
import Testing
@testable import MFPFeatureMenu

/// ADR-0078, DEC-900 (DIV-1723): a read waits for the documents this run wrote, instead of showing the old answer.
@Suite struct Adr0078MenuTests {
    @Test("[RNF-CQRS-CONS-001] ADR-0078: o cardápio recém-aprovado aparece aprovado")
    func waitsForWhatWasWritten() async throws {
        let service = NutritionBehindTransport(document: "menu/m-1", reply: #""result":{}"#,
                                               old: #"{"menu":{"menuId":"m-1","weekStart":"2026-12-21","status":"draft"}}"#,
                                               new: #"{"menu":{"menuId":"m-1","weekStart":"2026-12-21","status":"approved"}}"#)
        let gateway = HTTPMenuGateway(client: service.client())
        try await gateway.approveMenu(familyId: "f-1", menuId: "m-1")
        let menu = try await gateway.weeklyMenu(familyId: "f-1", weekStart: try #require(MenuDay(iso: "2026-12-21")))
        #expect(menu?.status == .approved)
        #expect(await service.asked == ["menu/m-1:3", "menu/m-1:3"])
    }
}
