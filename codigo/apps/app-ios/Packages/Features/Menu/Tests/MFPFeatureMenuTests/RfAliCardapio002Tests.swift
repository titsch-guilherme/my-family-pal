import Foundation
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-002: generate the week's menu (prototype Cardapio, states `gerar`, `gerando` and `rascunho`).
@MainActor @Suite struct RfAliCardapio002Tests {
    @Test("[RF-ALI-CARDAPIO-002] C01 Geração - cria o cardápio em Rascunho com receitas da família e mostra a cobertura")
    func rfAliCardapio002C01() async throws {
        let w = MenuWorld()
        let m = await w.week(nextWeek)
        #expect("\(T.menuGenerate) · \(MFmt.weekRangeShort(nextWeek))" == "Gerar cardápio · 14 a 20 dez")
        #expect(await m.generate(replaceExisting: false, includeLateSnack: false) == nil)
        #expect(m.s?.generating == true)  // the phrases go on until the panel is over (RF-ALI-CARDAPIO-018)
        let notice = m.finishGeneration()
        #expect(notice.map(noticeText) == "Cardápio de 14 a 20 dez gerado em rascunho.")
        #expect(m.line == "14 a 20 de dezembro · rascunho")
        let menu = try #require(await w.menu(nextWeek))
        #expect(menu.status == .draft)
        let recipes = Dictionary(uniqueKeysWithValues: fakeMenuRecipes.map { ($0.recipeId, $0) })
        #expect(menu.meals.allSatisfy { recipes[$0.recipeId]?.meals.contains($0.meal) == true })
        #expect(T.menuDraftBanner.contains("Rascunho. Ajuste o que quiser"))
        #expect(dayLabel(try #require(m.s)) == "Segunda, 14")
        #expect(!m.coverage.isEmpty)
    }

    @Test("[RF-ALI-CARDAPIO-002] C01 Geração - o cardápio que demora a aparecer na leitura entra sozinho na tela (DIV-1176)")
    func rfAliCardapio002C01Late() async throws {
        let w = MenuWorld()
        let m = await w.week(nextWeek)
        m.rereadDelays = [.seconds(3)]
        await m.generate(replaceExisting: false, includeLateSnack: false)
        // The service as in the cloud: the read right after generating still says the week is empty.
        let made = try #require(await w.menu(nextWeek))
        await w.edit { $0.menus[nextWeek] = nil }
        await m.reloadWeek()
        #expect(m.menu == nil)
        await w.edit { $0.menus[nextWeek] = made }
        await m.rereadTask?.value
        #expect(m.line == "14 a 20 de dezembro · rascunho")
    }

    @Test("[RF-ALI-CARDAPIO-002] C02 Sem permissão - o dependente não vê Gerar cardápio nem o ajuste das refeições")
    func rfAliCardapio002C02() async throws {
        let m = await MenuWorld(.dependent).week(nextWeek)
        #expect(m.s?.menu == .ready(nil))
        #expect(m.s?.canEdit == false)
        await m.goWeek(week)
        #expect(m.mealNames.contains("Pão com ovos mexidos"))
        #expect(m.s?.canEdit == false)
    }

    @Test("[RF-ALI-CARDAPIO-002] C03 Sem receitas - explica que é preciso cadastrar receitas e leva a Nova receita")
    func rfAliCardapio002C03() async {
        let m = await MenuWorld(.emptyFamily).week()
        await m.generate(replaceExisting: false, includeLateSnack: false)
        #expect(m.error?.code == "no-recipes")
        #expect(T.menuNoRecipesTitle.contains("É preciso cadastrar receitas"))
        #expect(T.menuNewRecipe == "Nova receita")
    }
}
