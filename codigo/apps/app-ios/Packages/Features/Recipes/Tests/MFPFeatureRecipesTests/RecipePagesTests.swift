import Foundation
import MFPNetworking
import Testing
@testable import MFPFeatureRecipes

/// The service answers 50 recipes a page: the list reads them all, the family's and the app's.
@Suite struct RecipePagesTests {
    /// Two pages of one recipe each; the second only for the cursor of the first.
    private struct TwoPages: HTTPTransport {
        let id: String
        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            let query = URLComponents(url: request.url!, resolvingAgainstBaseURL: false)?.queryItems ?? []
            let second = query.first { $0.name == "cursor" }?.value == "p2"
            let item = #"{"\#(id)":"\#(second ? "r-2" : "r-1")","name":"\#(second ? "Vitamina" : "Arroz")","servings":2,"#
                + #""perServing":{"kcal":100,"proteinG":1,"carbsG":2,"fatG":3}}"#
            let body = #"{"items":[\#(item)],"nextCursor":\#(second ? "null" : #""p2""#)}"#
            return (Data(body.utf8), HTTPURLResponse(url: request.url!, statusCode: 200, httpVersion: nil, headerFields: ["Content-Type": "application/json"])!)
        }
    }

    private func gateway(_ id: String) -> HTTPRecipesGateway {
        HTTPRecipesGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: TwoPages(id: id)))
    }

    @Test("[RF-ALI-RECEITA-001] C01 a lista traz todas as páginas das receitas da família")
    func family() async throws {
        #expect(try await gateway("recipeId").searchRecipes(familyId: "F1", text: nil).map(\.name) == ["Arroz", "Vitamina"])
    }

    @Test("[RF-ALI-RECEITA-010] C01 a lista traz todas as páginas das receitas do app")
    func app() async throws {
        #expect(try await gateway("baseRecipeId").searchAppRecipes(familyId: "F1", text: nil).map(\.recipe.name) == ["Arroz", "Vitamina"])
    }
}
