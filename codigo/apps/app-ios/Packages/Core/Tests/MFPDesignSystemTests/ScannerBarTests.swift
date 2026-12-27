import CoreGraphics
import Testing
@testable import MFPDesignSystem

/// The bar of the barcode reader (`.mfp-scanner__bar`): "Lanterna" and "Digitar o código".
@Suite("Barra do leitor") struct ScannerBarTests {
    @Test("com espaço, cada botão fica do tamanho do rótulo")
    func labelsThatFit() {
        #expect(ScannerBar.widths(ideal: [138, 198], in: 400) == [138, 198])
        #expect(ScannerBar.widths(ideal: [138, 198], in: 348) == [138, 198])
        #expect(ScannerBar.widths(ideal: [198], in: 326) == [198])
        #expect(ScannerBar.widths(ideal: [], in: 326) == [])
    }

    @Test("sem espaço, o último botão fica com a largura que sobra")
    func lastTakesTheRest() {
        #expect(ScannerBar.widths(ideal: [138, 198], in: 326) == [138, 176])
    }

    @Test("com letra muito grande, os dois botões dividem a barra")
    func veryLargeText() {
        #expect(ScannerBar.widths(ideal: [300, 420], in: 326) == [157, 157])
        #expect(ScannerBar.widths(ideal: [400], in: 326) == [326])
    }
}
