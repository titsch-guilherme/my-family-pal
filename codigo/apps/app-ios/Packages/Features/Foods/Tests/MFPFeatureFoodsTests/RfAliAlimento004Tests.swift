import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliAlimento004Tests {
    @Test("[RF-ALI-ALIMENTO-004] C01 Adicionar") func rfAliAlimento004C01() async throws {
        let w = FoodsWorld()
        let m = await w.detail("alimento-iogurte-natural-integral")
        let spoon = try #require(m.content?.food.measures.first { $0.name == "colher de sopa" || $0.kind == "tablespoon" })
        m.choose(spoon.measureId)
        #expect(await m.addToFamily())
        let copy = try #require(await w.state().family.first { $0.fromBaseFoodId == "alimento-iogurte-natural-integral" })
        #expect(copy.measures.first?.baseAmount == spoon.baseAmount)
        #expect(w.changes.notice == .addedToFamily("Iogurte natural integral"))
    }

    @Test("[RF-ALI-ALIMENTO-004] C02 Já adicionado") func rfAliAlimento004C02() async throws {
        let w = FoodsWorld(edit: { s in
            var copy = s.base.first { $0.foodId == "alimento-iogurte-natural-integral" }!
            copy.foodId = "copia"; copy.fromBaseFoodId = "alimento-iogurte-natural-integral"
            s.family.append(copy)
        })
        let m = await w.detail("alimento-iogurte-natural-integral")
        #expect(m.content?.alreadyInFamily == true)
        #expect(m.content?.offersAddToFamily == false)
    }

    @Test("[RF-ALI-ALIMENTO-004] C02 Já adicionado por outra pessoa com a tela aberta") func rfAliAlimento004C02WhileOpen() async throws {
        let w = FoodsWorld()
        let m = await w.detail("alimento-iogurte-natural-integral")
        #expect(m.content?.offersAddToFamily == true)
        let c = try #require(m.content)
        _ = try await w.useCases.addToFamily(c.context, c.food, measure: nil)
        #expect(!(await m.addToFamily()))
        #expect(m.content?.alreadyInFamily == true)
    }

    @Test("[RF-ALI-ALIMENTO-004] C03 Porção de 100 g como padrão") func rfAliAlimento004C03() async throws {
        let w = FoodsWorld()
        let m = await w.detail("alimento-arroz-branco-cozido")
        m.choose(grams100)
        #expect(await m.addToFamily())
        let copy = try #require(await w.state().family.first { $0.fromBaseFoodId == "alimento-arroz-branco-cozido" })
        #expect(copy.measures.first?.baseAmount == 100)
    }

    @Test("[RF-ALI-ALIMENTO-004] C01 Adicionar: a lista relê sozinha quando a projeção atrasa (DIV-1171)") func rfAliAlimento004C01ProjectionBehind() async throws {
        let w = FoodsWorld(edit: { $0.family = [] })
        let list = await w.list()
        list.rereadDelay = .milliseconds(50)
        let detail = await w.detail("alimento-iogurte-natural-integral")
        let food = try #require(detail.content)
        // The first read after the command still answers without the copy.
        w.changes.changed(.addedToFamily(food.food.name))
        await list.load()
        #expect(list.state.value?.results.value?.family.isEmpty == true)
        _ = try await w.useCases.addToFamily(food.context, food.food, measure: nil)
        await list.rereadTask?.value
        #expect(list.state.value?.results.value?.family.count == 1)
    }
}
