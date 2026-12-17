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
