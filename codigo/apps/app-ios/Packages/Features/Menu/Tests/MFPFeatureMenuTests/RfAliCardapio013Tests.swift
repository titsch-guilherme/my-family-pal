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

    @Test("[RF-ALI-CARDAPIO-013] C03 Passo concluído em outra tela - ao voltar o guia mostra a meta definida, também com a leitura atrasada (DIV-1312)")
    func rfAliCardapio013C03Back() async throws {
        let world = MenuWorld(.firstMenu)
        let m = await world.week()
        m.rereadDelays = [.seconds(1)]
        #expect(m.s?.guide?.steps.first?.done == false)
        await m.load() // back from the target; the view still has the guide as it was
        await world.edit { $0.withTargets = ["guilherme", "marina"] }
        await m.rereadTask?.value
        #expect(m.s?.guide?.steps.first?.done == true)
        await world.edit { $0.withTargets = ["guilherme"] }
        await m.load()
        #expect(m.s?.guide?.steps.first?.done == false)
    }

    @Test("[RF-ALI-CARDAPIO-013] C04 Gerar sem terminar o guia - Gerar cardápio abre a folha")
    func rfAliCardapio013C04() async throws {
        let m = await MenuWorld(.firstMenu).week()
        #expect(m.s?.guide?.visible == true)
        m.sheet = .generate  // the guide's footer button (MenuViews.setupGuide)
        await m.generate(replaceExisting: false, includeLateSnack: false)
        #expect(m.finishGeneration() == .generated(fakeMenuToday.adding(days: -5)))
        #expect(m.menu != nil)
    }

    @Test("[RF-ALI-CARDAPIO-013] C05 O guia some com o primeiro cardápio - outra semana sem cardápio fica sem o guia")
    func rfAliCardapio013C05() async throws {
        let m = await MenuWorld(.firstMenu).week()
        #expect(m.s?.guide?.visible == true)
        let monday = fakeMenuToday.adding(days: -5)
        await m.generate(replaceExisting: false, includeLateSnack: false)
        #expect(m.finishGeneration() == .generated(monday))
        await m.goWeek(monday.adding(days: 7))
        #expect(m.s?.menu == .ready(nil))
        #expect(try #require(m.s?.guide).visible == false) // MenuViews shows the empty week, as after "Dispensar"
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
