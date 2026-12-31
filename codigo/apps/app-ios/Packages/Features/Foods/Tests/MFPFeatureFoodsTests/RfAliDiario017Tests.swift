import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario017Tests {
    @Test("[RF-ALI-DIARIO-017] C01 Juntar e registrar") func rfAliDiario017C01() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .breakfast)
        let before = await w.state().entries.count
        let quick = m.current!.quick.recent + m.current!.quick.favorites
        let bread = try #require(quick.first { $0.name == "Pão italiano" })
        let banana = try #require(quick.first { $0.name == "Banana" })
        m.toggle(.of(bread))
        m.toggle(.of(banana))
        #expect(m.current!.chosen.count == 2)
        await m.log(m.current!.chosen)
        let added = await logged(w).suffix(2)
        #expect(await w.state().entries.count == before + 2)
        #expect(added.map(\.name) == ["Pão italiano", "Banana"])
        #expect(added.allSatisfy { $0.meal == .breakfast })
        #expect(m.done)
        // Back in the diary, the snackbar says what was logged.
        let notice = try #require(w.changes.notice)
        #expect(noticeText(notice) == "2 itens registrados no café da manhã.")
    }

    @Test("[RF-ALI-DIARIO-017] C02 Desistir") func rfAliDiario017C02() async throws {
        let w = FoodsWorld()
        let m = await w.add()
        let before = await w.state().entries.count
        let quick = m.current!.quick.recent
        for name in ["Pão italiano", "Banana"] { if let q = quick.first(where: { $0.name == name }) { m.toggle(.of(q)) } }
        #expect(DiaryFmt.discardTitle(m.current!.chosen.count) == "Descartar 2 itens escolhidos?")
        #expect(await w.state().entries.count == before)
        #expect(!m.done)
    }

    private let milk = "Contém leite: atenção à intolerância à lactose de Guilherme"

    /// Yogurt and granola of "Favoritos" and the chicken curry, for the afternoon snack: two with milk.
    private func three(_ edit: (@Sendable (inout FakeFoodsState) -> Void)? = nil) async throws -> (FoodsWorld, AddFoodModel) {
        let w = FoodsWorld(edit: edit)
        let m = await w.add(meal: .afternoonSnack)
        let quick = m.current!.quick.recent + m.current!.quick.favorites
        for name in ["Iogurte natural integral", "Granola"] { m.toggle(.of(try #require(quick.first { $0.name == name }))) }
        m.toggle(.of(try #require(await search(m, "curry")?.recipes.first { $0.name == "Frango ao curry com arroz" })))
        #expect(m.current!.chosen.count == 3)
        return (w, m)
    }

    @Test("[RF-ALI-DIARIO-017] C03 Itens com restrição - um aviso só, com os dois em conflito; Registrar grava os três") func rfAliDiario017C03() async throws {
        let (w, m) = try await three()
        let before = await w.state().entries.count
        await m.logChosen()
        let warning = try #require(m.warning)
        #expect(warning.conflicts.map(\.name) == ["Iogurte natural integral", "Frango ao curry com arroz"])
        #expect(warning.conflicts.allSatisfy { $0.reasons == [milk] } && warning.total == 3)
        #expect(T.addFoodRestrictionListTitle("2") == "Atenção a 2 itens")
        #expect(T.addFoodRestrictionListConfirm("3") == "O aviso não impede: registrar os 3 itens mesmo assim?")
        #expect(await w.state().entries.count == before && !m.done)
        await m.logWarned()
        #expect(await w.state().entries.count == before + 3)
        #expect(m.warning == nil && m.done)
        #expect(noticeText(try #require(w.changes.notice)) == "3 itens registrados no lanche da tarde.")
    }

    @Test("[RF-ALI-DIARIO-017] C03 alérgeno e dieta do mesmo item - um motivo por linha") func allergenAndDiet() async throws {
        let (_, m) = try await three { s in
            s.restrictions["guilherme"] = DietaryRestrictions(diet: "vegetarian", restrictions: ["lactose-intolerance"], excludedAllergens: ["milk"])
            for i in s.recipes.indices where s.recipes[i].recipeId == Curry.recipe { s.recipes[i].notForDiets = ["vegetarian", "vegan"] }
        }
        await m.logChosen()
        let curry = try #require(m.warning?.conflicts.last)
        #expect(curry.reasons == [milk, "Não combina com a dieta vegetariana de Guilherme"])
        #expect(curry.title == "\(milk). Não combina com a dieta vegetariana de Guilherme")   // the title with one item (DIV-2587)
    }

    @Test("[RF-ALI-DIARIO-017] C04 Cancelar o aviso - nada registrado, e os três seguem escolhidos com as mesmas quantidades") func rfAliDiario017C04() async throws {
        let (w, m) = try await three()
        let chosen = m.current!.chosen, before = await w.state().entries.count
        await m.logChosen()
        m.cancelLog()
        #expect(m.warning == nil && m.current!.chosen == chosen)
        #expect(await w.state().entries.count == before && !m.done)
        // Asked again, it warns again.
        await m.logChosen()
        #expect(m.warning != nil)
    }

    @Test("[RF-ALI-DIARIO-017] C03 o que não foi lido não registra e avisa; quando a leitura volta, pergunta", arguments: ["guilherme", Curry.recipe])
    func unread(_ id: String) async throws {
        let (w, m) = try await three()
        let before = await w.state().entries.count
        await w.gateway.failReads(of: id, times: 1)
        await m.logChosen()
        #expect(m.error == ActionError(FoodsError(.network, "offline")) && m.warning == nil && !m.checkingChosen)
        #expect(await w.state().entries.count == before)
        await m.logChosen()
        #expect(m.warning?.conflicts.count == 2 && m.error == nil)
    }

    @Test("[RF-ALI-DIARIO-017] C03 item desmarcado enquanto as leituras chegam - não registra nem pergunta pelo pedido antigo") func changedMeanwhile() async throws {
        let (w, m) = try await three()
        let before = await w.state().entries.count
        await w.gateway.holdReads(of: Curry.recipe)
        let asked = Task { await m.logChosen() }
        while await w.gateway.waitingReads(of: Curry.recipe) == 0 { await Task.yield() }
        #expect(m.checkingChosen)
        m.toggle(try #require(m.current!.chosen.last))
        #expect(!m.checkingChosen)
        await w.gateway.answerReads(of: Curry.recipe)
        await asked.value
        #expect(m.warning == nil && m.error == nil && !m.done)
        #expect(await w.state().entries.count == before)
        await m.logChosen()
        #expect(m.warning?.conflicts.map(\.name) == ["Iogurte natural integral"] && m.warning?.total == 2)
    }

    @Test("[RF-ALI-DIARIO-017] C03 item desmarcado e remarcado depois da resposta - o botão volta a perguntar") func changedAndBack() async throws {
        let (w, m) = try await three()
        let chosen = m.current!.chosen, last = try #require(chosen.last)
        await w.gateway.holdReads(of: Curry.recipe)
        let asked = Task { await m.logChosen() }
        while await w.gateway.waitingReads(of: Curry.recipe) == 0 { await Task.yield() }
        m.toggle(last)
        await w.gateway.answerReads(of: Curry.recipe)
        await asked.value
        m.toggle(last)
        #expect(m.current!.chosen == chosen && !m.checkingChosen && m.warning == nil)
        await m.logChosen()
        #expect(m.warning?.conflicts.count == 2)
    }

    /// With "peanut" nothing conflicts, and the late answer would log the three without asking.
    @Test("[RF-ALI-DIARIO-017] C03 \"Quanto?\" aberto enquanto as leituras chegam - o pedido é cancelado: não registra nem pergunta por cima",
          arguments: ["milk", "peanut"], [false, true])
    func amountOpenedMeanwhile(_ allergen: String, closedBefore: Bool) async throws {
        let (w, m) = try await three { $0.restrictions["guilherme"] = DietaryRestrictions(diet: nil, restrictions: [], excludedAllergens: [allergen]) }
        let chosen = m.current!.chosen, before = await w.state().entries.count
        await w.gateway.holdReads(of: Curry.recipe)
        let asked = Task { await m.logChosen() }
        while await w.gateway.waitingReads(of: Curry.recipe) == 0 { await Task.yield() }
        #expect(m.checkingChosen)
        await m.openDetail(try #require(chosen.first))
        #expect(!m.checkingChosen)
        if closedBefore { m.closeDetail() }
        await w.gateway.answerReads(of: Curry.recipe)
        await asked.value
        #expect(m.warning == nil && m.error == nil && !m.done && !m.checkingChosen)
        #expect(await w.state().entries.count == before && m.current!.chosen == chosen)
    }

    @Test("[RF-ALI-DIARIO-017] C03 item apagado do catálogo - quem responde é o serviço") func deletedMeanwhile() async throws {
        let (w, m) = try await three { $0.restrictions["guilherme"] = DietaryRestrictions(diet: nil, restrictions: ["peanut-allergy"], excludedAllergens: ["peanut"]) }
        await w.gateway.update { $0.recipes.removeAll { $0.recipeId == Curry.recipe } }
        await m.logChosen()
        #expect(m.warning == nil && m.error?.code == "recipe-not-found")
    }

    @Test("[RF-ALI-DIARIO-017] Com um item escolhido, os textos ficam no singular (DIV-2475)") func singular() {
        #expect(DiaryFmt.logChosen(1) == "Registrar 1 item")
        #expect(DiaryFmt.logChosen(2) == "Registrar 2 itens")
        #expect(DiaryFmt.chosenSummary(1, kcal: 227) == "Escolhido: 1 item · 227 kcal. A quantidade e a medida podem ser ajustadas antes de registrar.")
        #expect(DiaryFmt.chosenSummary(2, kcal: 227) == "Escolhidos: 2 itens · 227 kcal. Quantidade e medida de cada um podem ser ajustadas antes de registrar.")
        #expect(DiaryFmt.discardTitle(1) == "Descartar 1 item escolhido?")
        #expect(DiaryFmt.discardBody(["Iogurte"]) == "Iogurte ainda não foi registrado.")
        #expect(DiaryFmt.discardBody(["Pão", "Banana"]) == "Pão e Banana ainda não foram registrados.")
    }
}
