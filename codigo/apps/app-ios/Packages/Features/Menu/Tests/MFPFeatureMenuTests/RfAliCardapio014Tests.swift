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
    let chicken = "alimento-peito-de-frango"

    private func note(_ m: MenuMeal) -> String? { MFmt.ownAmounts(m, "guilherme") }
    @Test("[RF-ALI-CARDAPIO-014] C07 Ver as próprias quantidades - só nas refeições ajustadas, na semana e em Hoje")
    func c07() async throws {
        let w = MenuWorld(.flexible)
        let menu = try #require(await w.week().menu)
        let expected = ["Para você: 100 g de pão francês", "Para você: 80 g de arroz branco cru", nil, nil]
        #expect(MenuRules.mealsOf(menu, sat).map(note) == expected)
        #expect(MenuRules.mealsOf(menu, MenuDay(2026, 12, 8)).allSatisfy { note($0) == nil })
        #expect(await w.today().state.value?.today.meals.map(note) == expected)
    }

    @Test("[RF-ALI-CARDAPIO-014] C08 Ver as quantidades de todos e o total a preparar")
    func c08() async throws {
        let m = await MenuWorld(.flexible).adjust(sat, .lunch)
        #expect(m.content?.shown?.flexible.map(\.name) == ["Arroz branco cru", "Peito de frango"])
        let bar = try #require(m.bar(rice)), breast = try #require(m.bar(chicken))
        #expect(bar.numberLabel == "Arroz branco cru, em gramas")
        #expect(bar.reference == "Na receita: 46 g" && breast.reference == "Na receita: 125 g")
        #expect(bar.note == "Preparar 186 g no total: Você 80 · Marina 60 · Lia 46")
        #expect(breast.note == "Preparar 375 g no total: Você 125 · Marina 125 · Lia 125")
        #expect(bar.value == 80 && bar.unit == "g")
        #expect(m.content?.canGoBack == false)
        #expect(m.content?.adjustment?.change(fakeMenuMembers) == nil)
    }

    @Test("[RF-ALI-CARDAPIO-014] C09 Mudar uma quantidade à mão - envia só ela, fica como manual e o total muda")
    func c09() async throws {
        let w = MenuWorld(.flexible)
        let m = await w.adjust(sat, .lunch)
        m.setAmount("marina", rice, 50)
        #expect(m.bar(rice)?.note == "Preparar 176 g no total: Você 80 · Marina 50 · Lia 46")
        #expect(m.content?.adjustment?.change(fakeMenuMembers) == MealChange(Slot(sat, .lunch), recipeId: nil, amounts: [IngredientAmount("marina", rice, 50)]))
        #expect(await m.save())
        #expect(w.changes.take().map(noticeText) == "Refeição salva.")
        let again = await w.adjust(sat, .lunch)
        let saved = try #require(again.content?.shown?.flexible.first { $0.foodId == rice })
        #expect(saved.members.first { $0.memberId == "marina" } == .init("marina", 50, adjusted: true, manual: true))
        #expect(saved.members.first { $0.memberId == "guilherme" } == .init("guilherme", 80, adjusted: true, manual: false))
        // "Voltar ao calculado" is only for who was changed by hand.
        #expect(again.content?.canGoBack == false)
        again.select("marina")
        #expect(again.content?.canGoBack == true)
    }

    @Test("[RF-ALI-CARDAPIO-014] C09 o que não dá para ler não muda a quantidade (RN-ALI-CARDAPIO-018, DEC-2011)")
    func typed() async throws {
        let i = try #require(await MenuWorld(.flexible).adjust(sat, .lunch).content?.shown?.flexible.first)
        for text in ["abc", "", "-1", "10001"] { #expect(MFmt.typedAmount(text, i) == nil, "\(text)") }
        #expect(MFmt.typedAmount("0", i) == 0)
        // The thousands separator of the app's language is read, and is not shown: it would be read back as a decimal.
        #expect(MFmt.typedAmount("1.250", i) == 1250 && MFmt.amountNumber(1250, i) == "1250")
    }

    @Test("[RF-ALI-CARDAPIO-014] C08 em onças, mostra e guarda a quantidade convertida (RN-ALI-ALIMENTO-011)")
    func ounces() async throws {
        let m = await MenuWorld(.flexible).adjust(sat, .lunch)
        m.setAmount("marina", rice, 50)  // chosen in grams
        try UnitsInUse.$override.withValue(.imperial) {
            let bar = try #require(m.bar(rice)), i = try #require(m.content?.shown?.flexible.first)
            #expect(bar.numberLabel == "Arroz branco cru, em onças")
            #expect(MFmt.amountNumber(bar.value, i) == "1,8")
            #expect(MFmt.amountNumber(60, i) == "2,1")
            #expect(MFmt.typedAmount("2", i) == 56.7)
            #expect(MFmt.typedAmount("400", i) == nil)  // 11,340 g: over what the service stores
            #expect(MFmt.typedAmount("352", i) != nil)
        }
    }

    @Test("[RF-ALI-CARDAPIO-014] C08 na medida do alimento, a barra anda de quarto em quarto e guarda em gramas (RN-ALI-CARDAPIO-017)")
    func ownMeasure() throws {
        T.portuguese = true
        let bread = FlexibleIngredient(foodId: "pao", name: "Pão de forma", measure: IngredientMeasure(measureId: "m-1", measureName: "slice", baseAmount: 25),
                                       amountPerServing: 50, members: [.init("guilherme", 75, adjusted: true)])
        #expect(MFmt.amountText(75, bread) == "3 fatias" && MFmt.amountText(37.5, bread) == "1,5 fatia")
        #expect(MFmt.typedAmount("1,5", bread) == 37.5)
        #expect(BarScale(bread, servings: 1).step == 6.25 && BarScale(bread, servings: 1).max == 150)
        var meal = fakeMeal(sat, .breakfast, "receita-pao-com-ovos-mexidos", [1, 1, 1])
        meal.flexible = [bread]
        #expect(MFmt.ownAmounts(meal, "guilherme") == "Para você: 3 fatias de pão de forma")
    }

    @Test("[RF-ALI-CARDAPIO-014] C11 Receita sem ingrediente flexível - tudo como antes, também ao trocar a receita")
    func c11() async throws {
        #expect(await MenuWorld().adjust(sat, .lunch).content?.shown?.flexible.isEmpty == true)
        let m = await MenuWorld(.flexible).adjust(sat, .lunch)
        m.setAmount("marina", rice, 50)
        await m.choose("Salada de grão-de-bico")
        #expect(m.content?.shown?.recipeName == "Salada de grão-de-bico")
        #expect(m.content?.shown?.flexible.isEmpty == true)
        // The change was of the dish that left.
        #expect(m.content?.adjustment?.change(fakeMenuMembers) == MealChange(Slot(sat, .lunch), recipeId: "receita-salada-de-grao-de-bico"))
    }

    @Test("[RF-ALI-CARDAPIO-014] C09 o comando segue o contrato e leva só o que mudou")
    func command() async throws {
        let transport = StubTransport(body: Data(#"{"commandId":"c-1","status":"completed","aggregateId":"menu/m-1"}"#.utf8))
        let g = HTTPMenuGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: transport))
        try await g.updateMeal(familyId: "f-1", menuId: "m-1", change: MealChange(Slot(sat, .lunch), recipeId: nil, amounts: [IngredientAmount("marina", rice, 50)]))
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
        "ingredients":[{"foodId":"leite-de-coco","name":"Leite de coco","unit":"mL","flexible":true,"amountPerServing":50,"values":{"kcal":100,"proteinG":1,"carbsG":2,"fatG":10}}],
        "flexibleIngredients":[{"foodId":"leite-de-coco","name":"Leite de coco","unit":"mL","amountPerServing":50,
        "members":[{"memberId":"guilherme","amount":60,"adjusted":true,"manual":false}],"totalAmount":60}]}]}}
        """
        let g = HTTPMenuGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: StubTransport(body: Data(json.utf8))))
        let menu = try #require(await g.weeklyMenu(familyId: "f-1", weekStart: week))
        #expect(menu.meals.first?.flexible == [FlexibleIngredient(foodId: "leite-de-coco", name: "Leite de coco", liquid: true, amountPerServing: 50,
                                                                  members: [.init("guilherme", 60, adjusted: true)])])
        #expect(menu.meals.first?.values(of: "leite-de-coco", 60)?.kcal == 120)
    }
}
