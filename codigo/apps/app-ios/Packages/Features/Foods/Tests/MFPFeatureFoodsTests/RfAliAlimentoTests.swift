import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

// Gherkin scenarios of the food catalog (RF-ALI-ALIMENTO-001 to -016; RF-ALI-RESTRICAO-006) and of the barcode reader of
// "Adicionar alimento" (RF-ALI-DIARIO-004) on iOS, over the in-memory service.

let yogurtCode = "7891234567895"
let unknownCode = "7891000100103"

@MainActor private func settle(_ m: FoodsListModel) async { await m.searchTask?.value }

@MainActor private func items(_ m: FoodsListModel) -> FoodsListModel.Results? { m.current?.results.value }

private func family(_ w: FoodsWorld, _ id: String) async -> FakeFood? { await w.state().family.first { $0.foodId == id } }

@MainActor @Suite struct RfAliAlimento001Tests {
    @Test("[RF-ALI-ALIMENTO-001] C01 Busca encontra itens do catálogo base e da família") func c01() async throws {
        let m = await FoodsWorld().list()
        #expect(items(m)?.family.count == 3)
        m.setText("iogurte")
        await settle(m)
        let r = try #require(items(m))
        // The family's yogurt first, then the base ones, each with its meta line and macros.
        #expect(r.family.map(\.name) == ["Iogurte de morango da Lia"])
        #expect(r.base.map(\.name).contains("Iogurte natural integral") && r.base.map(\.name).contains("Iogurte grego natural"))
        #expect(!r.items.contains { $0.name == "Pão de queijo da vó" })
        #expect(r.items.map(foodMeta).contains("1 pote · 170 g · 104 kcal"))
        #expect(r.base.contains { $0.verified })
    }

    @Test("[RF-ALI-ALIMENTO-001] C02 Busca sem resultado") func c02() async throws {
        let m = await FoodsWorld().list()
        m.setText("xyzw")
        await settle(m)
        #expect(items(m)?.items.isEmpty == true)
        #expect(T.addFoodNothingFound("xyzw") == "Nada encontrado para “xyzw”")
    }

    @Test("[RF-ALI-ALIMENTO-001] C03 Busca curta demais") func c03() async throws {
        // One character does not search: the list stays as it was, and the use case sends no text.
        #expect(FoodsUseCases.searchText(" i ") == "")
        let m = await FoodsWorld().list()
        m.setText("i")
        #expect(items(m)?.family.count == 3)
    }

    @Test("[RF-ALI-ALIMENTO-001] Carregar mais traz o 26º em diante") func loadMore() async throws {
        let w = FoodsWorld(edit: { s in
            let first = s.family[0]
            s.family = (1...30).map { n in var f = first; f.foodId = "f-\(n)"; f.name = String(format: "Alimento %02d", n); return f }
        })
        let m = await w.list()
        #expect(items(m)?.family.count == 25)
        await m.loadMore()
        #expect(items(m)?.items.contains { $0.name == "Alimento 30" } == true)
    }
}

@MainActor @Suite struct RfAliAlimento003Tests {
    @Test("[RF-ALI-ALIMENTO-003] C01 Detalhes") func c01() async throws {
        let c = try #require(await FoodsWorld().detail("alimento-pao-de-queijo-da-vo").content)
        #expect(c.food.name == "Pão de queijo da vó" && c.family && c.canEdit)
        #expect(Fmt.categoryName(c.food.category) == "Pães e panificados")
        #expect(T.foodsCreatedBy("Marina", Fmt.shortDate(c.food.createdAt!)).hasPrefix("cadastrado por Marina em 3 de nov"))
        #expect(c.food.allergens.map { T.nutritionContains(Fmt.lower(Fmt.allergenName($0))) } == ["Contém leite", "Contém ovo"])
        #expect(FamilyFoodModel.fitsDiets(c.food).contains("vegetarian") && !FamilyFoodModel.fitsDiets(c.food).contains("vegan"))
    }

    @Test("[RF-ALI-ALIMENTO-003] C02 Dependente com conta vinculada") func c02() async throws {
        let w = FoodsWorld(persona: .dependent)
        let c = try #require(await w.detail("alimento-pao-de-queijo-da-vo").content)
        // Lia reads the food but has no actions (edit, measures, allergens, delete, add to the family).
        #expect(c.food.name == "Pão de queijo da vó" && !c.canEdit)
    }
}

@MainActor @Suite struct RfAliAlimento004Tests {
    @Test("[RF-ALI-ALIMENTO-004] C01 Adicionar") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.detail("alimento-iogurte-natural-integral")
        let spoon = try #require(m.content?.food.measures.first { $0.name == "colher de sopa" || $0.kind == "tablespoon" })
        m.choose(spoon.measureId)
        #expect(await m.addToFamily())
        let copy = try #require(await w.state().family.first { $0.fromBaseFoodId == "alimento-iogurte-natural-integral" })
        #expect(copy.measures.first?.baseAmount == spoon.baseAmount)
        #expect(w.changes.notice == .addedToFamily("Iogurte natural integral"))
    }

    @Test("[RF-ALI-ALIMENTO-004] C02 Já adicionado") func c02() async throws {
        let w = FoodsWorld(edit: { s in
            var copy = s.base.first { $0.foodId == "alimento-iogurte-natural-integral" }!
            copy.foodId = "copia"; copy.fromBaseFoodId = "alimento-iogurte-natural-integral"
            s.family.append(copy)
        })
        let m = await w.detail("alimento-iogurte-natural-integral")
        #expect(!(await m.addToFamily()))
        #expect(m.content?.alreadyInFamily == true)
    }

    @Test("[RF-ALI-ALIMENTO-004] C03 Porção de 100 g como padrão") func c03() async throws {
        let w = FoodsWorld()
        let m = await w.detail("alimento-arroz-branco-cozido")
        m.choose(grams100)
        #expect(await m.addToFamily())
        let copy = try #require(await w.state().family.first { $0.fromBaseFoodId == "alimento-arroz-branco-cozido" })
        #expect(copy.measures.first?.baseAmount == 100)
    }
}

@MainActor @Suite struct RfAliAlimento005Tests {
    @Test("[RF-ALI-ALIMENTO-005] C01 Cadastro válido") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.form()
        m.edit { $0.name = "Pão integral da feira"; $0.carbsG = "43"; $0.proteinG = "12"; $0.fatG = "4" }
        #expect(await m.save() == nil && m.saved)
        // Blank calories come from the macros (4/4/9): 43·4 + 12·4 + 4·9 = 256.
        #expect(await w.state().family.first { $0.name == "Pão integral da feira" }?.per100.kcal == 256)
    }

    @Test("[RF-ALI-ALIMENTO-005] C02 Dados obrigatórios ausentes") func c02() async throws {
        let w = FoodsWorld()
        let m = await w.form()
        #expect(await m.save() == .name)
        let errors = m.content!.shownErrors
        #expect(errors[.name] == .name && errors[.carbsG] == .required)
        #expect(await w.state().family.count == 3)
    }

    @Test("[RF-ALI-ALIMENTO-005] C03 Valores impossíveis") func c03() async throws {
        var f = FoodForm(name: "Teste")
        f.carbsG = "60"; f.proteinG = "30"; f.fatG = "20"
        #expect(f.validate().errors[.fatG] == .macrosOver100)
        #expect(T.foodsErrorMacrosOver100 == "Proteína, carboidrato e gordura somam no máximo 100 g a cada 100 g.")
    }
}

@MainActor @Suite struct RfAliAlimento006Tests {
    @Test("[RF-ALI-ALIMENTO-006] C01 Edição propaga para receitas") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.form("alimento-pao-de-queijo-da-vo")
        #expect(m.content?.editing == true)
        m.edit { $0.kcal = "320" }
        #expect(await m.save() == nil && m.saved)
        #expect(await family(w, "alimento-pao-de-queijo-da-vo")?.per100.kcal == 320)
    }

    @Test("[RF-ALI-ALIMENTO-006] C02 Item do catálogo base") func c02() async throws {
        let w = FoodsWorld()
        #expect(await w.detail("alimento-arroz-branco-cozido").content?.family == false)
        let form = await w.form("alimento-arroz-branco-cozido")
        #expect(form.state.value == nil)
        #expect(await w.detail("alimento-pao-de-queijo-da-vo").content?.family == true)
    }
}

@MainActor @Suite struct RfAliAlimento007Tests {
    @Test("[RF-ALI-ALIMENTO-007] C01 Exclusão de alimento sem uso") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.detail("alimento-granola-caseira")
        #expect(await m.delete())
        #expect(await family(w, "alimento-granola-caseira") == nil)
        #expect(w.changes.notice == .deleted)
    }

    @Test("[RF-ALI-ALIMENTO-007] C02 Alimento em uso") func c02() async throws {
        let w = FoodsWorld()
        let m = await w.detail("alimento-pao-de-queijo-da-vo")
        #expect(!(await m.delete()))
        #expect(commandErrorText(try #require(m.error)) == "Este alimento está nas receitas “Café colonial de domingo”. Tire-o delas antes de excluir.")
        #expect(await family(w, "alimento-pao-de-queijo-da-vo")?.name == "Pão de queijo da vó")
    }
}

@MainActor @Suite struct RfAliAlimento008Tests {
    @Test("[RF-ALI-ALIMENTO-008] C01 Código desconhecido") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .dinner)
        m.typeCode()
        m.setCode(unknownCode)
        await m.searchTyped()
        #expect(m.current?.scan == .notFound(code: unknownCode, canCreate: true))
        let form = await w.form(barcode: unknownCode)
        #expect(form.content?.form.barcode == unknownCode)
    }
}

@MainActor @Suite struct RfAliAlimento010Tests {
    @Test("[RF-ALI-ALIMENTO-010] C03 Adicionar uma medida a um alimento da família") func c03() async throws {
        let w = FoodsWorld()
        let m = await w.family("alimento-granola-caseira")
        #expect(T.foodsMeasuresOf(m.content!.food.name) == "Medidas do Granola caseira. Gramas sempre existem.")
        #expect(await m.addMeasure() == .amount)
        m.kind = "custom"; m.equals = "45"; m.name = "pote pequeno"
        #expect(await m.addMeasure() == nil)
        let added = try #require(await family(w, "alimento-granola-caseira")?.measures.last)
        #expect(added.name == "pote pequeno" && added.baseAmount == 45)
    }
}

@MainActor @Suite struct RfAliAlimento011Tests {
    @Test("[RF-ALI-ALIMENTO-011] C01 Cadastrar em mL") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.form()
        m.edit { $0.name = "Kefir caseiro"; $0.liquid = true; $0.carbsG = "4"; $0.proteinG = "3"; $0.fatG = "3" }
        #expect(await m.save() == nil)
        let food = try #require(await w.state().family.first { $0.name == "Kefir caseiro" })
        #expect(food.liquid && food.per100.kcal == 55)
        #expect(Fmt.unit(food.liquid) == "mL")
    }
}

@MainActor @Suite struct RfAliAlimento012Tests {
    @Test("[RF-ALI-ALIMENTO-012] C01 Escolher a categoria") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.form()
        m.edit { $0.name = "Pão de forma integral"; $0.category = "bread-and-bakery"; $0.carbsG = "43"; $0.proteinG = "12"; $0.fatG = "4" }
        #expect(await m.save() == nil)
        #expect(await w.state().family.first { $0.name == "Pão de forma integral" }?.category == "bread-and-bakery")
        #expect(Fmt.categoryName("bread-and-bakery") == "Pães e panificados")
    }

    @Test("[RF-ALI-ALIMENTO-012] C02 Filtrar a busca") func c02() async throws {
        let m = await FoodsWorld().list()
        await m.setCategory("dairy")
        let names = items(m)?.items.map(\.name) ?? []
        #expect(names.contains("Iogurte natural integral") && names.contains("Iogurte de morango da Lia"))
        #expect(!names.contains("Pão de queijo da vó") && !names.contains("Arroz branco cozido"))
        // Tapping the chosen chip again goes back to all.
        await m.setCategory("dairy")
        #expect(items(m)?.items.contains { $0.name == "Pão de queijo da vó" } == true)
    }
}

@MainActor @Suite struct RfAliAlimento013Tests {
    @Test("[RF-ALI-ALIMENTO-013] C01 Detalhe com nutrientes") func c01() async throws {
        let food = try #require(await FoodsWorld().detail("alimento-iogurte-natural-integral").content?.food)
        let rows = factsRows(food)
        #expect(rows.contains { $0.label == "Açúcares" && $0.value == "4,7 g" })
        #expect(rows.contains { $0.label == "Sódio" && $0.value == "50 mg" })
    }

    @Test("[RF-ALI-ALIMENTO-013] C02 Nutriente não informado") func c02() async throws {
        let food = try #require(await FoodsWorld().detail("alimento-pao-de-queijo-da-vo").content?.food)
        #expect(!factsRows(food).contains { $0.label == "Sódio" })
        #expect(T.foodsOtherNutrientsMissing == "Outros nutrientes não informados.")
    }

    @Test("[RF-ALI-ALIMENTO-013] C03 Cadastrar nutrientes opcionais") func c03() async throws {
        let w = FoodsWorld()
        let m = await w.form()
        m.edit { $0.name = "Pão integral da feira"; $0.carbsG = "43"; $0.proteinG = "12"; $0.fatG = "4"; $0.nutrients["fiber"] = "6,9" }
        #expect(await m.save() == nil)
        #expect(await w.state().family.first { $0.name == "Pão integral da feira" }?.nutrientsPer100 == ["fiber": 6.9])
    }
}

@MainActor @Suite struct RfAliAlimento014Tests {
    @Test("[RF-ALI-ALIMENTO-014] C01 Distribuição no detalhe") func c01() async throws {
        let s = FoodRules.calorieSplit(Macros(300, 7.5, 35, 15))
        #expect(s.carbs == 46 && s.protein == 10 && s.fat == 44)
        let food = try #require(await FoodsWorld().detail("alimento-pao-de-queijo-da-vo").content?.food)
        let split = FoodRules.calorieSplit(food.per100)
        #expect([split.carbs, split.protein, split.fat].map(Fmt.percent) == ["46%", "10%", "44%"])
    }

    @Test("[RF-ALI-ALIMENTO-014] C02 Alimento sem calorias de macros") func c02() async throws {
        let w = FoodsWorld(edit: { s in
            var water = s.family[0]
            water.foodId = "agua-com-gas"; water.name = "Água com gás"; water.liquid = true; water.per100 = Macros(0, 0, 0, 0)
            water.allergens = []; water.notForDiets = []
            s.family.append(water)
        })
        let food = try #require(await w.detail("agua-com-gas").content?.food)
        #expect(food.name == "Água com gás")
        // No calories from macros: the split is not shown.
        #expect(!FoodRules.calorieSplit(food.per100).any)
    }
}

@MainActor @Suite struct RfAliAlimento015Tests {
    @Test("[RF-ALI-ALIMENTO-015] C01 Item curado do catálogo base") func c01() async throws {
        let c = try #require(await FoodsWorld().detail("alimento-iogurte-natural-integral").content)
        #expect(!c.family && c.food.verified)
        #expect(Fmt.categoryName(c.food.category) == "Leite e derivados")
        #expect(T.foodsSourceBaseVerified == "Fonte: catálogo base (USDA FoodData Central, domínio público), conferido pela equipe.")
    }

    @Test("[RF-ALI-ALIMENTO-015] C02 Alimento da família") func c02() async throws {
        let c = try #require(await FoodsWorld().detail("alimento-pao-de-queijo-da-vo").content)
        #expect(c.family && !c.food.verified)
        #expect(c.food.createdBy != nil)
    }
}

@MainActor @Suite struct RfAliAlimento016Tests {
    private func perServing(_ m: FoodFormModel) { m.edit { $0.perServing = true; $0.name = "Biscoito de polvilho" } }

    @Test("[RF-ALI-ALIMENTO-016] C01 Valores por porção") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.form()
        perServing(m)
        m.edit { $0.servingAmount = "30"; $0.servingName = "pacote"; $0.kcal = "130"; $0.carbsG = "24"; $0.proteinG = "0,3"; $0.fatG = "3,6" }
        let per100 = FoodRules.servingToPer100(Macros(130, 0.3, 24, 3.6), serving: 30)
        #expect(T.foodsStoredPer100(Fmt.num(per100.kcal, 0), T.foodsMeasureEquals("pacote", Fmt.amount(30, "g")))
                == "O app guarda por 100 g (433 kcal) e cria a medida “pacote = 30 g”.")
        #expect(await m.save() == nil)
        let food = try #require(await w.state().family.first { $0.name == "Biscoito de polvilho" })
        #expect(food.per100.kcal == 433.3)
        #expect(food.measures.first?.name == "pacote" && food.measures.first?.baseAmount == 30)
    }

    @Test("[RF-ALI-ALIMENTO-016] C02 Etapas") func c02() async throws {
        let m = await FoodsWorld().form()
        perServing(m)
        // The serving comes first: without it the form does not validate the serving.
        m.edit { $0.carbsG = "24"; $0.proteinG = "0,3"; $0.fatG = "3,6" }
        #expect(m.content!.form.validate().errors[.servingAmount] == .positive)
        m.edit { $0.servingAmount = "30" }
        #expect(m.content!.form.validate().input != nil)
    }

    @Test("[RF-ALI-ALIMENTO-016] C03 Porção sem quantidade") func c03() async throws {
        let w = FoodsWorld()
        let m = await w.form()
        perServing(m)
        m.edit { $0.carbsG = "24"; $0.proteinG = "0,3"; $0.fatG = "3,6" }
        #expect(await m.save() == .servingAmount)
        #expect(await w.state().family.count == 3)
    }
}

@MainActor @Suite struct RfAliRestricao006Tests {
    private let yogurt = "alimento-iogurte-de-morango-da-lia"

    @Test("[RF-ALI-RESTRICAO-006] C01 Marcar ao cadastrar") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.family(yogurt)
        m.allergens.insert("egg")
        #expect(FamilyFoodModel.conflictingAllergens("vegan", m.allergens) == ["milk", "egg"])
        await m.saveAllergens()
        let food = try #require(await family(w, yogurt))
        #expect(food.allergens == ["milk", "egg"])
        #expect(food.notForDiets == ["vegan"])
    }

    @Test("[RF-ALI-RESTRICAO-006] C02 Alimento do catálogo base") func c02() async throws {
        let w = FoodsWorld()
        #expect(await w.detail("alimento-arroz-branco-cozido").content?.family == false)
        let m = await w.family("alimento-arroz-branco-cozido")
        #expect(m.content == nil)
    }
}

// MARK: - Barcode reader (RF-ALI-DIARIO-004, RF-ALI-ALIMENTO-002)

@MainActor @Suite struct RfAliAlimento002Tests {
    @Test("[RF-ALI-ALIMENTO-002] C01 Produto encontrado pela câmera") func c01() async throws {
        let m = await FoodsWorld().add(meal: .dinner)
        m.openScanner()
        await m.scanned(yogurtCode, format: .ean13)
        let item = try #require(m.opening)
        #expect(item.name == "Iogurte natural integral" && item.quantity == 100)
        #expect(m.current?.found?.code == yogurtCode)
        // Values per 100 g of the label: 61 kcal.
        #expect(DiaryFmt.kcal(HowMuch(item, food: m.detailFood, quantity: "100").values.kcal) == "61")
    }

    @Test("[RF-ALI-ALIMENTO-002] C02 Código digitado") func c02() async throws {
        let m = await FoodsWorld().add()
        m.typeCode()
        m.setCode(yogurtCode)
        await m.searchTyped()
        #expect(m.opening?.quantity == 100 && m.current?.found?.code == yogurtCode)
    }

    @Test("[RF-ALI-ALIMENTO-002] C03 Acesso à câmera negado") func c03() async throws {
        let reader = StillBarcodeReader(access: .denied)
        #expect(await reader.requestAccess() == .denied)
        // Without the camera, typing the code and searching by name remain.
        let m = await FoodsWorld().add()
        m.openScanner()
        m.typeCode()
        #expect(m.current?.scan == .typing(text: "", tried: false))
        m.closeScanner()
        #expect(m.current?.scan == nil)
    }

    @Test("[RF-ALI-ALIMENTO-002] C04 Código inválido") func c04() async throws {
        let m = await FoodsWorld().add()
        m.typeCode()
        for code in ["78912A", "123456789012345"] {
            m.setCode(code)
            await m.searchTyped()
            #expect(m.current?.scan == .typing(text: code, tried: true))
            #expect(m.opening == nil)
        }
        #expect(T.foodsErrorBarcode == "O código de barras tem de 8 a 14 números.")
    }
}

@MainActor @Suite struct RfAliDiario004Tests {
    private func logged(_ w: FoodsWorld, _ member: String) async -> [DiaryEntry] {
        await w.state().entries.filter { $0.memberId == member }.map(\.entry)
    }

    @Test("[RF-ALI-DIARIO-004] C01 Produto encontrado") func c01() async throws {
        let w = FoodsWorld()
        let m = await w.add(member: "marina", meal: .dinner)
        m.openScanner()
        await m.scanned(yogurtCode, format: .ean13)
        let item = try #require(m.opening)
        #expect(T.addFoodProductFoundAt(item.name) == "Iogurte natural integral encontrado")
        await m.log([HowMuch(item, food: m.detailFood, quantity: "100").chosen])
        let entry = try #require(await logged(w, "marina").last)
        #expect(entry.name == "Iogurte natural integral" && entry.meal == .dinner && m.done)
    }

    @Test("[RF-ALI-DIARIO-004] C02 Pouca luz") func c02() {
        T.portuguese = true
        // The camera reports low light; the screen offers the flashlight and never turns it on by itself (ADR-0048 item 5).
        #expect(T.addFoodLowLight == "Está escuro. Ligue a lanterna para ler o código.")
    }

    @Test("[RF-ALI-DIARIO-004] C03 Digitar o código") func c03() async throws {
        let m = await FoodsWorld().add()
        #expect(T.addFoodCodeHint == "Os números embaixo das barras, de 8 a 14 dígitos.")
        m.typeCode()
        m.setCode("789 1234 567895")
        await m.searchTyped()
        #expect(m.current?.found?.code == yogurtCode)
    }

    @Test("[RF-ALI-DIARIO-004] C04 Produto não encontrado") func c04() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .dinner)
        m.openScanner()
        await m.scanned(unknownCode, format: .ean13)
        #expect(m.current?.scan == .notFound(code: unknownCode, canCreate: true))
        // The form opens with the code filled in (RF-ALI-ALIMENTO-008) and, saved, goes back to log the product.
        let form = await w.form(barcode: unknownCode)
        form.edit { $0.name = "Biscoito de polvilho"; $0.carbsG = "80"; $0.proteinG = "2"; $0.fatG = "15" }
        #expect(await form.save() == nil)
        #expect(w.changes.notice == .createdWithCode(unknownCode))
        await m.load()
        let item = try #require(m.opening)
        #expect(item.name == "Biscoito de polvilho" && m.current?.found?.code == unknownCode)
        await m.log([HowMuch(item, food: m.detailFood, quantity: "100").chosen])
        #expect(await logged(w, "guilherme").last?.name == "Biscoito de polvilho")
    }

    @Test("[RF-ALI-DIARIO-004] C05 Dependente com conta") func c05() async throws {
        let w = FoodsWorld(persona: .dependent)
        let m = await w.add(member: "lia", meal: .afternoonSnack)
        m.openScanner()
        await m.scanned(yogurtCode, format: .ean13)
        await m.log([HowMuch(try #require(m.opening), food: m.detailFood, quantity: "100").chosen])
        #expect(await logged(w, "lia").last?.name == "Iogurte natural integral")
    }

    @Test("[RF-ALI-DIARIO-004] C05 Dependente com conta, produto que não existe") func c05Unknown() async throws {
        let m = await FoodsWorld(persona: .dependent).add(member: "lia", meal: .afternoonSnack)
        m.openScanner()
        await m.scanned(unknownCode, format: .ean13)
        #expect(m.current?.scan == .notFound(code: unknownCode, canCreate: false))
        #expect(T.addFoodOnlyAdultsCreate.hasPrefix("Só um adulto da família cadastra alimentos"))
    }

    @Test("[RF-ALI-DIARIO-004] Leitura com dígito verificador errado é ignorada e UPC vira EAN-13") func checkDigit() async throws {
        #expect(Barcodes.scanned("7891234567894", format: .ean13) == nil)
        #expect(Barcodes.scanned("012345678905", format: .upcA) == "0012345678905")
        #expect(Barcodes.scanned("01234558", format: .upcE) == "0012345000058")
        let m = await FoodsWorld().add()
        m.openScanner()
        await m.scanned("7891234567894", format: .ean13)
        #expect(m.current?.scan == .camera && m.opening == nil)
    }
}
