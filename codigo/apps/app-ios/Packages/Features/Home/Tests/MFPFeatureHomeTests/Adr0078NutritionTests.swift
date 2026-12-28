import Foundation
import MFPContracts
import MFPTesting
import Testing
@testable import MFPFeatureHome

/// ADR-0078, DEC-900 (DIV-1723): the Home waits for what Food wrote on the client the modules share.
@Suite struct Adr0078NutritionTests {
    @Test("[RNF-CQRS-CONS-001] ADR-0078: o Início conta a receita recém-criada em Alimentação")
    func waitsForTheRecipe() async throws {
        func summary(_ recipes: Int) -> String {
            #"{"date":"2026-12-08","from":"2026-09-08","members":[],"setup":{"adultsWithTargets":0,"adults":1,"recipesReady":\#(recipes),"recipesRequired":7,"everHadMenu":false,"loggedAnyMeal":false}}"#
        }
        let service = NutritionBehindTransport(document: "recipe/r-1", reply: #""result":{}"#, old: summary(0), new: summary(1))
        let client = service.client()
        _ = try await client.commandNutrition(NutritionContracts.createRecipe, body: Data("{}".utf8))
        let read = try await HTTPHomeGateway(client: client).nutritionSummary(familyId: "f-1", period: SummaryPeriod(today: LocalDate(2026, 12, 8)))
        #expect(read.setup.recipesReady == 1)
        #expect(await service.asked == ["recipe/r-1:3", "recipe/r-1:3"])
    }
}
