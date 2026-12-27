import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// The form another section opened answers that section only while it is the one it opened (DIV-1305).
@MainActor @Suite struct FoodAskedByRecipeTests {
    private func asked() -> FoodsFlow {
        let w = FoodsWorld()
        let flow = FoodsFlow(stack: [.create(barcode: nil)])
        _ = FoodsRootView(useCases: w.useCases, changes: w.changes, flow: flow, onCreateDone: { _ in })
        return flow
    }

    @Test("[RF-ALI-RECEITA-003] C05 Alimento que não está no catálogo: fechar o cadastro volta à receita")
    func answers() { #expect(asked().answersRequest) }

    @Test("[RF-ALI-RECEITA-003] C05 Alimento que não está no catálogo: depois de ir ao catálogo, um cadastro novo fica em Alimentos")
    func leftForTheCatalog() {
        let flow = asked()
        flow.stack = []
        flow.push(.create(barcode: nil))
        #expect(!flow.answersRequest)
    }

    @Test("[RF-ALI-ALIMENTO-005] C01 Cadastro: aberto pela própria lista, fica em Alimentos")
    func ownForm() {
        let w = FoodsWorld()
        let flow = FoodsFlow(stack: [.create(barcode: nil)])
        _ = FoodsRootView(useCases: w.useCases, changes: w.changes, flow: flow)
        #expect(!flow.answersRequest)
    }
}
