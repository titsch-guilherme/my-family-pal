import Foundation
import MFPContracts
import MFPNavigation
import MFPNetworking
import MFPTesting
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-014: the flexible ingredients adjusted to each member's target (prototype Cardapio, `semanaFlexivel`,
/// `refeicaoFlexivel` and `hojeFlexivel`). C02 to C06 are the calculation, which is of the service.
@MainActor @Suite struct RfAliCardapio014Tests {
    let sat = MenuDay(2026, 12, 12)
    let rice = "alimento-arroz-branco-cru"

    private func note(_ m: MenuMeal) -> String? { MFmt.ownAmounts(m.flexible, "guilherme") }
    private func share(_ s: MenuMealModel.State, _ food: String, _ member: String) throws -> (FlexibleIngredient, FlexibleIngredient.Share) {
        let i = try #require(s.shown.flexible.first { $0.foodId == food })
        return (i, try #require(i.members.first { $0.memberId == member }))
    }
    private func total(_ s: MenuMealModel.State, _ food: String) throws -> String {
        let i = try #require(s.shown.flexible.first { $0.foodId == food })
        return MFmt.ingredientAmount(i.members.reduce(0) { $0 + (s.amount(i, $1) ?? 0) }, liquid: i.liquid)
    }

    @Test("[RF-ALI-CARDAPIO-014] C07 Ver as próprias quantidades - só nas refeições ajustadas, na semana e em Hoje")
    func c07() async throws {
        let w = MenuWorld(.flexible)
        let menu = try #require(await w.week().menu)
        let expected = ["Para você: 150 g de pão francês", "Para você: 60 g de arroz branco cru", nil, nil]
        #expect(MenuRules.mealsOf(menu, sat).map(note) == expected)
        #expect(MenuRules.mealsOf(menu, MenuDay(2026, 12, 8)).allSatisfy { note($0) == nil })
        #expect(await w.today().state.value?.today.meals.map(note) == expected)
    }

    @Test("[RF-ALI-CARDAPIO-014] C08 Ver as quantidades de todos e o total a preparar")
    func c08() async throws {
        let s = try #require(await MenuWorld(.flexible).adjust(sat, .lunch).content)
        #expect(s.shown.flexible.map(\.name) == ["Arroz branco cru", "Peito de frango"])
        #expect(T.menuFlexibleHint(MFmt.ingredientUnitName(liquid: false)) == "Em gramas, ajustados à meta de cada um. Mudar aqui recalcula a cobertura do dia.")
        let i = s.shown.flexible[0]
        #expect(T.menuFlexibleInRecipe(MFmt.ingredientAmount(i.amountPerServing, liquid: i.liquid)) == "Na receita: 46 g por porção")
        #expect(i.members.map { s.amountText(i, $0) } == ["60", "60", "46"])
        #expect(try total(s, rice) == "166 g")
        #expect(try total(s, "alimento-peito-de-frango") == "375 g")
        #expect(!s.changed && !s.invalid)
    }

    @Test("[RF-ALI-CARDAPIO-014] C09 Mudar uma quantidade à mão - fica como manual e o total muda")
    func c09() async throws {
        let w = MenuWorld(.flexible)
        let m = await w.adjust(sat, .lunch)
        let i = try #require(m.content?.shown.flexible.first)
        m.setAmount(i, "marina", "50")
        let s = try #require(m.content)
        #expect(try total(s, rice) == "156 g")
        #expect(s.changedAmounts == [IngredientAmount("marina", rice, 50)])
        #expect(await m.save())
        #expect(w.changes.take().map(noticeText) == "Refeição salva.")
        let saved = try #require(await w.adjust(sat, .lunch).content)
        #expect(try share(saved, rice, "marina").1 == .init("marina", 50, adjusted: true, manual: true))
        #expect(try share(saved, rice, "guilherme").1 == .init("guilherme", 60, adjusted: true, manual: false))
    }

    @Test("[RF-ALI-CARDAPIO-014] C09 uma quantidade inválida impede salvar (RN-ALI-CARDAPIO-018)")
    func invalid() async throws {
        let m = await MenuWorld(.flexible).adjust(sat, .lunch)
        let i = try #require(m.content?.shown.flexible.first)
        for text in ["abc", "", "-1", "10001"] {
            m.setAmount(i, "lia", text)
            #expect(m.content?.invalid == true, "\(text)")
        }
        #expect(await !m.save())
        m.setAmount(i, "lia", "0")
        #expect(m.content?.invalid == false)
        #expect(MFmt.ingredientQuantity(1250, liquid: false) == "1250")
        m.setAmount(i, "lia", "1.250")  // the thousands separator of the app's language (DEC-2011)
        #expect(m.content?.changedAmounts == [IngredientAmount("lia", rice, 1250)])
    }

    @Test("[RF-ALI-CARDAPIO-014] C08 em onças, mostra e guarda a quantidade convertida (RN-ALI-ALIMENTO-011)")
    func ounces() async throws {
        let m = await MenuWorld(.flexible).adjust(sat, .lunch)
        let i = try #require(m.content?.shown.flexible.first)
        m.setAmount(i, "lia", "50")  // typed in grams
        try UnitsInUse.$override.withValue(.imperial) {
            let s = try #require(m.content)
            #expect(MFmt.ingredientUnitName(liquid: false) == "onças")
            #expect(i.members.map { s.amountText(i, $0) } == ["2,1", "2,1", "1,6"])
            #expect(!s.changed)
            m.setAmount(i, "marina", "2")
            #expect(m.content?.changedAmounts == [IngredientAmount("marina", rice, 56.7)])
            m.setAmount(i, "marina", "400")  // 11,340 g: over what the service stores
            #expect(m.content?.invalid == true)
        }
    }

    @Test("[RF-ALI-CARDAPIO-014] C11 Receita sem ingrediente flexível - tudo como antes, também ao trocar a receita")
    func c11() async throws {
        #expect(await MenuWorld().adjust(sat, .lunch).content?.shown.flexible.isEmpty == true)
        let m = await MenuWorld(.flexible).adjust(sat, .lunch)
        await m.choose("Salada de grão-de-bico")
        if m.confirm != nil { await m.confirmPick() }
        #expect(m.content?.shown.recipeName == "Salada de grão-de-bico")
        #expect(m.content?.shown.flexible.isEmpty == true)
        #expect(m.content?.changedAmounts.isEmpty == true)
    }

    @Test("[RF-ALI-CARDAPIO-014] C09 o comando segue o contrato e leva só o que mudou")
    func command() async throws {
        let transport = StubTransport(body: Data(#"{"commandId":"c-1","status":"completed","aggregateId":"menu/m-1"}"#.utf8))
        let g = HTTPMenuGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: transport))
        try await g.updateMeal(familyId: "f-1", menuId: "m-1", slot: Slot(sat, .lunch), recipeId: nil, servings: [], amounts: [IngredientAmount("marina", rice, 50)])
        let body = try #require(transport.requests.first?.httpBody)
        #expect(ContractSchema.violations(of: body, against: try ContractSchema.load("nutrition", "commands", "UpdateMenuMeal")).isEmpty)
        let sent = try #require(JSONSerialization.jsonObject(with: body) as? [String: Any])
        #expect(sent["servings"] == nil && sent["recipeId"] == nil)
        #expect((sent["ingredientAmounts"] as? [[String: Any]])?.first?["amount"] as? Double == 50)
    }

    @Test("[RF-ALI-CARDAPIO-014] C08 as quantidades chegam do serviço")
    func reads() async throws {
        let json = """
        {"menu":{"menuId":"m-1","weekStart":"2026-12-07","status":"approved","meals":[{"date":"2026-12-12","meal":"lunch","recipeId":"r-1","recipeName":"Curry",
        "servings":[{"memberId":"guilherme","servings":1}],"perServing":{"kcal":620,"proteinG":43,"carbsG":65,"fatG":21},
        "flexibleIngredients":[{"foodId":"leite-de-coco","name":"Leite de coco","unit":"mL","amountPerServing":50,
        "members":[{"memberId":"guilherme","amount":60,"adjusted":true,"manual":false}],"totalAmount":60}]}]}}
        """
        let g = HTTPMenuGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: StubTransport(body: Data(json.utf8))))
        let menu = try #require(await g.weeklyMenu(familyId: "f-1", weekStart: week))
        #expect(menu.meals.first?.flexible == [FlexibleIngredient(foodId: "leite-de-coco", name: "Leite de coco", liquid: true, amountPerServing: 50,
                                                                  members: [.init("guilherme", 60, adjusted: true)])])
    }
}
