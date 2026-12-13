import Foundation
import Testing
@testable import MFPFeatureRecipes
@testable import MFPFeatureRecipesFakes

/// RF-ALI-RECEITA-001: the family's recipes, by meal and name (prototype Receitas, states `lista` and `vazio`).
@MainActor @Suite struct RfAliReceita001Tests {
    @Test("[RF-ALI-RECEITA-001] C01 Lista com filtro - o chip mostra só as receitas da refeição, com refeições, tempo, porções e macros por porção")
    func c01() async throws {
        let m = await RecipesWorld().list()
        let curry = try #require(m.state.value?.items.first { $0.recipeId == RecipesWorld.curry })
        #expect(summaryNote(curry) == "4 porções · 40 min · 620 kcal por porção")
        #expect(mealsAndMacros(curry) == "Para Almoço e jantar · P 43 g · C 65 g · G 19 g")
        m.setFilter(.group(.breakfast))
        #expect(m.names == ["Omelete de legumes"])
        m.setFilter(.group(.lunchAndDinner))
        #expect(m.names.contains("Feijoada"))
        #expect(!m.names.contains("Omelete de legumes"))
        #expect(recipeChips.map(RFmt.groupName) == ["Almoço e jantar", "Café da manhã", "Lanches"])
    }

    @Test("[RF-ALI-RECEITA-001] C02 Busca por nome - sem diferenciar acentos e maiúsculas")
    func c02() async {
        let m = await RecipesWorld().list()
        await m.type("GRAO")
        #expect(m.names == ["Salada de grão-de-bico"])
        await m.type("pizza")
        #expect(m.names.isEmpty)
        #expect(m.state.value?.searching == true)
        #expect(T.addFoodNothingFound("pizza") == "Nada encontrado para “pizza”")
    }

    @Test("[RF-ALI-RECEITA-001] C03 Catálogo vazio - o app convida a criar a primeira receita")
    func c03() async {
        let m = await RecipesWorld(.emptyFamily).list()
        #expect(m.state.value?.emptyFamily == true)
        #expect(m.state.value?.context.canEdit == true)
        #expect(T.recipesEmpty == "Nenhuma receita ainda")
        #expect(T.addFoodCreateRecipe == "Criar receita")
    }
}

/// RF-ALI-RECEITA-002: one recipe (prototype Receitas, states `detalhe` and `acoes`).
@MainActor @Suite struct RfAliReceita002Tests {
    @Test("[RF-ALI-RECEITA-002] C01 Detalhe - refeições, tempo, porções, ingredientes com quantidades, preparo e valores por porção")
    func c01() async throws {
        let m = await RecipesWorld().detail()
        let r = try #require(m.content?.recipe)
        #expect(RFmt.kcal(r.perServing.kcal) == "620")
        #expect(T.recipesYieldsShort(String(r.servings)) == "rende 4")
        #expect(detailFacts(r) == "4 porções · 40 min · Para Almoço e jantar")
        let metas = r.ingredients.map(RFmt.ingredientMeta)
        #expect(r.ingredients.first?.name == "Peito de frango")
        #expect(metas.contains("500 g"))
        #expect(metas.contains("1 xícara · 185 g"))
        #expect(T.recipesInstructions == "Modo de preparo")
        #expect(r.instructions?.contains("Doure a cebola no azeite") == true)
        #expect(T.recipesLogToDiary == "Registrar no diário")
    }

    @Test("[RF-ALI-RECEITA-002] C02 Dependente com conta vinculada - vê a receita sem editar e excluir")
    func c02() async throws {
        let m = await RecipesWorld(.dependent).detail()
        let c = try #require(m.content)
        #expect(c.recipe.ingredients.contains { $0.name == "Peito de frango" })
        // The sheet offers Editar and Excluir only to an adult; Marcar como favorita to everyone.
        #expect(!c.context.canEdit)
        #expect(await m.toggleFavorite() == .favorited)
        #expect(noticeText(.favorited) == "Marcar como favorita")
    }
}

/// RF-ALI-RECEITA-003: create a recipe (prototype Receitas, states `criar` and `ingrediente`).
@MainActor @Suite struct RfAliReceita003Tests {
    @Test("[RF-ALI-RECEITA-003] C01 Receita válida - é criada com as refeições marcadas e os valores por porção calculados")
    func c01() async throws {
        let w = RecipesWorld()
        let m = await w.form()
        m.change { $0.name = "Mingau de aveia" }
        m.toggleGroup(.breakfast)
        m.toggleGroup(.snacks)
        m.change { $0.servings = "2" }
        await m.addIngredient("aveia", "Aveia em flocos", "80")
        let i = try #require(m.current?.form.ingredients.first)
        #expect(i.name == "Aveia em flocos")
        #expect("\(RFmt.kcal(i.values.kcal)) kcal" == "311 kcal")
        #expect(RFmt.kcal(RecipeRules.perServing(m.current!.form.ingredients, servings: 2).kcal) == "156")
        let id = try #require(await m.save())
        let saved = try #require(await w.recipe(id))
        #expect(saved.name == "Mingau de aveia")
        #expect(saved.meals == [.breakfast, .afternoonSnack, .lateSnack])
        #expect(saved.perServing.kcal == 155.6)
        #expect(w.changes.take() == .saved)
    }

    @Test("[RF-ALI-RECEITA-003] C02 Sem ingredientes - o app recusa e pede ao menos um ingrediente")
    func c02() async {
        let w = RecipesWorld()
        let m = await w.form()
        m.change { $0.name = "Mingau"; $0.servings = "2" }
        m.toggleGroup(.breakfast)
        #expect(await m.save() == nil)
        #expect(m.showErrors && m.current?.errors == [.ingredients])
        #expect(fieldText(.ingredients) == "Adicione ao menos um ingrediente.")
        #expect(await w.state().recipes.count == 4)
    }

    @Test("[RF-ALI-RECEITA-003] C03 Sem refeição marcada - o app pede ao menos uma refeição")
    func c03() async {
        let w = RecipesWorld()
        let m = await w.form()
        m.change { $0.name = "Mingau"; $0.servings = "2" }
        await m.addIngredient("aveia", "Aveia em flocos", "80")
        #expect(await m.save() == nil)
        #expect(m.current?.errors == [.meals])
        #expect(fieldText(.meals) == "Marque ao menos uma refeição")
        #expect(await w.state().recipes.count == 4)
    }

    @Test("[RF-ALI-RECEITA-003] C05 Ingrediente inexistente - o app oferece Cadastrar alimento sem perder a receita em edição")
    func c05() async {
        let w = RecipesWorld()
        let m = await w.form()
        m.change { $0.name = "Bolo da vó" }
        m.openSearch()
        await m.search("farinha de mandioca")
        #expect(m.foods == .ready([]))
        #expect(T.addFoodNothingFound("farinha de mandioca") == "Nada encontrado para “farinha de mandioca”")
        #expect(T.foodsCreateFood == "Cadastrar alimento")
        m.createFood()
        // Back from registering the food, the form has the recipe being written.
        let back = await w.form()
        #expect(back.current?.form.name == "Bolo da vó")
    }

    @Test("[RF-ALI-RECEITA-003] C06 Sem permissão - Nova receita não é oferecido ao dependente")
    func c06() async {
        let w = RecipesWorld(.dependent)
        let list = await w.list()
        #expect(list.names.contains("Frango ao curry com arroz"))
        #expect(list.state.value?.context.canEdit == false)
        let form = await w.form()
        #expect(form.current?.context.canEdit == false)
        #expect(T.foodsErrorAdultRequired == "Só um adulto da família pode mudar o catálogo.")
    }
}

/// RF-ALI-RECEITA-004: edit a recipe (prototype Receitas, state `editar`).
@MainActor @Suite struct RfAliReceita004Tests {
    @Test("[RF-ALI-RECEITA-004] C01 Alterar ingrediente - trocar a quantidade recalcula os valores por porção")
    func c01() async throws {
        let w = RecipesWorld()
        let m = await w.form(RecipesWorld.curry)
        let form = try #require(m.current?.form)
        #expect(RFmt.kcal(RecipeRules.perServing(form.ingredients, servings: 4).kcal) == "620")
        let chicken = try #require(form.ingredients.first { $0.name == "Peito de frango" })
        await m.editIngredient(chicken)
        m.quantity?.text = "250"
        #expect(m.doneIngredient())
        #expect(RFmt.kcal(RecipeRules.perServing(m.current!.form.ingredients, servings: 4).kcal) == "517")
        #expect(await m.save() == RecipesWorld.curry)
        #expect(await w.recipe(RecipesWorld.curry)?.perServing.kcal == 516.8)
    }

    @Test("[RF-ALI-RECEITA-004] C02 Cardápios existentes - ao editar, o app informa que o cardápio mantém os valores e pode ser gerado de novo")
    func c02() async throws {
        let m = await RecipesWorld().form(RecipesWorld.curry)
        let weeks = try #require(m.current?.menuWeeks)
        #expect(T.recipesInMenuEditNote(RFmt.weeksText(weeks))
            == "Esta receita está no cardápio de 7 a 13 dez. Esse cardápio mantém os valores de quando ela entrou; gere de novo para usar a versão nova.")
    }
}

/// RF-ALI-RECEITA-005: delete a recipe (prototype Receitas, states `acoes` and `excluir`).
@MainActor @Suite struct RfAliReceita005Tests {
    @Test("[RF-ALI-RECEITA-005] C01 Exclusão confirmada - a receita deixa o catálogo")
    func c01() async throws {
        let w = RecipesWorld()
        let m = await w.detail(RecipesWorld.omelete)
        let r = try #require(m.content?.recipe)
        #expect(T.nutritionDeleteNamed(r.name) == "Excluir “Omelete de legumes”?")
        #expect(deleteBody(r) == "Os cardápios já planejados não mudam, e os registros do diário guardam os valores.")
        m.confirmDelete = true
        #expect(await m.delete())
        #expect(await w.recipe(RecipesWorld.omelete) == nil)
        #expect(w.changes.take() == .deleted)
        #expect(noticeText(.deleted) == "Receita excluída.")
    }

    @Test("[RF-ALI-RECEITA-005] C02 Receita em cardápio vigente - o aviso de confirmação cita as semanas em que ela aparece")
    func c02() async throws {
        let m = await RecipesWorld().detail()
        let r = try #require(m.content?.recipe)
        #expect(deleteBody(r) == "Esta receita está no cardápio de 7 a 13 dez. Os cardápios já planejados não mudam, e os registros do diário guardam os valores.")
    }
}

/// RF-ALI-RECEITA-006: values per serving come from the ingredients.
@MainActor @Suite struct RfAliReceita006Tests {
    nonisolated static let testFood = FoodDetail(foodId: "alimento-teste", family: false, name: "Alimento de teste", liquid: false, per100: Macros(100, 10, 10, 2),
                                     measures: [], verified: true)

    @Test("[RF-ALI-RECEITA-006] C01 Cálculo - 400 g de um alimento de 100 kcal por 100 g em 4 porções dá 100 kcal por porção")
    func c01() async throws {
        let food = Self.testFood
        let (base, values) = RecipeRules.ingredientValues(food, Measure("gram", kind: "custom", name: "gram", baseAmount: 1), quantity: 400)
        #expect(base == 400)
        #expect(RecipeRules.perServing([RecipeIngredient(foodId: food.foodId, name: food.name, quantity: 400, values: values)], servings: 4).kcal == 100)

        let m = await RecipesWorld(edit: { $0.foods.append(RfAliReceita006Tests.testFood) }).form()
        m.change { $0.servings = "4" }
        await m.addIngredient("teste", "Alimento de teste", "400")
        let i = try #require(m.current?.form.ingredients.first)
        #expect("\(RFmt.kcal(i.values.kcal)) kcal" == "400 kcal")
        #expect(RFmt.kcal(RecipeRules.perServing(m.current!.form.ingredients, servings: 4).kcal) == "100")
        #expect(T.recipesCalculated == "calculado dos ingredientes")
    }

    @Test("[RF-ALI-RECEITA-006] C02 Sem digitação manual - o formulário não tem campo de calorias ou macros")
    func c02() {
        // Name, servings, preparation time and the method: the only typed fields; no field for calories or macros.
        let typed = Mirror(reflecting: RecipeForm()).children.filter { $0.value is String }.compactMap(\.label)
        #expect(typed.sorted() == ["instructions", "name", "prepMinutes", "servings"])
    }
}

/// RF-ALI-RECEITA-008: an ingredient in a measure of the food (prototype Receitas, state `ingrediente`).
@MainActor @Suite struct RfAliReceita008Tests {
    private func quantityOf(_ search: String, _ name: String) async throws -> RecipeFormModel {
        let m = await RecipesWorld().form()
        m.openSearch()
        await m.search(search)
        let f = try #require(m.foods?.value?.first { $0.name == name })
        await m.chooseFood(f.foodId)
        return m
    }

    @Test("[RF-ALI-RECEITA-008] C01 Ingrediente em colher de sopa - 0,5 colher de sopa de molho inglês usa 7,5 mL")
    func c01() async throws {
        let m = try await quantityOf("molho", "Molho inglês")
        let q = try #require(m.quantity)
        let spoon = try #require(q.measures.first { RFmt.measureOption($0, liquid: true) == "colher de sopa (15 mL)" })
        m.quantity?.measureId = spoon.measureId
        m.quantity?.text = "0,5"
        #expect(quantityValuesText(try #require(m.quantity))?.hasPrefix("7,5 mL = 6 kcal") == true)
    }

    @Test("[RF-ALI-RECEITA-008] C02 Medida que o alimento não tem - sólido sem densidade não oferece colher de sopa")
    func c02() async throws {
        let m = try await quantityOf("aveia", "Aveia em flocos")
        let q = try #require(m.quantity)
        #expect(!q.measures.contains { $0.measureId == "tablespoon" })
        let options = q.measures.map { RFmt.measureOption($0, liquid: false) }
        #expect(options.contains("onça (28,35 g)"))
        #expect(!options.contains { $0.contains("colher de sopa") })
    }
}

/// RF-ALI-RECEITA-009: content of one serving (prototype Receitas, state `detalhe`).
@MainActor @Suite struct RfAliReceita009Tests {
    @Test("[RF-ALI-RECEITA-009] C01 Conteúdo por porção - cada ingrediente mostra sua parte de uma porção, e a porção a distribuição das calorias")
    func c01() async throws {
        let r = try #require(await RecipesWorld().detail().content?.recipe)
        #expect(splitLabel(r.perServing) == "Carboidrato 43%, proteína 29%, gordura 28% das calorias")
        let chicken = try #require(r.ingredients.first { $0.name == "Peito de frango" })
        #expect(ingredientPerServingText(chicken, servings: r.servings) == "Por porção: 125 g · 206 kcal · C 0 g · P 38,8 g · G 4,5 g")
    }

    @Test("[RF-ALI-RECEITA-009] C02 Nutrientes por porção - soma dos ingredientes, marcada como parcial se falta em algum")
    func c02() async throws {
        let r = try #require(await RecipesWorld().detail().content?.recipe)
        let rows = factsRows(r)
        #expect(T.recipesNutrientsPerServing == "Nutrientes por porção")
        #expect(rows.contains { $0.label == "Fibras" && $0.value == "2,1 g" })
        #expect(rows.contains { $0.label == "Sódio *" })
        #expect(T.recipesPartialNote == "* Parcial: algum ingrediente não informa este dado.")
    }
}

/// RF-ALI-RESTRICAO-005 C02: the recipe with an allergen the user avoids warns with the user's name.
@MainActor @Suite struct RfAliRestricao005Tests {
    @Test("[RF-ALI-RESTRICAO-005] C02 Receita - a lista marca o alérgeno que o usuário evita com o nome dele")
    func list() async throws {
        let m = await RecipesWorld().list()
        let s = try #require(m.state.value)
        let texts = s.items.flatMap { allergenBadgeTexts($0.allergens, excluded: s.excluded, member: s.context.displayName).map(\.text) }
        #expect(texts.contains("Contém leite · Guilherme"))
        #expect(texts.contains("Contém ovo"))
    }

    @Test("[RF-ALI-RESTRICAO-005] C02 Receita - no detalhe, o aviso cita o ingrediente e a restrição")
    func detail() async throws {
        let c = try #require(await RecipesWorld().detail().content)
        #expect(restrictionWarnings(c.recipe, restrictions: c.restrictions, member: c.context.displayName)
            == ["Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme."])
    }
}
