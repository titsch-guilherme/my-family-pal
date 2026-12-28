import Foundation
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-004: adjust a meal (prototype Cardapio, state `refeicao`).
@MainActor @Suite struct RfAliCardapio004Tests {
    let wed = MenuDay(2026, 12, 16)

    @Test("[RF-ALI-CARDAPIO-004] C01 Trocar a receita - o jantar de quarta passa a usar a receita escolhida")
    func rfAliCardapio004C01() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.adjust(wed, .dinner)
        #expect(T.menuChooseRecipe == "Escolher a receita")
        await m.choose("Salada de grão-de-bico")
        #expect(m.content?.shown?.recipeName == "Salada de grão-de-bico")
        #expect(await m.save())
        #expect(await w.meal(wed, .dinner)?.recipeName == "Salada de grão-de-bico")
        #expect(w.changes.take().map(noticeText) == "Refeição salva.")
    }

    @Test("[RF-ALI-CARDAPIO-004] C01 Trocar a receita - a semana lida com atraso depois de salvar entra sozinha na tela (DIV-1310)")
    func rfAliCardapio004C01Late() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.week(nextWeek)
        m.rereadDelays = [.seconds(3)]
        w.changes.changed(.mealSaved)
        await m.load() // the view still has the week as it was
        #expect(m.menu != nil)
        await w.edit { $0.menus[nextWeek] = nil }
        await m.rereadTask?.value
        #expect(m.menu == nil)
    }

    @Test("[RF-ALI-CARDAPIO-004] C02 Ajustar porção manualmente - a porção fica marcada como manual")
    func rfAliCardapio004C02() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.adjust(wed, .dinner)
        m.setServing("marina", 1.5)
        #expect(await m.save())
        let servings = try #require(await w.meal(wed, .dinner)?.servings)
        #expect(servings.first { $0.memberId == "marina" } == MenuServing("marina", 1.5, manual: true))
        #expect(servings.first { $0.memberId == "guilherme" } == MenuServing("guilherme", 1, manual: false))
        // Out of the 0,5 to 3 range in steps of 0,25: not saved.
        #expect(MenuRules.parseServing("3,1") == nil && MenuRules.parseServing("0,25") == nil && MenuRules.parseServing("1,3") == nil)
    }

    @Test("[RF-ALI-CARDAPIO-004] C03 Receita de categoria incompatível - avisa e pede confirmação (permitido)")
    func rfAliCardapio004C03() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.adjust(wed, .dinner)
        await m.choose("Mamão com aveia")
        let c = try #require(m.confirm)
        let texts = confirmTexts(c, m.mealSlot, try #require(m.content).context)
        #expect(texts.title == "Usar “Mamão com aveia” no jantar?")
        #expect(texts.body.contains("a categoria não combina com o jantar"))
        #expect(T.menuUseAnyway == "Usar mesmo assim")
        #expect(await !m.confirmPick())  // on screen, still to save
        #expect(m.content?.shown?.recipeName == "Mamão com aveia")
    }
}
