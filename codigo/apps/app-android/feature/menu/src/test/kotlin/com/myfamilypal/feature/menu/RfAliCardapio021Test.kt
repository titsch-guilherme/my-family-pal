package com.myfamilypal.feature.menu

import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.menu.domain.Adjust
import com.myfamilypal.feature.menu.domain.AdjustedMeal
import com.myfamilypal.feature.menu.domain.AmountChange
import com.myfamilypal.feature.menu.domain.DayPreview
import com.myfamilypal.feature.menu.domain.Dish
import com.myfamilypal.feature.menu.domain.FlexibleAmount
import com.myfamilypal.feature.menu.domain.FlexibleIngredient
import com.myfamilypal.feature.menu.domain.FoodServing
import com.myfamilypal.feature.menu.domain.HandChanges
import com.myfamilypal.feature.menu.domain.ItemAmount
import com.myfamilypal.feature.menu.domain.ItemChange
import com.myfamilypal.feature.menu.domain.Macros
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MealAdjust
import com.myfamilypal.feature.menu.domain.MealChange
import com.myfamilypal.feature.menu.domain.MenuChoice
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.MenuIngredient
import com.myfamilypal.feature.menu.domain.MenuItem
import com.myfamilypal.feature.menu.domain.MenuMeal
import com.myfamilypal.feature.menu.domain.MenuRules
import com.myfamilypal.feature.menu.domain.MenuServing
import com.myfamilypal.feature.menu.domain.PickedItem
import com.myfamilypal.feature.menu.domain.Portion
import com.myfamilypal.feature.menu.domain.PreviewDay
import com.myfamilypal.feature.menu.domain.RecipeInfo
import com.myfamilypal.feature.menu.domain.ServingChange
import com.myfamilypal.feature.menu.domain.Slot
import com.myfamilypal.feature.menu.domain.Unavailable
import com.myfamilypal.feature.menu.domain.quantityAt
import com.myfamilypal.feature.menu.fake.FAKE_MENU_TODAY
import com.myfamilypal.feature.menu.fake.FAKE_PLATE
import com.myfamilypal.feature.menu.fake.FakeMenuPersona
import java.time.LocalDate
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.runBlocking
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** RF-ALI-CARDAPIO-021: a meal with several foods, in the step by step, in the week and in "Ajustar refeição". The search is tested in the foods module. */
class RfAliCardapio021Test : MenuScreenTest() {
    private val sent = mutableListOf<MealChange>()
    private val asked = mutableListOf<MealAdjust>()

    /** When set, the service takes until it is complete to work the meal out. */
    private var working: CompletableDeferred<Unit>? = null

    /** The code of the refusal of what is saved. */
    private var refusal: String? = null

    private inner class Watched(private val real: MenuGateway) : MenuGateway by real {
        override suspend fun updateMeal(familyId: String, menuId: String, change: MealChange): MfpResult<Unit> {
            sent += change
            refusal?.let { return MfpResult.Failure(MfpError.Conflict(it)) }
            return real.updateMeal(familyId, menuId, change)
        }
        override suspend fun previewMeal(familyId: String, date: LocalDate, adjust: MealAdjust): MfpResult<AdjustedMeal> {
            asked += adjust
            working?.await()
            return real.previewMeal(familyId, date, adjust)
        }
    }

    private val rice = FAKE_PLATE[0]
    private val beans = FAKE_PLATE[1]
    private val egg = FAKE_PLATE[2]
    private val salad = FAKE_PLATE[3]
    private val picks = Array(4, ::pickedFood)
    private val breakfast = MenuChoice(NEXT_WEEK, Meal.Breakfast, BREAD)
    private fun lunchOf(items: List<PickedItem>, date: LocalDate = NEXT_WEEK) = MenuChoice(date, Meal.Lunch, null, items)

    private fun plan(vararg choices: MenuChoice, world: MenuWorld = MenuWorld(FakeMenuPersona.Planning), day: Int? = null): MenuScreens {
        val s = screens(world)
        val vm = s.plan(resume = true, plan = planOf(choices.toList()))
        if (day != null) vm.goTo(day)
        s.idle()
        return s
    }
    private fun MenuScreens.lunch(date: LocalDate = NEXT_WEEK) = world.kept()?.choiceOf(date, Meal.Lunch)

    private fun several() = screens(MenuWorld { Watched(it) }.withSeveral()).also { it.meal(FAKE_MENU_TODAY, Meal.Lunch) }
    private fun MenuScreens.saved() = world.meal(FAKE_MENU_TODAY, Meal.Lunch)!!
    private fun field(label: String) = compose.onNode(hasContentDescription(label) and hasSetTextAction()).fetchSemanticsNode().config.getOrNull(SemanticsProperties.EditableText)?.text
    private fun MenuScreens.ofEach(label: String) = listOf("Você", "Marina", "Lia").map { click(it); field(label) }
    private fun bars() = compose.onAllNodes(SemanticsMatcher.keyIsDefined(SemanticsActions.SetProgress)).fetchSemanticsNodes().size

    @Test
    fun `(RF-ALI-CARDAPIO-021) C01 Compor o almoço com alimentos da busca - fica com os 4 itens e o lanche da tarde abre`() {
        val s = plan(breakfast)
        s.click("Buscar alimento ou receita")
        assertEquals(MfpRoute.MenuFoodSearch(NEXT_WEEK.toString(), "lunch", 10), s.world.navigator.routes.last())
        s.pick(*picks)
        s.exists("4 itens")
        FAKE_PLATE.forEach { s.exists(it.name) }
        assertEquals(FAKE_PLATE.map { it.itemId }, s.lunch()?.ids)
        assertTrue(s.hasLabel("Lanche da tarde"))
        // With several items, each one is taken out or added; the whole meal is not swapped.
        assertFalse(s.hasLabel("Trocar almoço"))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C01 sair da busca sem escolher deixa a montagem como estava`() {
        val s = plan(breakfast)
        s.click("Buscar alimento ou receita")
        s.plan(resume = true)
        s.exists("Buscar alimento ou receita")
        assertNull(s.lunch())
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C01 a montagem que o sistema encerrou durante a busca continua, com o que foi escolhido`() {
        val s = plan(breakfast)
        s.click("Buscar alimento ou receita")
        s.world.pickInSearch(*picks)
        // Opened from "Começar": without "continue", the start of the steps would come first.
        s.plan(resume = false)
        s.exists("4 itens")
        s.exists("Dia 1 de 7")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C06 Adicionar e tirar um item - a receita ganha a salada, e volta a ficar só ela`() {
        val s = plan(breakfast, MenuChoice(NEXT_WEEK, Meal.Lunch, RICE_EGG))
        s.tap("Adicionar item ao almoço")
        assertEquals(MfpRoute.MenuFoodSearch(NEXT_WEEK.toString(), "lunch", 9), s.world.navigator.routes.last())
        s.pick(pickedFood(3))
        s.exists("2 itens")
        assertEquals(listOf(Triple(false, RICE_EGG, 1.0), Triple(true, salad.itemId, 60.0)), s.lunch()!!.items.map { Triple(it.isFood, it.itemId, it.quantity) })
        s.tap("Tirar salada de folhas")
        s.absent("2 itens")
        assertFalse(s.hasLabel("Tirar ", substring = true))
        assertTrue(s.hasLabel("Trocar almoço"))
        assertEquals(listOf(RICE_EGG), s.lunch()!!.ids)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C08 Cobertura do dia com vários itens - soma todos, e o almoço recebe a parte de um almoço`() {
        val day = runBlocking { MenuWorld(FakeMenuPersona.Planning).gateway.previewDay("familia-exemplo", PreviewDay(NEXT_WEEK, listOf(lunchOf(FAKE_PLATE)), includeLateSnack = false)) }
        val meal = (day as MfpResult.Success<DayPreview>).value.meals.single()
        fun eatenBy(member: String) = meal.items.map { i -> i.members.first { it.memberId == member }.quantity }
        val servings = meal.servings.first { it.memberId == "guilherme" }.servings
        assertTrue(servings > 1)
        assertEquals(servings, eatenBy("guilherme")[1])
        assertTrue(day.value.coverage.first { it.memberId == "guilherme" }.kcal < 120)
        // Lia has no target: what was picked, as it was picked (C03).
        assertEquals(listOf(150.0, 1.0, 1.0, 60.0), eatenBy("lia"))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C07 Copiar de avisa da restrição de um alimento que ninguém marcou para refeição`() {
        var failing = false
        val tuesday = NEXT_WEEK.plusDays(1)
        val world = MenuWorld(FakeMenuPersona.Planning) { real ->
            object : MenuGateway by real {
                override suspend fun previewDay(familyId: String, input: PreviewDay): MfpResult<DayPreview> = when {
                    input.date != tuesday || input.choices.none { it.date == tuesday && it.isPlanned } -> real.previewDay(familyId, input)
                    failing -> MfpResult.Failure(MfpError.Network())
                    else -> real.previewDay(familyId, input).map { d -> d.copy(meals = d.meals.map { it.copy(warnings = listOf("allergen:milk")) }) }
                }
            }
        }
        val s = plan(lunchOf(FAKE_PLATE), world = world, day = 1)
        failing = true
        s.click("Copiar de segunda")
        // Not read yet: nothing is copied as if there were no restriction.
        s.clickLast("Arroz integral cozido", substring = true)
        assertNull(s.world.kept()!!.choiceOf(tuesday, Meal.Breakfast))
        failing = false
        s.click("Tentar de novo")
        s.exists("Contém leite: Guilherme.")
        s.clickLast("Arroz integral cozido", substring = true)
        assertEquals(FAKE_PLATE, s.world.kept()!!.choiceOf(tuesday, Meal.Breakfast)!!.items)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C11 Limite de itens - com 10, Adicionar item fica desativado e diz por quê`() {
        val many = List(10) { PickedItem(isFood = true, "alimento-$it", "gram", 1.0, "Alimento $it") }
        // The example's service does not know these foods: the day stays as it was.
        val world = MenuWorld(FakeMenuPersona.Planning) { real ->
            object : MenuGateway by real {
                override suspend fun previewDay(familyId: String, input: PreviewDay) = real.previewDay(familyId, input.copy(choices = emptyList()))
            }
        }
        val s = plan(breakfast, lunchOf(many), world = world, day = 0)
        assertTrue(s.isDisabled("Adicionar item ao almoço"))
        s.exists("Uma refeição tem no máximo 10 itens.")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) Repetir em outros dias leva todos os itens, e o resumo da semana junta os nomes`() {
        val s = plan(breakfast, lunchOf(FAKE_PLATE), day = 0)
        s.tap("Repetir almoço em outros dias")
        s.clickLast("Terça, 15")
        s.click("Repetir em 1 dia")
        assertEquals(FAKE_PLATE.map { it.itemId }, s.lunch(NEXT_WEEK.plusDays(1))?.ids)
        val t = s.plan(resume = true)
        t.goTo(7)
        s.idle()
        assertEquals(2, s.count("Arroz integral cozido, feijão preto cozido e mais 2"))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) criar o cardápio com os itens leva cada um deles para a semana`() {
        val s = plan(breakfast, lunchOf(FAKE_PLATE), day = 7)
        s.click("Criar cardápio")
        assertEquals(FAKE_PLATE.map { it.name }, s.world.meal(NEXT_WEEK, Meal.Lunch)!!.items.map { it.name })
    }

    @Test
    fun `(RN-ALI-CARDAPIO-026) regras do rascunho - somar, tirar o que sumiu, copiar e comparar`() {
        val tuesday = NEXT_WEEK.plusDays(1)
        assertEquals(listOf(200.0, 1.0, 1.0), MenuRules.withItems(listOf(rice, beans), listOf(rice.copy(quantity = 50.0), egg)).map { it.quantity })
        assertEquals(2, MenuRules.withItems(listOf(rice), listOf(rice.copy(measureId = "medida-colher", quantity = 2.0))).size)
        val bread = PickedItem(isFood = false, BREAD, null, 1.0, "Pão")
        assertEquals(MenuChoice(NEXT_WEEK, Meal.Lunch, BREAD), MenuChoice.of(Slot(NEXT_WEEK, Meal.Lunch), listOf(bread)))
        assertEquals(1, MenuChoice.of(Slot(NEXT_WEEK, Meal.Lunch), listOf(bread.copy(quantity = 2.0))).items.size)
        val plan = planOf(listOf(lunchOf(listOf(rice, bread)), lunchOf(listOf(bread), tuesday)))
        // A recipe the family no longer has leaves; a food nobody marked for the menu stays.
        assertEquals(listOf(lunchOf(listOf(rice))), plan.withCatalog(emptyList()).choices)
        assertEquals(plan, plan.withCatalog(listOf(Dish(BREAD, isFood = false, "Pão", emptyList(), Macros.NONE, emptyList()))))
        assertEquals(listOf(lunchOf(listOf(bread)), lunchOf(listOf(bread), tuesday)), plan.withoutLost(listOf(Unavailable(Slot(NEXT_WEEK, Meal.Lunch), listOf(rice.itemId)))).choices)
        assertEquals(listOf(lunchOf(listOf(rice, bread))), plan.withoutLost(listOf(Unavailable(Slot(tuesday, Meal.Lunch), listOf(BREAD)))).choices)
        assertEquals(listOf(tuesday), plan.repeatConflicts(lunchOf(listOf(rice, bread)), listOf(NEXT_WEEK, tuesday)))
        val source = plan.copySource(tuesday, listOf(NEXT_WEEK, tuesday), emptyList()) { true }!!
        assertEquals(listOf(lunchOf(listOf(rice, bread), tuesday)), planOf().copyWholeDay(tuesday, source).choices)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C05 Ver a refeição na semana - o nome junta os itens, com as calorias da porção do prato e Para você`() {
        val s = screens(MenuWorld().withSeveral())
        s.week()
        s.exists(SHORT)
        s.exists("407 kcal por porção", substring = true)
        s.exists("Para você: 265 g de arroz integral, 1,75 concha de feijão preto, 1,75 ovo e 105 g de salada")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C03 Quantidades de cada pessoa - a porção do prato, em medidas que dá para medir`() {
        val s = several()
        s.exists(SHORT)
        assertEquals(listOf("265", "225", "150"), s.ofEach(RICE))
        assertEquals(listOf("1,75", "1,5", "1"), s.ofEach(BEANS))
        assertEquals(listOf("1,75", "1,5", "1"), s.ofEach(PLATE))
        s.exists("Muda todos os itens juntos. 1 porção é o que foi escolhido na busca.")
        s.exists("Preparar 640 g no total")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C04 Mudar um item só para uma pessoa - os outros itens e as outras pessoas continuam iguais`() {
        val s = several()
        s.type(RICE, "200")
        assertEquals("1,75", field(BEANS))
        s.exists("Voltar ao calculado")
        s.exists("(−80)", substring = true)
        s.click("Salvar")
        assertEquals(listOf(MealChange(LUNCH, byHand = HandChanges(items = listOf(ItemChange("guilherme", rice.itemId, 200.0))))), sent.toList())
        assertEquals(listOf(ItemAmount("guilherme", 200.0, manual = true), ItemAmount("marina", 225.0), ItemAmount("lia", 150.0)), s.saved().items.first().members)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C04 a barra do prato muda os itens juntos, e Voltar ao calculado desfaz`() {
        val s = several()
        s.type(PLATE, "1")
        assertEquals("150", field(RICE))
        s.type(RICE, "0")
        s.exists("Não entra")
        s.click("Voltar ao calculado")
        assertEquals("265", field(RICE))
        s.type(PLATE, "1")
        s.type(RICE, "100")
        s.click("Salvar")
        assertEquals(listOf(MealChange(LUNCH, byHand = HandChanges(listOf(ServingChange("guilherme", 1.0)), listOf(ItemChange("guilherme", rice.itemId, 100.0))))), sent.toList())
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C04 mudar um item e depois tirar outro - a tela já conta com a mudança, e é o que fica salvo`() {
        val s = several()
        s.type(RICE, "50")
        s.tap("Tirar salada")
        assertFalse(s.hasLabel("Tirar salada"))
        val byHand = HandChanges(items = listOf(ItemChange("guilherme", rice.itemId, 50.0)))
        assertEquals(byHand, asked.single().byHand)
        assertEquals("50", field(RICE_WHOLE))
        // The beans and the egg make up for the rice.
        val shown = field(BEANS_WHOLE)!!.replace(',', '.').toDouble()
        assertTrue(shown > 1.75)
        s.click("Salvar")
        assertEquals(byHand, sent.single().byHand)
        assertEquals(shown, s.saved().items[1].members[0].quantity)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C04 mudar um item depois de tirar outro - os que ficaram são salvos como estão na tela`() {
        val s = several()
        s.tap("Tirar salada")
        val shown = field(BEANS_WHOLE)!!
        s.type(RICE_WHOLE, "50")
        assertEquals(shown, field(BEANS_WHOLE))
        s.click("Salvar")
        assertEquals(listOf("guilherme"), sent.single().byHand.servings.map { it.memberId })
        assertEquals(listOf(ItemChange("guilherme", rice.itemId, 50.0)), sent.single().byHand.items)
        assertEquals(listOf(50.0, shown.replace(',', '.').toDouble()), s.saved().items.take(2).map { it.members[0].quantity })
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C06 Adicionar e tirar um item - com um só, Tirar deixa de aparecer`() {
        val s = screens(MenuWorld { Watched(it) })
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.click("Adicionar item")
        assertEquals(MfpRoute.MenuFoodSearch(FAKE_MENU_TODAY.toString(), "lunch", 9), s.world.navigator.routes.last())
        s.pick(pickedFood(3))
        s.exists("$CURRY e salada de folhas")
        assertEquals(listOf("receita-frango-ao-curry-com-arroz" to 1.0, salad.itemId to 60.0), asked.last().items.map { it.itemId to it.quantity })
        // Nothing is saved until "Salvar".
        assertEquals(emptyList(), sent.toList())
        s.tap("Tirar salada de folhas")
        s.exists(CURRY)
        assertFalse(s.hasLabel("Tirar ", substring = true))
        s.click("Salvar")
        assertEquals(listOf(CURRY), s.saved().items.map { it.name })
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C06 trocar um item - a busca escolhe um só, no lugar dele, e o que foi mudado nos outros fica`() {
        val s = several()
        s.click("Marina")
        s.type(BEANS, "0,5")
        s.tap("Trocar arroz integral")
        assertEquals(MfpRoute.MenuFoodSearch(FAKE_MENU_TODAY.toString(), "lunch", 1, rice.itemId), s.world.navigator.routes.last())
        s.pick(pickedRecipe(SALAD, "Salada de grão-de-bico"))
        s.exists("Salada de grão-de-bico, feijão preto cozido e mais 2")
        // The same person, with the change that was not saved yet.
        s.exists("Sábado, dia de Marina")
        assertEquals("0,5", field(BEANS_WHOLE))
        s.click("Salvar")
        assertEquals(listOf(SALAD) + FAKE_PLATE.drop(1).map { it.itemId }, sent.single().items.map { it.itemId })
        assertEquals(listOf(ItemChange("marina", beans.itemId, 0.5)), sent.single().byHand.items)
    }

    /** Does [meanwhile] between asking the service, with [ask], and its answer. */
    private fun MenuScreens.whileWorking(ask: MenuScreens.() -> Unit, meanwhile: MenuScreens.() -> Unit) {
        val work = CompletableDeferred<Unit>().also { working = it }
        ask()
        meanwhile()
        working = null
        work.complete(Unit)
        idle()
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C04 mudar um item enquanto o serviço tira outro - a mudança fica, e é salva (DIV-2677)`() {
        val s = several()
        s.type(RICE, "200")
        s.whileWorking({ tap("Tirar salada") }) { type(RICE, "50") }
        assertFalse(s.hasLabel("Tirar salada"))
        assertEquals("50", field(RICE_WHOLE))
        s.click("Salvar")
        assertEquals(50.0, s.saved().items.first().members[0].quantity)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C04 mudar a porção do prato enquanto o serviço tira um item - o resto do prato acompanha (DIV-2677)`() {
        val s = several()
        s.whileWorking({ tap("Tirar salada") }) { type(PLATE, "1") }
        assertEquals(listOf("1", "150", "1"), listOf(PLATE, RICE_WHOLE, BEANS_WHOLE).map(::field))
        // Who was not touched has what the service gave.
        s.click("Lia")
        assertEquals("150", field(RICE_WHOLE))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-015) C06 mudar um item enquanto o serviço volta ao calculado - a mudança fica (DIV-2677)`() {
        val s = several()
        s.type(RICE, "200")
        s.click("Salvar")
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.whileWorking({ click("Voltar ao calculado") }) { type(BEANS, "3") }
        // The fake works out one serving of the plate.
        assertEquals(listOf("150", "3"), listOf(RICE, BEANS).map(::field))
        s.click("Salvar")
        assertEquals(listOf(150.0, 3.0), s.saved().items.take(2).map { i -> i.members.first { it.memberId == "guilherme" }.quantity })
    }

    /** The rice, saved as 50 g, after "Voltar ao calculado" with the plate going through [servings] before the answer. */
    private fun riceAfter(vararg servings: String): String? {
        val s = several()
        s.type(RICE, "50")
        s.click("Salvar")
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.whileWorking({ click("Voltar ao calculado") }) { servings.forEach { type(PLATE, it) } }
        return field(RICE)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C04 digitar a porção do prato enquanto o serviço calcula - o resto acompanha a resposta (DIV-2677)`() =
        assertEquals("450", riceAfter("3"))

    // As the bar does, a quarter at a time: what each step rounds is not a change of the person.
    @Test
    fun `(RF-ALI-CARDAPIO-021) C04 arrastar a porção do prato enquanto o serviço calcula dá o mesmo que digitar (DIV-2677)`() =
        assertEquals("450", riceAfter("2", "2,25", "2,5", "2,75", "3"))

    @Test
    fun `(RN-ALI-CARDAPIO-020) só o que mudou depois do pedido vai por cima da resposta (DIV-2677)`() {
        val before = Adjust.portionOf(meal, "a")
        val answer = meal.copy(items = listOf(curry.copy(members = listOf(ItemAmount("a", 1.5)), flexibleIngredients = curry.flexibleIngredients.map { it.copy(members = listOf(FlexibleAmount("a", 90.0, adjusted = true, manual = false))) })))
        assertNull(Adjust.rebased(meal, answer, "a", before, before, emptySet()))
        // What was changed of an item that left goes with it.
        assertNull(Adjust.rebased(meal, answer, "a", before, before.withQuantity(leaves, 30.0), setOf("salad")))
        assertEquals(mapOf("curry" to 1.5, "curry|rice" to 100.0), Adjust.rebased(meal, answer, "a", before, before.withAmount("curry|rice", 100.0), setOf("curry|rice"))?.amounts)
    }

    @Test
    fun `(RN-ALI-CARDAPIO-020) a refeição de uma receita só que vira prato leva o que mudou depois do pedido, e o contrário também (DIV-2677)`() {
        val single = meal.copy(items = emptyList(), servings = listOf(MenuServing("a", 1.0)), perServing = curry.perServing, flexibleIngredients = curry.flexibleIngredients, ingredients = curry.ingredients)
        val plate = meal.copy(servings = listOf(MenuServing("a", 1.0)))
        val dish = Adjust.portionOf(single, "a")
        assertEquals(mapOf("curry" to 1.0, "curry|rice" to 100.0, "salad" to 105.0), Adjust.rebased(single, plate, "a", dish, dish.withAmount("rice", 100.0), setOf("rice"))?.amounts)
        assertEquals(mapOf("curry" to 2.0, "curry|rice" to 160.0, "salad" to 105.0), Adjust.rebased(single, plate, "a", dish, dish.withServings(2.0), emptySet())?.amounts)
        val items = Adjust.portionOf(plate, "a")
        assertEquals(Portion(2.0, mapOf("rice" to 160.0)), Adjust.rebased(plate, single, "a", items, items.withQuantity(curry, 2.0), setOf("curry")))
        // None of the only dish is not a serving: what the service gave stays.
        assertNull(Adjust.rebased(plate, single, "a", items, items.withQuantity(curry, 0.0), setOf("curry")))
    }

    @Test
    fun `(RN-ALI-CARDAPIO-026) a barra do item e a porção do prato também param em 9999 (DIV-2678)`() {
        val rice = MenuWorld().withSeveral().meal(FAKE_MENU_TODAY, Meal.Lunch)!!.items.first().copy(quantity = 4_000.0)
        assertEquals(9_999.0, Adjust.itemBar(rice).max)
        assertEquals(listOf(8_000.0, 9_999.0), listOf(2.0, 3.0).map(rice::quantityAt))
    }

    @Test
    fun `(RN-ALI-CARDAPIO-026) a quantidade de um item vai até 9999, que é o que o serviço guarda (DIV-2678)`() {
        val s = several()
        s.type(RICE, "10000")
        s.exists("Preparar 640 g no total")
        s.type(RICE, "9999")
        s.absent("Preparar 640 g no total")
        s.click("Salvar")
        assertEquals(listOf(ItemChange("guilherme", rice.itemId, 9999.0)), sent.single().byHand.items)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-014) C08 quem entrou na família depois do cardápio não conta no que há para preparar do ingrediente de um item (DIV-2679)`() {
        // The menu was made for two people, with two servings of the curry in the plate; Lia joined later.
        val two = listOf("guilherme", "marina")
        val dish = curry.copy(quantity = 2.0, members = two.map { ItemAmount(it, 2.0) }, flexibleIngredients = curry.flexibleIngredients.map { i -> i.copy(members = two.map { FlexibleAmount(it, 100.0, adjusted = false, manual = false) }) })
        val salad = leaves.copy(members = two.map { ItemAmount(it, 60.0) })
        val world = MenuWorld()
        world.state.menus = world.state.menus.mapValues { (_, m) ->
            m.copy(meals = m.meals.map { if (it.date == FAKE_MENU_TODAY && it.meal == Meal.Lunch) meal.copy(servings = two.map { id -> MenuServing(id, 1.0) }, items = listOf(dish, salad)) else it })
        }
        val s = screens(world)
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.exists("Preparar 200 g no total: Você 100 · Marina 100")
        // With an amount of their own, they count.
        s.click("Lia")
        s.type("Arroz, em gramas", "60")
        s.exists("Preparar 260 g no total: Você 100 · Marina 100 · Lia 60")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C11 Limite de itens - o que o serviço recusa é dito`() {
        val s = several()
        s.click("Adicionar item")
        s.pick(*Array(7) { pickedFood(2).copy(itemId = "alimento-$it") })
        s.exists("Uma refeição tem no máximo 10 itens.")
        assertEquals(emptyList(), sent.toList())
        s.exists(SHORT)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C14 Semana com 150 itens - nada é salvo, e a escolha continua na tela`() =
        refusedWith("week-full", "A semana tem no máximo 150 itens.")

    @Test
    fun `(RF-ALI-CARDAPIO-021) C15 Cardápio grande demais - nada é salvo, e a escolha continua na tela`() =
        refusedWith("menu-too-large", "O cardápio desta semana ficou grande demais. Tire alguns itens e tente de novo.")

    private fun refusedWith(code: String, text: String) {
        val s = several()
        val before = s.saved()
        refusal = code
        s.type(RICE, "300")
        s.click("Salvar")
        s.exists(text)
        assertEquals(1, sent.size)
        assertEquals(before, s.saved())
        assertEquals("300", field(RICE))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C07 Aviso de restrição - a página da refeição diz o que cada item tem`() {
        val world = MenuWorld { real ->
            object : MenuGateway by real {
                override suspend fun getFood(familyId: String, foodId: String): MfpResult<RecipeInfo> =
                    real.getFood(familyId, foodId).map { it.copy(allergens = if (foodId == egg.itemId) listOf("milk") else emptyList()) }
            }
        }
        val s = screens(world.withSeveral())
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        assertEquals(1, s.count("Contém leite: atenção à intolerância à lactose de Guilherme."))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C13 Cardápio criado antes - a refeição de uma receita só continua igual, com uma barra`() {
        val s = screens()
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.exists(CURRY)
        assertEquals(1, bars())
        s.exists("Trocar")
        assertEquals("1", field("Porção, em porções")?.take(1))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C03 refeição vazia - Escolher abre a busca e salva os itens`() {
        val world = MenuWorld { Watched(it) }
        world.state.menus = world.state.menus.mapValues { (_, m) -> m.copy(meals = m.meals.filterNot { it.date == FAKE_MENU_TODAY && it.meal == Meal.Lunch }) }
        val s = screens(world)
        s.meal(FAKE_MENU_TODAY, Meal.Lunch)
        s.click("Escolher")
        s.pick(*picks)
        assertEquals(FAKE_PLATE.map { it.name }, s.saved().items.map { it.name })
        assertEquals(1, sent.size)
        assertEquals(1, s.world.navigator.backs)
    }

    // The rice of the recipe is flexible, and the recipe is one of the items.
    private val curry = MenuItem(
        isFood = false, "curry", "Curry", 1.0, serving = null, Macros(600.0, 40.0, 60.0, 20.0), listOf(ItemAmount("a", 1.0)),
        listOf(FlexibleIngredient("rice", "Arroz", liquid = false, 50.0, listOf(FlexibleAmount("a", 80.0, adjusted = true, manual = false)), 80.0)),
        listOf(MenuIngredient("rice", "Arroz", liquid = false, flexible = true, amountPerServing = 50.0, measure = null, values = Macros(180.0, 4.0, 40.0, 0.0))),
    )
    private val leaves = MenuItem(isFood = true, "salad", "Salada", 60.0, FoodServing(60.0, "gram", "gram", 60.0, liquid = false), Macros(12.0, 1.0, 2.0, 0.0), listOf(ItemAmount("a", 105.0)))
    private val meal = MenuMeal(FAKE_MENU_TODAY, Meal.Lunch, "curry", "Curry", listOf(MenuServing("a", 1.75)), Macros(612.0, 41.0, 62.0, 20.0), items = listOf(curry, leaves))

    @Test
    fun `(RN-ALI-CARDAPIO-026) ingrediente flexível dentro de um item - tem quantidade e valor próprios`() {
        val start = Adjust.portionOf(meal, "a")
        assertEquals(mapOf("curry" to 1.0, "curry|rice" to 80.0, "salad" to 105.0), start.amounts)
        assertEquals(600 + 30 * 3.6 + 21, Adjust.valuesOf(meal, start).kcal, 0.5)
        assertEquals(160.0, start.withQuantity(curry, 2.0).amounts["curry|rice"])
        assertEquals(HandChanges(amounts = listOf(AmountChange("a", "rice", 100.0, "curry"))), Adjust.changesOf(meal, "a", start, start.withAmount("curry|rice", 100.0)))
        // An item taken out by hand stays out when the plate grows.
        assertEquals(0.0, start.withQuantity(leaves, 0.0).withServings(2.0, meal.items).amounts["salad"])
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C04 quem fica com 0 da receita, só o item é salvo, e de volta ao prato o ingrediente é o da receita`() {
        val start = Adjust.portionOf(meal, "a")
        val none = start.withQuantity(curry, 0.0)
        assertEquals(HandChanges(items = listOf(ItemChange("a", "curry", 0.0))), Adjust.changesOf(meal, "a", start, none))
        assertEquals(50.0, none.withQuantity(curry, 1.0).amounts["curry|rice"])
    }

    @Test
    fun `(RN-ALI-CARDAPIO-020) o que não foi salvo de uma refeição de uma receita só segue com ela quando ganha outro item`() {
        val single = meal.copy(items = emptyList(), servings = listOf(MenuServing("a", 1.0)), perServing = curry.perServing, flexibleIngredients = curry.flexibleIngredients, ingredients = curry.ingredients)
        val start = Adjust.portionOf(single, "a")
        val changes = Adjust.changesOf(single, "a", start, start.copy(servings = 1.5, amounts = mapOf("rice" to 120.0)))
        val dish = PickedItem(isFood = false, "curry", null, 1.0)
        val other = PickedItem(isFood = true, "salad", "gram", 60.0)
        assertEquals(HandChanges(items = listOf(ItemChange("a", "curry", 1.5)), amounts = listOf(AmountChange("a", "rice", 120.0, "curry"))), changes.on(single, listOf(dish, other)))
        // What was of a dish that left goes with it.
        assertTrue(changes.on(single, listOf(other)).isEmpty)
    }

    @Test
    fun `(RN-ALI-CARDAPIO-026) mudar a porção do prato depois de um item vale no lugar do que já foi dito dele`() {
        val before = HandChanges(items = listOf(ItemChange("a", "salad", 30.0), ItemChange("b", "salad", 20.0)))
        assertEquals(HandChanges(listOf(ServingChange("a", 2.0)), listOf(ItemChange("b", "salad", 20.0))), before.then("a", HandChanges(listOf(ServingChange("a", 2.0)))))
        assertEquals(listOf(ItemChange("b", "salad", 20.0), ItemChange("a", "salad", 45.0)), before.then("a", HandChanges(items = listOf(ItemChange("a", "salad", 45.0)))).items)
    }

    @Test
    fun `(RN-ALI-CARDAPIO-009) só trocar um item por outro deixa o resto do prato como está`() {
        val dish = PickedItem(isFood = false, "curry", null, 1.0)
        val other = PickedItem(isFood = true, "salad", "gram", 60.0)
        assertFalse(Adjust.reworks(meal, listOf(dish, other)))
        assertFalse(Adjust.reworks(meal, listOf(dish, other.copy(itemId = "egg"))))
        assertTrue(Adjust.reworks(meal, listOf(dish)))
        assertTrue(Adjust.reworks(meal, listOf(dish, other.copy(quantity = 80.0))))
        assertTrue(Adjust.reworks(meal, listOf(dish, other, other.copy(itemId = "egg"))))
    }

    private companion object {
        // The fake week uses the short names of the prototype.
        const val SHORT = "Arroz integral, feijão preto e mais 2"
        const val CURRY = "Frango ao curry com arroz"
        const val RICE = "Arroz integral, em gramas"
        const val BEANS = "Feijão preto, em conchas"
        const val RICE_WHOLE = "Arroz integral cozido, em gramas"
        const val BEANS_WHOLE = "Feijão preto cozido, em conchas"
        const val PLATE = "Porção do prato, em porções"
        val LUNCH = Slot(FAKE_MENU_TODAY, Meal.Lunch)
    }
}
