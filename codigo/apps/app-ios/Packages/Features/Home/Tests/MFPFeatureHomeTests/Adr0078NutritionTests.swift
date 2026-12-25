import Foundation
import MFPContracts
import MFPTesting
import Testing
@testable import MFPFeatureHome

/// ADR-0078, DEC-900 (DIV-1723): the Home waits for what Food wrote on the client the modules share.
@Suite struct Adr0078NutritionTests {
    @Test("[RNF-CQRS-CONS-001] ADR-0078: o Início conta a receita recém-criada em Alimentação")
    func waitsForTheRecipe() async throws {
        let service = NutritionBehindTransport(document: "recipe/r-1", reply: #""result":{}"#, old: #"{"items":[]}"#, new: #"{"items":[{}]}"#)
        let client = service.client()
        _ = try await client.commandNutrition(NutritionContracts.createRecipe, body: Data("{}".utf8))
        #expect(try await HTTPHomeGateway(client: client).recipes(familyId: "f-1") == 1)
        #expect(await service.asked == ["recipe/r-1:3", "recipe/r-1:3"])
    }
}
