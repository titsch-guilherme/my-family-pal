package com.myfamilypal.feature.foods

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import com.myfamilypal.feature.foods.domain.DishIngredient
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodServing
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.PlannedMeal
import com.myfamilypal.feature.foods.domain.RecipeHit
import com.myfamilypal.feature.foods.fake.DIARY_TODAY
import com.myfamilypal.feature.foods.fake.FakeRecipe
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlinx.coroutines.CompletableDeferred

/** One warning for several items, in "Registrar N itens" and in "Registrar tudo" of "Comi o planejado" (DIV-2472). */
class RnAliDiario012VariosTest : FoodsScreenTest() {
    private class Reads(private val real: FoodsGateway) : FoodsGateway by real {
        var hold: CompletableDeferred<Unit>? = null
        var holdRestrictions: CompletableDeferred<Unit>? = null
        var restrictions: MfpError? = null
        var foods: MfpError? = null
        var recipes: MfpError? = null

        override suspend fun getDietaryRestrictions(familyId: String, memberId: String): MfpResult<DietaryRestrictions> {
            holdRestrictions?.await()
            return restrictions?.let { MfpResult.Failure(it) } ?: real.getDietaryRestrictions(familyId, memberId)
        }
        override suspend fun getFood(familyId: String, foodId: String): MfpResult<FoodDetail> {
            hold?.await()
            return foods?.let { MfpResult.Failure(it) } ?: real.getFood(familyId, foodId)
        }
        override suspend fun getRecipe(familyId: String, recipeId: String): MfpResult<RecipeHit> = recipes?.let { MfpResult.Failure(it) } ?: real.getRecipe(familyId, recipeId)
    }

    private lateinit var reads: Reads
    override fun world() = FoodsWorld { real -> Reads(real).also { reads = it } }

    private val unchecked = "Não foi possível conferir as restrições de Guilherme"
    private val reason = "Contém leite: atenção à intolerância à lactose de Guilherme"
    private val diary get() = s.world.state.diary

    private fun chooseThree() {
        s.add(meal = "afternoon_snack")
        s.tap("Escolher Iogurte natural integral")
        s.tap("Escolher Granola")
        s.type("Buscar alimento ou receita", "frango ao curry")
        s.tap("Escolher Frango ao curry com arroz")
        s.click("Escolhidos (3)")
    }

    /** The dinner of the prototype `trocarRestricao`: the omelette, to be swapped or not, and the chickpea salad. */
    private fun dinner(vararg meals: PlannedMeal) {
        diary.recipes = diary.recipes + FakeRecipe("receita-strogonoff", "Strogonoff leve de frango", Macros(520.0, 40.0, 40.0, 20.0), listOf("milk"), 4)
        diary.planned["guilherme"] = mapOf(DIARY_TODAY to meals.toList())
        s.diary()
        s.click("Comi o planejado")
    }

    private val omelette = PlannedMeal(Meal.Dinner, "receita-omelete-de-legumes", "Omelete de legumes", 1.25, 512.5)
    private fun part(foodId: String) = DishIngredient(foodId, foodId, recipeAmount = 50.0, amount = 50.0, recipeValues = Macros(80.0, 4.0, 5.0, 4.0))
    private val stroganoff = PlannedMeal(Meal.Dinner, "receita-strogonoff", "Strogonoff leve de frango", 1.0, 520.0)

    @Test
    fun `(RF-ALI-DIARIO-017, RN-ALI-DIARIO-012) C03 Itens com restrição - um aviso só, e Registrar grava os três`() {
        chooseThree()
        val before = s.before
        s.click("Registrar 3 itens")
        s.exists("Atenção a 2 itens")
        s.exists("O aviso não impede: registrar os 3 itens mesmo assim?")
        assertEquals(2, s.count(reason))
        assertEquals(before, s.before, "nothing is logged before the answer")
        s.clickLast("Registrar")
        assertEquals(before + 3, s.before)
        assertEquals(setOf("Iogurte natural integral", "Granola", "Frango ao curry com arroz"), s.logged().takeLast(3).map { it.name }.toSet())
        s.exists("3 itens registrados no lanche da tarde.")
        s.absent("Atenção a 2 itens")
    }

    @Test
    fun `(RF-ALI-DIARIO-017, RN-ALI-DIARIO-012) C04 Cancelar o aviso - nada é registrado e os três seguem escolhidos com a quantidade`() {
        chooseThree()
        s.click("Iogurte natural integral")
        s.type("Quanto?", "3")
        s.clickLast("Escolher")
        s.click("Escolhidos (3)")
        val before = s.before
        s.click("Registrar 3 itens")
        s.click("Cancelar")
        s.absent("Atenção a 2 itens")
        assertEquals(before, s.before)
        s.exists("Escolhidos (3)")
        s.click("Registrar 3 itens")
        s.clickLast("Registrar")
        assertEquals(3.0, s.logged().last { it.name == "Iogurte natural integral" }.quantity)
    }

    @Test
    fun `(RF-ALI-DIARIO-017, RN-ALI-DIARIO-012) um item só escolhido mostra o aviso de um item`() {
        s.add(meal = "afternoon_snack")
        s.tap("Escolher Iogurte natural integral")
        val before = s.before
        s.click("Registrar 1 item")
        s.exists(reason)
        s.exists("Iogurte natural integral está marcado com leite. O aviso não impede: registrar mesmo assim?")
        assertEquals(before, s.before)
        s.clickLast("Registrar")
        assertEquals(before + 1, s.before)
    }

    @Test
    fun `(RF-ALI-DIARIO-017, RN-ALI-DIARIO-012) sem ler as restrições ou um alimento, nada é registrado e a pessoa tenta de novo`() {
        s.world
        reads.restrictions = MfpError.Network()
        chooseThree()
        val before = s.before
        s.click("Registrar 3 itens")
        s.exists("conexão", substring = true)
        reads.restrictions = null
        reads.foods = MfpError.Network()
        s.click("Registrar 3 itens")
        s.exists("conexão", substring = true)
        assertEquals(before, s.before)
        s.absent("Atenção a 2 itens")
        reads.foods = null
        s.click("Registrar 3 itens")
        s.exists("Atenção a 2 itens")
    }

    @Test
    fun `(RF-ALI-DIARIO-017, RN-ALI-DIARIO-012) o item tirado durante a leitura não entra no aviso nem no diário`() {
        chooseThree()
        val before = s.before
        reads.hold = CompletableDeferred()
        s.click("Registrar 3 itens")
        s.tap("Tirar Iogurte natural integral dos escolhidos")
        reads.hold!!.complete(Unit)
        s.idle()
        s.exists("Atenção a 1 item")
        s.exists("O aviso não impede: registrar os 2 itens mesmo assim?")
        s.clickLast("Registrar")
        assertEquals(before + 2, s.before)
    }

    /** "Registrar 3 itens" with the reads on hold; [meanwhile] the person goes elsewhere, and only then the answer comes. */
    private fun leaving(meanwhile: () -> Unit) {
        chooseThree()
        reads.hold = CompletableDeferred()
        s.click("Registrar 3 itens")
        meanwhile()
        reads.hold!!.complete(Unit)
        s.idle()
    }

    @Test
    fun `(RF-ALI-DIARIO-017, RN-ALI-DIARIO-012) abrir Quanto durante a leitura desiste - a quantidade nova é a que vale depois`() {
        val before = s.before
        leaving { s.click("Iogurte natural integral") }
        s.absent("Atenção a 2 itens")
        s.type("Quanto?", "3")
        s.clickLast("Escolher")
        s.absent("Atenção a 2 itens")
        assertEquals(before, s.before)
        s.click("Registrar 3 itens")
        s.exists("Atenção a 2 itens")
        s.clickLast("Registrar")
        assertEquals(before + 3, s.before)
        assertEquals(3.0, s.logged().last { it.name == "Iogurte natural integral" }.quantity)
    }

    @Test
    fun `(RF-ALI-DIARIO-017, RN-ALI-DIARIO-012) abrir Quanto durante a leitura e registrar ali não registra os outros nem repete`() {
        val before = s.before
        // Without waiting for the reads given up: "Registrar" is already free.
        chooseThree()
        val held = CompletableDeferred<Unit>()
        reads.hold = held
        s.click("Registrar 3 itens")
        s.click("Granola")
        reads.hold = null
        s.clickLast("Registrar")
        assertEquals(before + 1, s.before)
        held.complete(Unit)
        s.idle()
        s.absent("Atenção a 2 itens")
        assertEquals(before + 1, s.before)
        assertEquals("Granola", s.logged().last().name)
        s.click("Escolhidos (2)")
        s.exists("Registrar 2 itens")
    }

    @Test
    fun `(RF-ALI-DIARIO-017, RN-ALI-DIARIO-012) Calorias rápidas durante a leitura desiste do aviso`() {
        val before = s.before
        leaving { s.click("Calorias rápidas") }
        s.tap("Voltar")
        s.absent("Atenção a 2 itens")
        s.exists("Registrar 3 itens")
        assertEquals(before, s.before)
    }

    @Test
    fun `(RF-ALI-DIARIO-017, RN-ALI-DIARIO-012) sem restrição, sair durante a leitura também não registra`() {
        diary.restrictions["guilherme"] = DietaryRestrictions(null, emptyList(), emptyList())
        val before = s.before
        val restrictions = CompletableDeferred<Unit>()
        reads.holdRestrictions = restrictions
        chooseThree()
        s.click("Registrar 3 itens")
        s.click("Granola")
        restrictions.complete(Unit)
        s.idle()
        assertEquals(before, s.before)
    }

    @Test
    fun `(RF-ALI-DIARIO-017, RN-ALI-DIARIO-012) mudar a refeição durante a leitura desiste, e o registro seguinte vai para a nova`() {
        val before = s.before
        leaving {
            s.click("Refeição")
            s.clickLast("Jantar")
        }
        s.absent("Atenção a 2 itens")
        assertEquals(before, s.before)
        s.click("Registrar 3 itens")
        s.clickLast("Registrar")
        s.exists("3 itens registrados no jantar.")
    }

    @Test
    fun `(RF-ALI-DIARIO-017, RN-ALI-DIARIO-012) a leitura que falha depois de a pessoa sair não mostra erro`() {
        leaving {
            s.click("Iogurte natural integral")
            reads.foods = MfpError.Network()
        }
        s.absent("conexão", substring = true)
    }

    @Test
    fun `(RF-ALI-DIARIO-006, RN-ALI-DIARIO-012) Trocar durante a leitura desiste - a troca é a que vale depois`() {
        dinner(omelette, PlannedMeal(Meal.Dinner, "alimento-iogurte-natural-integral", "Iogurte natural integral", 1.0, 104.0, FoodServing(1.0, "x", "pote", 170.0, false)))
        reads.hold = CompletableDeferred()
        val before = s.before
        s.click("Registrar tudo")
        s.tap("Trocar Iogurte natural integral")
        reads.hold!!.complete(Unit)
        s.idle()
        s.type("Buscar alimento ou receita", "grão-de-bico")
        s.click("Salada de grão-de-bico")
        s.absent("Atenção", substring = true)
        s.absent(reason)
        assertEquals(before, s.before)
        s.click("Registrar tudo")
        assertEquals(before + 2, s.before)
        assertEquals(listOf("Omelete de legumes", "Salada de grão-de-bico"), s.logged().takeLast(2).map { it.name })
    }

    @Test
    fun `(RF-ALI-DIARIO-017, RN-ALI-DIARIO-012) a dieta e o alérgeno do mesmo item aparecem os dois`() {
        diary.restrictions["guilherme"] = DietaryRestrictions("vegan", listOf("lactose-intolerance"), listOf("milk"))
        diary.recipes = diary.recipes.map { if (it.recipeId == "receita-frango-ao-curry-com-arroz") it.copy(notForDiets = listOf("vegan")) else it }
        chooseThree()
        s.click("Registrar 3 itens")
        assertEquals(1, s.count("Não combina com a dieta vegana de Guilherme"))
        assertEquals(2, s.count(reason))
    }

    @Test
    fun `(RF-ALI-DIARIO-006, RN-ALI-DIARIO-012) C07 Item com restrição - o trocado avisa antes, e Registrar grava os dois`() {
        dinner(omelette, PlannedMeal(Meal.Dinner, "receita-salada-de-grao-de-bico", "Salada de grão-de-bico", 1.0, 350.0))
        s.tap("Trocar Omelete de legumes")
        s.type("Buscar alimento ou receita", "strogonoff")
        s.click("Strogonoff leve de frango")
        val before = s.before
        s.click("Registrar tudo")
        s.exists("Atenção a 1 item")
        s.exists(reason)
        s.exists("O aviso não impede: registrar os 2 itens mesmo assim?")
        assertEquals(before, s.before)
        s.click("Cancelar")
        assertEquals(before, s.before)
        s.exists("No lugar de Omelete de legumes · 520 kcal")
        s.click("Registrar tudo")
        s.clickLast("Registrar")
        assertEquals(before + 2, s.before)
        s.absent("Registrar jantar")
    }

    @Test
    fun `(RF-ALI-DIARIO-006, RN-ALI-DIARIO-012) C07 Item com restrição - o que veio do cardápio, sem troca, também avisa`() {
        dinner(omelette, stroganoff)
        s.click("Registrar tudo")
        s.exists("Atenção a 1 item")
        s.exists(reason)
    }

    @Test
    fun `(RF-ALI-DIARIO-006, RN-ALI-DIARIO-012) um item só no planejado mostra o aviso de um item`() {
        dinner(omelette, stroganoff)
        s.click("Omelete de legumes")
        val before = s.before
        s.click("Registrar tudo")
        s.exists("Strogonoff leve de frango está marcado com leite. O aviso não impede: registrar mesmo assim?")
        assertEquals(before, s.before)
    }

    @Test
    fun `(RF-ALI-DIARIO-006, RN-ALI-DIARIO-012) o alimento do cardápio é lido como alimento`() {
        dinner(PlannedMeal(Meal.Dinner, "alimento-iogurte-natural-integral", "Iogurte natural integral", 1.0, 104.0, FoodServing(1.0, "x", "pote", 170.0, false)))
        s.click("Registrar tudo")
        s.exists(reason)
    }

    @Test
    fun `(RF-ALI-DIARIO-006, RN-ALI-DIARIO-012) sem ler a receita nada é registrado`() {
        dinner(omelette)
        val before = s.before
        reads.recipes = MfpError.Network()
        s.click("Registrar tudo")
        s.exists("conexão", substring = true)
        assertEquals(before, s.before)
        reads.recipes = null
        s.click("Registrar tudo")
        assertEquals(before + 1, s.before)
    }

    @Test
    fun `(RF-ALI-DIARIO-006, RN-ALI-DIARIO-012, RN-ALI-RECEITA-006) a receita excluída depois do cardápio é conferida pelos ingredientes`() {
        dinner(omelette.copy(ingredients = listOf(part("alimento-cebola"), part("alimento-leite-integral"))))
        reads.recipes = MfpError.NotFound("recipe-not-found")
        val before = s.before
        s.click("Registrar tudo")
        s.exists(reason)
        assertEquals(before, s.before)
        s.clickLast("Registrar")
        assertEquals(before + 1, s.before)
    }

    @Test
    fun `(RF-ALI-DIARIO-006, RN-ALI-DIARIO-012, RN-ALI-RECEITA-006) receita excluída e ingrediente que não se lê - nada é registrado`() {
        dinner(omelette.copy(ingredients = listOf(part("alimento-cebola"))))
        reads.recipes = MfpError.NotFound("recipe-not-found")
        reads.foods = MfpError.Network()
        val before = s.before
        s.click("Registrar tudo")
        s.absent(reason)
        s.absent(unchecked)
        s.exists("Registrar tudo")
        assertEquals(before, s.before)
    }

    @Test
    fun `(RF-ALI-DIARIO-006, RN-ALI-DIARIO-012) C08 Prato que saiu do catálogo com os ingredientes - avisa que não conferiu e deixa registrar`() {
        dinner(omelette.copy(ingredients = listOf(part("alimento-excluido"))))
        reads.recipes = MfpError.NotFound("recipe-not-found")
        val before = s.before
        s.click("Registrar tudo")
        s.exists(unchecked)
        s.exists("Omelete de legumes não está mais no catálogo. O aviso não impede: registrar mesmo assim?")
        assertEquals(before, s.before)
        s.click("Cancelar")
        assertEquals(before, s.before)
        s.click("Registrar tudo")
        s.clickLast("Registrar")
        assertEquals(before + 1, s.before)
        assertEquals("Omelete de legumes", s.logged().last().name)
        // The values of the menu's copy.
        assertEquals(80.0, s.logged().last().values.kcal, 0.01)
    }

    @Test
    fun `(RF-ALI-DIARIO-006, RN-ALI-DIARIO-012) C08 Prato que saiu do catálogo - o que ainda se lê dos ingredientes também é dito`() {
        dinner(omelette.copy(ingredients = listOf(part("alimento-excluido"), part("alimento-leite-integral"))))
        reads.recipes = MfpError.NotFound("recipe-not-found")
        s.click("Registrar tudo")
        s.exists("$reason. $unchecked")
        s.exists("não está mais no catálogo", substring = true)
    }

    @Test
    fun `(RF-ALI-DIARIO-006, RN-ALI-DIARIO-012) C08 Prato que saiu do catálogo entre outros - entra na lista do aviso`() {
        dinner(omelette, PlannedMeal(Meal.Dinner, "alimento-iogurte-natural-integral", "Iogurte natural integral", 1.0, 104.0, FoodServing(1.0, "x", "pote", 170.0, false)))
        reads.recipes = MfpError.NotFound("recipe-not-found")
        val before = s.before
        s.click("Registrar tudo")
        s.exists("Atenção a 2 itens")
        s.exists(unchecked)
        s.exists(reason)
        s.clickLast("Registrar")
        assertEquals(before + 2, s.before)
    }

    @Test
    fun `(RF-ALI-DIARIO-003, RN-ALI-DIARIO-012) C07 Alimento que não combina com a dieta - o aviso pergunta`() {
        diary.restrictions["guilherme"] = DietaryRestrictions("vegan", emptyList(), emptyList())
        diary.recipes = diary.recipes.map { if (it.recipeId == "receita-frango-ao-curry-com-arroz") it.copy(notForDiets = listOf("vegan")) else it }
        s.add(meal = "lunch")
        s.openFood("frango", "Frango ao curry com arroz")
        val before = s.before
        s.clickLast("Registrar")
        s.exists("Não combina com a dieta vegana de Guilherme")
        s.exists("O aviso não impede: registrar mesmo assim?")
        assertEquals(before, s.before)
        s.clickLast("Registrar")
        assertEquals(before + 1, s.before)
    }

    @Test
    fun `(RF-ALI-DIARIO-003) a receita que rende uma porção diz o singular (DIV-2473)`() {
        diary.recipes = diary.recipes.map { if (it.recipeId == "receita-frango-ao-curry-com-arroz") it.copy(servings = 1) else it }
        s.add(meal = "lunch")
        s.openFood("frango", "Frango ao curry com arroz")
        s.exists("Receita da família · rende 1 porção · contém leite: atenção à intolerância à lactose de Guilherme")
    }

    @Test
    fun `(RF-ALI-DIARIO-006, RN-ALI-RECEITA-006) sem restrição nem dieta, o prato apagado do catálogo é registrado pela cópia do cardápio`() {
        diary.restrictions["guilherme"] = DietaryRestrictions(null, emptyList(), emptyList())
        val yogurt = PlannedMeal(Meal.Dinner, "alimento-iogurte-natural-integral", "Iogurte natural integral", 1.0, 104.0, FoodServing(1.0, "x", "pote", 170.0, false))
        // A menu from before the ingredients were kept, a recipe deleted with one of its foods, and a food that is gone.
        dinner(omelette, stroganoff.copy(ingredients = listOf(part("alimento-excluido"))), yogurt)
        reads.recipes = MfpError.NotFound("recipe-not-found")
        reads.foods = MfpError.NotFound("food-not-found")
        val before = s.before
        s.click("Registrar tudo")
        assertEquals(before + 3, s.before)
    }

    @Test
    fun `(RF-ALI-DIARIO-006, RN-ALI-DIARIO-012) o item desmarcado durante a leitura não é registrado`() {
        dinner(omelette, PlannedMeal(Meal.Dinner, "alimento-iogurte-natural-integral", "Iogurte natural integral", 1.0, 104.0, FoodServing(1.0, "x", "pote", 170.0, false)))
        reads.hold = CompletableDeferred()
        val before = s.before
        s.click("Registrar tudo")
        s.click("Iogurte natural integral")
        reads.hold!!.complete(Unit)
        s.idle()
        s.absent(reason)
        assertEquals(before + 1, s.before)
    }
}
