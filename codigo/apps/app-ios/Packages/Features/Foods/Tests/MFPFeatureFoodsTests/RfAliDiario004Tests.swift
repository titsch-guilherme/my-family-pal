import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario004Tests {
    private func logged(_ w: FoodsWorld, _ member: String) async -> [DiaryEntry] {
        await w.state().entries.filter { $0.memberId == member }.map(\.entry)
    }

    @Test("[RF-ALI-DIARIO-004] C01 Produto encontrado") func rfAliDiario004C01() async throws {
        let w = FoodsWorld()
        let m = await w.add(member: "marina", meal: .dinner)
        m.openScanner()
        await m.scanned(yogurtCode, format: .ean13)
        let item = try #require(m.opening)
        #expect(T.addFoodProductFoundAt(item.name) == "Iogurte natural integral encontrado")
        await m.log([HowMuch(item, food: m.detailFood, quantity: "100").chosen])
        let entry = try #require(await logged(w, "marina").last)
        #expect(entry.name == "Iogurte natural integral" && entry.meal == .dinner && m.done)
    }

    @Test("[RF-ALI-DIARIO-004] C02 Pouca luz") func rfAliDiario004C02() {
        T.portuguese = true
        // The camera reports low light; the screen offers the flashlight and never turns it on by itself (ADR-0048 item 5).
        #expect(T.addFoodLowLight == "Está escuro. Ligue a lanterna para ler o código.")
    }

    @Test("[RF-ALI-DIARIO-004] C03 Digitar o código") func rfAliDiario004C03() async throws {
        let m = await FoodsWorld().add()
        #expect(T.addFoodCodeHint == "Os números embaixo das barras, de 8 a 14 dígitos.")
        m.typeCode()
        m.setCode("789 1234 567895")
        await m.searchTyped()
        #expect(m.current?.found?.code == yogurtCode)
    }

    @Test("[RF-ALI-DIARIO-004] C04 Produto não encontrado") func rfAliDiario004C04() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .dinner)
        m.openScanner()
        await m.scanned(unknownCode, format: .ean13)
        #expect(m.current?.scan == .notFound(code: unknownCode, canCreate: true))
        // The form opens with the code filled in (RF-ALI-ALIMENTO-008) and, saved, goes back to log the product.
        let form = await w.form(barcode: unknownCode)
        form.edit { $0.name = "Biscoito de polvilho"; $0.carbsG = "80"; $0.proteinG = "2"; $0.fatG = "15" }
        #expect(await form.save() == nil)
        #expect(w.changes.notice == .createdWithCode(unknownCode))
        await m.load()
        let item = try #require(m.opening)
        #expect(item.name == "Biscoito de polvilho" && m.current?.found?.code == unknownCode)
        await m.log([HowMuch(item, food: m.detailFood, quantity: "100").chosen])
        #expect(await logged(w, "guilherme").last?.name == "Biscoito de polvilho")
    }

    @Test("[RF-ALI-DIARIO-004] C05 Dependente com conta") func rfAliDiario004C05() async throws {
        let w = FoodsWorld(persona: .dependent)
        let m = await w.add(member: "lia", meal: .afternoonSnack)
        m.openScanner()
        await m.scanned(yogurtCode, format: .ean13)
        await m.log([HowMuch(try #require(m.opening), food: m.detailFood, quantity: "100").chosen])
        #expect(await logged(w, "lia").last?.name == "Iogurte natural integral")
    }

    @Test("[RF-ALI-DIARIO-004] C05 Dependente com conta, produto que não existe") func rfAliDiario004C05Unknown() async throws {
        let m = await FoodsWorld(persona: .dependent).add(member: "lia", meal: .afternoonSnack)
        m.openScanner()
        await m.scanned(unknownCode, format: .ean13)
        #expect(m.current?.scan == .notFound(code: unknownCode, canCreate: false))
        #expect(T.addFoodOnlyAdultsCreate.hasPrefix("Só um adulto da família cadastra alimentos"))
    }

    @Test("[RF-ALI-DIARIO-004] Leitura com dígito verificador errado é ignorada e UPC vira EAN-13") func checkDigit() async throws {
        #expect(Barcodes.scanned("7891234567894", format: .ean13) == nil)
        #expect(Barcodes.scanned("012345678905", format: .upcA) == "0012345678905")
        #expect(Barcodes.scanned("01234558", format: .upcE) == "0012345000058")
        let m = await FoodsWorld().add()
        m.openScanner()
        await m.scanned("7891234567894", format: .ean13)
        #expect(m.current?.scan == .camera && m.opening == nil)
    }
}
