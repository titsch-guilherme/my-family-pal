import Foundation
import Testing
@testable import MFPDesignSystem

/// When a sheet may close (RN-APP-TELA-006) and how the panels over the action shrink (RN-APP-TELA-003).
@MainActor struct SheetAndKeyboardTests {
    private func open(busy: Bool = false, unsaved: Bool? = nil, nested: Bool = false, closed: @escaping () -> Void) -> MfpSheetControl {
        let control = MfpSheetControl()
        control.show(busy: busy, unsaved: unsaved, nested: nested, onDismiss: closed)
        return control
    }

    @Test("[RF-APP-TELA-002] Fechar sem arrastar")
    func closesWithNothingTyped() {
        var closed = 0
        let sheet = open { closed += 1 }
        #expect(!sheet.locked)
        sheet.attempt()
        #expect(closed == 1 && !sheet.asking)
    }

    @Test("[RF-APP-TELA-002] Enviando")
    func staysOpenWhileSending() {
        var closed = 0
        let sheet = open(busy: true) { closed += 1 }
        sheet.typed("Nome", from: "Silva", to: "Souza")
        #expect(sheet.locked)
        sheet.attempt()
        #expect(closed == 0 && !sheet.asking)
        // The answer came with an error: the question is back.
        sheet.show(busy: false, unsaved: nil, nested: false) { closed += 1 }
        sheet.attempt()
        #expect(closed == 0 && sheet.asking)
    }

    @Test("[RF-APP-TELA-002] Alteração não salva")
    func asksBeforeDiscarding() {
        var closed = 0
        let sheet = open { closed += 1 }
        sheet.typed("Nome", from: "Silva", to: "Silvas")
        sheet.typed("Nome", from: "Silvas", to: "Souza")
        sheet.attempt()
        #expect(closed == 0 && sheet.asking)
        sheet.discard()
        #expect(closed == 1 && !sheet.asking)
    }

    @Test("[RF-APP-TELA-002] Alteração não salva: o campo que voltou ao valor inicial não conta")
    func goingBackIsNotAChange() {
        var closed = 0
        let sheet = open { closed += 1 }
        sheet.typed("Nome", from: "Silva", to: "Silvas")
        sheet.typed("Nome", from: "Silvas", to: "Silva")
        #expect(!sheet.dirty)
        sheet.attempt()
        #expect(closed == 1)
    }

    @Test("[RF-APP-TELA-002] Alteração não salva: a lista de opções dentro da folha volta para ela")
    func nestedStepGoesBack() {
        var back = 0
        let sheet = open(nested: true) { back += 1 }
        sheet.typed("Quantidade", from: "1", to: "2")
        #expect(sheet.locked)
        sheet.attempt()
        #expect(back == 1 && !sheet.asking)
    }

    @Test("[RF-APP-TELA-002] C08 Só uma escolha mudou")
    func asksAboutAChoice() {
        var closed = 0
        let sheet = open { closed += 1 }
        sheet.chose("day", from: 3, to: 5)
        sheet.attempt()
        #expect(closed == 0 && sheet.asking)
        // Back to the option of before: nothing changed.
        sheet.asking = false
        sheet.chose("day", from: 5, to: 3)
        sheet.attempt()
        #expect(closed == 1 && !sheet.asking)
    }

    @Test("[RF-APP-TELA-002] C08 Só uma escolha mudou: um campo e uma escolha com o mesmo nome não se misturam")
    func aFieldAndAChoiceAreApart() {
        let sheet = open {}
        sheet.typed("Data", from: "a", to: "b")
        sheet.chose("Data", from: "b", to: "a")
        sheet.typed("Data", from: "b", to: "a")
        #expect(sheet.dirty, "the choice is still changed")
    }

    /// Two sets with load and repetitions, then the rest, as in "Editar séries e descanso".
    private func sets() -> (MfpFieldChain, [String: UUID], () -> String?) {
        final class Focus { var on: String? }
        let chain = MfpFieldChain(), focus = Focus()
        var ids: [String: UUID] = [:]
        // Added out of order, as the views may appear.
        for (name, x, y) in [("rest", 20, 300), ("reps2", 180, 162), ("load1", 60, 100), ("load2", 60, 160), ("reps1", 180, 102)] {
            let id = UUID()
            ids[name] = id
            chain.add(id, frame: CGRect(x: x, y: y, width: 96, height: 40)) { focus.on = name }
        }
        return (chain, ids, { focus.on })
    }

    @Test("[RF-APP-TELA-001] C06 Avançar no teclado numérico do iPhone")
    func goesFromFieldToField() throws {
        let (chain, ids, focused) = sets()
        for (from, to) in [("load1", "reps1"), ("reps1", "load2"), ("load2", "reps2"), ("reps2", "rest")] {
            let id = try #require(ids[from])
            #expect(chain.hasNext(after: id))
            chain.advance(from: id)
            #expect(focused() == to)
        }
        // The last field has no "Próximo".
        #expect(!chain.hasNext(after: try #require(ids["rest"])))
    }

    @Test("[RF-APP-TELA-001] C06 Avançar no teclado numérico do iPhone: o campo que saiu da tela não recebe o foco")
    func skipsARemovedField() throws {
        let (chain, ids, focused) = sets()
        chain.remove(try #require(ids["reps1"]))
        chain.advance(from: try #require(ids["load1"]))
        #expect(focused() == "load2")
    }

    @Test("[RF-APP-TELA-001] Série do treino durante o descanso")
    func restPanelShrinksWithTheKeyboard() {
        #expect(MfpFooterPanel.with(spaceAboveKeyboard: nil) == .full)
        #expect(MfpFooterPanel.with(spaceAboveKeyboard: 530) == .oneLine)
    }

    @Test("[RF-APP-TELA-001] Fonte grande e tela baixa")
    func restPanelLeavesBeforeTheFieldAndTheAction() {
        #expect(MfpFooterPanel.with(spaceAboveKeyboard: 330) == .hidden)
        #expect(MfpFooterPanel.with(spaceAboveKeyboard: 530, textScale: 2) == .hidden)
    }
}
