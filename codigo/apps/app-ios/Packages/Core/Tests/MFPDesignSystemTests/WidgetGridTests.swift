import SwiftUI
import Testing
@testable import MFPDesignSystem

/// Placement of the widgets on the panel (3-aprovado/Widget), the same cases as Android.
@Suite struct WidgetGridTests {
    private func cells(_ columns: Int, _ spans: Int...) -> [WidgetCell] { placeWidgets(spans, columns: columns) }
    private func cell(_ row: Int, _ column: Int, _ span: Int) -> WidgetCell { WidgetCell(row: row, column: column, span: span) }

    @Test("[RF-INI-PAINEL-001] C03 colunas pela largura da área", arguments: [(358, 2), (599.9, 2), (600, 4), (899.9, 4), (900, 6)] as [(CGFloat, Int)])
    func columns(width: CGFloat, columns: Int) { #expect(widgetColumns(width) == columns) }

    @Test("[RF-INI-PAINEL-001] C02 dois circulares ficam lado a lado no celular")
    func circlesSideBySide() { #expect(cells(2, 2, 1, 1, 2) == [cell(0, 0, 2), cell(1, 0, 1), cell(1, 1, 1), cell(2, 0, 2)]) }

    @Test("o lugar que sobrou antes de um retangular é do próximo que cabe")
    func dense() { #expect(cells(2, 1, 2, 1) == [cell(0, 0, 1), cell(1, 0, 2), cell(0, 1, 1)]) }

    @Test("na grade maior os vizinhos entram na mesma linha e a linha inteira fica sozinha")
    func wide() {
        #expect(cells(4, 2, 2, 4, 2, 1, 1) == [cell(0, 0, 2), cell(0, 2, 2), cell(1, 0, 4), cell(2, 0, 2), cell(2, 2, 1), cell(2, 3, 1)])
        #expect(cells(2, 6) == [cell(0, 0, 2)])
    }

    @Test("grade vazia")
    func none() { #expect(cells(2).isEmpty) }

    /// Height of the grid drawn at `width`, in whole points: the row heights and the gaps.
    @MainActor private func height(_ width: CGFloat, @ViewBuilder _ content: () -> some View) -> Int? {
        ImageRenderer(content: MfpWidgetGrid { content() }.frame(width: width)).nsOrUIImageSize.map { Int($0.height.rounded()) }
    }

    @Test("[RF-INI-PAINEL-001] C02 e C03 retangular de 168, circular do tamanho da coluna e no máximo 220")
    @MainActor func sizes() {
        let rect = MfpWidget(.rect) { MfpWidgetHead("Diário da família") }
        let circle = MfpWidget(.circle) { MfpWidgetValue("3 de 5") }
        #expect(height(358) { rect } == 168)
        #expect(height(358) { rect; circle; circle } == 168 + 12 + 173)
        let week = MfpWidget(.square) { MfpWidgetHead("Treinos"); MfpWidgetValue("3 treinos"); MfpWidgetMeta("nesta semana") } foot: { MfpWidgetWeek([MfpWidgetWeekDay(initial: "S", tones: [1, 3])]) }
        #expect(height(358) { week } == 173)
        #expect(height(596) { circle } == 220)
        // Six columns of 160 pt: the three on one row.
        #expect(height(1040) { rect; circle; circle } == 168)
    }
}

private extension ImageRenderer {
    @MainActor var nsOrUIImageSize: CGSize? {
        #if canImport(UIKit)
        uiImage?.size
        #else
        nsImage?.size
        #endif
    }
}
