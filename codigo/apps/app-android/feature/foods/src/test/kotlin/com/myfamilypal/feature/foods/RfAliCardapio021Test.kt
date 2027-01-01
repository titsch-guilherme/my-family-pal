package com.myfamilypal.feature.foods

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.navigation.PickedFoods
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodDiary
import com.myfamilypal.feature.foods.domain.FoodPage
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.RecipeHit
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.LogResult
import com.myfamilypal.feature.foods.domain.PlannedItemLog
import com.myfamilypal.feature.foods.fake.DIARY_TODAY
import com.myfamilypal.feature.foods.fake.FakePersona
import com.myfamilypal.feature.foods.fake.PLANNED_PLATE
import com.myfamilypal.feature.foods.fake.plannedPlate
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue
import kotlinx.coroutines.CompletableDeferred

/** The search of the diary opened for a meal of the menu (RN-ALI-CARDAPIO-027). The planning itself is tested in the menu module. */
class RfAliCardapio021Test : FoodsScreenTest() {
    private class Service(private val real: FoodsGateway) : FoodsGateway by real {
        var hold: CompletableDeferred<Unit>? = null
        val unread = mutableSetOf<String>()
        var unrestricted = false
        var recipesDown = false
        var diaries = 0
        val searches = mutableListOf<String?>()
        var notForDiets = emptyList<String>()
        var meals = emptyList<Meal>()

        override suspend fun getFoodDiary(familyId: String, memberId: String, date: LocalDate): MfpResult<FoodDiary> = real.getFoodDiary(familyId, memberId, date).also { diaries++ }
        override suspend fun searchFoods(familyId: String, text: String?, category: String?, cursor: String?): MfpResult<FoodPage> = real.searchFoods(familyId, text, category, cursor).also { searches += text }
        override suspend fun getDietaryRestrictions(familyId: String, memberId: String): MfpResult<DietaryRestrictions> {
            hold?.await()
            return when {
                memberId in unread -> MfpResult.Failure(MfpError.Network())
                unrestricted -> MfpResult.Success(DietaryRestrictions(null, emptyList(), emptyList()))
                else -> real.getDietaryRestrictions(familyId, memberId)
            }
        }
        override suspend fun getFood(familyId: String, foodId: String): MfpResult<FoodDetail> = real.getFood(familyId, foodId).map { it.copy(notForDiets = it.notForDiets + notForDiets) }
        override suspend fun getRecipe(familyId: String, recipeId: String): MfpResult<RecipeHit> =
            if (recipesDown) MfpResult.Failure(MfpError.Network()) else real.getRecipe(familyId, recipeId).map { it.copy(notForDiets = it.notForDiets + notForDiets, meals = meals) }
    }

    private lateinit var made: Service

    /** The world is made with the first screen. */
    private val service: Service get() = s.let { made }
    private val unreadList get() = s.world.state.context!!.let { it.copy(members = emptyList(), membersError = MfpError.Network()) }
    override fun world() = FoodsWorld { real -> Service(real).also { made = it } }

    private val picked: PickedFoods.Picked? get() = s.world.pickedFoods.waiting.value
    private val ids get() = picked?.foods?.map { it.itemId }
    private fun search(text: String) = s.type("Buscar alimento ou receita", text)
    private fun choose(name: String) = s.tap("Escolher $name")

    @Test
    fun `(RF-ALI-CARDAPIO-021) C01 Compor o almoço com alimentos da busca - a busca do Diário, com o dia e a refeição do cardápio`() {
        s.addToMenu()
        s.exists("Adicionar ao almoço")
        s.exists("Cardápio · Segunda, 14")
        // What belongs to the diary only is not here.
        s.absent("Calorias rápidas")
        s.absent("Lanche da tarde")
        assertEquals(0, service.diaries)
        search("pão italiano")
        choose("Pão italiano")
        search("banana")
        choose("Banana")
        s.click("Escolhidos (2)")
        s.exists("Escolhidos: 2 itens · ", substring = true)
        s.exists("O app calcula a quantidade de cada pessoa a partir destas.", substring = true)
        s.click("Adicionar 2 itens")
        val back = assertNotNull(picked)
        assertEquals("2026-12-14" to "lunch", back.date to back.meal)
        assertEquals(listOf(true to "alimento-pao-italiano", true to "alimento-banana"), back.foods.map { it.isFood to it.itemId })
        assertTrue(back.foods.all { it.quantity > 0 })
        assertNull(back.swap)
        assertEquals(1, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C02 Porção de partida - a quantidade de Quanto vai com os que já foram escolhidos`() {
        s.addToMenu()
        search("pão italiano")
        choose("Pão italiano")
        search("banana")
        s.clickLast("Banana")
        s.exists("Almoço · Segunda, 14")
        s.exists("Esta é a porção de partida. O app calcula quanto cabe na meta de cada pessoa.")
        s.type("Quanto?", "2")
        s.clickLast("Adicionar ao almoço")
        assertEquals(listOf("alimento-pao-italiano", "alimento-banana"), ids)
        assertEquals(2.0, picked!!.foods[1].quantity)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C07 Aviso de restrição para quem come - um aviso só, com o motivo e de quem é`() {
        s.addToMenu(meal = "afternoon_snack")
        s.click("Favoritos")
        choose("Iogurte natural integral")
        choose("Granola")
        search("curry")
        choose("Frango ao curry com arroz")
        s.click("Adicionar 3 itens")
        s.exists("Atenção a 2 itens")
        assertEquals(2, s.count("Contém leite: atenção à intolerância à lactose de Guilherme"))
        s.exists("O aviso não impede: usar os 3 itens no lanche da tarde mesmo assim?")
        s.click("Cancelar")
        assertNull(picked)
        s.click("Adicionar 3 itens")
        s.click("Usar mesmo assim")
        assertEquals(3, ids?.size)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C07 a restrição de outra pessoa da família também avisa, em Quanto e ao adicionar`() {
        service.notForDiets = listOf("vegetarian")
        s.addToMenu()
        search("banana")
        s.clickLast("Banana")
        s.exists("Não combina com a dieta vegetariana de Marina")
        s.clickLast("Adicionar ao almoço")
        assertEquals(2, s.count("Não combina com a dieta vegetariana de Marina"))
        s.exists("O aviso não impede: usar no almoço mesmo assim?")
        assertNull(picked)
        s.click("Usar mesmo assim")
        assertEquals(listOf("alimento-banana"), ids)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C07 restrição que não foi lida não é sem restrição - pergunta e diz de quem`() {
        service.unread += "marina"
        s.addToMenu()
        search("banana")
        choose("Banana")
        s.click("Adicionar 1 item")
        s.exists("Não foi possível ler as restrições de Marina.")
        s.exists("O aviso não impede: usar no almoço mesmo assim?")
        s.click("Cancelar")
        // Read by now: there is nothing to ask.
        service.unread.clear()
        s.click("Adicionar 1 item")
        assertEquals(1, ids?.size)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C07 com conflito e leitura que falhou, uma pergunta só diz as duas coisas`() {
        service.unread += listOf("marina", "lia")
        s.addToMenu(meal = "dinner")
        search("curry")
        choose("Frango ao curry com arroz")
        s.click("Adicionar 1 item")
        s.exists("Contém leite: atenção à intolerância à lactose de Guilherme")
        s.exists("Não foi possível ler as restrições de Marina e Lia. O aviso não impede: usar no jantar mesmo assim?")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C07 mudar a escolha enquanto as restrições são lidas desiste da pergunta`() {
        service.hold = CompletableDeferred()
        s.addToMenu(meal = "dinner")
        search("curry")
        choose("Frango ao curry com arroz")
        s.click("Adicionar 1 item")
        s.tap("Tirar Frango ao curry com arroz dos escolhidos")
        service.hold!!.complete(Unit)
        s.idle(100)
        s.absent("Usar mesmo assim")
        assertNull(picked)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-004) C03 Receita de categoria incompatível - avisa e pede confirmação`() {
        service.meals = listOf(Meal.Breakfast, Meal.AfternoonSnack)
        s.addToMenu(meal = "dinner", swap = "receita-feijoada")
        search("omelete")
        choose("Omelete de legumes")
        s.click("Adicionar 1 item")
        s.exists("A receita é de café da manhã e lanche da tarde: a categoria não combina com o jantar")
        s.click("Usar mesmo assim")
        assertEquals(listOf(Triple(false, "Omelete de legumes", 1.0)), picked!!.foods.map { Triple(it.isFood, it.name, it.quantity) })
        assertEquals("receita-feijoada", picked!!.swap)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-004) C03 a receita do lanche da tarde serve na ceia, e a sem refeição serve em todas`() {
        service.unrestricted = true
        service.meals = listOf(Meal.AfternoonSnack)
        s.addToMenu(meal = "late_snack", swap = "receita-feijoada")
        search("omelete")
        choose("Omelete de legumes")
        s.click("Adicionar 1 item")
        assertEquals(listOf("receita-omelete-de-legumes"), ids)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-004, RF-ALI-RESTRICAO-004) C03 C04 refeição e restrições de quem come, uma frase para cada motivo`() {
        service.meals = listOf(Meal.Breakfast)
        service.notForDiets = listOf("vegetarian")
        s.addToMenu(meal = "dinner", swap = "receita-feijoada")
        search("curry")
        choose("Frango ao curry com arroz")
        s.click("Adicionar 1 item")
        s.exists(
            "A receita é de café da manhã: a categoria não combina com o jantar. Contém leite: atenção à intolerância à lactose de Guilherme. Não combina com a dieta vegetariana de Marina",
        )
        assertNull(picked)
        s.click("Usar mesmo assim")
        assertEquals(1, ids?.size)
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) C04 Troca manual de receita - a escolha espera as restrições, e sem os detalhes da receita nada é trocado`() {
        service.hold = CompletableDeferred()
        service.recipesDown = true
        s.addToMenu(meal = "dinner", swap = "receita-feijoada")
        search("curry")
        choose("Frango ao curry com arroz")
        s.click("Adicionar 1 item")
        assertNull(picked)
        service.hold!!.complete(Unit)
        s.idle(100)
        s.exists("Não foi possível concluir. Verifique a conexão e tente de novo.")
        s.absent("Usar mesmo assim")
        assertNull(picked)
        service.recipesDown = false
        s.click("Adicionar 1 item")
        s.exists("Contém leite: atenção à intolerância à lactose de Guilherme")
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) C04 a restrição posta com a busca aberta vale ao trocar`() {
        service.unrestricted = true
        service.unread += "guilherme"
        s.addToMenu(meal = "dinner", swap = "receita-feijoada")
        search("curry")
        choose("Frango ao curry com arroz")
        service.unread.clear()
        service.unrestricted = false
        s.click("Adicionar 1 item")
        s.exists("Contém leite: atenção à intolerância à lactose de Guilherme")
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) C06 Trocar a receita sem ler as restrições de alguém - pergunta também sem conflito com quem foi lido`() {
        service.unrestricted = true
        service.unread += "lia"
        s.addToMenu(meal = "dinner", swap = "receita-feijoada")
        search("curry")
        choose("Frango ao curry com arroz")
        s.click("Adicionar 1 item")
        s.exists("Não foi possível ler as restrições de Lia.")
        assertNull(picked)
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) C07 Trocar sem ler a lista de membros - pede confirmação, e Usar mesmo assim faz a troca`() {
        s.world.state.context = unreadList
        s.addToMenu(swap = "receita-feijoada")
        search("grão")
        choose("Salada de grão-de-bico")
        s.click("Adicionar 1 item")
        s.exists("Não foi possível ler as restrições de todos.")
        assertNull(picked)
        s.click("Usar mesmo assim")
        assertEquals(listOf("receita-salada-de-grao-de-bico"), ids)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C11 Limite de itens - não dá para escolher mais do que cabe na refeição`() {
        s.addToMenu(room = 1)
        s.click("Favoritos")
        choose("Granola")
        s.exists("Uma refeição tem no máximo 10 itens.")
        assertTrue(s.disabled("Escolher Iogurte natural integral"))
        s.click("Iogurte natural integral")
        s.exists("Uma refeição tem no máximo 10 itens.")
        assertTrue(!s.enabled("Escolher") && !s.enabled("Adicionar ao almoço"))
        s.tap("Voltar")
        // Taking one out makes room again.
        s.tap("Tirar Granola dos escolhidos")
        s.absent("Uma refeição tem no máximo 10 itens.")
        assertTrue(!s.disabled("Escolher Iogurte natural integral"))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C06 Trocar escolhe um só - o segundo toma o lugar do primeiro`() {
        s.addToMenu(room = 1, swap = "alimento-ovo-cozido")
        search("banana")
        choose("Banana")
        s.absent("Uma refeição tem no máximo 10 itens.")
        search("pão italiano")
        choose("Pão italiano")
        s.click("Adicionar 1 item")
        assertEquals(listOf("alimento-pao-italiano"), ids)
        assertEquals("alimento-ovo-cozido", picked!!.swap)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C12 Alimento sem refeição marcada - aparece na busca e pode ser escolhido`() {
        s.addToMenu()
        search("banana")
        choose("Banana")
        assertEquals("banana", service.searches.last())
        s.click("Adicionar 1 item")
        assertEquals(1, ids?.size)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C01 o leitor de código volta à mesma refeição, com os já escolhidos`() {
        s.addToMenu()
        search("banana")
        choose("Banana")
        s.click("Código de barras")
        s.tap("Voltar")
        s.exists("Adicionar ao almoço")
        s.exists("Escolhidos (1)")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C01 sair sem adicionar pergunta e volta ao cardápio sem nada`() {
        s.addToMenu()
        search("banana")
        choose("Banana")
        s.tap("Voltar")
        s.exists("Descartar 1 item escolhido?")
        s.click("Descartar")
        assertEquals(1, s.world.navigator.backs)
        assertNull(picked)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) um endereço que não é de uma refeição do cardápio volta`() {
        s.addToMenu(meal = "brunch")
        assertEquals(1, s.world.navigator.backs)
        s.addToMenu(date = "amanhã")
        assertEquals(2, s.world.navigator.backs)
    }
}

/** "Comi o planejado" of a lunch with four foods (RF-ALI-CARDAPIO-021 C09). */
class RfAliCardapio021PlanejadoTest : FoodsScreenTest() {
    private val logs = mutableListOf<List<PlannedItemLog>>()
    override fun world() = FoodsWorld { real ->
        object : FoodsGateway by real {
            override suspend fun logPlannedItems(familyId: String, memberId: String, date: LocalDate, meal: Meal, items: List<PlannedItemLog>): MfpResult<LogResult> =
                real.logPlannedItems(familyId, memberId, date, meal, items).also { logs += items }
        }
    }.also { it.state.plannedPlate() }

    private val rice = "alimento-arroz-integral-cozido"
    private val beans = "alimento-feijao-preto-cozido"
    private val egg = "alimento-ovo-cozido"
    private val salad = "alimento-salada-de-folhas"
    private val lunch get() = s.world.state.diary.entries.filter { it.memberId == "guilherme" && it.date == DIARY_TODAY && it.entry.meal == Meal.Lunch }.map { it.entry }

    private fun open() {
        s.diary()
        s.exists("Arroz integral cozido, feijão preto cozido e mais 2 · 1,75 porção · 715 kcal", substring = true)
        s.click("Comi o planejado")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C09 Registrar o planejado com vários itens - desmarca a salada e registra os outros, cada um com a quantidade dele`() {
        open()
        listOf("265", "1,75", "1,75", "105").forEachIndexed { i, q -> assertEquals(q, s.valueAt("Quantidade", i)) }
        s.click("Salada de folhas")
        s.click("Registrar tudo")
        assertEquals(listOf(listOf(PlannedItemLog(rice), PlannedItemLog(beans), PlannedItemLog(egg))), logs)
        assertEquals(listOf(Triple("Arroz integral cozido", 265.0, true), Triple("Feijão preto cozido", 1.75, true), Triple("Ovo cozido", 1.75, true)), lunch.map { Triple(it.name, it.quantity, it.fromMenu) })
        s.exists("3 itens registrados no almoço.")
        s.click("Desfazer")
        assertEquals(emptyList(), lunch)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C09 a quantidade mudada e o item trocado vão no mesmo registro`() {
        open()
        s.typeAt("Quantidade", 0, "200")
        s.tap("Trocar Ovo cozido")
        s.type("Buscar alimento ou receita", "banana")
        s.clickLast("Banana")
        s.click("Registrar tudo")
        val items = logs.single()
        assertEquals(listOf(PlannedItemLog(rice, 200.0), PlannedItemLog(beans), PlannedItemLog(salad)), items.filter { it.itemId != egg })
        val swapped = items.single { it.itemId == egg }.replacement as LogItem.Food
        assertEquals("alimento-banana" to "medida-media", swapped.foodId to swapped.measureId)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C09 quantidade que não dá para ler não registra nada`() {
        open()
        s.typeAt("Quantidade", 1, "0")
        s.click("Registrar tudo")
        assertTrue(logs.isEmpty() && lunch.isEmpty())
        // More than three ladles is fine: the limit of servings is of a dish.
        s.typeAt("Quantidade", 1, "4")
        s.click("Registrar tudo")
        assertEquals(4.0, logs.single()[1].quantity)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-021) C09 o que não é de quem registra não aparece, e num dia à frente cada item tem a linha dele`() {
        val plate = PLANNED_PLATE.copy(items = PLANNED_PLATE.items.map { if (it.itemId == salad) it.copy(quantity = 0.0) else it })
        s.world.state.diary.planned["guilherme"] = mapOf(DIARY_TODAY.plusDays(1) to listOf(plate))
        s.diary(date = "2026-12-13")
        s.exists("Arroz integral cozido")
        s.exists("265 g · Planejado", substring = true)
        s.exists("Feijão preto cozido")
        s.absent("Salada de folhas")
    }
}

/** Only who plans the menu picks foods for it. */
class RfAliCardapio021DependentTest : FoodsScreenTest() {
    override fun world() = FoodsWorld(FakePersona.Dependent)

    @Test
    fun `(RF-ALI-CARDAPIO-021) quem não edita o cardápio não abre a busca`() {
        s.addToMenu()
        assertEquals(1, s.world.navigator.backs)
        s.absent("Buscar alimento ou receita")
    }
}
