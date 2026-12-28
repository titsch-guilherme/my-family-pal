import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts

// RF-SAU-EXECUCAO-002, mocked layer (DEC-261, DEC-291): the check of the set row, read and tapped with ViewInspector.
@MainActor @Suite(.serialized) struct RfSauExecucao002ScreenTests {
    @Test("[RF-SAU-EXECUCAO-002] C01 O \"✓\" da série recebe o toque nos 44 pt, e não só no ícone e no contorno",
          arguments: [MfpSetRow.State.current, .pending, .done])
    func theWholeCheckAnswers(_ state: MfpSetRow.State) throws {
        var taps = 0
        let row = MfpSetRow(index: 1, state: state, load: "14", reps: "12", checkLabel: "Registrar série 1") { taps += 1 }
        let button = try row.inspect().find(ViewType.Button.self)
        let icon = try button.labelView().find(MfpStrokeIcon.self)
        // Both on the label: outside the button they would take the space, but not the touch (DIV-2391).
        let size = try icon.fixedFrame()
        #expect(size.width == 44 && size.height == 44)
        #expect(throws: Never.self) { try icon.contentShape(Rectangle.self) }
        try button.tap()
        #expect(taps == 1)
    }
}
