import Foundation
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-013: the menu's first-use guide (prototype Cardapio, state `guia`; RN-ALI-CARDAPIO-014).
@MainActor @Suite struct RfAliCardapio013Tests {
    @Test("[RF-ALI-CARDAPIO-013] C01 Família sem cardápio vê o guia - passos com a contagem de cada um")
    func rfAliCardapio013C01() async throws {
        let m = await MenuWorld(.firstMenu).week()
        let s = try #require(m.s)
        #expect(s.menu == .ready(nil))
        let guide = try #require(s.guide)
        #expect(guide.visible)
        let steps = guideSteps(s, guide, onLink: { _ in })
        #expect(steps.map(\.title) == ["Meta de cada adulto", "Receitas de café da manhã", "Receitas de almoço e jantar", "Receitas de lanche"])
        #expect(steps.map(\.meta) == ["1 de 2 adultos", "1 de 2 receitas", "3 de 3 receitas", "0 de 2 receitas"])
        #expect(steps.map(\.done) == [false, false, true, false])
        #expect(guideProgress(steps.filter(\.done).count, steps.count) == "1 de 4 passos feitos")
        #expect(T.menuGuideTitle == "Prepare o primeiro cardápio")
    }

    @Test("[RF-ALI-CARDAPIO-013] C02 Cada passo leva à tela certa - meta do adulto sem meta e receitas da refeição")
    func rfAliCardapio013C02() async throws {
        let m = await MenuWorld(.firstMenu).week()
        let s = try #require(m.s)
        var links: [MenuLink] = []
        let steps = guideSteps(s, try #require(s.guide), onLink: { links.append($0) })
        #expect(steps[0].actionLabel == "Calcular a meta de Marina")
        #expect(steps[3].actionLabel == "Adicionar receitas de lanche")
        steps[0].action?()
        steps[3].action?()
        steps[1].action?()
        #expect(links == [.targets(memberId: "marina"), .recipesOfGroup("snacks"), .recipesOfGroup("breakfast")])
    }

    @Test("[RF-ALI-CARDAPIO-013] C03 Passo feito fica marcado - com 2 receitas de lanche, ao voltar o guia conta 2 de 4")
    func rfAliCardapio013C03() async throws {
        let world = MenuWorld(.firstMenu)
        let m = await world.week()
        await world.edit { s in
            for name in ["Iogurte com granola", "Fruta com castanhas"] { s.recipes.append(FakeMenuRecipe(name, name, [.afternoonSnack], 200, 8, 25, 7)) }
        }
        await m.load()
        let s = try #require(m.s)
        let steps = guideSteps(s, try #require(s.guide), onLink: nil)
        #expect(steps[3].done && steps[3].meta == "2 de 2 receitas")
        #expect(guideProgress(steps.filter(\.done).count, steps.count) == "2 de 4 passos feitos")
    }

    @Test("[RF-ALI-CARDAPIO-013] C04 Gerar sem terminar o guia - Gerar cardápio abre a folha")
    func rfAliCardapio013C04() async throws {
        let m = await MenuWorld(.firstMenu).week()
        #expect(m.s?.guide?.visible == true)
        m.sheet = .generate  // the guide's footer button (MenuViews.setupGuide)
        #expect(await m.generate(replaceExisting: false, includeLateSnack: false) == .generated(fakeMenuToday.adding(days: -5)))
        #expect(m.menu != nil)
    }

    @Test("[RF-ALI-CARDAPIO-013] C05 O guia some com o primeiro cardápio - outra semana sem cardápio mostra só o vazio")
    func rfAliCardapio013C05() async throws {
        let world = MenuWorld(.firstMenu)
        let m = await world.week()
        #expect(m.s?.guide?.visible == true)
        #expect(await m.generate(replaceExisting: false, includeLateSnack: false) == .generated(fakeMenuToday.adding(days: -5)))
        #expect(m.s?.guide == nil)
        await m.goWeek(nextWeek)
        #expect(m.s?.menu == .ready(nil))
        #expect(m.s?.guide?.visible != true)
        #expect(T.menuEmptyTitle == "Ainda não há cardápio para esta semana")
        // Whoever opens the menu afterwards, on that week, does not see the guide either.
        let again = await world.week(nextWeek)
        #expect(again.s?.menu == .ready(nil) && again.s?.guide?.visible != true)
    }

    @Test("[RF-ALI-CARDAPIO-013] C06 Dispensar o guia - volta a semana vazia e não aparece mais para o membro")
    func rfAliCardapio013C06() async throws {
        let world = MenuWorld(.firstMenu)
        let m = await world.week()
        await m.dismissGuide()
        #expect(m.s?.guide == nil)
        #expect(m.s?.menu == .ready(nil))
        #expect(await world.gateway.state.guideDismissed == ["guilherme"])
        let again = await world.week()
        #expect(again.s?.guide?.visible == false)
    }
}
