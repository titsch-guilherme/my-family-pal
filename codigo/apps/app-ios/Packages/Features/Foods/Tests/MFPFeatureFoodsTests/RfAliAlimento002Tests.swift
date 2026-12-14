import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

// MARK: - Barcode reader (RF-ALI-DIARIO-004, RF-ALI-ALIMENTO-002)

@MainActor @Suite struct RfAliAlimento002Tests {
    @Test("[RF-ALI-ALIMENTO-002] C01 Produto encontrado pela câmera") func rfAliAlimento002C01() async throws {
        let m = await FoodsWorld().add(meal: .dinner)
        m.openScanner()
        await m.scanned(yogurtCode, format: .ean13)
        let item = try #require(m.opening)
        #expect(item.name == "Iogurte natural integral" && item.quantity == 100)
        #expect(m.current?.found?.code == yogurtCode)
        // Values per 100 g of the label: 61 kcal.
        #expect(DiaryFmt.kcal(HowMuch(item, food: m.detailFood, quantity: "100").values.kcal) == "61")
    }

    @Test("[RF-ALI-ALIMENTO-002] C02 Código digitado") func rfAliAlimento002C02() async throws {
        let m = await FoodsWorld().add()
        m.typeCode()
        m.setCode(yogurtCode)
        await m.searchTyped()
        #expect(m.opening?.quantity == 100 && m.current?.found?.code == yogurtCode)
    }

    @Test("[RF-ALI-ALIMENTO-002] C03 Acesso à câmera negado") func rfAliAlimento002C03() async throws {
        let reader = StillBarcodeReader(access: .denied)
        #expect(await reader.requestAccess() == .denied)
        // Without the camera, typing the code and searching by name remain.
        let m = await FoodsWorld().add()
        m.openScanner()
        m.typeCode()
        #expect(m.current?.scan == .typing(text: "", tried: false))
        m.closeScanner()
        #expect(m.current?.scan == nil)
    }

    @Test("[RF-ALI-ALIMENTO-002] C04 Código inválido") func rfAliAlimento002C04() async throws {
        let m = await FoodsWorld().add()
        m.typeCode()
        for code in ["78912A", "123456789012345"] {
            m.setCode(code)
            await m.searchTyped()
            #expect(m.current?.scan == .typing(text: code, tried: true))
            #expect(m.opening == nil)
        }
        #expect(T.foodsErrorBarcode == "O código de barras tem de 8 a 14 números.")
    }
}
