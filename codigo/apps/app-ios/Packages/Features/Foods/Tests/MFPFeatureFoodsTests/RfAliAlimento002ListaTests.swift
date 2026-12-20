import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

// MARK: - "Ler código de barras" from the food list (RF-ALI-ALIMENTO-002, prototype Alimentos; port of the Android
// RfAliAlimento002ListaTest)

@MainActor @Suite struct RfAliAlimento002ListaTests {
    private func reader() async -> FoodBarcodeModel {
        let w = FoodsWorld()
        let m = FoodBarcodeModel(useCases: w.useCases, changes: w.changes)
        await m.load()
        return m
    }

    @Test("[RF-ALI-ALIMENTO-002] C01 Produto encontrado pela câmera, a partir da lista") func rfAliAlimento002C01Lista() async throws {
        let m = await reader()
        #expect(m.scan == .camera)
        await m.scanned(yogurtCode, format: .ean13)
        guard case .food(let id) = m.outcome else { Issue.record("no food found"); return }
        #expect(!id.isEmpty)
    }

    @Test("[RF-ALI-ALIMENTO-002] C02 Código digitado, a partir da lista") func rfAliAlimento002C02Lista() async throws {
        let m = await reader()
        m.typeCode()
        m.setCode(yogurtCode)
        await m.searchTyped()
        if case .food = m.outcome {} else { Issue.record("no food found") }
    }

    @Test("[RF-ALI-ALIMENTO-002] C03 Sem a câmera, buscar por nome volta à lista") func rfAliAlimento002C03Lista() async throws {
        let m = await reader()
        m.typeCode()
        #expect(m.scan == .typing(text: "", tried: false))
        m.closeScanner()
        #expect(m.outcome == .list)
    }

    @Test("[RF-ALI-ALIMENTO-002] C04 Código inválido, a partir da lista") func rfAliAlimento002C04Lista() async throws {
        let m = await reader()
        m.typeCode()
        m.setCode("78912A")
        await m.searchTyped()
        #expect(m.scan == .typing(text: "78912A", tried: true))
        #expect(m.outcome == nil)
    }

    @Test("[RF-ALI-ALIMENTO-008] C01 Código não encontrado oferece cadastrar com ele") func rfAliAlimento008C01Lista() async throws {
        let m = await reader()
        m.typeCode()
        m.setCode("7890000000017")
        await m.searchTyped()
        guard case .notFound(let code, _) = m.scan else { Issue.record("expected not found"); return }
        #expect(code == "7890000000017")
    }
}
