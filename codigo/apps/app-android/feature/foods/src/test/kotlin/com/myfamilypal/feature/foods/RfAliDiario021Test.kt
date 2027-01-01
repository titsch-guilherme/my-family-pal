package com.myfamilypal.feature.foods

import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.performSemanticsAction
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.fake.DIARY_TODAY
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodDiary
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.IngredientAmount
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.LogResult
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.PlannedMeal
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertTrue
import kotlinx.coroutines.CompletableDeferred

/** "Registrar" goes on by itself when the person leaves the screen (RF-ALI-DIARIO-021, RN-ALI-DIARIO-024). */
class RfAliDiario021Test : FoodsScreenTest() {
    /** Each read, and the command, wait for their hold; [offline] fails the reads and [refuse] the command. */
    private class Slow(private val real: FoodsGateway) : FoodsGateway by real {
        var holdRestrictions: CompletableDeferred<Unit>? = null
        val holdFood = mutableMapOf<String, CompletableDeferred<Unit>>()
        var holdFoods: CompletableDeferred<Unit>? = null
        var holdLog: CompletableDeferred<Unit>? = null
        /** "Registrar tudo" sent, with its meal, and what holds its answer. */
        val planned = mutableListOf<Meal>()
        var holdPlanned: CompletableDeferred<Unit>? = null
        var holdDay: CompletableDeferred<Unit>? = null
        var offline = false
        var refuse = false
        val sent = mutableListOf<List<LogItem>>()

        override suspend fun getFoodDiary(familyId: String, memberId: String, date: LocalDate): MfpResult<FoodDiary> {
            holdDay?.await()
            return real.getFoodDiary(familyId, memberId, date)
        }

        override suspend fun getDietaryRestrictions(familyId: String, memberId: String): MfpResult<DietaryRestrictions> {
            holdRestrictions?.await()
            return if (offline) MfpResult.Failure(MfpError.Network()) else real.getDietaryRestrictions(familyId, memberId)
        }

        override suspend fun getFood(familyId: String, foodId: String): MfpResult<FoodDetail> {
            (holdFood[foodId] ?: holdFoods)?.await()
            return if (offline) MfpResult.Failure(MfpError.Network()) else real.getFood(familyId, foodId)
        }

        override suspend fun logFood(familyId: String, memberId: String, date: LocalDate, meal: Meal, items: List<LogItem>): MfpResult<LogResult> {
            sent += items
            holdLog?.await()
            return if (refuse) MfpResult.Failure(MfpError.Network()) else real.logFood(familyId, memberId, date, meal, items)
        }

        override suspend fun logPlannedMeal(familyId: String, memberId: String, date: LocalDate, meal: Meal, servings: Double?, replacement: LogItem?, ingredientAmounts: List<IngredientAmount>): MfpResult<LogResult> {
            planned += meal
            holdPlanned?.await()
            return if (refuse) MfpResult.Failure(MfpError.Network()) else real.logPlannedMeal(familyId, memberId, date, meal, servings, replacement, ingredientAmounts)
        }
    }

    private lateinit var slow: Slow
    override fun world() = FoodsWorld { real -> Slow(real).also { slow = it } }

    private val question = "registrar mesmo assim?"
    private fun free() { s.world.state.diary.restrictions["guilherme"] = DietaryRestrictions(null, emptyList(), emptyList()) }
    private fun told() = s.world.told.map { it.text(ApplicationProvider.getApplicationContext<android.content.Context>().resources) }
    private fun foods(items: List<LogItem>) = items.map { assertIs<LogItem.Food>(it).foodId }

    /** "Adicionar alimento" with the restrictions still on their way. */
    private fun waiting(): CompletableDeferred<Unit> {
        s.world
        return CompletableDeferred<Unit>().also {
            slow.holdRestrictions = it
            s.add(meal = "breakfast")
        }
    }

    private fun CompletableDeferred<Unit>.arrive() {
        complete(Unit)
        s.idle()
    }

    /** "Registrar" of "Quanto?" of a food found in the search. */
    private fun askToLog(name: String, quantity: String = "2") {
        s.openFood(name.take(6).lowercase(), name)
        s.type("Quanto?", quantity)
        s.clickLast("Registrar")
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C01 Sair enquanto o app ainda lê - de volta à busca, registra uma vez, com a quantidade informada`() {
        s.world
        free()
        val reads = waiting()
        askToLog("Banana")
        s.tap("Voltar")
        assertEquals(0, slow.sent.size)
        reads.arrive()
        s.exists("Banana registrado no café da manhã.")
        assertEquals(1, slow.sent.size)
        assertEquals(2.0, s.logged().last().quantity)
        assertEquals(Meal.Breakfast, s.logged().last().meal)
        assertEquals(0, told().size, "the screen of the search is the one that says it")
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C01 Sair enquanto o app ainda lê - em outra tela do app, o aviso aparece nela, com Ver diário`() {
        s.world
        free()
        val reads = waiting()
        askToLog("Banana")
        s.list()
        reads.arrive()
        assertEquals(listOf("Banana registrado no café da manhã."), told())
        assertEquals(1, slow.sent.size)
        assertEquals(2.0, s.logged().last().quantity)
        checkNotNull(s.world.told.single().action).onTap(s.world.navigator)
        assertEquals(MfpRoute.Diary(), s.world.navigator.routes.last())
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C01 Sair com a gravação já enviada - ela termina e avisa na outra tela`() {
        s.world
        free()
        s.add(meal = "breakfast")
        slow.holdLog = CompletableDeferred()
        askToLog("Banana")
        s.list()
        slow.holdLog!!.arrive()
        assertEquals(listOf("Banana registrado no café da manhã."), told())
        assertEquals(2.0, s.logged().last().quantity)
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C02 Sair, e o item tem restrição - não registra, não pergunta e avisa`() {
        val reads = waiting()
        val before = s.before
        askToLog("Iogurte natural integral")
        s.tap("Voltar")
        reads.arrive()
        s.exists("Iogurte natural integral não foi registrado: confira a restrição antes.")
        s.absent(question, substring = true)
        assertEquals(before, s.before)
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C02 Sair com vários itens, um com restrição - não registra nenhum e avisa`() {
        val reads = waiting()
        chooseThree()
        s.click("Registrar 3 itens")
        s.list()
        reads.arrive()
        assertEquals(listOf("Os 3 itens não foram registrados: confira as restrições antes."), told())
        assertEquals(0, slow.sent.size)
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C02 o item escolhido que não entrou volta aos escolhidos`() {
        val reads = waiting()
        s.tap("Escolher Iogurte natural integral")
        s.click("Iogurte natural integral")
        s.clickLast("Registrar")
        s.tap("Voltar")
        s.absent("Registrar 1 item")
        reads.arrive()
        s.exists("Registrar 1 item")
        assertEquals(0, slow.sent.size)
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C03 Sair, e não dá para gravar - a leitura falha`() {
        val reads = waiting()
        askToLog("Banana")
        s.tap("Voltar")
        slow.offline = true
        reads.arrive()
        s.exists("Não foi possível registrar Banana. Tente de novo.")
        s.absent("conexão", substring = true)
        assertEquals(0, slow.sent.size)
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C03 Sair, e não dá para gravar - a gravação falha, na busca e em outra tela`() {
        s.world
        free()
        slow.refuse = true
        s.add(meal = "breakfast")
        slow.holdLog = CompletableDeferred()
        askToLog("Banana")
        s.tap("Voltar")
        slow.holdLog!!.arrive()
        s.exists("Não foi possível registrar Banana. Tente de novo.")
        s.absent("conexão", substring = true)
        slow.holdLog = CompletableDeferred()
        s.add(meal = "breakfast")
        chooseThree()
        s.click("Registrar 3 itens")
        s.list()
        slow.holdLog!!.arrive()
        assertEquals(listOf("Não foi possível registrar os 3 itens. Tente de novo."), told())
    }

    private fun chooseThree() {
        listOf("Iogurte natural integral", "Granola", "Banana").forEach {
            s.type("Buscar alimento ou receita", it.take(6).lowercase())
            s.tap("Escolher $it")
        }
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C04 Sair com vários itens escolhidos - registra todos, uma vez`() {
        s.world
        free()
        val reads = waiting()
        chooseThree()
        s.click("Registrar 3 itens")
        s.list()
        reads.arrive()
        assertEquals(listOf("3 itens registrados no café da manhã."), told())
        assertEquals(1, slow.sent.size)
        assertEquals(3, slow.sent.single().size)
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C04 abrir um item durante a leitura - os três entram uma vez, e o item aberto continua aberto`() {
        s.world
        free()
        val reads = waiting()
        chooseThree()
        s.click("Registrar 3 itens")
        s.click("Banana")
        reads.arrive()
        s.exists("3 itens registrados no café da manhã.")
        s.exists("Quanto?")
        assertEquals(1, slow.sent.size)
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C04 de volta à busca, o item a caminho sai do lote - cada um entra uma vez`() {
        s.world
        free()
        val reads = waiting()
        s.tap("Escolher Iogurte natural integral")
        s.type("Buscar alimento ou receita", "banana")
        s.tap("Escolher Banana")
        s.click("Banana")
        s.clickLast("Registrar")
        s.tap("Voltar")
        s.click("Registrar 1 item")
        reads.arrive()
        assertEquals(listOf(1, 1), slow.sent.map { it.size })
        assertEquals(2, slow.sent.flatMap(::foods).toSet().size)
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C04 o item que termina sozinho não derruba o lote que ainda lê`() {
        s.world
        s.add(meal = "breakfast")
        val banana = CompletableDeferred<Unit>()
        val bread = CompletableDeferred<Unit>()
        slow.holdFood["alimento-banana"] = banana
        slow.holdFoods = bread
        s.type("Buscar alimento ou receita", "arroz")
        s.tap("Escolher Arroz branco cozido")
        askToLog("Banana")
        s.tap("Voltar")
        s.click("Registrar 1 item")
        banana.arrive()
        assertEquals(listOf(listOf("alimento-banana")), slow.sent.map(::foods))
        bread.arrive()
        assertEquals(2, slow.sent.size)
        assertEquals("Arroz branco cozido", s.logged().last().name)
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C04 Descartar e Escolher voltam atrás - nada é registrado`() {
        s.world
        free()
        val all = waiting()
        chooseThree()
        s.click("Registrar 3 itens")
        s.tap("Voltar")
        s.click("Descartar")
        all.arrive()
        assertEquals(0, slow.sent.size)
        val one = waiting()
        askToLog("Banana")
        s.clickLast("Escolher")
        one.arrive()
        assertEquals(0, slow.sent.size)
        s.exists("Registrar 1 item")
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C04 a pergunta que chega com Descartar aberto vai embora com ele`() {
        val reads = waiting()
        s.tap("Escolher Iogurte natural integral")
        s.click("Registrar 1 item")
        s.tap("Voltar")
        reads.arrive()
        s.click("Descartar")
        assertEquals(1, s.world.navigator.backs)
        s.absent("registrar mesmo assim?", substring = true)
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C01 Descartar fala só do que não está a caminho`() {
        s.world
        free()
        val reads = waiting()
        s.tap("Escolher Iogurte natural integral")
        askToLog("Banana")
        s.tap("Voltar")
        s.tap("Voltar")
        s.exists("Iogurte natural integral ainda não foi", substring = true)
        s.click("Descartar")
        reads.arrive()
        assertEquals(listOf(listOf("alimento-banana")), slow.sent.map(::foods))
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C01 a quantidade apagada antes de sair não registra`() {
        s.world
        free()
        val reads = waiting()
        askToLog("Banana")
        s.type("Quanto?", "")
        s.tap("Voltar")
        reads.arrive()
        assertEquals(0, slow.sent.size)
        s.absent("Não foi possível", substring = true)
    }

    @Test
    fun `(RF-ALI-DIARIO-021, DIV-2212) sair da conta interrompe o registro`() {
        s.world
        free()
        val reads = waiting()
        askToLog("Banana")
        s.list()
        s.world.changes.signedOut()
        reads.arrive()
        assertEquals(0, slow.sent.size)
        assertTrue(told().isEmpty())
    }

    private val atePlanned get() = compose.onAllNodes(hasText("Comi o planejado") and hasClickAction())

    /** "Registrar tudo" of the dinner of the menu, with the restrictions still on their way. */
    private fun logDinner(): CompletableDeferred<Unit> {
        s.world
        return CompletableDeferred<Unit>().also {
            slow.holdRestrictions = it
            s.diary()
            s.click("Comi o planejado")
            s.click("Registrar tudo")
        }
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C05 Sair de Comi o planejado - registra uma vez, e a refeição não é oferecida de novo enquanto isso`() {
        s.world
        free()
        val reads = logDinner()
        s.tap("Fechar")
        s.absent("Registrar jantar")
        atePlanned[0].assertIsNotEnabled()
        assertEquals(0, slow.planned.size)
        reads.arrive()
        s.exists("Jantar registrado: Omelete de legumes, 1,25 porção.")
        s.exists("1,25 porção · do cardápio")
        s.absent("Comi o planejado")
        assertEquals(listOf(Meal.Dinner), slow.planned)
        s.click("Desfazer")
        s.exists("Comi o planejado")
        atePlanned[0].assertIsEnabled()
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C05 a quantidade mudada vai com ele, e fechar não pergunta se descarta`() {
        s.world
        free()
        slow.holdRestrictions = CompletableDeferred()
        s.diary()
        s.click("Comi o planejado")
        s.type("Quantidade", "1")
        s.click("Registrar tudo")
        s.tap("Fechar")
        s.absent("Registrar jantar")
        slow.holdRestrictions!!.arrive()
        s.exists("1 porção · do cardápio")
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C05 em outra tela e de volta ao Diário, a refeição a caminho não é oferecida, e o aviso tem Desfazer`() {
        s.world
        free()
        val reads = logDinner()
        s.diary()
        atePlanned[0].assertIsNotEnabled()
        s.list()
        reads.arrive()
        assertEquals(listOf("Jantar registrado: Omelete de legumes, 1,25 porção."), told())
        assertEquals(listOf(Meal.Dinner), slow.planned)
        val before = s.before
        checkNotNull(s.world.told.single().action).onTap(s.world.navigator)
        s.idle()
        assertEquals(before - 1, s.before)
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C05 Sair de Comi o planejado, com restrição - não registra, não pergunta e avisa`() {
        s.world
        s.world.state.diary.restrictions["guilherme"] = DietaryRestrictions(null, emptyList(), listOf("egg"))
        s.world.state.diary.recipes = s.world.state.diary.recipes.map { if (it.name == "Omelete de legumes") it.copy(allergens = listOf("egg")) else it }
        val reads = logDinner()
        s.tap("Fechar")
        reads.arrive()
        s.exists("Omelete de legumes não foi registrado: confira a restrição antes.")
        s.absent(question, substring = true)
        assertEquals(0, slow.planned.size)
        atePlanned[0].assertIsEnabled()
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C05 Sair de Comi o planejado, e não dá para gravar - a leitura falha`() {
        val reads = logDinner()
        s.tap("Fechar")
        slow.offline = true
        reads.arrive()
        s.exists("Não foi possível registrar Omelete de legumes. Tente de novo.")
        s.absent("conexão", substring = true)
        assertEquals(0, slow.planned.size)
        atePlanned[0].assertIsEnabled()
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C05 Sair de Comi o planejado, e não dá para gravar - a gravação falha`() {
        s.world
        free()
        slow.refuse = true
        val reads = logDinner()
        s.tap("Fechar")
        reads.arrive()
        s.exists("Não foi possível registrar Omelete de legumes. Tente de novo.")
        assertEquals(1, slow.planned.size)
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C05 Mudar de tela com a gravação a caminho, e ela falha - avisa na outra tela`() {
        s.world
        free()
        slow.refuse = true
        slow.holdPlanned = CompletableDeferred()
        s.diary()
        s.click("Comi o planejado")
        s.click("Registrar tudo")
        assertEquals(1, slow.planned.size)
        s.list()
        slow.holdPlanned!!.arrive()
        assertEquals(listOf("Não foi possível registrar Omelete de legumes. Tente de novo."), told())
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C05 o jantar que termina sozinho não fecha a folha do lanche aberta depois`() {
        s.world
        free()
        val today = s.world.state.diary.planned.getValue("guilherme").getValue(DIARY_TODAY)
        s.world.state.diary.planned["guilherme"] = mapOf(DIARY_TODAY to today + PlannedMeal(Meal.AfternoonSnack, "receita-salada-de-grao-de-bico", "Salada de grão-de-bico", 1.0, 350.0))
        s.world.state.diary.entries = s.world.state.diary.entries.filterNot { it.memberId == "guilherme" && it.entry.meal == Meal.AfternoonSnack }
        slow.holdRestrictions = CompletableDeferred()
        s.diary()
        assertEquals(2, atePlanned.fetchSemanticsNodes().size)
        atePlanned[1].performSemanticsAction(SemanticsActions.OnClick)
        s.idle()
        s.exists("Registrar jantar")
        s.click("Registrar tudo")
        s.tap("Fechar")
        atePlanned[0].performSemanticsAction(SemanticsActions.OnClick)
        s.idle()
        s.exists("Salada de grão-de-bico")
        slow.holdRestrictions!!.arrive()
        assertEquals(listOf(Meal.Dinner), slow.planned)
        s.exists("Registrar tudo")
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C05 Trocar com a folha aberta volta atrás - nada é registrado`() {
        s.world
        free()
        val reads = logDinner()
        s.tap("Trocar Omelete de legumes")
        reads.arrive()
        assertEquals(0, slow.planned.size)
        s.absent("Não foi", substring = true)
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C05 mudar a quantidade durante a leitura volta atrás - só registra o que a pessoa pedir de novo`() {
        s.world
        free()
        val reads = logDinner()
        s.type("Quantidade", "2")
        reads.arrive()
        assertEquals(0, slow.planned.size)
        s.click("Registrar tudo")
        assertEquals(listOf(Meal.Dinner), slow.planned)
        s.exists("2 porções · do cardápio")
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C05 apagar a quantidade durante a leitura e fechar - a folha pergunta antes de descartar`() {
        s.world
        free()
        val reads = logDinner()
        s.type("Quantidade", "")
        s.tap("Fechar")
        reads.arrive()
        assertEquals(0, slow.planned.size)
        s.exists("Registrar jantar")
        s.exists("Descartar")
    }

    @Test
    fun `(RF-ALI-DIARIO-021) C05 a refeição registrada não é oferecida até o dia ser lido de novo`() {
        s.world
        free()
        val reads = logDinner()
        s.tap("Fechar")
        slow.holdDay = CompletableDeferred()
        reads.arrive()
        assertEquals(listOf(Meal.Dinner), slow.planned)
        atePlanned[0].assertIsNotEnabled()
        slow.holdDay!!.arrive()
        s.absent("Comi o planejado")
        s.click("Desfazer")
        atePlanned[0].assertIsEnabled()
    }
}
