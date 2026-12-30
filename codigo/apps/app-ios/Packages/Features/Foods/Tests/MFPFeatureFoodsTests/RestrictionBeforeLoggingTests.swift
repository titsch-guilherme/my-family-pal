import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// "Registrar" of "Quanto?" asks about a restriction of the member also when the reads it needs are late or failed
/// (review of PR 998, the same as PR 983 in the menu).
@MainActor @Suite struct RestrictionBeforeLoggingTests {
    private let curry = Chosen(kind: .recipe, itemId: Curry.recipe, name: "Frango ao curry com arroz", unitValues: Macros(620, 40, 60, 20), quantity: 1, measureName: "serving")

    private func conflicts(_ m: AddFoodModel, _ c: Chosen) -> [String] {
        HowMuch(c, food: m.detailFood, recipe: m.detailRecipe, quantity: "1", excluded: m.current?.excluded ?? []).conflicts
    }

    private func waiting(_ w: FoodsWorld, _ id: String) async throws {
        var tries = 0
        while await w.gateway.waitingReads(of: id) == 0, tries < 200 {
            try await Task.sleep(for: .milliseconds(5))
            tries += 1
        }
        #expect(await w.gateway.waitingReads(of: id) > 0)
    }

    @Test("[RF-ALI-DIARIO-003] C06 Alimento com restrição do membro - a receita aberta de Recentes ou Favoritos também avisa") func recent() async {
        let m = await FoodsWorld().add(meal: .lunch)
        // As the lists bring it: without the allergens.
        #expect(curry.allergens.isEmpty)
        await m.openDetail(curry)
        #expect(conflicts(m, curry) == ["milk"])
    }

    @Test("[RF-ALI-DIARIO-003] C06 Alimento com restrição do membro - Registrar espera as restrições e os detalhes que ainda carregam",
          arguments: ["guilherme", Curry.recipe])
    func late(_ id: String) async throws {
        let w = FoodsWorld()
        await w.gateway.holdReads(of: id)
        let m = AddFoodModel(useCases: w.useCases, changes: w.changes, meal: .lunch)
        let load = Task { await m.load() }
        while m.current == nil { await Task.yield() }
        let open = Task { await m.openDetail(curry) }
        try await waiting(w, id)
        if id != Curry.recipe { await open.value }
        #expect(conflicts(m, curry).isEmpty)
        let ready = Task { await m.readyToLog(curry) }
        while !m.checking { await Task.yield() }
        await w.gateway.answerReads(of: id)
        #expect(await ready.value)
        #expect(conflicts(m, curry) == ["milk"] && !m.checking)
        await load.value
        await open.value
    }

    @Test("[RF-ALI-DIARIO-003] C06 Alimento com restrição do membro - Registrar lê de novo o que falhou", arguments: ["guilherme", Curry.recipe])
    func failedOnce(_ id: String) async {
        let w = FoodsWorld()
        await w.gateway.failReads(of: id, times: 1)
        let m = await w.add(meal: .lunch)
        await m.openDetail(curry)
        #expect(conflicts(m, curry).isEmpty)
        #expect(await m.readyToLog(curry))
        #expect(conflicts(m, curry) == ["milk"])
    }

    @Test("[RF-ALI-DIARIO-003] C06 Alimento com restrição do membro - o que falha de novo mostra o erro e não registra", arguments: ["guilherme", Curry.recipe])
    func failsAgain(_ id: String) async {
        let w = FoodsWorld()
        await w.gateway.failReads(of: id, times: 2)
        let m = await w.add(meal: .lunch)
        await m.openDetail(curry)
        #expect(m.error == nil)
        #expect(await m.readyToLog(curry) == false)
        #expect(m.error == ActionError(FoodsError(.network, "offline")) && !m.checking)
        // The next tap reads again, and asks.
        #expect(await m.readyToLog(curry))
        #expect(conflicts(m, curry) == ["milk"] && m.error == nil)
    }

    @Test("[RF-ALI-DIARIO-003] C06 Alimento com restrição do membro - a dieta também avisa (RN-ALI-DIARIO-012)") func diet() async {
        let w = FoodsWorld { s in
            s.restrictions["guilherme"] = DietaryRestrictions(diet: "vegetarian", restrictions: [], excludedAllergens: [])
            for i in s.recipes.indices where s.recipes[i].recipeId == Curry.recipe { s.recipes[i].notForDiets = ["vegetarian"] }
        }
        let m = await w.add(meal: .lunch)
        await m.openDetail(curry)
        #expect(await m.readyToLog(curry))
        let h = HowMuch(curry, food: nil, recipe: m.detailRecipe, quantity: "1", excluded: m.current?.excluded ?? [], diet: m.current?.diet)
        #expect(h.conflicts.isEmpty && h.dietConflict)
    }

    @Test("[RF-ALI-DIARIO-003] C01 Buscar e registrar um alimento - quem não tem restrição registra mesmo sem os detalhes") func withoutRestrictions() async {
        let w = FoodsWorld { $0.restrictions = [:] }
        await w.gateway.failReads(of: Curry.recipe)
        let m = await w.add(meal: .lunch)
        await m.openDetail(curry)
        #expect(await m.readyToLog(curry))
        #expect(m.error == nil)
    }

    @Test("[RF-ALI-DIARIO-003] C06 Alimento com restrição do membro - Voltar durante a espera não registra") func left() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .lunch)
        await w.gateway.holdReads(of: Curry.recipe)
        let open = Task { await m.openDetail(curry) }
        try await waiting(w, Curry.recipe)
        let ready = Task { await m.readyToLog(curry) }
        while !m.checking { await Task.yield() }
        m.closeDetail()
        await w.gateway.answerReads(of: Curry.recipe)
        #expect(await ready.value == false)
        await open.value
        #expect(m.detailRecipe == nil)
    }

    @Test("[RF-ALI-DIARIO-019] C02 Registrar uma receita com flexíveis - a resposta atrasada de outra receita não toma o lugar da aberta") func lateRecipe() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .lunch)
        let other = try #require(await w.state().recipes.first { $0.recipeId != Curry.recipe })
        await w.gateway.holdReads(of: other.recipeId)
        let first = Task { await m.openDetail(Chosen(kind: .recipe, itemId: other.recipeId, name: other.name, unitValues: other.perServing, quantity: 1)) }
        try await waiting(w, other.recipeId)
        await m.openDetail(curry)
        #expect(m.detailRecipe?.recipeId == Curry.recipe)
        await w.gateway.answerReads(of: other.recipeId)
        await first.value
        #expect(m.detailRecipe?.recipeId == Curry.recipe)
    }
}
