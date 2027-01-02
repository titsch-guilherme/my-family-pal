import Foundation
import MFPContracts
import MFPNetworking
import MFPTesting
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

private let mon = MenuDay(2026, 12, 14), tue = MenuDay(2026, 12, 15), sat = MenuDay(2026, 12, 12)
private let bread = "receita-pao-com-ovos-mexidos"
private let rice = "alimento-arroz-integral-cozido", beans = "alimento-feijao-preto-cozido", egg = "alimento-ovo-cozido", salad = "alimento-salada-de-folhas"
private let plate = [rice, beans, egg, salad]
private func lunch(_ items: [PickedItem], _ date: MenuDay = mon) -> MealChoice { MealChoice(date, .lunch, content: .items(items)) }
private func picked(_ names: String...) -> [PickedItem] { names.map(pickOf) }

/// RF-ALI-CARDAPIO-021: a meal with several foods in the plan, in the week and in "Ajustar refeição" (prototype Cardapio, `montarVarios`,
/// `semanaVarios` and `refeicaoVarios`). The search is tested in the foods module.
@MainActor @Suite struct RfAliCardapio021Tests {
    // MARK: Step by step

    @Test("[RF-ALI-CARDAPIO-021] C01 Compor o almoço com alimentos da busca - fica com os 4 itens e o lanche da tarde abre")
    func c01() async throws {
        let w = await MenuWorld(.planning).keep([MealChoice(mon, .breakfast, bread)])
        let m = await w.plan(.day(mon))
        m.openSearch(.lunch)
        #expect(m.search == MenuSearchRequest(date: mon, meal: .lunch, room: 10, swap: false))
        await m.use(fakePlate)
        #expect(m.search == nil && m.openMeal == .afternoonSnack)
        let choice = try #require(await w.kept()?.choice(mon, .lunch))
        #expect(choice.items.map(\.itemId) == plate)
        #expect(m.title(choice) == "Arroz integral cozido, feijão preto cozido e mais 2")
        #expect(T.menuItemCount("4") == "4 itens" && m.planned(.lunch) == nil)
        await m.loadPreviews()
        let item = try #require(m.plannedItem(.lunch, rice))
        #expect(MFmt.plannedItem(item, "lia") == "150 g")
        #expect(MFmt.plannedItem(try #require(m.plannedItem(.lunch, beans)), "lia") == "1 concha")
        // What goes to the service has no name.
        #expect(m.plan?.toSend([mon]).last?.items.allSatisfy { $0.name == nil } == true)
    }

    @Test("[RF-ALI-CARDAPIO-021] C01 sair da busca sem escolher deixa a montagem como estava")
    func leaves() async throws {
        let w = await MenuWorld(.planning).keep([MealChoice(mon, .breakfast, bread)])
        let m = await w.plan(.day(mon))
        m.openSearch(.lunch)
        m.closeSearch()
        #expect(m.openMeal == .lunch && m.plan?.choice(mon, .lunch) == nil)
    }

    @Test("[RF-ALI-CARDAPIO-021] C06 Adicionar e tirar um item - a receita ganha a salada, e volta a ficar só ela")
    func c06Plan() async throws {
        let recipe = "receita-arroz-feijao-e-ovo"
        let w = await MenuWorld(.planning).keep([MealChoice(mon, .breakfast, bread), MealChoice(mon, .lunch, recipe)])
        let m = await w.plan(.day(mon))
        #expect(m.canAdd(.lunch))
        m.openSearch(.lunch)
        #expect(m.search?.room == 9)
        await m.use(picked("Salada de folhas"))
        #expect(await w.kept()?.choice(mon, .lunch)?.items.map { "\($0.itemId) \($0.quantity)" } == ["\(recipe) 1.0", "\(salad) 60.0"])
        await m.remove(salad, .lunch)
        #expect(await w.kept()?.choice(mon, .lunch)?.ids == [recipe])
        await m.remove(recipe, .lunch)  // without any, the meal is to choose again
        #expect(m.openMeal == .lunch)
    }

    @Test("[RF-ALI-CARDAPIO-021] C07 \"Copiar de\" avisa da restrição de um alimento que ninguém marcou para refeição")
    func c07Copy() async throws {
        let w = await MenuWorld(.planning).keep([lunch(fakePlate)])
        let m = await w.plan(.day(tue))
        let choice = try #require(m.copySource?.meals.first)
        // Not read yet: nothing is copied as if there were no restriction.
        await w.edit { $0.failPreviewWith = MenuError(.network) }
        await m.openCopy()
        #expect(!m.canCopy(choice))
        await w.edit { $0.failPreviewWith = nil }
        await m.loadCopyWarnings()
        #expect(m.canCopy(choice) && m.warnings(copying: choice) == [])
        // A dish with a warning says it.
        let curry = MealChoice(mon, .dinner, "receita-frango-ao-curry-com-arroz")
        let other = await MenuWorld(.planning).keep([curry]).plan(.day(tue))
        await other.openCopy()
        let s = try #require(other.content)
        #expect(MFmt.restrictionNotice(other.warnings(copying: curry), s.context.members, s.restrictions) == "Não combina com a dieta de Marina. Contém leite: Guilherme.")
    }

    @Test("[RF-ALI-CARDAPIO-021] C08 Cobertura do dia com vários itens - soma todos, e o almoço recebe a parte de um almoço")
    func c08() async throws {
        let m = await MenuWorld(.planning).keep([lunch(fakePlate)]).plan(.day(mon))
        let meal = try #require(m.preview?.meals.first)
        let servings = MenuRules.servingOf(meal, "guilherme")
        #expect(servings > 1 && meal.items[1].quantity(of: "guilherme") == servings)
        #expect(try #require(m.preview?.coverage.first { $0.memberId == "guilherme" }).kcal < 120)
        // Lia has no target: what was picked, as it was picked (C03).
        #expect(meal.items.map { $0.quantity(of: "lia") } == [150, 1, 1, 60])
    }

    @Test("[RF-ALI-CARDAPIO-021] C11 Limite de itens - com 10, \"Adicionar item\" fica desativado e diz por quê")
    func c11() async throws {
        let many = (0..<10).map { PickedItem(food: true, "alimento-\($0)", measureId: "gram", name: "Alimento \($0)") }
        let m = await MenuWorld(.planning).keep([]).plan()
        await m.begin()
        await m.choose(.lunch, content: .items(many))
        #expect(!m.canAdd(.lunch))
        m.openSearch(.lunch)
        #expect(m.search == nil && T.menuMealFull == "Uma refeição tem no máximo 10 itens.")
    }

    @Test("[RF-ALI-CARDAPIO-021] \"Repetir em outros dias\" leva todos os itens, e criar o cardápio leva cada um para a semana")
    func repeats() async throws {
        let w = await MenuWorld(.planning).keep([MealChoice(mon, .breakfast, bread), lunch(fakePlate)])
        let m = await w.plan(.day(mon))
        m.openRepeat(.lunch)
        m.toggleRepeatDay(tue)
        await m.repeatMeal()
        #expect(await w.kept()?.choice(tue, .lunch)?.ids == plate)
        #expect(await m.create())
        #expect(await w.meal(tue, .lunch)?.items.map(\.name) == fakePlateFoods.map(\.name))
    }

    @Test("[RN-ALI-CARDAPIO-026] regras do rascunho - somar, tirar o que sumiu, copiar e comparar")
    func draftRules() async throws {
        let r = fakePlate[0], recipe = PickedItem(food: false, bread, name: "Pão")
        var more = r, spoon = r
        more.quantity = 50
        spoon.measureId = "medida-colher"
        #expect([r, fakePlate[1]].adding([more, fakePlate[2]]).map(\.quantity) == [200, 1, 1])
        #expect([r].adding([spoon]).count == 2)
        #expect(MealContent([recipe]) == .dish(bread) && MealContent([r]).items.count == 1)
        let plan = PlanDraft(weekStart: nextWeek, meals: PlanDraft.firstMeals, choices: [lunch([r, recipe]), lunch([recipe], tue)], savedOn: fakeMenuToday)
        // A recipe the family no longer has leaves; a food nobody marked for the menu stays.
        #expect(plan.with(catalog: []).choices == [lunch([r])])
        #expect(plan.removing([LostChoice(Slot(mon, .lunch), itemIds: [rice])], asked: plan).choices == [lunch([recipe]), lunch([recipe], tue)])
        #expect(plan.removing([LostChoice(Slot(tue, .lunch), itemIds: [bread])], asked: plan).choices == [lunch([r, recipe])])
        #expect(plan.conflicts(lunch([r, recipe]), [mon, tue]) == [tue])
        let source = try #require(CopySource(plan, tue, days: [mon, tue], before: []) { _ in true })
        let empty = PlanDraft(weekStart: nextWeek, meals: PlanDraft.firstMeals, savedOn: fakeMenuToday)
        #expect(empty.copyingDay(tue, from: source).choices == [lunch([r, recipe], tue)])
        let w = await MenuWorld(.planning).keep(plan.choices)
        #expect(await w.kept()?.choices == plan.choices)
    }

    // MARK: The week and "Ajustar refeição"

    @Test("[RF-ALI-CARDAPIO-021] C05 Ver a refeição na semana - o nome junta os itens, com as calorias da porção do prato e \"Para você\"")
    func c05() async throws {
        let m = await MenuWorld(.several).week()
        let meal = try #require(m.menu?.meals.first { $0.date == sat && $0.meal == .lunch })
        #expect(MFmt.mealTitle(meal) == "Arroz integral, feijão preto e mais 2")
        #expect(MFmt.perServing(meal) == "407 kcal por porção")
        #expect(MFmt.ownAmounts(meal, "guilherme") == "Para você: 265 g de arroz integral, 1,75 concha de feijão preto, 1,75 ovo e 105 g de salada")
        #expect(["Ovo cozido", "BCAA em pó", "Água"].map(MFmt.nameInText) == ["ovo cozido", "BCAA em pó", "água"])
        #expect(MFmt.plateName(["Arroz", "Feijão", "Ovo"]) == "Arroz, feijão e ovo")
    }

    @Test("[RF-ALI-CARDAPIO-021] C03 Quantidades de cada pessoa - a porção do prato, em medidas que dá para medir")
    func c03() async throws {
        let m = await MenuWorld(.several).adjust(sat, .lunch)
        let a = try #require(m.content?.adjustment)
        let people = ["guilherme", "marina", "lia"].map(a.portion)
        #expect(people.map { $0.amounts[rice] } == [265, 225, 150] && people.map { $0.amounts[beans] } == [1.75, 1.5, 1])
        #expect(people.map(\.servings) == [1.75, 1.5, 1])
        let bar = try #require(m.itemBar(rice))
        #expect(bar.reference == "Na porção: 150 g" && bar.note == "Preparar 640 g no total" && bar.effect == "326 kcal")
        #expect(bar.scale.step == 5 && bar.scale.max == 450 && m.itemBar(beans)?.scale.step == 0.25)
        #expect(m.itemBar(beans)?.note == "Preparar 4,25 conchas no total")
    }

    @Test("[RF-ALI-CARDAPIO-021] C04 Mudar um item só para uma pessoa - os outros itens e as outras pessoas continuam iguais")
    func c04() async throws {
        let w = MenuWorld(.several)
        let m = await w.adjust(sat, .lunch)
        m.setItem("guilherme", rice, 200)
        #expect(m.itemBar(beans)?.value == 1.75 && m.content?.canGoBack == true)
        #expect(m.impact?.change.hasSuffix("(−80)") == true)
        #expect(m.content?.adjustment?.change(fakeMenuMembers) == MealChange(Slot(sat, .lunch), changes: HandChanges(itemAmounts: [ItemAmount("guilherme", rice, 200)])))
        #expect(await m.save())
        #expect(await w.meal(sat, .lunch)?.items[0].members == [.init("guilherme", 200, manual: true), .init("marina", 225), .init("lia", 150)])
    }

    /// Does `meanwhile` between asking the service, with `ask`, and its answer.
    private func whileWorking(_ w: MenuWorld, _ m: MenuMealModel, ask: @escaping @MainActor () async -> Void, meanwhile: () -> Void) async {
        await w.edit { $0.holdPreview = true }
        let asked = Task { await ask() }
        while !m.previewing { await Task.yield() }
        meanwhile()
        await w.edit { $0.holdPreview = false }
        await asked.value
    }

    @Test("[RF-ALI-CARDAPIO-021] C04 mudar um item enquanto o serviço tira outro - a mudança fica, e é salva (DIV-2677)") func c04Meanwhile() async throws {
        let w = MenuWorld(.several)
        let m = await w.adjust(sat, .lunch)
        m.setItem("guilherme", rice, 200)
        await whileWorking(w, m, ask: { await m.remove(salad) }) { m.setItem("guilherme", rice, 50) }
        #expect(m.itemBar(salad) == nil && m.itemBar(rice)?.value == 50)
        #expect(await m.save())
        #expect(await w.meal(sat, .lunch)?.items.first { $0.itemId == rice }?.quantity(of: "guilherme") == 50)
    }

    @Test("[RF-ALI-CARDAPIO-021] C04 mudar a porção do prato enquanto o serviço tira um item - o resto do prato acompanha (DIV-2677)") func c04PlateMeanwhile() async throws {
        let w = MenuWorld(.several)
        let m = await w.adjust(sat, .lunch)
        await whileWorking(w, m, ask: { await m.remove(salad) }) { m.setPlate("guilherme", 1) }
        let a = try #require(m.content?.adjustment), own = a.portion("guilherme")
        #expect(own.servings == 1 && own.amounts[rice] == 150 && own.amounts[beans] == 1)
        // Who was not touched has what the service gave.
        #expect(!a.isEdited("lia") && a.portion("lia").amounts[rice] == 150)
    }

    @Test("[RF-ALI-CARDAPIO-015] C06 mudar um item enquanto o serviço volta ao calculado - a mudança fica (DIV-2677)") func c04BackMeanwhile() async throws {
        let w = MenuWorld(.several)
        let first = await w.adjust(sat, .lunch)
        first.setItem("guilherme", rice, 200)
        #expect(await first.save())
        let m = await w.adjust(sat, .lunch)
        await whileWorking(w, m, ask: { await m.backToCalculated() }) { m.setItem("guilherme", beans, 3) }
        let a = try #require(m.content?.adjustment)
        #expect(a.portion("guilherme").amounts[beans] == 3 && a.portion("guilherme").amounts[rice] == a.calculated("guilherme").amounts[rice])
        #expect(a.calculated("guilherme").amounts[rice] != 200)
    }

    @Test("[RF-ALI-CARDAPIO-015] C06 arrastar a porção do prato enquanto o serviço volta ao calculado - os itens seguem a resposta (DIV-2677)") func c04DragMeanwhile() async throws {
        let w = MenuWorld(.several)
        let first = await w.adjust(sat, .lunch)
        first.setItem("guilherme", rice, 50)
        #expect(await first.save())
        let m = await w.adjust(sat, .lunch)
        // Each step rounds the 50 g: what is left over is not a change of whoever drags the serving.
        await whileWorking(w, m, ask: { await m.backToCalculated() }) { for servings in stride(from: 1.5, through: 3, by: 0.25) { m.setPlate("guilherme", servings) } }
        let own = try #require(m.content?.adjustment?.portion("guilherme"))
        #expect(own.servings == 3 && own.amounts[rice] == 450 && own.amounts[beans] == 3)
    }

    private static let curry = "receita-curry", grain = "alimento-arroz-branco-cru"
    private static func curryItem(_ quantity: Double = 1, rice: Double = 80) -> MenuItem {
        MenuItem(food: false, curry, "Curry", quantity: 1, perServing: .zero, members: [.init("guilherme", quantity)],
                 flexible: [FlexibleIngredient(foodId: grain, name: "Arroz branco cru", amountPerServing: 80, members: [.init("guilherme", rice)])])
    }
    /// A plate with the curry and the salad, or the curry alone.
    private func curryMeal(_ items: [MenuItem]) async throws -> MenuMeal {
        var meal = try #require(await MenuWorld(.several).meal(sat, .lunch))
        meal.recipeId = Self.curry
        meal.serving = nil
        meal.servings = [MenuServing("guilherme", 1)]
        meal.items = items
        if items.isEmpty { meal.flexible = Self.curryItem().flexible }
        return meal
    }

    @Test("[RF-ALI-CARDAPIO-021] C04 só o que mudou depois do pedido vai por cima da resposta (DIV-2677)") func c04OnTop() async throws {
        let leaves = MenuItem(food: true, salad, "Salada", quantity: 60, serving: FoodServing(60, "gram"), perServing: .zero, members: [.init("guilherme", 60)])
        let meal = try await curryMeal([Self.curryItem(), leaves]), answer = try await curryMeal([Self.curryItem(1.5, rice: 90)])
        let before = meal.portion("guilherme"), key = flexibleKey(Self.curry, Self.grain)
        #expect(meal.rebased(on: answer, "guilherme", before: before, now: before, touched: []) == nil)
        // What was changed of an item that left goes with it.
        #expect(meal.rebased(on: answer, "guilherme", before: before, now: before.with(leaves, 30), touched: [salad]) == nil)
        #expect(meal.rebased(on: answer, "guilherme", before: before, now: before.with(key, 100), touched: [key])?.amounts == [Self.curry: 1.5, key: 100])
    }

    @Test("[RF-ALI-CARDAPIO-021] C04 a receita só que vira prato leva o que mudou depois do pedido, e o contrário também (DIV-2677)") func c04Form() async throws {
        let leaves = MenuItem(food: true, salad, "Salada", quantity: 60, serving: FoodServing(60, "gram"), perServing: .zero, members: [.init("guilherme", 105)])
        let single = try await curryMeal([]), plate = try await curryMeal([Self.curryItem(), leaves]), key = flexibleKey(Self.curry, Self.grain)
        let dish = single.portion("guilherme"), items = plate.portion("guilherme")
        #expect(single.rebased(on: plate, "guilherme", before: dish, now: dish.with(Self.grain, 100), touched: [Self.grain])?.amounts == [Self.curry: 1, key: 100, salad: 105])
        #expect(single.rebased(on: plate, "guilherme", before: dish, now: dish.with(servings: 2), touched: [])?.amounts == [Self.curry: 2, key: 160, salad: 105])
        #expect(plate.rebased(on: single, "guilherme", before: items, now: items.with(Self.curryItem(), 2), touched: [Self.curry]) == Portion(servings: 2, amounts: [Self.grain: 160]))
        // None of the only dish is not a serving: what the service gave stays.
        #expect(plate.rebased(on: single, "guilherme", before: items, now: items.with(Self.curryItem(), 0), touched: [Self.curry]) == nil)
    }

    @Test("[RF-ALI-CARDAPIO-021] C04 a quantidade digitada de um item vai até o que o serviço aceita (DIV-2678)") func c04Most() async throws {
        let m = await MenuWorld(.several).adjust(sat, .lunch)
        for id in [rice, beans] {
            let of = ItemMeasure(try #require(m.content?.adjustment?.shown.items.first { $0.itemId == id }))
            #expect(MFmt.typedAmount("9999", of) == 9999 && MFmt.typedAmount("9999,5", of) == nil && MFmt.typedAmount("10000", of) == nil)
        }
    }

    @Test("[RF-ALI-CARDAPIO-021] C04 a barra e a porção do prato também param no que o serviço aceita de um item (DIV-2678)") func c04MostOfTheBar() {
        let potato = MenuItem(food: true, "alimento-batata", "Batata", quantity: 4000, serving: FoodServing(4000, "gram"), perServing: .zero, members: [.init("guilherme", 5000)])
        #expect(BarScale(potato).max == 9999)
        #expect(potato.quantity(at: 2) == 8000 && potato.quantity(at: 3) == 9999)
        // What was set by hand follows the plate up to the same limit.
        #expect(Portion(servings: 1, amounts: [potato.itemId: 5000]).with(servings: 3, items: [potato]).amounts[potato.itemId] == 9999)
    }

    @Test("[RF-ALI-CARDAPIO-021] C06 trocar o único prato recomeça - a porção mudada enquanto o serviço calcula não fica (DEC-2770)") func c06StartsOver() async throws {
        let w = MenuWorld()
        let m = await w.adjust(sat, .lunch)
        m.openSearch(swapping: "receita-frango-ao-curry-com-arroz")
        await whileWorking(w, m, ask: { _ = await m.use(picked("Salada de grão-de-bico")) }) { m.setServing("guilherme", 3) }
        let a = try #require(m.content?.adjustment)
        #expect(MFmt.mealTitle(a.shown) == "Salada de grão-de-bico")
        #expect(!a.isEdited("guilherme") && a.portion("guilherme") == a.calculated("guilherme") && a.portion("guilherme").servings != 3)
    }

    @Test("[RF-ALI-CARDAPIO-021] C04 [RF-ALI-CARDAPIO-014] C08 quem entrou na família depois do cardápio não conta em \"Preparar no total\" (DIV-2679)") func c04Joined() async throws {
        let m = await MenuWorld(.several).adjust(sat, .lunch)
        let s = try #require(m.content)
        var meal = try #require(s.adjustment?.shown)
        let grain = "alimento-arroz-branco-cru", curry = "receita-curry"
        let flexible = FlexibleIngredient(foodId: grain, name: "Arroz branco cru", amountPerServing: 50, members: [.init("guilherme", 100), .init("marina", 100)])
        let dish = MenuItem(food: false, curry, "Curry", quantity: 2, perServing: .zero, members: [.init("guilherme", 2), .init("marina", 2)], flexible: [flexible])
        meal.items = [dish] + meal.items.filter { $0.itemId == salad }
        let before = MealAdjustment(meal, dayTotals: [])
        func note(_ a: MealAdjustment) -> String {
            let p = a.portion("guilherme")
            return AmountBarTexts(flexible, of: dish, key: flexibleKey(curry, grain), servings: p.amounts[curry] ?? 0, s.table, p, portionFor: a.portion).note
        }
        #expect(note(before) == "Preparar 200 g no total: Você 100 · Marina 100")
        // Once someone changes what the new member has, it counts.
        var after = before
        after.set("lia", after.portion("lia").with(flexibleKey(curry, grain), 60))
        #expect(note(after) == "Preparar 260 g no total: Você 100 · Marina 100 · Lia 60")
        // Another quantity for one person does not take anybody out.
        after = before
        after.set("guilherme", after.portion("guilherme").with(dish, 1))
        #expect(note(after) == "Preparar 150 g no total: Você 50 · Marina 100")
    }

    @Test("[RF-ALI-CARDAPIO-021] C04 a barra do prato muda os itens juntos, e \"Voltar ao calculado\" desfaz")
    func c04Plate() async throws {
        let m = await MenuWorld(.several).adjust(sat, .lunch)
        m.setPlate("guilherme", 1)
        #expect(m.itemBar(rice)?.value == 150)
        m.setItem("guilherme", rice, 0)
        #expect(m.itemBar(rice)?.effect == "Não entra")
        await m.backToCalculated()
        #expect(m.itemBar(rice)?.value == 265)
        m.setPlate("guilherme", 1)
        m.setItem("guilherme", rice, 100)
        #expect(m.content?.adjustment?.change(fakeMenuMembers)?.changes
            == HandChanges(servings: [ServingChange("guilherme", 1)], itemAmounts: [ItemAmount("guilherme", rice, 100)]))
    }

    @Test("[RF-ALI-CARDAPIO-021] C04 mudar um item e depois tirar outro - a tela já conta com a mudança, e é o que fica salvo")
    func c04ThenRemove() async throws {
        let w = MenuWorld(.several)
        let m = await w.adjust(sat, .lunch)
        m.setItem("guilherme", rice, 50)
        await m.remove(salad)
        #expect(m.content?.shown?.items.count == 3 && m.itemBar(rice)?.value == 50)
        // The beans and the egg make up for the rice.
        let shown = try #require(m.itemBar(beans)?.value)
        #expect(shown > 1.75)
        let change = try #require(m.content?.adjustment?.change(fakeMenuMembers))
        #expect(change.changes == HandChanges(itemAmounts: [ItemAmount("guilherme", rice, 50)]) && change.content?.items.count == 3)
        #expect(await m.save())
        #expect(await w.meal(sat, .lunch)?.items[1].quantity(of: "guilherme") == shown)
    }

    @Test("[RF-ALI-CARDAPIO-021] C04 mudar um item depois de tirar outro - os que ficaram são salvos como estão na tela")
    func c04AfterRemove() async throws {
        let w = MenuWorld(.several)
        let m = await w.adjust(sat, .lunch)
        await m.remove(salad)
        let shown = try #require(m.itemBar(beans)?.value)
        m.setItem("guilherme", rice, 50)
        #expect(m.itemBar(beans)?.value == shown)
        let change = try #require(m.content?.adjustment?.change(fakeMenuMembers)?.changes)
        #expect(change.servings.map(\.memberId) == ["guilherme"] && change.itemAmounts == [ItemAmount("guilherme", rice, 50)])
        #expect(await m.save())
        #expect(await w.meal(sat, .lunch)?.items.prefix(2).map { $0.quantity(of: "guilherme") } == [50, shown])
    }

    @Test("[RF-ALI-CARDAPIO-021] C06 Adicionar e tirar um item - nada é salvo até Salvar, e com um só não há o que tirar")
    func c06() async throws {
        let w = MenuWorld()
        let m = await w.adjust(sat, .lunch)
        m.openSearch()
        #expect(m.search == MenuSearchRequest(date: sat, meal: .lunch, room: 9, swap: false))
        #expect(await !m.use(picked("Salada de folhas")))
        #expect(m.content?.shown.map(MFmt.mealTitle) == "Frango ao curry com arroz e salada de folhas")
        #expect(await w.meal(sat, .lunch)?.items.isEmpty == true)
        await m.remove(salad)
        #expect(m.content?.itemCount == 1)
        await m.remove("receita-frango-ao-curry-com-arroz")
        #expect(m.content?.itemCount == 1)
        #expect(await m.save())
        #expect(await w.meal(sat, .lunch)?.items.map(\.name) == ["Frango ao curry com arroz"])
    }

    @Test("[RF-ALI-CARDAPIO-021] C06 trocar um item - no lugar dele, e o que foi mudado nos outros fica")
    func c06Swap() async throws {
        let m = await MenuWorld(.several).adjust(sat, .lunch)
        m.setItem("marina", beans, 0.5)
        m.openSearch(swapping: rice)
        #expect(m.search?.swap == true && m.search?.room == 1)
        await m.use(picked("Salada de grão-de-bico"))
        #expect(m.content?.shown.map(MFmt.mealTitle) == "Salada de grão-de-bico, feijão preto cozido e mais 2")
        #expect(m.content?.memberId == "marina" && m.itemBar(beans)?.value == 0.5)
        let change = try #require(m.content?.adjustment?.change(fakeMenuMembers))
        #expect(change.content?.items.map(\.itemId) == ["receita-salada-de-grao-de-bico", beans, egg, salad])
        #expect(change.changes == HandChanges(itemAmounts: [ItemAmount("marina", beans, 0.5)]))
    }

    @Test("[RF-ALI-CARDAPIO-021] sair da busca sem escolher volta com o que não foi salvo")
    func leavesTheMeal() async throws {
        let m = await MenuWorld(.several).adjust(sat, .lunch)
        m.setItem("guilherme", rice, 200)
        m.openSearch()
        m.closeSearch()
        #expect(m.itemBar(rice)?.value == 200)
    }

    @Test("[RF-ALI-CARDAPIO-021] C11 Limite de itens - o que o serviço recusa é dito")
    func c11Refused() async throws {
        let m = await MenuWorld(.several).adjust(sat, .lunch)
        m.openSearch()
        await m.use((0..<7).map { PickedItem(food: true, "alimento-\($0)", measureId: "gram") })
        #expect(m.error.map { commandErrorText($0) } == "Uma refeição tem no máximo 10 itens.")
        #expect(m.content?.itemCount == 4)
    }

    @Test("[RF-ALI-CARDAPIO-021] C14 Semana com 150 itens - nada é salvo, o app diz o limite e a escolha continua na tela")
    func c14() async throws { try await refusedSave("week-full", "A semana tem no máximo 150 itens.") }

    @Test("[RF-ALI-CARDAPIO-021] C15 Cardápio grande demais - nada é salvo, o app diz o que fazer e a escolha continua na tela")
    func c15() async throws {
        try await refusedSave("menu-too-large", "O cardápio desta semana ficou grande demais. Tire alguns itens e tente de novo.")
    }

    /// Changes the rice, and the service refuses to save with `code`.
    private func refusedSave(_ code: String, _ text: String) async throws {
        let w = MenuWorld(.several)
        let m = await w.adjust(sat, .lunch)
        m.setItem("guilherme", rice, 300)
        let before = await w.gateway.state.menus
        await w.edit { $0.failWith = MenuError(.validation, code) }
        #expect(await !m.save())
        #expect(m.error.map { commandErrorText($0) } == text)
        #expect(m.itemBar(rice)?.value == 300 && w.changes.take() == nil)
        #expect(await w.gateway.state.menus == before)
    }

    @Test("[RF-ALI-CARDAPIO-021] C07 Aviso de restrição - a página da refeição diz o que cada item tem, uma vez")
    func c07() async throws {
        let w = MenuWorld(.several)
        await w.edit { s in
            s.foods = [egg, salad].map { FakeMenuRecipe($0, $0, [], 78, 6, 1, 5, allergens: ["milk"], serving: FoodServing(1, "unit")) }
        }
        let s = try #require(await w.adjust(sat, .lunch).content)
        #expect(conflictTexts(s.allergenConflicts, s.context) == ["Contém leite: atenção à intolerância à lactose de Guilherme"])
    }

    @Test("[RF-ALI-CARDAPIO-021] C13 Cardápio criado antes - a refeição de uma receita só continua igual")
    func c13() async throws {
        let m = await MenuWorld().adjust(sat, .lunch)
        let meal = try #require(m.content?.shown)
        #expect(meal.items.isEmpty && MFmt.mealTitle(meal) == "Frango ao curry com arroz" && m.content?.itemCount == 1)
        m.setServing("guilherme", 1.5)
        #expect(m.content?.adjustment?.change(fakeMenuMembers) == MealChange(Slot(sat, .lunch), recipeId: nil, servings: [ServingChange("guilherme", 1.5)]))
    }

    @Test("[RF-ALI-CARDAPIO-021] C03 refeição vazia - a busca salva os itens")
    func emptyMeal() async throws {
        let w = MenuWorld()
        await w.week().clearDay()
        let m = await w.adjust(sat, .lunch)
        #expect(await m.use(fakePlate))
        #expect(w.changes.take() == .mealSaved)
        #expect(await w.meal(sat, .lunch)?.items.map(\.itemId) == plate)
    }

    // MARK: Rules

    // The rice of the recipe is flexible, and the recipe is one of the items.
    private let curry = MenuItem(food: false, "curry", "Curry", quantity: 1, perServing: Macros(600, 40, 60, 20), members: [.init("a", 1)],
                                 flexible: [FlexibleIngredient(foodId: "rice", name: "Arroz", amountPerServing: 50, members: [.init("a", 80, adjusted: true)])],
                                 ingredients: [MenuIngredient(foodId: "rice", name: "Arroz", flexible: true, amountPerServing: 50, values: Macros(180, 4, 40, 0))])
    private let leaves = MenuItem(food: true, "salad", "Salada", quantity: 60, serving: FoodServing(60, "gram"), perServing: Macros(12, 1, 2, 0), members: [.init("a", 105)])
    private var meal: MenuMeal {
        MenuMeal(date: sat, meal: .lunch, recipeId: "curry", recipeName: "Curry", servings: [MenuServing("a", 1.75)], perServing: Macros(612, 41, 62, 20), items: [curry, leaves])
    }

    @Test("[RN-ALI-CARDAPIO-026] ingrediente flexível dentro de um item - tem quantidade e valor próprios")
    func flexibleInside() {
        let start = meal.portion("a")
        #expect(start.amounts == ["curry": 1, "curry|rice": 80, "salad": 105])
        #expect(meal.values(start).kcal.rounded() == (600 + 30 * 3.6 + 21).rounded())
        #expect(start.with(curry, 2).amounts["curry|rice"] == 160)
        #expect(meal.changes("a", from: start, to: start.with("curry|rice", 100), whole: false) == HandChanges(ingredientAmounts: [IngredientAmount("a", "rice", 100, itemId: "curry")]))
        // An item taken out by hand stays out when the plate grows.
        #expect(start.with(leaves, 0).with(servings: 2, items: meal.items).amounts["salad"] == 0)
    }

    @Test("[RF-ALI-CARDAPIO-021] C04 quem fica com 0 da receita - só o item é salvo, e de volta ao prato o ingrediente é o da receita")
    func noneOfTheRecipe() {
        let start = meal.portion("a"), none = start.with(curry, 0)
        #expect(meal.changes("a", from: start, to: none, whole: false) == HandChanges(itemAmounts: [ItemAmount("a", "curry", 0)]))
        #expect(none.with(curry, 1).amounts["curry|rice"] == 50)
    }

    @Test("[RN-ALI-CARDAPIO-020] o que não foi salvo de uma refeição de uma receita só segue com ela quando ganha outro item")
    func changesOnPlate() {
        var single = meal
        single.items = []; single.servings = [MenuServing("a", 1)]; single.perServing = curry.perServing
        single.flexible = curry.flexible; single.ingredients = curry.ingredients
        let changes = single.changes("a", from: single.portion("a"), to: Portion(servings: 1.5, amounts: ["rice": 120]), whole: false)
        let dish = PickedItem(food: false, "curry"), other = PickedItem(food: true, "salad", quantity: 60)
        #expect(changes.on(single, [dish, other]) == HandChanges(itemAmounts: [ItemAmount("a", "curry", 1.5)], ingredientAmounts: [IngredientAmount("a", "rice", 120, itemId: "curry")]))
        #expect(changes.on(single, [other]).isEmpty)  // what was of a dish that left goes with it
    }

    @Test("[RN-ALI-CARDAPIO-026] mudar a porção do prato depois de um item vale no lugar do que já foi dito dele")
    func changesAgain() {
        let sent = HandChanges(itemAmounts: [ItemAmount("a", "salad", 30), ItemAmount("b", "salad", 20)])
        #expect(sent.with("a", HandChanges(servings: [ServingChange("a", 2)])) == HandChanges(servings: [ServingChange("a", 2)], itemAmounts: [ItemAmount("b", "salad", 20)]))
        #expect(sent.with("a", HandChanges(itemAmounts: [ItemAmount("a", "salad", 45)])).itemAmounts == [ItemAmount("b", "salad", 20), ItemAmount("a", "salad", 45)])
    }

    @Test("[RN-ALI-CARDAPIO-009] só trocar um item por outro deixa o resto do prato como está")
    func reworks() {
        let dish = PickedItem(food: false, "curry"), other = PickedItem(food: true, "salad", measureId: "gram", quantity: 60)
        let eggs = PickedItem(food: true, "egg", measureId: "gram", quantity: 60), more = PickedItem(food: true, "salad", measureId: "gram", quantity: 80)
        #expect(!meal.reworks([dish, other]) && !meal.reworks([dish, eggs]))
        #expect(meal.reworks([dish]) && meal.reworks([dish, more]) && meal.reworks([dish, other, eggs]))
    }

    // MARK: Contract

    @Test("[RF-ALI-CARDAPIO-021] os comandos e a prévia levam os itens como o contrato pede")
    func contract() async throws {
        let transport = StubTransport(body: Data(#"{"date":"2026-12-14","partial":false,"meals":[],"coverage":[],"suggestions":[],"unavailable":[{"date":"2026-12-14","meal":"lunch","itemIds":["x"]}],"result":{"menuId":"m-1","warnings":[]},"version":1}"#.utf8))
        let g = HTTPMenuGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: transport), locale: "pt-BR")
        let choice = lunch(fakePlate).toSend
        let changes = HandChanges(servings: [ServingChange("a", 1.5)], itemAmounts: [ItemAmount("a", rice, 200)], ingredientAmounts: [IngredientAmount("a", "rice", 100, itemId: "curry")])
        _ = try await g.generateMenu(familyId: "f-1", weekStart: nextWeek, replaceExisting: false, includeLateSnack: false, choices: [choice])
        try await g.updateMeal(familyId: "f-1", menuId: "m-1", change: MealChange(Slot(mon, .lunch), content: choice.content, changes: changes))
        let answer = try await g.previewDay(familyId: "f-1", PreviewInput(date: mon, choices: [choice], adjust: .init(.lunch, content: choice.content, changes: changes)))
        #expect(answer.unavailable == [LostChoice(Slot(mon, .lunch), itemIds: ["x"])])
        let params = try #require((try ContractSchema.load("nutrition", "queries", "PreviewMenuDay")["properties"] as? [String: Any])?["params"] as? [String: Any])
        for (request, schema) in zip(transport.requests, [try ContractSchema.load("nutrition", "commands", "GenerateWeeklyMenu"), try ContractSchema.load("nutrition", "commands", "UpdateMenuMeal"), params]) {
            #expect(ContractSchema.violations(of: try #require(request.httpBody), against: schema) == [])
        }
    }
}
