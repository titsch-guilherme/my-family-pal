import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// RF-ALI-RECEITA-013, the reader's side: what it finds or registers goes back to the recipe (the recipe's side is in
/// MFPFeatureRecipes; port of the Android RfAliReceita013ReaderTest).
@MainActor @Suite struct RfAliReceita013ReaderTests {
    private func reader(_ w: FoodsWorld = FoodsWorld()) async -> FoodBarcodeModel {
        let m = FoodBarcodeModel(useCases: w.useCases, changes: w.changes)
        await m.load()
        return m
    }

    @Test("[RF-ALI-RECEITA-013] C01 Produto encontrado pela câmera - volta para a receita")
    func rfAliReceita013C01() async {
        let m = await reader()
        await m.scanned(yogurtCode, format: .ean13)
        #expect(m.outcome == .food("alimento-iogurte-natural-integral"))
    }

    @Test("[RF-ALI-RECEITA-013] C02 Código digitado")
    func rfAliReceita013C02() async {
        let m = await reader()
        m.typeCode()
        m.setCode(yogurtCode)
        await m.searchTyped()
        #expect(m.outcome == .food("alimento-iogurte-natural-integral"))
    }

    @Test("[RF-ALI-RECEITA-013] C03 Código não encontrado - o cadastro abre pelo rótulo com o código")
    func rfAliReceita013C03() async throws {
        let w = FoodsWorld()
        let m = await reader(w)
        await m.scanned(unknownCode, format: .ean13)
        #expect(m.scan == .notFound(code: unknownCode, canCreate: true))
        let models = FoodsScreenModels()
        models.prepare(.create(barcode: unknownCode), asked: true, useCases: w.useCases, changes: w.changes)
        let form = try #require(models.form)
        await form.load()
        #expect(form.content?.form.barcode == unknownCode)
        #expect(form.content?.form.perServing == true)
        form.edit { $0.name = "Granola de pote"; $0.servingAmount = "40"; $0.carbsG = "26"; $0.proteinG = "4"; $0.fatG = "6" }
        #expect(await form.save() == nil)
        let made = try #require(await w.state().family.first { $0.name == "Granola de pote" })
        #expect(form.savedId == made.foodId)
    }

    @Test("[RF-ALI-ALIMENTO-008] C01 Código desconhecido - em Alimentos, o cadastro continua por 100 g")
    func ownFormStaysPer100() async throws {
        let w = FoodsWorld()
        let models = FoodsScreenModels()
        models.prepare(.create(barcode: unknownCode), useCases: w.useCases, changes: w.changes)
        let form = try #require(models.form)
        await form.load()
        #expect(form.content?.form.perServing == false)
    }

    @Test("[RF-ALI-RECEITA-013] C05 Desistir do código - Buscar pelo nome volta sem ingrediente")
    func rfAliReceita013C05() async {
        let m = await reader()
        await m.scanned(unknownCode, format: .ean13)
        m.closeScanner()
        #expect(m.outcome == .list)
    }
}
