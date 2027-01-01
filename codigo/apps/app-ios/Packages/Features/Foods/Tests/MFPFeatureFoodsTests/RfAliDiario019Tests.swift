import Foundation
import MFPContracts
import MFPNetworking
import MFPTesting
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// Ajustar os ingredientes ao registrar.
@MainActor @Suite struct RfAliDiario019Tests {
    private func curry() async throws -> (w: FoodsWorld, m: AddFoodModel, item: Chosen) {
        let w = FoodsWorld()
        let m = await w.add(meal: .afternoonSnack, recipe: Curry.recipe)
        return (w, m, try #require(m.opening))
    }
    private func edit(_ m: DiaryModel, _ quantity: String = "1", changed: Dish? = nil) throws -> EntryEdit {
        let entry = try #require(m.d.entries.first { $0.entryId == "registro-005" })
        return EntryEdit(entry, food: nil, measureId: entry.measureId ?? "", quantity: quantity, changed: changed)
    }

    @Test("[RF-ALI-DIARIO-019] C01 Comi o planejado, com ajuste: o prato e o \"Restam\" mudam antes de registrar") func c01() async throws {
        let (_, m, log) = try await FoodsWorld.beforeLunch()
        #expect(try log.bar(Curry.rice).valueText == "80 g, na receita: 46 g")
        #expect(try log.bar(Curry.rice).note == "No cardápio para você: 80 g")
        #expect(try log.bar(Curry.chicken).valueText == "125 g, na receita: 125 g")
        #expect(try log.bar(Curry.chicken).note == nil)
        #expect(log.kcal == "743")
        // 2.200 of target, 445 of the breakfast.
        #expect(log.remaining == "1.012")
        try log.change(Curry.rice, 60)
        #expect(log.kcal == "671" && log.remaining == "1.085")
        #expect(await log.logAll())
        let lunch = try #require(m.d.entries(of: .lunch).first)
        #expect(DiaryFmt.kcal(lunch.values.kcal) == "671" && lunch.fromMenu)
        #expect(ingredientLines(lunch)?.first.contains("Arroz branco cru 60 g 217 kcal") == true)
    }

    @Test("[RF-ALI-DIARIO-019] C01 no diário de outro membro, a nota da barra diz o nome") func c01Member() async throws {
        let (_, _, log) = try await FoodsWorld.beforeLunch()
        let dish = try #require(log.dish(log.lines[0]))
        #expect(IngredientBarTexts(dish[Curry.rice], portion: 1, planned: PlannedDish(dish: dish, memberName: "Marina")).note == "No cardápio para Marina: 80 g")
    }

    @Test("[RF-ALI-DIARIO-019] C02 Registrar uma receita com flexíveis: a barra parte da quantidade da receita") func c02() async throws {
        let (w, m, item) = try await curry()
        let h = HowMuch(item, food: nil, recipe: m.detailRecipe, quantity: "1")
        let dish = try #require(h.dish)
        let bar = IngredientBarTexts(dish[Curry.rice], portion: 1, planned: nil)
        #expect(bar.valueText == "46 g, na receita: 46 g" && bar.reference == "Na receita: 46 g" && bar.note == nil)
        #expect(!h.adjusted && h.chosen.ingredientAmounts.isEmpty)
        let changed = HowMuch(item, food: nil, recipe: m.detailRecipe, quantity: "1", changed: dish.with([.init(foodId: Curry.rice, amount: 80)]))
        #expect(DiaryFmt.kcal(changed.values.kcal) == "743")
        #expect(changed.chosen.logItem == .recipe(recipeId: Curry.recipe, quantity: 1, ingredientAmounts: [.init(foodId: Curry.rice, amount: 80)]))
        await m.log([changed.chosen])
        #expect(await logged(w).last.map { DiaryFmt.kcal($0.values.kcal) } == "743")
    }

    @Test("[RF-ALI-DIARIO-019] C02 a receita escolhida guarda o ajuste até registrar") func c02Chosen() async throws {
        let (_, m, item) = try await curry()
        let start = try #require(HowMuch(item, food: nil, recipe: m.detailRecipe, quantity: "1").dish)
        let kept = HowMuch(item, food: nil, recipe: m.detailRecipe, quantity: "1", changed: start.with([.init(foodId: Curry.rice, amount: 80)])).chosen
        #expect(DiaryFmt.kcal(kept.unitValues.kcal * kept.quantity) == "743")
        // While the recipe is read again, and after it.
        #expect(HowMuch(kept, food: nil, quantity: "1").chosen.ingredientAmounts == kept.ingredientAmounts)
        let again = HowMuch(kept, food: nil, recipe: m.detailRecipe, quantity: "1")
        #expect(again.dish?.amount(Curry.rice) == 80 && DiaryFmt.kcal(again.values.kcal) == "743")
        #expect(HowMuch(kept, food: nil, recipe: m.detailRecipe, quantity: "2").dish?.amount(Curry.rice) == 160)
    }

    @Test("[RF-ALI-DIARIO-019] C02 a receita escolhida com ajuste volta a valer a receita quando o ajuste é desfeito") func c02Undone() async throws {
        let (_, m, item) = try await curry()
        let start = try #require(HowMuch(item, food: nil, recipe: m.detailRecipe, quantity: "1").dish)
        let kept = HowMuch(item, food: nil, recipe: m.detailRecipe, quantity: "1", changed: start.with([.init(foodId: Curry.rice, amount: 80)])).chosen
        let undone = HowMuch(kept, food: nil, recipe: m.detailRecipe, quantity: "1", changed: start)
        #expect(!undone.adjusted && DiaryFmt.kcal(undone.values.kcal) == "620")
        #expect(DiaryFmt.kcal(undone.chosen.values.kcal) == "620")
    }

    @Test("[RF-ALI-DIARIO-019] C02 em Recentes, a receita registrada com ajuste mostra o que registrar por ali grava") func c02Recent() async throws {
        let (w, m, item) = try await curry()
        let start = try #require(HowMuch(item, food: nil, recipe: m.detailRecipe, quantity: "1").dish)
        await m.log([HowMuch(item, food: nil, recipe: m.detailRecipe, quantity: "1", changed: start.with([.init(foodId: Curry.rice, amount: 80)])).chosen])
        let again = await w.add(meal: .dinner)
        let recent = Chosen.of(try #require(again.current?.quick.recent.first { $0.itemId == Curry.recipe }))
        #expect(DiaryFmt.kcal(recent.values.kcal) == "620")
        await again.log([recent])
        #expect(await logged(w).last.map { DiaryFmt.kcal($0.values.kcal) } == "620")
    }

    @Test("[RF-ALI-DIARIO-019] C03 Mudar a porção depois do ajuste multiplica todos, e o que foi tirado continua fora") func c03() async throws {
        let (_, m, log) = try await FoodsWorld.beforeLunch()
        try log.change(Curry.rice, 60)
        try log.change(Curry.cream, 0)
        log.lines[0].quantity = "1,5"
        #expect(try log.bar(Curry.rice).valueText == "90 g, na receita: 69 g")
        let dish = try #require(log.dish(log.lines[0]))
        #expect(DiaryFmt.ingredientNumber(dish[Curry.coconut].amount, dish[Curry.coconut]) == "75")
        #expect(!dish[Curry.cream].isEaten)
        #expect(log.lines[0].start.map(dish.changes) == [.init(foodId: Curry.rice, amount: 90), .init(foodId: Curry.cream, amount: 0)])
        #expect(await log.logAll())
        let lunch = try #require(m.d.entries(of: .lunch).first)
        #expect(lunch.quantity == 1.5 && lunch.ingredients?.first { $0.foodId == Curry.rice }?.amount == 90)
        #expect(lunch.ingredients?.first { $0.foodId == Curry.cream }?.amount == 0)
    }

    @Test("[RF-ALI-DIARIO-019] C04 Não comeu o ingrediente: em 0 ele não entra e as calorias saem do prato") func c04() async throws {
        let (_, m, log) = try await FoodsWorld.beforeLunch()
        try log.change(Curry.rice, 0)
        #expect(try log.bar(Curry.rice).effect == "Não entra")
        #expect(log.kcal == "453")
        #expect(await log.logAll())
        let lines = try #require(ingredientLines(m.d.entries(of: .lunch).first))
        #expect(!(lines.first + lines.rest).joined().contains("Arroz"))
    }

    @Test("[RF-ALI-DIARIO-019] C05 Receita sem flexíveis: sem barras, e o ovo contado como na receita") func c05() async throws {
        let m = await FoodsWorld().add(meal: .afternoonSnack, recipe: "receita-omelete-de-legumes")
        let item = try #require(m.opening)
        let dish = try #require(HowMuch(item, food: nil, recipe: m.detailRecipe, quantity: "1").dish)
        #expect(!dish.hasFlexible)
        #expect(DiaryFmt.ingredientChanges(dish.ingredients) == nil)
        let egg = dish["alimento-ovo"]
        #expect(DiaryFmt.ingredientNumber(egg.amount, egg) == "2" && DiaryFmt.typedIngredient("1", egg) == 50)
    }

    @Test("[RF-ALI-DIARIO-019] C06 Alterar depois de registrar mostra as mesmas barras") func c06() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let before = try edit(m)
        let dish = try #require(before.dish)
        #expect(IngredientBarTexts(dish[Curry.rice], portion: 1, planned: nil).valueText == "46 g, na receita: 46 g")
        #expect(before.ingredientAmounts.isEmpty && DiaryFmt.kcal(before.values.kcal) == "620")
        let after = try edit(m, changed: dish.with([.init(foodId: Curry.rice, amount: 60)]))
        #expect(DiaryFmt.kcal(after.values.kcal) == "671" && after.ingredientAmounts == [.init(foodId: Curry.rice, amount: 60)])
        let entry = try #require(m.d.entries.first { $0.entryId == "registro-005" })
        #expect(await m.saveEdit(entry, meal: entry.meal, measureId: entry.measureId, quantity: after.quantity, ingredientAmounts: after.ingredientAmounts))
        let saved = try #require(await w.entry("registro-005"))
        #expect(DiaryFmt.kcal(saved.values.kcal) == "671" && saved.quantity == 1)
        // Another quantity afterwards takes the change along.
        let double = try edit(m, "2")
        #expect(double.dish?.amount(Curry.rice) == 120 && double.ingredientAmounts.isEmpty)
    }

    @Test("[RF-ALI-DIARIO-019] C06 a porção muda em outro aparelho com a tela aberta - o ingrediente mudado leva junto a porção que a pessoa viu") func c06Elsewhere() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let opened = try #require(m.d.entries.first { $0.entryId == "registro-005" })
        let dish = try #require(try edit(m).dish)
        let after = try edit(m, changed: dish.with([.init(foodId: Curry.rice, amount: 60)]))
        let elsewhere = await w.diary()
        #expect(await elsewhere.saveEdit(opened, meal: opened.meal, measureId: nil, quantity: 2))
        await m.load()
        let now = try #require(m.d.entries.first { $0.entryId == "registro-005" })
        #expect(now.quantity == 2)
        #expect(await m.saveEdit(opened, meal: opened.meal, measureId: opened.measureId, quantity: after.quantity, ingredientAmounts: after.ingredientAmounts, now: now))
        let saved = try #require(await w.entry("registro-005"))
        #expect(saved.quantity == 1 && saved.ingredients?.first { $0.foodId == Curry.rice }?.amount == 60)
    }

    @Test("[RF-ALI-DIARIO-019] C06 Alterar um registro do cardápio diz quanto o cardápio tinha") func c06FromTheMenu() async throws {
        let (_, m, log) = try await FoodsWorld.beforeLunch()
        try log.change(Curry.rice, 60)
        #expect(await log.logAll())
        let lunch = try #require(m.d.entries(of: .lunch).first)
        func note(_ e: DiaryEntry, _ foodId: String, portion: Double = 1) throws -> String? {
            let dish = try #require(EntryEdit(e, food: nil, measureId: e.measureId ?? "", quantity: "1").dish)
            return IngredientBarTexts(dish[foodId], portion: portion, planned: PlannedDish(e, in: m.d, memberName: nil)).note
        }
        #expect(try note(lunch, Curry.rice) == "No cardápio para você: 80 g")
        #expect(try note(lunch, Curry.rice, portion: 2) == "No cardápio para você: 160 g")
        // As in the recipe: nothing to say.
        #expect(try note(lunch, Curry.chicken) == nil)
        // In another meal, or logged by hand, the menu says nothing.
        var other = lunch
        other.meal = .dinner
        #expect(try note(other, Curry.rice) == nil)
        other = lunch
        other.fromMenu = false
        #expect(try note(other, Curry.rice) == nil)
    }

    @Test("[RF-ALI-DIARIO-019] C08 Registro rápido: sem mexer nas barras, vai só a refeição") func c08() async throws {
        let (_, m, log) = try await FoodsWorld.beforeLunch()
        #expect(log.dish(log.lines[0]).flatMap { d in log.lines[0].start.map(d.changes) } == [])
        #expect(await log.logAll())
        let lunch = try #require(m.d.entries(of: .lunch).first)
        #expect(lunch.ingredients?.first { $0.foodId == Curry.rice }?.amount == 80)
        #expect(DiaryFmt.kcal(lunch.values.kcal) == "743")
    }

    @Test("[RF-ALI-DIARIO-019] C09 Tirar um ingrediente que não usei: \"Sem creme de leite\", e \"Voltar à receita\" desfaz") func c09() async throws {
        let (_, m, log) = try await FoodsWorld.beforeLunch()
        #expect(log.othersNote == nil)
        try log.change(Curry.cream, 0)
        #expect(log.kcal == "643" && log.othersNote == "Sem creme de leite")
        // The rice stays as the menu has it: "Voltar à receita" is of the list of the others.
        log.lines[0].dish = log.dish(log.lines[0])?.backToRecipe
        #expect(log.kcal == "743" && log.othersNote == nil)
        try log.change(Curry.cream, 0)
        #expect(await log.logAll())
        let lunch = try #require(m.d.entries(of: .lunch).first)
        #expect(DiaryFmt.entryIngredients(lunch)?.more == "Mais 2 ingredientes")
        #expect(ingredientLines(lunch).map { !($0.first + $0.rest).joined().contains("Creme de leite") } == true)
    }

    @Test("[RF-ALI-DIARIO-019] C09 Tirar um ingrediente que não usei: o zero de um campo ainda em foco entra no que é registrado e no que é escolhido")
    func zeroStillInTheField() async throws {
        let gone = [IngredientAmount(foodId: Curry.cream, amount: 0)]
        // "Registrar tudo".
        let (_, m, log) = try await FoodsWorld.beforeLunch()
        log.lines[0].dish = log.dish(log.lines[0])?.leaving(Curry.cream)
        // On the screen nothing left the dish yet: it may be the start of "0,5".
        #expect(log.kcal == "743" && log.othersNote == nil)
        #expect(await log.logAll())
        let lunch = try #require(m.d.entries(of: .lunch).first)
        #expect(DiaryFmt.kcal(lunch.values.kcal) == "643" && lunch.ingredients?.first { $0.foodId == Curry.cream }?.amount == 0)

        // "Registrar" and "Escolher" of "Quanto?".
        let w = FoodsWorld()
        let add = await w.add(meal: .lunch)
        let item = try await open(add, "frango", "Frango ao curry com arroz")
        let dish = try #require(HowMuch(item, food: nil, recipe: add.detailRecipe, quantity: "1").dish)
        let h = HowMuch(item, food: nil, recipe: add.detailRecipe, quantity: "1", changed: dish.leaving(Curry.cream))
        #expect(DiaryFmt.kcal(h.values.kcal) == "620")
        #expect(h.chosen.ingredientAmounts == gone && DiaryFmt.kcal(h.chosen.values.kcal) == "520")

        // "Salvar" of "Alterar registro", with no other change.
        let diary = await w.diary()
        let entry = try #require(diary.d.entries.first { $0.entryId == "registro-005" })
        let logged = try #require(try edit(diary).dish)
        let e = try edit(diary, changed: logged.leaving(Curry.cream))
        #expect(e.ingredientAmounts == gone)
        #expect(await diary.saveEdit(entry, meal: entry.meal, measureId: nil, quantity: 1, ingredientAmounts: e.ingredientAmounts))
        #expect(await w.entry("registro-005")?.ingredients?.first { $0.foodId == Curry.cream }?.amount == 0)
    }

    @Test("[RF-ALI-DIARIO-019] C13 Tirar todos os ingredientes: o zero em foco no último não tira o prato") func zeroInTheLast() async throws {
        let (_, _, log) = try await FoodsWorld.beforeLunch()
        for id in [Curry.rice, Curry.coconut, Curry.oil, Curry.onion, Curry.spice, Curry.chicken] { try log.change(id, 0) }
        let last = try #require(log.dish(log.lines[0]))
        #expect(last.leaving(Curry.cream).settled == last)
        // The portion and another ingredient keep what is being typed; the amount typed next takes its place.
        let typing = last.leaving(Curry.cream)
        #expect(typing.at(portion: 2).leaving == Curry.cream)
        #expect(typing.with([.init(foodId: Curry.rice, amount: 80)])?.settled.amount(Curry.cream) == 0)
        #expect(typing.with([.init(foodId: Curry.cream, amount: 0.5)])?.settled.amount(Curry.cream) == 0.5)
        #expect(typing.backToRecipe.leaving == nil)
    }

    @Test("[RF-ALI-DIARIO-019] C10 Mudar a quantidade de um ingrediente não flexível não muda os outros") func c10() async throws {
        let (_, _, log) = try await FoodsWorld.beforeLunch()
        try log.change(Curry.coconut, 100)
        let dish = try #require(log.dish(log.lines[0]))
        #expect(log.kcal == "838" && log.othersNote == "Leite de coco em outra quantidade")
        #expect(dish.amount(Curry.cream) == 50 && dish.amount(Curry.rice) == 80)
        // A zero may be the start of "0,5": it takes the ingredient out only when the field is left.
        let coconut = dish[Curry.coconut]
        #expect(DishEditing.typed("0", coconut, leaving: false) == nil && DishEditing.typed("0", coconut, leaving: true) == 0)
        #expect(DishEditing.typed("0,5", coconut, leaving: false) == 0.5 && DishEditing.typed("0,5", coconut, leaving: true) == nil)
        #expect(DishEditing.typed("", coconut, leaving: true) == nil && DishEditing.typed("abc", coconut, leaving: false) == nil)
    }

    @Test("[RF-ALI-DIARIO-019] C11 Tirar um ingrediente do alimento composto") func c11() async throws {
        let w = FoodsWorld()
        let id = try await w.coffeeWithMilk()
        let m = await w.add(meal: .breakfast)
        let item = try await open(m, "café com leite", "Café com leite da casa")
        let h = HowMuch(item, food: m.detailFood, quantity: "1")
        #expect(DiaryFmt.kcal(h.values.kcal) == "73")
        let changed = HowMuch(item, food: m.detailFood, quantity: "1", changed: h.dish?.with([.init(foodId: "alimento-acucar", amount: 0)]))
        #expect(DiaryFmt.kcal(changed.values.kcal) == "34")
        #expect(changed.chosen.ingredientAmounts == [.init(foodId: "alimento-acucar", amount: 0)])
        await m.log([changed.chosen])
        #expect(await logged(w).last.map { DiaryFmt.kcal($0.values.kcal) } == "34")
        // The food of the family stays as it is.
        #expect(try await w.useCases.food(try #require(m.current).context, id).composition?.ingredients.count == 3)
    }

    @Test("[RF-ALI-DIARIO-019] C12 Pôr de volta ao alterar: volta com a quantidade da receita") func c12() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        let entry = try #require(m.d.entries.first { $0.entryId == "registro-005" })
        #expect(await m.saveEdit(entry, meal: entry.meal, measureId: nil, quantity: 1, ingredientAmounts: [.init(foodId: Curry.cream, amount: 0)]))
        let without = try #require(try edit(m).dish)
        #expect(!without[Curry.cream].isEaten)
        let back = try edit(m, changed: without.with([.init(foodId: Curry.cream, amount: without[Curry.cream].recipeAmount)]))
        #expect(back.ingredientAmounts == [.init(foodId: Curry.cream, amount: 50)])
        #expect(await m.saveEdit(entry, meal: entry.meal, measureId: nil, quantity: 1, ingredientAmounts: back.ingredientAmounts))
        #expect(await w.entry("registro-005")?.values.kcal == 620)
    }

    @Test("[RF-ALI-DIARIO-019] C13 Tirar todos os ingredientes: o último fica, com a explicação") func c13() async throws {
        let (_, _, log) = try await FoodsWorld.beforeLunch()
        for id in [Curry.cream, Curry.coconut, Curry.oil, Curry.onion, Curry.spice, Curry.chicken] { try log.change(id, 0) }
        let last = try #require(log.dish(log.lines[0]))
        var editing = DishEditing()
        #expect(editing.change(last, .bars, Curry.rice, 0) == nil && editing.refused == .bars)
        #expect(DishEditing.refusal(inSheet: true) == "Fica pelo menos um ingrediente. Para não registrar o prato, desmarque o prato.")
        // Another one back, and the explanation leaves.
        #expect(editing.change(last, .bars, Curry.chicken, 125)?.amount(Curry.rice) == 80 && editing.refused == nil)
    }

    @Test("[RF-ALI-DIARIO-019] RN-ALI-DIARIO-022: \"Trocar\" por uma receita traz os ingredientes dela") func swap() async throws {
        let m = await FoodsWorld().diary()
        let plan = try #require(m.d.plannedMeals.first { $0.meal == .dinner })
        let log = PlannedLog(diary: m, meal: .dinner, plans: [plan])
        // The omelette has no flexible ingredient: no bars and no summary of the day (prototype `registrarPlanejado`).
        #expect(log.dayTotals == nil)
        await log.search("curry")
        await log.pickRecipe(0, try #require(log.recipes.first { $0.recipeId == Curry.recipe }))
        // 512,5 kcal of the omelette in servings of 620.
        #expect(log.lines[0].quantity == "0,75" && log.dayTotals != nil)
        #expect(try log.bar(Curry.rice).note == nil)
        try log.change(Curry.rice, 20)
        #expect(await log.logAll())
        let dinner = try #require(m.d.entries(of: .dinner).first)
        #expect(dinner.sourceId == Curry.recipe && dinner.quantity == 0.75)
        #expect(dinner.ingredients?.first { $0.foodId == Curry.rice }?.amount == 20)
    }

    @Test("[RF-ALI-DIARIO-019] RN-ALI-DIARIO-022: a conta: porção, ajuste e só o que mudou") func math() throws {
        let whole = RecipeHit(recipeId: Curry.recipe, name: "Curry", perServing: .zero, servings: 4, ingredients: FakeDishes.ingredients(of: Curry.recipe, servings: 4))
        let curry = try #require(Dish(recipe: whole))
        #expect(curry.values.kcal.rounded() == 620)
        let changed = try #require(curry.with([.init(foodId: Curry.rice, amount: 60)]))
        #expect(changed.at(portion: 1.5).changes(from: curry) == [.init(foodId: Curry.rice, amount: 90)])
        #expect(curry.at(portion: 0.75).changes(from: curry).isEmpty)
        #expect(curry.with(curry.ingredients.map { .init(foodId: $0.foodId, amount: 0) }) == nil)
        // The search does not bring the ingredients.
        #expect(Dish(recipe: RecipeHit(recipeId: Curry.recipe, name: "Curry", perServing: .zero, servings: 4)) == nil)
    }

    @Test("[RF-ALI-DIARIO-019] RN-ALI-DIARIO-022: a barra vai de 0 a três vezes a receita, de 5 em 5 g ou de um quarto da medida") func scale() {
        let rice = DiaryFmt.ingredientBar(DishIngredient(foodId: "a", name: "Arroz", recipeAmount: 46, recipeValues: .zero))
        #expect(rice.max == 140 && rice.step == 5 && rice.mark == 46)
        let egg = DiaryFmt.ingredientBar(DishIngredient(foodId: "o", name: "Ovo", measure: .init(measureId: "u", measureName: "un", baseAmount: 50), recipeAmount: 100, recipeValues: .zero))
        #expect(egg.max == 300 && egg.step == 12.5)
        #expect(DiaryFmt.ingredientBar(DishIngredient(foodId: "s", name: "Sal", recipeAmount: 0, recipeValues: .zero)).max == 5)
    }

    @Test("[RF-ALI-DIARIO-019] os comandos levam só o que mudou, como nos contratos") func contracts() async throws {
        let transport = StubTransport(body: Data(#"{"commandId":"c-1","status":"completed","aggregateId":"diary/f-1","result":{"entryIds":["e-1"]}}"#.utf8))
        let g = HTTPFoodsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: transport))
        let rice = [IngredientAmount(foodId: Curry.rice, amount: 60)]
        for amounts in [[], rice] {
            _ = try await g.logFood(familyId: "f-1", memberId: "m-1", date: today, meal: .lunch,
                                    items: [.recipe(recipeId: "r-1", quantity: 1, ingredientAmounts: amounts), .food(foodId: "a-1", measureId: "gram", quantity: 100, ingredientAmounts: amounts)])
            try await g.updateEntry(familyId: "f-1", entryId: "e-1", meal: nil, measureId: nil, quantity: amounts.isEmpty ? 2 : nil, ingredientAmounts: amounts)
            _ = try await g.logPlannedMeal(familyId: "f-1", memberId: "m-1", date: today, meal: .lunch, servings: nil, replacement: nil, ingredientAmounts: amounts)
        }
        let sent = try transport.requests.map { (name: $0.url!.lastPathComponent, body: try #require($0.httpBody)) }
        #expect(sent.count == 6)
        for (i, s) in sent.enumerated() {
            #expect(ContractSchema.violations(of: s.body, against: try ContractSchema.load("nutrition", "commands", s.name)).isEmpty, "\(s.name)")
            #expect(String(decoding: s.body, as: UTF8.self).contains("ingredientAmounts") == (i >= 3), "\(s.name)")
        }
    }

    @Test("[RF-ALI-DIARIO-018] C01 os ingredientes chegam do serviço no registro, no cardápio e na receita") func reads() async throws {
        let list = #"[{"foodId":"a","name":"Arroz","unit":"g","flexible":true,"recipeAmount":46,"amount":60,"recipeValues":{"kcal":166.6,"proteinG":3.2,"carbsG":36.8,"fatG":0.2},"values":{"kcal":217.3,"proteinG":4.2,"carbsG":48,"fatG":0.3}},{"foodId":"o","name":"Ovo","unit":"g","measure":{"measureId":"u","measureName":"un","baseAmount":50},"flexible":false,"recipeAmount":100,"amount":100,"recipeValues":{"kcal":155,"proteinG":12,"carbsG":1,"fatG":10},"values":{"kcal":155,"proteinG":12,"carbsG":1,"fatG":10}}]"#
        let json = #"{"date":"2026-12-12","entries":[{"entryId":"e-1","meal":"lunch","kind":"recipe","name":"Curry","values":{"kcal":372,"proteinG":1,"carbsG":1,"fatG":1},"quantity":1,"sourceId":"r-1","ingredients":\#(list)}],"plannedMeals":[{"meal":"dinner","recipeId":"r-1","recipeName":"Curry","portion":1,"kcal":372,"ingredients":\#(list)}]}"#
        func gateway(_ body: String) -> HTTPFoodsGateway {
            HTTPFoodsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: StubTransport(body: Data(body.utf8))))
        }
        let diary = try await gateway(json).diary(familyId: "f-1", memberId: "m-1", date: today)
        let expected = [
            DishIngredient(foodId: "a", name: "Arroz", flexible: true, recipeAmount: 46, amount: 60, recipeValues: Macros(166.6, 3.2, 36.8, 0.2)),
            DishIngredient(foodId: "o", name: "Ovo", measure: .init(measureId: "u", measureName: "un", baseAmount: 50), recipeAmount: 100, recipeValues: Macros(155, 12, 1, 10)),
        ]
        #expect(diary.entries.first?.ingredients == expected && diary.plannedMeals.first?.ingredients == expected)
        let recipe = try await gateway(#"{"recipeId":"r-1","name":"Curry","servings":2,"perServing":{"kcal":300,"proteinG":1,"carbsG":1,"fatG":1},"ingredients":[{"foodId":"a","name":"Arroz","quantity":92,"values":{"kcal":333.2,"proteinG":6.4,"carbsG":73.6,"fatG":0.4},"baseAmount":92,"baseUnit":"g","flexible":true}]}"#)
            .recipe(familyId: "f-1", recipeId: "r-1")
        #expect(Dish(recipe: recipe)?.ingredients == [DishIngredient(foodId: "a", name: "Arroz", flexible: true, recipeAmount: 46, recipeValues: Macros(166.6, 3.2, 36.8, 0.2))])
    }
}
