import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-018: follow the generation of the menu (prototype Cardapio, `gerando`, `gerandoDemorado`).
@MainActor @Suite struct RfAliCardapio018Tests {
    init() { T.portuguese = true }

    @Test("[RF-ALI-CARDAPIO-018] C01 Cena e frases enquanto gera - começa pelo caderno, não repete, e a barra só anda para a frente")
    func c01() {
        var random = SystemRandomNumberGenerator()
        let phrases = WaitingPhrase.shuffled(using: &random)
        #expect(phrases.first == WaitingPhrase(text: "Abrindo o caderno de receitas", scene: .menuRecipes))
        #expect(phrases.count == 12 && Set(phrases.map(\.text)).count == 12)
        #expect(WaitingPace.phrase == .milliseconds(1600))
        let bar = (0..<20).map { WaitingPace(turn: $0).progress(complete: false) }
        #expect(bar == bar.sorted() && bar.allSatisfy { $0 <= 0.92 })
    }

    @Test("[RF-ALI-CARDAPIO-018] C02 O cardápio fica pronto - depois de três frases, a barra se completa")
    func c02() {
        let pace = WaitingPace(turn: 4)
        #expect(!pace.isComplete(ready: false, still: false) && pace.isComplete(ready: true, still: false))
        #expect(pace.progress(complete: true) == 1)
    }

    @Test("[RF-ALI-CARDAPIO-018] C03 Pronto antes da terceira frase - a tela continua e Ver agora abre na hora")
    func c03() throws {
        #expect(!WaitingPace(turn: 2).isComplete(ready: true, still: false) && WaitingPace(turn: 3).isComplete(ready: true, still: false))
        var opened = 0
        let waiting = GeneratingPanel(ready: false) { opened += 1 }
        #expect(throws: (any Error).self) { try waiting.inspect().find(button: "Ver agora") }
        try GeneratingPanel(ready: true) { opened += 1 }.inspect().find(button: "Ver agora").tap()
        #expect(opened == 1)
    }

    @Test("[RF-ALI-CARDAPIO-018] C04 Demora maior que o normal - passados 15 s, a frase muda e fica")
    func c04() throws {
        #expect(WaitingPace.slowAfter == .seconds(15))
        let slow = WaitingPace(turn: 9, slow: true)
        #expect(slow.progress(complete: false) == 0.92 && slow.isComplete(ready: true, still: false))
        _ = try GeneratingPanel(ready: false, pace: slow) {}.inspect().find(text: "Está demorando mais que o normal. Ainda estamos montando.")
    }

    @Test("[RF-ALI-CARDAPIO-018] C05 Falha ao gerar - a animação para, Tentar de novo gera e o cardápio de antes continua")
    func c05() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.week(nextWeek)
        let before = await w.menu(nextWeek)
        await w.edit { $0.failWith = MenuError(.network) }
        #expect(await m.generate(replaceExisting: true, includeLateSnack: true) == nil)
        #expect(m.s?.generating == false && m.s?.generation?.phase == .failed && m.error?.code == "network")
        #expect(await w.menu(nextWeek) == before)
        #expect(m.menu != nil)
        await w.edit { $0.failWith = nil }
        #expect(await m.generateAgain() == nil)
        #expect(m.error == nil && m.s?.generation?.phase == .ready)
        #expect(m.finishGeneration() == .generated(nextWeek))
        // The same request: the late snack asked for the first time.
        #expect(await w.menu(nextWeek)?.includeLateSnack == true)
        #expect(m.s?.generation == nil && m.menu?.menuId != before?.menuId)
    }

    @Test("[RF-ALI-CARDAPIO-018] C06 Movimento reduzido - não há tempo mínimo")
    func c06() {
        #expect(WaitingPace(turn: 0).isComplete(ready: true, still: true) && !WaitingPace(turn: 0).isComplete(ready: false, still: true))
    }

    @Test("[RF-ALI-CARDAPIO-018] C07 Leitor de tela - Gerando o cardápio e Cardápio pronto, sem as frases")
    func c07() throws {
        _ = try GeneratingPanel(ready: false) {}.inspect().find(viewWithAccessibilityLabel: "Gerando o cardápio")
        _ = try GeneratingPanel(ready: true) {}.inspect().find(viewWithAccessibilityLabel: "Cardápio pronto")
        let phrase = try GeneratingPanel(ready: false) {}.inspect().find(text: "Abrindo o caderno de receitas…")
        #expect(try phrase.accessibilityHidden())
    }

    @Test("[RF-ALI-CARDAPIO-018] C08 Completar com o app - a mesma cena até o resumo abrir")
    func c08() async throws {
        let m = await MenuWorld(.planning).keep([]).plan(.day(nextWeek))
        await m.complete()
        #expect(m.waiting == .ready)
        _ = try MenuPlanView(model: m) {}.inspect().find(GeneratingPanel.self)
        m.finishCompleting()
        #expect(m.content?.step == .summary)
    }

    @Test("[RF-ALI-CARDAPIO-018] as frases não citam nome, meta, dieta nem alergia (RN-ALI-CARDAPIO-023)")
    func phrases() {
        let all = (WaitingPhrase.all + [.slow]).map { $0.text.lowercased() }.joined(separator: " ")
        for word in ["guilherme", "marina", "lia ", "meta", "dieta", "alergia", "intoler"] { #expect(!all.contains(word), "\(word)") }
    }

    @Test("[RF-ALI-CARDAPIO-018] trocar de semana enquanto gera - a mensagem vem na hora e nada fica por cima da outra semana")
    func anotherWeek() async throws {
        let w = MenuWorld()
        let m = await w.week(nextWeek)
        m.update { $0.generation = .init(weekStart: nextWeek, replaceExisting: false, includeLateSnack: false) }
        #expect(m.s?.generating == true)
        await m.goWeek(week)
        #expect(m.s?.generating == false && m.menu != nil)
    }
}
