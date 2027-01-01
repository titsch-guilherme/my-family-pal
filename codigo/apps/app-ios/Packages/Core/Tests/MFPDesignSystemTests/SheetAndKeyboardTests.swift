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
        #expect(MfpTypingRoom(space: nil, textScale: 3) == MfpTypingRoom(panel: .full))
        // An upright iPhone 18 Pro: the keyboard with its bar at 524, the top of the workout ends at 208.
        #expect(MfpTypingRoom(space: 316) == MfpTypingRoom(panel: .oneLine))
    }

    @Test("[RF-APP-TELA-001] Fonte grande e tela baixa")
    func restPanelLeavesBeforeTheFieldAndTheAction() {
        for room in [MfpTypingRoom(space: 230), MfpTypingRoom(space: 316, textScale: 2)] {
            #expect(room == MfpTypingRoom(panel: .hidden))
        }
        // Then the action goes to the end of what scrolls, and the top of the screen stays.
        let low = MfpTypingRoom(space: 150)
        #expect(low.panel == .hidden && low.actionScrolls && !low.topScrolls)
    }

    @Test("[RF-APP-TELA-001] C07 Celular deitado: na execução do treino, o topo também rola para o campo caber")
    func topScrollsOnItsSide() {
        // An iPhone 18 Pro on its side: 183 pt over the keyboard, 146 of them of the top of the workout.
        let room = MfpTypingRoom(space: 37)
        #expect(room.panel == .hidden && room.actionScrolls && room.topScrolls)
    }

    @Test("[RF-SAU-EXECUCAO-004] C13 Celular deitado: a faixa do descanso só rola com a letra em que a série não cabe junto")
    func lowFooter() {
        // An iPhone 18 Pro on its side: 381 pt, less the top of the workout, that grows with the text.
        #expect(MfpLowFooter.fits(space: 305, textScale: 1))
        // With "Guilherme registra" over the top, and with the largest of the usual text sizes.
        #expect(MfpLowFooter.fits(space: 270, textScale: 1) && MfpLowFooter.fits(space: 295, textScale: 1.35))
        #expect(!MfpLowFooter.fits(space: 270, textScale: 2.35))
    }

    @Test("[RF-APP-TELA-001] C05 Fonte grande e tela baixa: a ação rola com o conteúdo quando o campo não cabe")
    func actionScrollsWhenTheFieldDoesNotFit() {
        // Without the keyboard, and on an upright iPhone, the action stays fixed (RN-APP-TELA-002).
        #expect(MfpActionPlace.with(spaceAboveKeyboard: nil, textScale: 3) == .fixed)
        #expect(MfpActionPlace.with(spaceAboveKeyboard: 538) == .fixed)
        #expect(MfpActionPlace.with(spaceAboveKeyboard: 407) == .fixed)
        // An iPhone 18 Pro on its side with the suggestions bar, at any text size; a small iPhone at 200%.
        #expect(MfpActionPlace.with(spaceAboveKeyboard: 178) == .scrolls)
        #expect(MfpActionPlace.with(spaceAboveKeyboard: 407, textScale: 2) == .scrolls)
    }
}
