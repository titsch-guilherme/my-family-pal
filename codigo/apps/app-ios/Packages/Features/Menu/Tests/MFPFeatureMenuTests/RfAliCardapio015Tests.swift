import Foundation
import MFPContracts
import MFPDesignSystem
import MFPNetworking
import MFPTesting
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-015: adjust with the bars, seeing the effect on the day (prototype Cardapio, `refeicaoFlexivel` and
/// `trocarReceita`).
@MainActor @Suite struct RfAliCardapio015Tests {
    let sat = MenuDay(2026, 12, 12)
    let rice = "alimento-arroz-branco-cru"

    @Test("[RF-ALI-CARDAPIO-015] C01 Ver o dia mudar enquanto ajusta - arroz de 80 para 100 g leva o dia de 2.094 a 2.167 kcal, sem salvar")
    func c01() async throws {
        let w = MenuWorld(.flexible)
        let m = await w.adjust(sat, .lunch)
        let before = await w.menu(week)
        let start = try #require(m.impact)
        #expect(start.title == "Sábado, seu dia")
        #expect(start.kcal?.ofTarget == "2.094 de 2.200 kcal" && start.kcal?.label == "Restam" && start.kcal?.left == "106")
        #expect(!start.changed && start.change == T.menuDragToSee)
        m.setAmount("guilherme", rice, 100)
        let now = try #require(m.impact)
        #expect(now.kcal?.ofTarget == "2.167 de 2.200 kcal")
        #expect(now.changed && now.change == "Antes 2.094 kcal, agora 2.167 kcal (+73)")
        #expect(now.macros.map(\.short) == ["P", "C", "G"])
        #expect(await w.menu(week) == before)
    }

    @Test("[RF-ALI-CARDAPIO-015] C01 passar da meta mostra quanto está acima")
    func over() async throws {
        let m = await MenuWorld(.flexible).adjust(sat, .lunch)
        m.setAmount("guilherme", rice, 135)
        let kcal = try #require(m.impact?.kcal)
        #expect(kcal.over && kcal.label == "Acima" && kcal.left == "+93")
    }

    @Test("[RF-ALI-CARDAPIO-015] C02 Ajustar para outra pessoa - o painel passa a ser do dia dela, e o que mudou para você fica")
    func c02() async throws {
        let w = MenuWorld(.flexible)
        let m = await w.adjust(sat, .lunch)
        m.setAmount("guilherme", rice, 100)
        m.setAmount("marina", rice, 50)
        #expect(m.impact?.title == "Sábado, dia de Marina")
        #expect(m.bar(rice)?.note == "Preparar 196 g no total: Você 100 · Marina 50 · Lia 46")
        #expect(m.content?.adjustment?.change(fakeMenuMembers)?.amounts == [IngredientAmount("guilherme", rice, 100), IngredientAmount("marina", rice, 50)])
        #expect(await m.save())
        #expect(await w.meal(sat, .lunch)?.flexible.first?.members.map(\.amount) == [100, 50, 46.25])
    }

    @Test("[RF-ALI-CARDAPIO-015] C03 Mudar a porção multiplica os flexíveis, e vai o que está na tela")
    func c03() async throws {
        let m = await MenuWorld(.flexible).adjust(sat, .lunch)
        m.setServing("guilherme", 1.5)
        #expect(m.amount("guilherme", rice) == 120)
        #expect(m.bar(rice)?.reference == "Na receita: 69 g")
        let change = try #require(m.content?.adjustment?.change(fakeMenuMembers))
        #expect(change.servings == [ServingChange("guilherme", 1.5)])
        #expect(change.amounts.contains(IngredientAmount("guilherme", rice, 120)))
        let scale = try #require(m.bar(rice)?.scale)
        #expect(scale.min == 0 && scale.max == 210 && scale.step == 5)
    }

    @Test("[RF-ALI-CARDAPIO-015] C03 Ajustar a porção pela barra - de 0,25 em 0,25, a refeição e o dia mudam")
    func serving() async throws {
        let m = await MenuWorld(.flexible).adjust(sat, .dinner)
        let bar = MfpSliderScale(min: BarScale.serving.min, max: BarScale.serving.max, step: BarScale.serving.step, mark: BarScale.serving.mark)
        let portion = try #require(m.content?.adjustment?.portion("guilherme"))
        #expect(portion.servings == 1.25 && bar.moved(1.25, by: 1) == 1.5)
        m.setServing("guilherme", 1.5)
        #expect(m.impact?.change == "Antes 2.094 kcal, agora 2.197 kcal (+103)")
        let s = try #require(m.content)
        #expect(try MFmt.kcal(#require(s.shown).values(#require(s.adjustment).portion("guilherme")).kcal) == "615")
    }

    @Test("[RF-ALI-CARDAPIO-015] C04 Digitar o valor - 150 g passa do fim da barra, e a barra fica cheia")
    func c04() async throws {
        let m = await MenuWorld(.flexible).adjust(sat, .lunch)
        let i = try #require(m.content?.shown?.flexible.first { $0.foodId == rice })
        let typed = try #require(MFmt.typedAmount("150", i))
        m.setAmount("guilherme", rice, typed)
        let bar = try #require(m.bar(rice))
        #expect(bar.value == 150 && bar.scale.max == 140 && bar.scale.part(bar.value) == 1)
        #expect(bar.valueText == "150 g, na receita: 46 g")
        #expect(bar.note.hasPrefix("Preparar 256 g no total"))
    }

    @Test("[RF-ALI-CARDAPIO-015] C05 Pessoa sem meta - só o total do dia, antes e depois")
    func c05() async throws {
        let m = await MenuWorld(.flexible).adjust(sat, .lunch)
        m.select("lia")
        let impact = try #require(m.impact)
        #expect(impact.note == "Sem meta: só o total do dia.")
        #expect(impact.total == "1.644 kcal no dia")
        #expect(impact.kcal == nil && impact.macros.isEmpty)
        m.setAmount("lia", rice, 100)
        let now = try #require(m.impact)
        #expect(now.change == "Antes 1.644 kcal, agora 1.839 kcal (+195)" && now.total == "1.839 kcal no dia")
        #expect(now.kcal == nil && now.macros.isEmpty)
    }

    @Test("[RF-ALI-CARDAPIO-015] trocar a receita mostra o dia com ela antes de salvar")
    func swap() async throws {
        let w = MenuWorld(.flexible)
        let m = await w.adjust(sat, .dinner)
        #expect(await !m.choose("Salada de grão-de-bico"))
        #expect(m.content?.shown?.recipeName == "Salada de grão-de-bico")
        #expect(m.impact?.change == "Antes 2.094 kcal, agora 2.107 kcal (+13)")
        #expect(m.content.flatMap(servingNote) == T.menuServingSuggested)
        #expect(await w.meal(sat, .dinner)?.recipeName == "Omelete de legumes")
        // Back to the dish the menu has, there is nothing to save.
        await m.choose("Omelete de legumes")
        #expect(m.content?.adjustment?.change(fakeMenuMembers) == nil)
    }

    @Test("[RF-ALI-CARDAPIO-015] C06 Voltar ao calculado - o que não foi salvo volta na hora; o que já estava salvo é calculado de novo")
    func c06() async throws {
        let w = MenuWorld(.flexible)
        let m = await w.adjust(sat, .lunch)
        m.setAmount("guilherme", rice, 100)
        // Without a connection: undoing what was not saved asks nothing.
        await w.edit { $0.failPreviewWith = MenuError(.network) }
        await m.backToCalculated()
        #expect(m.error == nil && m.amount("guilherme", rice) == 80)
        await w.edit { $0.failPreviewWith = nil }
        m.setAmount("guilherme", rice, 100)
        #expect(await m.save())
        let again = await w.adjust(sat, .lunch)
        #expect(again.amount("guilherme", rice) == 100 && again.content?.canGoBack == true)
        await again.backToCalculated()
        #expect(again.amount("guilherme", rice) == 80 && again.content?.canGoBack == false)
        #expect(again.content?.adjustment?.change(fakeMenuMembers) == MealChange(Slot(sat, .lunch), recalculate: ["guilherme"]))
        #expect(await again.save())
        #expect(await w.meal(sat, .lunch)?.isManual("guilherme") == false)
    }

    @Test("[RF-ALI-CARDAPIO-015] C07 Barra com leitor de tela e teclado - diz a quantidade e a da receita, e anda de 5 em 5 g")
    func c07() async throws {
        let m = await MenuWorld(.flexible).adjust(sat, .lunch)
        let bar = try #require(m.bar(rice))
        #expect(bar.valueText == "80 g, na receita: 46 g")
        // What the arrow keys and the VoiceOver adjust action of the Slider ask for.
        #expect(bar.scale.moved(bar.value, by: 1) == 85 && bar.scale.moved(bar.value, by: -1) == 75)
        m.setAmount("guilherme", rice, bar.scale.moved(bar.value, by: 1))
        #expect(m.bar(rice)?.valueText == "85 g, na receita: 46 g")
    }

    @Test("[RF-ALI-CARDAPIO-015] falha ao calcular a troca - a mensagem aparece e a refeição continua como estava")
    func swapFails() async throws {
        let w = MenuWorld(.flexible)
        let m = await w.adjust(sat, .dinner)
        await m.openSwap()
        let salad = try #require(m.dishes.value?.first { $0.name == "Salada de grão-de-bico" })
        await w.edit { $0.failPreviewWith = MenuError(.network) }
        #expect(await !m.pick(salad))
        #expect(m.error?.code == "network" && !m.previewing)
        #expect(m.content?.shown?.recipeName == "Omelete de legumes")
    }

    @Test("[RF-ALI-CARDAPIO-015] sair sem mudar nada não envia nada (RN-ALI-CARDAPIO-020)")
    func unchanged() async throws {
        let w = MenuWorld(.flexible)
        let m = await w.adjust(sat, .lunch)
        #expect(await m.save())
        #expect(w.changes.take() == nil)
    }

    @Test("[RF-ALI-CARDAPIO-015] C04 Digitar o valor - o impacto no dia só fica preso no topo com espaço para o campo (RN-APP-TELA-002, DIV-2613)",
          arguments: [(nil, 118, true), (516, 118, true), (430, 88, false), (344, 88, false)] as [(CGFloat?, CGFloat, Bool)])
    func impactOverTheField(aboveKeyboard: CGFloat?, top: CGFloat, sticks: Bool) {
        // No keyboard, an iPhone upright, one that only the status bar leaves without room, and an iPad mini on its side.
        #expect(SticksToTop.leavesRoom(under: top, cardHeight: 220, aboveKeyboard: aboveKeyboard) == sticks)
    }

    @Test("[RF-ALI-CARDAPIO-015] C06 a pergunta da prévia segue o contrato: POST, com o que falta escolher como nulo (ADR-0092)")
    func previewContract() async throws {
        let transport = StubTransport(body: Data(#"{"date":"2026-12-12","partial":false,"meals":[],"coverage":[],"suggestions":[],"unavailable":[]}"#.utf8))
        let g = HTTPMenuGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: transport), locale: "pt-BR")
        let params = try #require((try ContractSchema.load("nutrition", "queries", "PreviewMenuDay")["properties"] as? [String: Any])?["params"] as? [String: Any])
        for input in [
            PreviewInput(date: sat, adjust: .init(.lunch, recalculate: ["guilherme"])),
            PreviewInput(date: sat, choices: [MealChoice(sat, .lunch, "r-1"), MealChoice(sat, .dinner, nil)], includeLateSnack: false, suggestFor: .breakfast),
            PreviewInput(date: sat, listDishes: true, complete: true),
        ] {
            #expect(try await g.previewDay(familyId: "f-1", input).date == sat)
            let request = try #require(transport.requests.last)
            #expect(request.httpMethod == "POST" && request.url?.path.hasSuffix("/queries/PreviewMenuDay") == true)
            #expect(ContractSchema.violations(of: try #require(request.httpBody), against: params) == [])
        }
    }
}
