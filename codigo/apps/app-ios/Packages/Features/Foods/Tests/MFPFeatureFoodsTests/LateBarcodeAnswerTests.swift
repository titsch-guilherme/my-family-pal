import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// The answer of a code that arrives after the person left the step it was asked in (DIV-2222), in the two readers.
@MainActor @Suite struct LateBarcodeAnswerTests {
    /// The service answers a code only when the test says so.
    private func slow() async -> FoodsWorld {
        let w = FoodsWorld()
        await w.gateway.holdLookups()
        return w
    }

    /// Waits until the search reached the service.
    private func asked(_ w: FoodsWorld, _ count: Int = 1) async throws {
        var tries = 0
        while await w.gateway.lookups < count, tries < 200 {
            try await Task.sleep(for: .milliseconds(5))
            tries += 1
        }
        #expect(await w.gateway.lookups == count)
    }

    @Test("[RF-ALI-ALIMENTO-002] C02 Código digitado, a partir da lista - a resposta que chega depois de Voltar é ignorada (DIV-2222)", arguments: [false, true])
    func listReader(fails: Bool) async throws {
        let w = await slow()
        let m = FoodBarcodeModel(useCases: w.useCases, changes: w.changes)
        await m.load()
        m.typeCode()
        m.setCode(yogurtCode)
        let search = Task { await m.searchTyped() }
        try await asked(w)
        if fails { await w.gateway.fail(with: FoodsError(.network, "offline")) }
        m.openScanner()
        // The same step again: the first answer is not for it.
        m.typeCode()
        await w.gateway.answerLookups()
        await search.value
        #expect(m.scan == .typing(text: "", tried: false))
        #expect(m.outcome == nil && m.error == nil)
    }

    @Test("[RF-ALI-ALIMENTO-002] C02 Código digitado, em Adicionar alimento - a resposta que chega depois de Voltar é ignorada (DIV-2222)", arguments: [false, true])
    func addFoodReader(fails: Bool) async throws {
        let w = await slow()
        let m = await w.add(meal: .dinner)
        m.typeCode()
        m.setCode(yogurtCode)
        let search = Task { await m.searchTyped() }
        try await asked(w)
        if fails { await w.gateway.fail(with: FoodsError(.network, "offline")) }
        m.openScanner()
        m.typeCode()
        await w.gateway.answerLookups()
        await search.value
        #expect(m.current?.scan == .typing(text: "", tried: false))
        #expect(m.opening == nil && m.current?.found == nil && m.error == nil)
    }

    @Test("[RF-ALI-ALIMENTO-002] C01 Produto encontrado pela câmera - o código lido de novo durante a busca não é buscado outra vez (DIV-2222)")
    func cameraReadsAgain() async throws {
        let w = await slow()
        let m = await w.add(meal: .dinner)
        m.openScanner()
        let search = Task { await m.scanned(yogurtCode, format: .ean13) }
        try await asked(w)
        await m.scanned(yogurtCode, format: .ean13)
        await w.gateway.answerLookups()
        await search.value
        #expect(m.opening?.name == "Iogurte natural integral")
        m.opening = nil
        await m.scanned(yogurtCode, format: .ean13)
        #expect(m.opening == nil)
        #expect(await w.gateway.lookups == 1)
    }
}
