import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// RF-ALI-ALIMENTO-022: the ingredient of a composite food by its barcode (port of the Android RfAliAlimento022Test).
@MainActor @Suite struct RfAliAlimento022Tests {
    /// A composite food being written, on "Escolha o ingrediente", with the reader open over it.
    private func reading(_ w: FoodsWorld) async throws -> (FoodFormModel, FoodPickerModel, FoodBarcodeModel) {
        let form = await w.form()
        form.edit { $0.name = "Iogurte com granola"; $0.basis = .ingredients; $0.servingName = "1 tigela" }
        let (picker, reader) = try await open(form)
        return (form, picker, reader)
    }

    private func open(_ form: FoodFormModel) async throws -> (FoodPickerModel, FoodBarcodeModel) {
        form.pickIngredient()
        let picker = try #require(form.picker)
        picker.debounce = .zero
        return (picker, try await openReader(picker))
    }

    private func openReader(_ picker: FoodPickerModel) async throws -> FoodBarcodeModel {
        picker.readBarcode()
        let reader = try #require(picker.reader)
        await reader.load()
        return reader
    }

    /// What `FoodBarcodeView` does with the outcome of its model.
    private func follow(_ picker: FoodPickerModel, _ reader: FoodBarcodeModel) async {
        switch reader.outcome {
        case .food(let id): await picker.replaceReader(.detail(id))
        case .list: picker.closeReader()
        case nil: break
        }
    }

    private func kept(_ form: FoodFormModel) {
        #expect(form.content?.form.name == "Iogurte com granola")
        #expect(form.content?.form.servingName == "1 tigela")
        #expect(form.content?.form.basis == .ingredients)
    }

    @Test("[RF-ALI-ALIMENTO-022] C01 Produto encontrado pela câmera - abre a quantidade e entra nos ingredientes; repetido, é recusado")
    func c01() async throws {
        let (form, picker, reader) = try await reading(FoodsWorld())
        await reader.scanned(yogurtCode, format: .ean13)
        await follow(picker, reader)
        #expect(picker.reader == nil)
        #expect(picker.food?.value?.name == "Iogurte natural integral")
        picker.quantity = "1"
        picker.add()
        #expect(form.picker == nil)
        kept(form)
        #expect(form.content?.form.ingredients.map(\.name) == ["Iogurte natural integral"])
        let (again, second) = try await open(form)
        await second.scanned(yogurtCode, format: .ean13)
        await follow(again, second)
        #expect(again.duplicate)
        again.quantity = "1"
        again.add()
        #expect(form.content?.form.ingredients.count == 1)
    }

    @Test("[RF-ALI-ALIMENTO-022] C02 Código digitado - o mesmo resultado da câmera")
    func c02() async throws {
        let (_, picker, reader) = try await reading(FoodsWorld())
        reader.typeCode()
        reader.setCode("1234567")
        await reader.searchTyped()
        #expect(reader.scan == .typing(text: "1234567", tried: true))
        reader.setCode(yogurtCode)
        await reader.searchTyped()
        await follow(picker, reader)
        #expect(picker.food?.value?.name == "Iogurte natural integral")
    }

    @Test("[RF-ALI-ALIMENTO-022] C03 Código não encontrado - cadastra pelo rótulo e mede o produto novo")
    func c03() async throws {
        let w = FoodsWorld()
        let (form, picker, reader) = try await reading(w)
        await reader.scanned(unknownCode, format: .ean13)
        #expect(reader.scan == .notFound(code: unknownCode, canCreate: true))
        await picker.replaceReader(.create(barcode: unknownCode))
        let register = try #require(picker.register)
        await register.load()
        #expect(register.content?.form.barcode == unknownCode)
        #expect(register.content?.form.perServing == true && register.byLabel)
        register.edit { $0.name = "Granola de pote"; $0.servingAmount = "40"; $0.carbsG = "26"; $0.proteinG = "4"; $0.fatG = "6" }
        #expect(await register.save() == nil)
        await picker.closeRegister()
        #expect(picker.register == nil && w.changes.notice == nil)
        #expect(picker.food?.value?.name == "Granola de pote")
        picker.quantity = "2"
        picker.add()
        kept(form)
        #expect(await form.save() == nil)
        let made = try #require(await w.state().family.first { $0.name == "Granola de pote" })
        let composite = try #require(await w.state().family.first { $0.name == "Iogurte com granola" })
        #expect(made.barcode == unknownCode)
        #expect(composite.composition?.ingredients.map(\.foodId) == [made.foodId])
    }

    @Test("[RF-ALI-ALIMENTO-022] C03 Código não encontrado - o produto novo que a leitura ainda não tem é lido de novo")
    func c03LateRead() async throws {
        let w = FoodsWorld()
        let (_, picker, _) = try await reading(w)
        let state = await w.state()
        let made = try #require((state.family + state.base).first { $0.barcode == yogurtCode })
        await w.gateway.update { s in s.family.removeAll { $0.foodId == made.foodId }; s.base.removeAll { $0.foodId == made.foodId } }
        picker.createdDelays = [.milliseconds(50), .milliseconds(50), .seconds(1)]
        let choosing = Task { await picker.choose(made.foodId, justCreated: true) }
        try await Task.sleep(for: .milliseconds(20))
        await w.gateway.update { $0.family.append(made) }
        await choosing.value
        #expect(picker.food?.value?.foodId == made.foodId)
    }

    @Test("[RF-ALI-ALIMENTO-022] C04 Desistir do código - volta a Escolha o ingrediente, com a busca e o formulário como estavam")
    func c04() async throws {
        let (form, picker, reader) = try await reading(FoodsWorld())
        picker.closeReader()
        picker.setText("leite")
        await picker.task?.value
        let found = picker.results?.value
        #expect(found?.isEmpty == false)
        let second = try await openReader(picker)
        #expect(second !== reader)
        await second.scanned(unknownCode, format: .ean13)
        second.closeScanner()
        await follow(picker, second)
        #expect(picker.reader == nil && picker.food == nil)
        #expect(picker.text == "leite" && picker.results?.value == found)
        // Giving up the registration also goes back to the search.
        _ = try await openReader(picker)
        await picker.replaceReader(.create(barcode: unknownCode))
        await picker.closeRegister()
        #expect(picker.register == nil && picker.food == nil && picker.text == "leite")
        picker.back()
        #expect(form.picker == nil)
        kept(form)
    }

    @Test("[RF-ALI-ALIMENTO-022] os alimentos do dia a dia continuam só com a busca pelo nome (DEC-2220)")
    func dailyFoods() async throws {
        let m = await FoodsWorld().targets()
        m.pickDailyFood()
        let picker = try #require(m.picker)
        #expect(!picker.readsBarcode)
        picker.readBarcode()
        #expect(picker.reader == nil)
    }
}
