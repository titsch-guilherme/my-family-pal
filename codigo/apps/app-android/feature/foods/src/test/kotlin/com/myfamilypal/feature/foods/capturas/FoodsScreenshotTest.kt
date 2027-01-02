package com.myfamilypal.feature.foods.capturas

import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.IngredientFor
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.foods.FoodsScreens
import com.myfamilypal.feature.foods.FoodsWorld
import com.myfamilypal.feature.foods.UNKNOWN_CODE
import com.myfamilypal.feature.foods.YOGURT_CODE
import com.myfamilypal.feature.foods.createLatte
import com.myfamilypal.feature.foods.domain.PlannedMeal
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.IngredientAmount
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.RecipeHit
import com.myfamilypal.feature.foods.fake.FakeRecipe
import com.myfamilypal.feature.foods.fake.DIARY_TODAY
import com.myfamilypal.feature.foods.fake.FakePersona
import com.myfamilypal.feature.foods.latte
import com.myfamilypal.feature.foods.noTarget
import com.myfamilypal.feature.foods.openFood
import com.myfamilypal.feature.foods.openReader
import com.myfamilypal.feature.foods.pot
import com.myfamilypal.feature.foods.staleTarget
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import com.myfamilypal.feature.foods.fake.planning
import com.myfamilypal.feature.foods.fake.FakeFood
import kotlinx.coroutines.runBlocking
import org.junit.After
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * Native captures of module 02 on Android (ADR-0044): every Diário, Adicionar alimento, Meta nutricional, Restrições and
 * Alimentos state of the roteiro with the in-memory gateway seeded as the prototypes (Guilherme, Marina and Lia; "now" =
 * 12 Dec, 16:10), inside the app frame with Alimentação selected, in compact, medium, expanded and large, light and dark.
 * The same states as the iOS FoodsSnapshotTests. Records build/outputs/roborazzi/and-<id>-<size>[-escuro].png with
 * `-Proborazzi.test.record=true`.
 */
@RunWith(ParameterizedRobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36])
class FoodsScreenshotTest(private val v: Variante<FoodsScreens>) {
    private val compose = createComposeRule()

    @get:Rule
    val regras: RuleChain = RuleChain.outerRule(QualifiersRule(v)).around(compose)

    @After
    fun unidades() = UnitsInUse.set(UnitChoice.International)

    @Test
    fun captura() {
        val persona = when (v.caso.id) {
            "alimentos-vazio-familia" -> FakePersona.EmptyFamily
            "alimentos-detalhe-dependente", "diario-lia-propria" -> FakePersona.Dependent
            else -> FakePersona.Adult
        }
        val s = FoodsScreens(compose, FoodsWorld(persona) {
            when (v.caso.id) {
                "adicionar-alimento-receita" -> plainRecipes(it)
                "adicionar-alimento-cardapio-nao-lida" -> unreadRestrictions(it, "lia")
                else -> it
            }
        }, Moldura.de(v))
        v.caso.roteiro(s)
        Moldura.gravar(compose, v)
    }

    companion object {
        private const val ARROZ = "alimento-arroz-branco-cozido"
        private const val BARRA = "off-00078000000017"
        private const val PAO_DE_QUEIJO = "alimento-pao-de-queijo-da-vo"
        private const val CURRY = "receita-frango-ao-curry-com-arroz"

        private fun diario(rf: String, id: String, abas: Boolean = true, roteiro: FoodsScreens.() -> Unit) = Caso(listOf(rf), id, 1, abas, roteiro)
        private fun adicionar(rf: String, id: String, roteiro: FoodsScreens.() -> Unit) = Caso(listOf(rf), id, 1, false, roteiro)
        private fun alimentos(rf: String, id: String, abas: Boolean = false, roteiro: FoodsScreens.() -> Unit) = Caso(listOf(rf), id, 3, abas, roteiro)

        private fun receitas(id: String, roteiro: FoodsScreens.() -> Unit) = Caso(listOf("RF-ALI-RECEITA-013"), id, 2, false, roteiro)

        /** The prototype draws the flashlight, which is offered in low light (ADR-0048 item 5). */
        private fun FoodsScreens.ingredientReader(ingredientFor: IngredientFor) {
            barcode(ingredientFor)
            world.reader.lowLight(true)
            idle()
            world.reader.lowLight(false)
            idle()
        }

        private fun FoodsScreens.ingredientCode(ingredientFor: IngredientFor) {
            barcode(ingredientFor)
            click("Digitar o código")
            type("Código de barras", UNKNOWN_CODE)
        }

        private fun FoodsScreens.ingredientNotFound(ingredientFor: IngredientFor) {
            barcode(ingredientFor)
            world.reader.read(UNKNOWN_CODE)
            idle()
        }

        /** "Alterar registro" of quick calories logged now, as the prototype `editarRapidas`. */
        private fun FoodsScreens.editBakery() {
            runBlocking { world.gateway.logFood("familia-silva", "guilherme", DIARY_TODAY, Meal.AfternoonSnack, listOf(LogItem.Quick(Macros(250.0, 8.0, 30.0, 0.0), "Café na padaria"))) }
            editEntry(world.state.diary.entries.last().entry.entryId)
        }

        private fun FoodsScreens.planning() = apply { world.state.planning() }

        private fun FoodsScreens.pickFood(text: String, name: String) {
            type("Buscar alimento ou receita", text)
            tap("Escolher $name")
        }

        private fun FoodsScreens.swapForBeans() {
            // The prototype's ladle of carioca beans is of 100 g.
            fun List<FakeFood>.asDrawn() = map { if (it.foodId == "alimento-feijao-carioca-cozido") it.copy(per100 = Macros(127.0, 9.0, 23.0, 0.5), nutrientsPer100 = emptyMap(), measures = it.measures.map { m -> m.copy(baseAmount = 100.0) }) else it }
            world.state.base = world.state.base.asDrawn()
            world.state.extra = world.state.extra.asDrawn()
            addToMenu(swap = CURRY)
            // As drawn, none of the results on screen is the chosen one.
            pickFood("grão", "Salada de grão-de-bico")
            type("Buscar alimento ou receita", "feijão")
            click("Adicionar 1 item")
        }

        /** The restrictions of [unread] cannot be read (RF-ALI-RESTRICAO-004 C06). */
        private fun unreadRestrictions(real: FoodsGateway, unread: String) = object : FoodsGateway by real {
            override suspend fun getDietaryRestrictions(familyId: String, memberId: String): MfpResult<DietaryRestrictions> =
                if (memberId == unread) MfpResult.Failure(MfpError.Network()) else real.getDietaryRestrictions(familyId, memberId)
        }

        private fun FoodsScreens.escolherDois() {
            add(meal = "afternoon_snack")
            tap("Escolher Iogurte natural integral")
            tap("Escolher Granola")
        }

        /** The prototype `escolhidosTres`: the yogurt, the granola and the curry, behind the warning. */
        private fun FoodsScreens.escolherTres() {
            escolherDois()
            type("Buscar alimento ou receita", "frango ao curry")
            tap("Escolher Frango ao curry com arroz")
            click("Escolhidos (3)")
            top()
        }

        /** The dinner of the prototype `trocarRestricao`: the omelette swapped for the stroganoff, and the salad. */
        private fun FoodsScreens.trocarPorStrogonoff() {
            val day = world.state.diary
            day.recipes = day.recipes + FakeRecipe("receita-strogonoff-leve-de-frango", "Strogonoff leve de frango", Macros(520.0, 40.0, 40.0, 20.0), listOf("milk"), 4)
            val dinner = day.planned.getValue("guilherme").getValue(DIARY_TODAY).single()
            day.planned["guilherme"] = mapOf(DIARY_TODAY to listOf(dinner, PlannedMeal(Meal.Dinner, "receita-salada-de-grao-de-bico", "Salada de grão-de-bico", 1.0, 350.0)))
            diary()
            click("Comi o planejado")
            tap("Trocar Omelete de legumes")
            type("Buscar alimento ou receita", "strogonoff")
            click("Strogonoff leve de frango")
            top()
        }

        /** The curry of the `receita` prototype, whose ingredients are not flexible (RF-ALI-DIARIO-019 C05). */
        private fun plainRecipes(real: FoodsGateway) = object : FoodsGateway by real {
            override suspend fun getRecipe(familyId: String, recipeId: String): MfpResult<RecipeHit> = when (val r = real.getRecipe(familyId, recipeId)) {
                is MfpResult.Success -> MfpResult.Success(r.value.copy(ingredients = r.value.ingredients.map { it.copy(flexible = false) }))
                is MfpResult.Failure -> r
            }
        }

        /** The day of the flexible lunch (prototype `antesDoAlmoco`): only the breakfast, whose coffee is the composite food. */
        private fun FoodsScreens.antesDoAlmoco() = runBlocking {
            val day = world.state.diary
            day.beforeLunch()
            val coffee = world.gateway.createLatte()
            world.gateway.logFood("f", "guilherme", DIARY_TODAY, Meal.Breakfast, listOf(LogItem.Food(coffee, quantity = 1.0)))
            val made = day.entries.last()
            day.entries = day.entries.dropLast(1).map { if (it.entry.entryId == "registro-003") made.copy(entry = made.entry.copy(measureName = "xícara", baseAmount = 210.0, recordedAt = it.entry.recordedAt)) else it }
        }

        private fun FoodsScreens.almocoRegistrado(vararg changes: IngredientAmount) {
            antesDoAlmoco()
            runBlocking { world.gateway.logPlannedMeal("f", "guilherme", DIARY_TODAY, Meal.Lunch, ingredientAmounts = changes.toList()) }
            val day = world.state.diary
            day.entries = day.entries.dropLast(1) + day.entries.last().let { it.copy(entry = it.entry.copy(recordedAt = "2026-12-12T12:40:00Z")) }
            diary()
        }

        private fun FoodsScreens.registrarAlmoco() {
            antesDoAlmoco()
            diary()
            click("Comi o planejado")
        }

        val casos: List<Caso<FoodsScreens>> = listOf(
            // ------------------------------------------------------------------ Diário
            diario("RF-ALI-DIARIO-001", "diario-hoje") { diary() },
            // RN-ALI-DIARIO-019: offline, the day kept on the device with the notice and no add button.
            diario("RF-ALI-DIARIO-003", "diario-sem-conexao") {
                world.connectivity.set(false)
                diary()
            },
            diario("RF-ALI-DIARIO-015", "diario-menu-add") {
                diary()
                clickLast("Adicionar")
            },
            diario("RF-ALI-DIARIO-016", "diario-refeicao", abas = false) { meal("breakfast") },
            diario("RF-ALI-DIARIO-008", "diario-item-acoes") {
                diary()
                click("Requeijão")
                top()
            },
            diario("RF-ALI-DIARIO-008", "diario-editar", abas = false) {
                diary()
                click("Requeijão")
                click("Alterar quantidade, medida ou refeição")
                edit()
                type("Quantidade", "2")
            },
            diario("RF-ALI-DIARIO-020", "diario-editar-rapidas", abas = false) { editBakery() },
            diario("RF-ALI-DIARIO-020", "diario-editar-rapidas-aviso", abas = false) {
                editBakery()
                type("Proteína", "12")
                type("Gordura", "20")
                top()
            },
            diario("RF-ALI-DIARIO-008", "diario-removido") {
                diary()
                click("Requeijão")
                click("Remover")
            },
            diario("RF-ALI-DIARIO-006", "diario-comi-planejado") {
                diary()
                click("Comi o planejado")
                click("Registrar tudo")
                top()
            },
            diario("RF-ALI-DIARIO-006", "diario-registrar-planejado") {
                diary()
                click("Comi o planejado")
                top()
            },
            diario("RF-ALI-DIARIO-006", "diario-trocar-item") {
                diary()
                click("Comi o planejado")
                tap("Trocar Omelete de legumes")
                type("Buscar alimento ou receita", "arroz")
                click("Arroz branco cozido")
                top()
            },
            diario("RF-ALI-DIARIO-006", "diario-aviso-planejado") {
                trocarPorStrogonoff()
                click("Registrar tudo")
            },
            diario("RF-ALI-DIARIO-019", "diario-registrar-flexivel") {
                registrarAlmoco()
                top()
            },
            diario("RF-ALI-DIARIO-019", "diario-registrar-outros") {
                registrarAlmoco()
                click("Outros ingredientes")
                top()
            },
            diario("RF-ALI-DIARIO-019", "diario-registrar-sem-ingrediente") {
                registrarAlmoco()
                click("Outros ingredientes")
                click("Creme de leite")
                top()
            },
            diario("RF-ALI-DIARIO-018", "diario-ingredientes") {
                almocoRegistrado()
                scrollToMiddle("Peito de frango")
            },
            diario("RF-ALI-DIARIO-018", "diario-ingredientes-abertos") {
                almocoRegistrado()
                tap("Frango ao curry com arroz: Mais 3 ingredientes")
                scrollToMiddle("Cebola")
            },
            diario("RF-ALI-DIARIO-019", "diario-ingredientes-sem-um") {
                almocoRegistrado(IngredientAmount("alimento-creme-de-leite", 0.0))
                scrollToMiddle("Leite de coco")
            },
            diario("RF-ALI-DIARIO-019", "diario-editar-flexivel", abas = false) {
                almocoRegistrado(IngredientAmount("alimento-arroz-branco-cru", 60.0))
                editEntry(world.state.diary.entries.last().entry.entryId)
            },
            diario("RF-ALI-DIARIO-010", "diario-copiar-refeicao") {
                diary()
                clickAt("Copiar de outro dia", 2)
                // The prototype draws the sheet over the top of the day.
                top()
            },
            diario("RF-ALI-DIARIO-010", "diario-copiado") {
                diary()
                // The prototype copies yesterday's afternoon snack: two items, 1.481 kcal in the day.
                clickAt("Copiar de outro dia", 2)
                click("Ontem · Lanche da tarde", substring = true)
                top()
            },
            diario("RF-ALI-DIARIO-002", "diario-ontem") { diary(date = "2026-12-11") },
            diario("RF-ALI-DIARIO-002", "diario-futuro") { diary(date = "2026-12-13") },
            diario("RF-ALI-DIARIO-002", "diario-futuro-sem-cardapio") { diary(member = "marina", date = "2026-12-14") },
            diario("RF-ALI-DIARIO-002", "diario-outra-data") { diary(date = "2026-12-10") },
            diario("RF-ALI-DIARIO-001", "diario-vazio") {
                world.state.diary.entries = world.state.diary.entries.filterNot { it.memberId == "guilherme" && it.date == DIARY_TODAY }
                diary()
            },
            diario("RF-ALI-DIARIO-014", "diario-acima") {
                world.state.diary.aboveTarget()
                diary(member = "marina")
            },
            diario("RF-ALI-DIARIO-012", "diario-nutrientes", abas = false) { nutrients() },
            diario("RF-ALI-DIARIO-011", "diario-marina") { diary(member = "marina") },
            diario("RF-ALI-DIARIO-011", "diario-lia") { diary(member = "lia") },
            // The dependent with an account of her own: no member chips (FakePersona.Dependent).
            diario("RF-ALI-DIARIO-011", "diario-lia-propria") { diary() },
            diario("RF-ALI-DIARIO-001", "diario-mais-acoes") {
                diary()
                tap("Mais ações")
            },
            // ------------------------------------------------------------------ Adicionar alimento
            adicionar("RF-ALI-DIARIO-003", "adicionar-alimento-busca") { add(meal = "afternoon_snack") },
            adicionar("RF-ALI-ALIMENTO-001", "adicionar-alimento-resultados") {
                add(meal = "afternoon_snack")
                type("Buscar alimento ou receita", "iogurte")
            },
            adicionar("RF-ALI-DIARIO-009", "adicionar-alimento-favoritos") {
                // The prototype's tab has three favorites; the family's own granola is one only in the Alimentos prototype.
                world.state.diary.favorites = world.state.diary.favorites.mapValues { (_, v) -> v.filterNot { it.itemId == "alimento-granola-caseira" } }.toMutableMap()
                add(meal = "afternoon_snack")
                click("Favoritos")
            },
            adicionar("RF-ALI-DIARIO-009", "adicionar-alimento-favoritos-familia") {
                add(meal = "breakfast", member = "marina")
                click("Favoritos")
            },
            adicionar("RF-ALI-DIARIO-017", "adicionar-alimento-escolhidos") {
                escolherDois()
                click("Escolhidos (2)")
                top()
            },
            adicionar("RF-ALI-DIARIO-017", "adicionar-alimento-descartar") {
                // The prototype leaves from the Escolhidos tab, the two chosen items behind the dialog.
                escolherDois()
                click("Escolhidos (2)")
                top()
                tap("Voltar")
            },
            adicionar("RF-ALI-DIARIO-017", "adicionar-alimento-registrado") {
                escolherDois()
                clickLast("Registrar 2 itens")
                // The yogurt has milk, which Guilherme avoids: the warning asks first.
                clickLast("Registrar")
            },
            adicionar("RF-ALI-DIARIO-003", "adicionar-alimento-cadastrar") {
                add(meal = "afternoon_snack")
                click("Cadastrar")
            },
            adicionar("RF-ALI-ALIMENTO-001", "adicionar-alimento-sem-resultado") {
                add(meal = "afternoon_snack")
                type("Buscar alimento ou receita", "bolo de fubá da tia")
            },
            adicionar("RF-ALI-DIARIO-003", "adicionar-alimento-detalhe") {
                add(meal = "afternoon_snack")
                openFood("iogurte", "Iogurte natural integral")
            },
            adicionar("RF-ALI-ALIMENTO-020", "adicionar-alimento-detalhe-marca") {
                add(meal = "afternoon_snack")
                openFood("granola", "Honey oat granola bar")
            },
            adicionar("RF-ALI-ALIMENTO-011", "adicionar-alimento-liquido") {
                add(meal = "afternoon_snack")
                openFood("suco", "Suco de laranja")
                // The prototype measures it in millilitres: 250 mL, not "1 copo".
                pick("Medida: copo (250 mL)", "mililitros")
                type("Quanto?", "250")
            },
            // Evidence of the units of the account (RN-ALI-ALIMENTO-011): the prototype draws only g and mL.
            adicionar("RF-ALI-ALIMENTO-011", "adicionar-alimento-liquido-imperial") {
                UnitsInUse.set(UnitChoice.Imperial)
                add(meal = "afternoon_snack")
                openFood("suco", "Suco de laranja")
                pick("Medida: copo (8,5 fl oz)", "onças fluidas")
                type("Quanto?", "6,8")
            },
            adicionar("RF-ALI-DIARIO-005", "adicionar-alimento-receita") { add(meal = "afternoon_snack", recipe = CURRY) },
            adicionar("RF-ALI-DIARIO-019", "adicionar-alimento-receita-flexivel") {
                antesDoAlmoco()
                add(meal = "afternoon_snack", recipe = CURRY)
            },
            adicionar("RF-ALI-RESTRICAO-005", "adicionar-alimento-aviso") {
                add(meal = "afternoon_snack")
                openFood("iogurte", "Iogurte natural integral")
                clickLast("Registrar")
            },
            adicionar("RF-ALI-DIARIO-017", "adicionar-alimento-aviso-varios") {
                escolherTres()
                clickLast("Registrar 3 itens")
            },
            adicionar("RF-ALI-DIARIO-004", "adicionar-alimento-leitor") {
                // The prototype draws the flashlight, which is offered in low light (ADR-0048 item 5).
                openReader(meal = "afternoon_snack")
                world.reader.lowLight(true)
                idle()
                world.reader.lowLight(false)
                idle()
            },
            adicionar("RF-ALI-DIARIO-004", "adicionar-alimento-digitar-codigo") {
                // The prototype types the biscuit's code into the afternoon snack.
                openReader(meal = "afternoon_snack")
                click("Digitar o código")
                type("Código de barras", "7891000100103")
            },
            adicionar("RF-ALI-ALIMENTO-002", "adicionar-alimento-codigo-invalido") {
                openReader(meal = "afternoon_snack")
                click("Digitar o código")
                type("Código de barras", "12345")
                click("Buscar")
            },
            adicionar("RF-ALI-ALIMENTO-008", "adicionar-alimento-nao-encontrado") {
                openReader(meal = "breakfast")
                world.reader.read(UNKNOWN_CODE)
                idle()
            },
            adicionar("RF-ALI-DIARIO-007", "adicionar-alimento-calorias-rapidas") {
                add(meal = "afternoon_snack")
                click("Calorias rápidas")
                type("Calorias", "300")
                type("Descrição", "Festa na escola")
            },
            adicionar("RF-ALI-DIARIO-020", "adicionar-alimento-calorias-rapidas-aviso") {
                add(meal = "afternoon_snack")
                click("Calorias rápidas")
                type("Calorias", "300")
                type("Descrição", "Festa na escola")
                type("Carboidrato", "40")
                type("Proteína", "10")
                type("Gordura", "20")
            },
            // The same search for the lunch of Monday of the menu (prototype `cardapio*`), with the recents and the measures it draws.
            adicionar("RF-ALI-CARDAPIO-021", "adicionar-alimento-cardapio-busca") { planning().addToMenu() },
            adicionar("RF-ALI-CARDAPIO-021", "adicionar-alimento-cardapio-resultados") {
                planning().addToMenu()
                type("Buscar alimento ou receita", "feijão")
            },
            adicionar("RF-ALI-CARDAPIO-021", "adicionar-alimento-cardapio-detalhe") {
                addToMenu()
                openFood("feij", "Feijão preto cozido")
            },
            adicionar("RF-ALI-CARDAPIO-021", "adicionar-alimento-cardapio-escolhidos") {
                planning().addToMenu()
                tap("Escolher Arroz integral cozido")
                pickFood("feijão preto", "Feijão preto cozido")
                type("Buscar alimento ou receita", "")
                listOf("Ovo cozido", "Salada de folhas").forEach { tap("Escolher $it") }
                click("Escolhidos (4)")
                top()
            },
            adicionar("RF-ALI-CARDAPIO-021", "adicionar-alimento-cardapio-aviso") {
                addToMenu()
                pickFood("arroz integral", "Arroz integral cozido")
                pickFood("frango grelhado", "Peito de frango grelhado")
                pickFood("queijo minas", "Queijo minas")
                click("Escolhidos (3)")
                top()
                click("Adicionar 3 itens")
            },
            adicionar("RF-ALI-RESTRICAO-004", "adicionar-alimento-cardapio-nao-lida") { swapForBeans() },
            adicionar("RF-ALI-RESTRICAO-004", "adicionar-alimento-cardapio-sem-lista") {
                world.state.context = world.state.context!!.copy(members = emptyList(), membersError = MfpError.Network())
                swapForBeans()
            },
            // ------------------------------------------------------------------ Meta nutricional
            adicionar("RF-ALI-MACRO-003", "meta-nutricional-ver") { targets() },
            adicionar("RF-ALI-MACRO-001", "meta-nutricional-sem") { noTarget().targets() },
            adicionar("RF-ALI-MACRO-004", "meta-nutricional-gramas") {
                // The prototype writes round grams: 250, 140 and 70.
                targetsEdit()
                click("Gramas")
                type("Carboidrato", "250")
                type("Proteína", "140")
                type("Gordura", "70")
            },
            adicionar("RF-ALI-MACRO-009", "meta-nutricional-percentual") {
                targetsEdit()
                click("Calorias e %")
            },
            // C02: the prototype does not draw it, so the capture is only evidence (105%, as on the web).
            adicionar("RF-ALI-MACRO-009", "meta-nutricional-soma") {
                targetsEdit()
                click("Calorias e %")
                type("Carboidrato", "50")
                type("Proteína", "25")
                type("Gordura", "30")
                exists("Ajuste para somar 100%")
                top()
            },
            adicionar("RF-ALI-MACRO-010", "meta-nutricional-sugerida") { targetsSuggest() },
            adicionar("RF-ALI-MACRO-012", "meta-nutricional-antiga") { staleTarget().targets() },
            // The dependent's target in grams, as the prototype draws it (MetaNutricional `dependente`): 30 g of protein.
            adicionar("RF-ALI-MACRO-002", "meta-nutricional-dependente") {
                targetsEdit(member = "lia")
                type("Proteína", "30")
            },
            adicionar("RF-ALI-MACRO-003", "meta-nutricional-outro-adulto") { targets(member = "marina") },
            adicionar("RF-ALI-MACRO-013", "meta-nutricional-dia-a-dia") { dailyFoods() },
            adicionar("RF-ALI-MACRO-008", "meta-nutricional-historico") { targetsHistory() },
            adicionar("RF-ALI-MACRO-005", "meta-nutricional-remover") {
                targets()
                click("Remover a meta")
                // The prototype draws the dialog over the top of the target.
                top()
            },
            // ------------------------------------------------------------------ Restrições
            adicionar("RF-ALI-RESTRICAO-001", "restricoes-ver") { restrictions() },
            adicionar("RF-ALI-RESTRICAO-001", "restricoes-dieta") {
                diet()
                click("Vegetariana")
            },
            adicionar("RF-ALI-RESTRICAO-002", "restricoes-alergias") { allergies() },
            adicionar("RF-ALI-RESTRICAO-002", "restricoes-salvo") {
                val r = world.state.diary.restrictions.getValue("guilherme")
                diet().save(r.diet, r.restrictions)
                idle()
                restrictions()
            },
            adicionar("RF-ALI-RESTRICAO-003", "restricoes-dependente") { restrictions(member = "lia") },
            // ------------------------------------------------------------------ Alimentos
            alimentos("RF-ALI-ALIMENTO-001", "alimentos-lista", abas = true) { list() },
            alimentos("RF-ALI-ALIMENTO-001", "alimentos-vazio-familia", abas = true) { list() },
            alimentos("RF-ALI-ALIMENTO-003", "alimentos-detalhe-base") { detail(ARROZ) },
            alimentos("RF-ALI-ALIMENTO-020", "alimentos-detalhe-marca") { detail(BARRA) },
            alimentos("RF-ALI-ALIMENTO-020", "alimentos-detalhe-marca-familia") {
                detail(BARRA)
                click("Adicionar ao catálogo da família")
                detail(world.state.family.last().foodId)
            },
            // Added, the app goes back to the list with the snackbar (prototype Alimentos `adicionado`).
            alimentos("RF-ALI-ALIMENTO-004", "alimentos-adicionado", abas = true) {
                detail(ARROZ)
                click("Adicionar ao catálogo da família")
                list()
            },
            // RF-ALI-ALIMENTO-004 C02: the family already copied the item; the detail opens without the action.
            alimentos("RF-ALI-ALIMENTO-004", "alimentos-ja-na-familia") {
                world.state.family = world.state.family + world.state.base.first { it.foodId == ARROZ }.copy(foodId = "copia-arroz", fromBaseFoodId = ARROZ)
                detail(ARROZ)
                exists("Já está no catálogo da família")
                absent("Adicionar ao catálogo da família")
            },
            alimentos("RF-ALI-ALIMENTO-003", "alimentos-detalhe-familia") { detail(PAO_DE_QUEIJO) },
            // The prototype's food without allergens: "Bolo de fubá da tia", registered by the user.
            alimentos("RF-ALI-RESTRICAO-005", "alimentos-detalhe-sem-alergenos") {
                form()
                type("Nome", "Bolo de fubá da tia")
                type("Calorias", "340")
                type("Carboidrato", "52")
                type("Proteína", "5")
                type("Gordura", "12")
                click("Salvar")
                // The prototype opens it later, without "Alimento salvo.".
                world.changes.take()
                detail(world.state.family.first { it.name == "Bolo de fubá da tia" }.foodId)
            },
            // C02: the prototype does not draw it, so the capture is only evidence: no split of the calories.
            alimentos("RF-ALI-ALIMENTO-014", "alimentos-detalhe-sem-macros") {
                val water = world.state.family.first().copy(foodId = "agua-com-gas", name = "Água com gás", liquid = true, per100 = Macros.Zero, allergens = emptyList(), notForDiets = emptyList())
                world.state.family = world.state.family + water
                detail(water.foodId)
                absent("Origem das calorias")
            },
            alimentos("RF-ALI-ALIMENTO-003", "alimentos-detalhe-dependente") { detail(PAO_DE_QUEIJO) },
            alimentos("RF-ALI-ALIMENTO-006", "alimentos-acoes") {
                detail(PAO_DE_QUEIJO)
                tap("Mais ações")
            },
            alimentos("RF-ALI-ALIMENTO-005", "alimentos-criar") {
                form()
                type("Nome", "Bolo de fubá da tia")
                pick("Categoria", "Pães e panificados")
                type("Calorias, kcal", "340")
                type("Carboidrato, g", "52")
                type("Proteína, g", "5")
                type("Gordura, g", "12")
                scrollToTop()
            },
            alimentos("RF-ALI-ALIMENTO-005", "alimentos-criar-erro") {
                form()
                type("Nome", "Bolo de fubá da tia")
                pick("Categoria", "Pães e panificados")
                type("Calorias, kcal", "340")
                type("Carboidrato, g", "52")
                type("Gordura, g", "12")
                click("Salvar")
                scrollToTop()
            },
            alimentos("RF-ALI-ALIMENTO-016", "alimentos-criar-porcao") {
                form()
                click("Por porção do rótulo")
                type("Nome", "Biscoito integral de aveia")
                type("Código de barras", "7891000100103")
                type("Porção do rótulo, g", "30")
                type("Nome da porção", "6 biscoitos")
                type("Calorias, kcal", "130")
                type("Carboidrato, g", "20")
                type("Proteína, g", "3")
                type("Gordura, g", "4,2")
                scrollToTop()
            },
            alimentos("RF-ALI-ALIMENTO-018", "alimentos-criar-composto") {
                form()
                latte()
                pick("Categoria", "Bebidas")
                click("Café da manhã")
                click("Lanches")
                scrollToTop()
            },
            alimentos("RF-ALI-ALIMENTO-022", "alimentos-escolher-ingrediente") {
                form()
                click("Pelos ingredientes")
                click("Adicionar ingrediente")
            },
            alimentos("RF-ALI-ALIMENTO-022", "alimentos-ingrediente") {
                form()
                click("Pelos ingredientes")
                click("Adicionar ingrediente")
                type("Buscar alimento", "leite integral")
                clickLast("Leite integral")
                type("Quanto?", "50")
            },
            alimentos("RF-ALI-ALIMENTO-022", "alimentos-ingrediente-leitor") { ingredientReader(IngredientFor.CompositeFood) },
            alimentos("RF-ALI-ALIMENTO-022", "alimentos-ingrediente-digitar-codigo") { ingredientCode(IngredientFor.CompositeFood) },
            alimentos("RF-ALI-ALIMENTO-022", "alimentos-ingrediente-nao-encontrado") { ingredientNotFound(IngredientFor.CompositeFood) },
            // The reader of a recipe is this module's screen, under Receitas (RF-ALI-RECEITA-013).
            receitas("receitas-ingrediente-leitor") { ingredientReader(IngredientFor.Recipe) },
            receitas("receitas-ingrediente-digitar-codigo") { ingredientCode(IngredientFor.Recipe) },
            receitas("receitas-ingrediente-nao-encontrado") { ingredientNotFound(IngredientFor.Recipe) },
            alimentos("RF-ALI-ALIMENTO-021", "alimentos-criar-composto-porcoes") {
                form()
                pot()
                pick("Categoria", "Carne bovina")
                click("Almoço e jantar")
                type("Rende (porções)", "5")
                scrollToMiddle("Rende (porções)")
            },
            alimentos("RF-ALI-ALIMENTO-021", "alimentos-criar-composto-erro") {
                form()
                pot()
                pick("Categoria", "Carne bovina")
                click("Almoço e jantar")
                type("Rende (porções)", "0")
                click("Salvar")
                scrollToMiddle("Rende (porções)")
            },
            alimentos("RF-ALI-ALIMENTO-010", "alimentos-medidas") {
                measures(PAO_DE_QUEIJO)
                type("Equivale a, g", "120")
                type("Nome", "1 porção da festa")
            },
            alimentos("RF-ALI-RESTRICAO-006", "alimentos-alergenos") { allergens(PAO_DE_QUEIJO) },
            alimentos("RF-ALI-ALIMENTO-019", "alimentos-refeicoes") { menuMeals(PAO_DE_QUEIJO) },
            alimentos("RF-ALI-ALIMENTO-007", "alimentos-excluir") {
                detail(PAO_DE_QUEIJO)
                tap("Mais ações")
                click("Excluir")
            },
            // A food in use: the refusal names the recipes that have it.
            alimentos("RF-ALI-ALIMENTO-007", "alimentos-excluir-em-uso") {
                detail(PAO_DE_QUEIJO)
                tap("Mais ações")
                click("Excluir")
                click("Excluir")
            },
        )

        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun variantes(): List<Array<Any>> = Moldura.variantes(casos)
    }
}
