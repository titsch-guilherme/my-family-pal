package com.myfamilypal.feature.foods

import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assertIsOff
import androidx.compose.ui.test.assertIsOn
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isToggleable
import androidx.compose.ui.test.performImeAction
import androidx.compose.ui.test.performSemanticsAction
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.foods.adapters.inbound.DiaryFormat
import com.myfamilypal.feature.foods.domain.Dish
import com.myfamilypal.feature.foods.domain.IngredientAmount
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.RecipeHit
import com.myfamilypal.feature.foods.fake.DIARY_TODAY
import com.myfamilypal.core.common.MfpResult
import kotlin.math.roundToInt
import kotlin.test.AfterTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlinx.coroutines.runBlocking

/** The ingredients of a dish changed only in the entry (RF-ALI-DIARIO-019). C07 (the menu and the recipe stay) is of the service. */
class RfAliDiario019Test : FoodsScreenTest() {
    private val sent = SentDishes()
    override fun world() = FoodsWorld { sent.over(it) }

    @AfterTest
    fun units() = UnitsInUse.set(UnitChoice.International)

    /** The sheet "Registrar almoço", with the curry of the menu: 80 g of rice for Guilherme. */
    private fun openLunch() {
        s.world.state.diary.beforeLunch()
        s.diary()
        s.click("Comi o planejado")
        s.exists("Registrar almoço")
    }

    /** The curry has milk, which Guilherme avoids: the warning asks first (RF-ALI-DIARIO-006 C07). */
    private fun logWarned(button: String = "Registrar tudo") {
        s.click(button)
        s.exists("Contém leite: atenção à intolerância à lactose de Guilherme")
        s.clickLast("Registrar")
    }

    private fun openEdit() = s.editEntry("registro-005").also { s.exists("Frango ao curry com arroz") }
    private fun bar(name: String) = compose.onNode(hasContentDescription(name) and SemanticsMatcher.keyIsDefined(SemanticsActions.SetProgress))
    private fun spoken(name: String) = bar(name).fetchSemanticsNode().config.getOrNull(SemanticsProperties.StateDescription)
    private fun drag(name: String, to: Double) {
        bar(name).performSemanticsAction(SemanticsActions.SetProgress) { it(to.toFloat()) }
        s.idle()
    }

    private fun box(name: String) = compose.onNode(hasText(name) and isToggleable())
    private fun toggle(name: String) {
        box(name).performSemanticsAction(SemanticsActions.OnClick)
        s.idle()
    }

    private fun entry(id: String) = s.world.state.diary.entries.first { it.entry.entryId == id }.entry

    @Test
    fun `(RF-ALI-DIARIO-019) Alterar registro diz que o prato veio do cardápio e quem o registrou (protótipo Diario, editarFlexivel)`() {
        val lunch = entry("registro-005")
        openEdit()
        s.exists("Almoço · do cardápio · registrado por você às ${DiaryFormat.timeOf(lunch.recordedAt)}")
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C01 Comi o planejado, com ajuste - o prato e o Restam mudam antes de registrar`() {
        openLunch()
        assertEquals("80 g, na receita: 46 g", spoken("Arroz branco cru"))
        assertEquals("125 g, na receita: 125 g", spoken("Peito de frango"))
        assertEquals(1, s.count("No cardápio para você", substring = true))
        s.exists("No cardápio para você: 80 g")
        s.exists("Do cardápio · 743 kcal")
        // 2.200 of target, 462 of the breakfast.
        s.exists("Restam 995 kcal")
        drag("Arroz branco cru", 60.0)
        s.exists("Do cardápio · 671 kcal")
        s.exists("Restam 1.067 kcal")
        logWarned()
        assertEquals(SentDishes.Planned(null, null, listOf(IngredientAmount(RICE, 60.0))), sent.planned.single())
        s.exists("60 g")
        s.exists("671 kcal")
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C01 no diário de outra pessoa a nota diz o nome dela`() {
        s.world.state.diary.beforeLunch()
        s.world.state.diary.planned["marina"] = s.world.state.diary.planned.getValue("guilherme")
        s.world.state.diary.entries = s.world.state.diary.entries.filterNot { it.memberId == "marina" && it.date == DIARY_TODAY }
        s.diary(member = "marina")
        s.click("Comi o planejado")
        s.exists("No cardápio para Marina: 80 g")
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C02 Registrar uma receita com flexíveis - a barra parte da quantidade da receita`() {
        s.add(meal = "afternoon_snack")
        s.openFood("frango", "Frango ao curry com arroz")
        assertEquals("46 g, na receita: 46 g", spoken("Arroz branco cru"))
        s.exists("Na receita: 46 g")
        s.exists("Ingredientes flexíveis")
        drag("Arroz branco cru", 80.0)
        s.exists("743")
        s.clickLast("Registrar")
        // The recipe has milk, which Guilherme avoids: the warning asks first.
        s.clickLast("Registrar")
        assertEquals(listOf<LogItem>(LogItem.Recipe(CURRY, 1.0, listOf(IngredientAmount(RICE, 80.0)))), sent.logged)
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C02 a receita escolhida guarda o ajuste até registrar`() {
        s.add(meal = "afternoon_snack")
        s.openFood("frango", "Frango ao curry com arroz")
        drag("Arroz branco cru", 80.0)
        s.click("Escolher")
        s.type("Buscar alimento ou receita", "")
        s.click("Escolhidos", substring = true)
        s.exists("743 kcal", substring = true)
        s.clickLast("Frango ao curry com arroz")
        assertEquals("80 g, na receita: 46 g", spoken("Arroz branco cru"))
        // Back to the recipe's amount, the dish is worth the recipe again.
        drag("Arroz branco cru", 46.0)
        s.exists("620")
        s.click("Escolher")
        logWarned("Registrar 1 item")
        assertEquals(LogItem.Recipe(CURRY, 1.0), sent.logged.last())
    }

    @Test
    fun `(RF-ALI-DIARIO-009) C02 em Recentes, o prato registrado com ajuste aparece como a receita, que é o que registrar por ali grava (DEC-2134)`() {
        val gateway = s.world.gateway
        val family = "familia-guilherme"
        fun recent() = runBlocking { gateway.listRecentAndFavoriteItems(family, "guilherme") }.let { (it as MfpResult.Success).value }.recent.first { it.itemId == CURRY }
        runBlocking { gateway.logFood(family, "guilherme", DIARY_TODAY, Meal.Dinner, listOf(LogItem.Recipe(CURRY, 2.0, listOf(IngredientAmount(RICE, 160.0))))) }
        assertEquals(1486, s.world.state.diary.entries.last { it.entry.sourceId == CURRY }.entry.values.kcal.roundToInt())
        assertEquals(1240, recent().values.kcal.roundToInt())
        assertEquals(2.0, recent().lastQuantity)
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C03 Mudar a porção depois do ajuste multiplica todos, e o que foi tirado continua fora`() {
        openLunch()
        drag("Arroz branco cru", 60.0)
        s.click("Outros ingredientes")
        toggle("Creme de leite")
        compose.onNode(hasContentDescription("Quantidade") and hasSetTextAction()).performSemanticsAction(SemanticsActions.SetText) { it(androidx.compose.ui.text.AnnotatedString("1,5")) }
        s.idle()
        assertEquals("90 g, na receita: 69 g", spoken("Arroz branco cru"))
        assertEquals("75", s.valueOf("Quantidade de leite de coco"))
        box("Creme de leite").assertIsOff()
        logWarned()
        assertEquals(SentDishes.Planned(1.5, null, listOf(IngredientAmount(RICE, 90.0), IngredientAmount(CREAM, 0.0))), sent.planned.single())
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C04 Não comeu o ingrediente - em 0 ele não entra e as calorias saem do prato`() {
        openLunch()
        drag("Arroz branco cru", 0.0)
        s.exists("Não entra")
        s.exists("Do cardápio · 453 kcal")
        logWarned()
        assertEquals(listOf(IngredientAmount(RICE, 0.0)), sent.planned.single().ingredientAmounts)
        s.exists("Peito de frango")
        s.absent("Arroz branco cru")
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C05 Receita sem flexíveis - as porções e Ingredientes, fechado, sem barras`() {
        s.add(meal = "afternoon_snack")
        s.openFood("omelete", "Omelete de legumes")
        s.exists("Ingredientes")
        s.exists("Faltou algum? Tire ou mude a quantidade.")
        s.absent("Ovo")
        s.absent("Ingredientes flexíveis")
        compose.onAllNodes(SemanticsMatcher.keyIsDefined(SemanticsActions.SetProgress)).fetchSemanticsNodes().let { assertEquals(0, it.size) }
        s.click("Ingredientes")
        // The recipe counts the eggs: the amount is told in them.
        assertEquals("2", s.valueOf("Quantidade de ovo"))
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C06 Alterar depois de registrar mostra as mesmas barras`() {
        openEdit()
        assertEquals("46 g, na receita: 46 g", spoken("Arroz branco cru"))
        // The entry comes from the menu, and says so (prototype Diario `editarFlexivel`).
        s.exists("Almoço · do cardápio", substring = true)
        s.exists("Restam 953 kcal")
        drag("Arroz branco cru", 60.0)
        s.exists("671")
        s.exists("Restam 902 kcal")
        s.click("Salvar")
        assertEquals(SentDishes.Update(null, listOf(IngredientAmount(RICE, 60.0))), sent.updates.single())
        assertEquals(1, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C06 Alterar um registro do cardápio lembra a quantidade que ele tinha`() {
        s.world.state.diary.beforeLunch()
        runBlocking { s.world.gateway.logPlannedMeal("f", "guilherme", DIARY_TODAY, Meal.Lunch, ingredientAmounts = listOf(IngredientAmount(RICE, 60.0))) }
        s.editEntry(s.world.state.diary.entries.last().entry.entryId)
        assertEquals("60 g, na receita: 46 g", spoken("Arroz branco cru"))
        s.exists("No cardápio para você: 80 g")
        assertEquals(1, s.count("No cardápio para você", substring = true))
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C08 Registro rápido - sem mexer nas barras, vai só a refeição`() {
        openLunch()
        logWarned()
        assertEquals(SentDishes.Planned(null, null, emptyList()), sent.planned.single())
        s.exists("80 g")
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C09 Tirar um ingrediente que não usei - a linha fechada diz Sem creme de leite e Voltar à receita desfaz`() {
        openLunch()
        s.click("Outros ingredientes")
        s.exists("Muda só este registro. O cardápio e a receita ficam como estão.")
        toggle("Creme de leite")
        s.exists("Do cardápio · 643 kcal")
        s.exists("Não usei")
        s.click("Outros ingredientes")
        s.exists("Sem creme de leite")
        s.absent("Creme de leite")
        s.click("Voltar à receita")
        s.exists("Do cardápio · 743 kcal")
        s.absent("Voltar à receita")
        s.click("Outros ingredientes")
        toggle("Creme de leite")
        logWarned()
        assertEquals(listOf(IngredientAmount(CREAM, 0.0)), sent.planned.single().ingredientAmounts)
        s.exists("Mais 2 ingredientes")
        s.absent("Creme de leite")
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C10 Mudar a quantidade de um ingrediente não flexível não muda os outros`() {
        openLunch()
        s.click("Outros ingredientes")
        val coconut = "Quantidade de leite de coco"
        assertEquals("50", s.valueOf(coconut))
        s.type(coconut, "100")
        s.exists("Do cardápio · 838 kcal")
        s.exists("Leite de coco em outra quantidade")
        assertEquals("50", s.valueOf("Quantidade de creme de leite"))
        // A zero may be the start of "0,5": it takes the ingredient out only when the field is left.
        s.type(coconut, "0")
        box("Leite de coco").assertIsOn()
        compose.onNode(hasContentDescription(coconut) and hasSetTextAction()).performImeAction()
        s.idle()
        box("Leite de coco").assertIsOff()
        s.exists("Sem leite de coco")
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C11 Tirar um ingrediente do alimento composto`() {
        val id = s.world.gateway.createLatte()
        s.add(meal = "breakfast")
        s.openFood("café com leite", "Café com leite")
        s.exists("73")
        s.click("Ingredientes")
        toggle("Açúcar")
        s.exists("34")
        s.clickLast("Registrar")
        s.clickLast("Registrar")
        val item = assertIs<LogItem.Food>(sent.logged.single())
        assertEquals(id to listOf(IngredientAmount(SUGAR, 0.0)), item.foodId to item.ingredientAmounts)
        assertEquals(34.0, s.logged().last().values.kcal, 0.5)
        assertEquals(3, s.world.food(id)?.composition?.ingredients?.size)
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C06 a porção muda em outro aparelho com a tela aberta - o ingrediente mudado aqui leva junto a porção que a pessoa viu`() {
        openEdit()
        val diary = s.world.state.diary
        val seen = entry("registro-005").quantity!!
        diary.entries = diary.entries.map { if (it.entry.entryId == "registro-005") it.copy(entry = it.entry.copy(name = "Curry do almoço", quantity = seen * 2)) else it }
        s.world.changes.changed()
        s.idle()
        s.exists("Curry do almoço")
        drag("Arroz branco cru", 60.0)
        s.click("Salvar")
        assertEquals(SentDishes.Update(seen, listOf(IngredientAmount(RICE, 60.0))), sent.updates.single())
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C12 Pôr de volta ao alterar - volta com a quantidade da receita`() {
        runBlocking { s.world.gateway.updateDiaryEntry("f", "registro-005", ingredientAmounts = listOf(IngredientAmount(CREAM, 0.0))) }
        openEdit()
        s.click("Outros ingredientes")
        box("Creme de leite").assertIsOff()
        toggle("Creme de leite")
        assertEquals("50", s.valueOf("Quantidade de creme de leite"))
        s.click("Salvar")
        assertEquals(SentDishes.Update(null, listOf(IngredientAmount(CREAM, 50.0))), sent.updates.single())
        assertEquals(620.0, entry("registro-005").values.kcal, 0.5)
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C13 Tirar todos os ingredientes - o último fica, com a explicação`() {
        openLunch()
        val why = "Fica pelo menos um ingrediente. Para não registrar o prato, desmarque o prato."
        s.click("Outros ingredientes")
        listOf("Creme de leite", "Leite de coco", "Azeite", "Cebola", "Curry em pó").forEach(::toggle)
        drag("Peito de frango", 0.0)
        drag("Arroz branco cru", 0.0)
        s.exists(why)
        assertEquals("80 g, na receita: 46 g", spoken("Arroz branco cru"))
        // Another one back, and the explanation leaves.
        drag("Peito de frango", 125.0)
        s.absent(why)
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C13 na tela a explicação não fala em desmarcar o prato`() {
        openEdit()
        s.click("Outros ingredientes")
        listOf("Creme de leite", "Leite de coco", "Azeite", "Cebola", "Curry em pó").forEach(::toggle)
        drag("Peito de frango", 0.0)
        drag("Arroz branco cru", 0.0)
        s.exists("Fica pelo menos um ingrediente no prato.")
    }

    @Test
    fun `(RN-ALI-DIARIO-022) Trocar por uma receita traz os ingredientes dela`() {
        s.diary()
        s.click("Comi o planejado")
        // The omelette has no flexible ingredient: no bars and no summary of the day (prototype `registrarPlanejado`).
        s.exists("Registrar jantar")
        s.absent("Restam 953 kcal")
        s.tap("Trocar Omelete de legumes")
        s.type("Buscar alimento ou receita", "curry")
        s.clickLast("Frango ao curry com arroz")
        // 512,5 kcal of the omelette in servings of 620.
        assertEquals("0,75", s.valueOf("Quantidade"))
        drag("Arroz branco cru", 20.0)
        logWarned()
        assertEquals(SentDishes.Planned(null, LogItem.Recipe(CURRY, 0.75), listOf(IngredientAmount(RICE, 20.0))), sent.planned.single())
    }

    @Test
    fun `(RN-ALI-DIARIO-022) em onças, a barra e o campo falam onças e o registro vai em gramas`() {
        UnitsInUse.set(UnitChoice.International.copy(food = UnitChoice.Food.Us))
        openLunch()
        assertEquals("2,8 oz, na receita: 1,6 oz", spoken("Arroz branco cru"))
        s.type("Arroz branco cru, em onças", "2")
        logWarned()
        assertEquals(RICE, sent.planned.single().ingredientAmounts.single().foodId)
        assertEquals(56.7, sent.planned.single().ingredientAmounts.single().amount, 0.01)
    }

    @Test
    fun `(RN-ALI-DIARIO-022) a conta - porção, ajuste e só o que mudou`() {
        val recipe = assertIs<MfpResult.Success<RecipeHit>>(runBlocking { s.world.gateway.getRecipe("f", CURRY) }).value
        val curry = Dish.of(recipe)!!
        assertEquals(620, curry.values.kcal.roundToInt())
        val changed = curry.withAmounts(listOf(IngredientAmount(RICE, 60.0)))!!
        assertEquals(listOf(IngredientAmount(RICE, 90.0)), changed.at(1.5).changesFrom(curry))
        assertEquals(emptyList(), curry.at(0.75).changesFrom(curry))
        assertNull(curry.withAmounts(curry.ingredients.map { IngredientAmount(it.foodId, 0.0) }))
    }

    private val coconutField = "Quantidade de leite de coco"
    private val coconutOut = listOf(IngredientAmount(COCONUT, 0.0))

    /** The zero typed and the button tapped at once: on the device a button does not take the focus from the field. */
    private fun typeZero() {
        s.click("Outros ingredientes")
        s.type(coconutField, "0")
        box("Leite de coco").assertIsOn()
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C10 com o zero ainda no campo, Registrar tudo tira o ingrediente`() {
        openLunch()
        typeZero()
        logWarned()
        assertEquals(coconutOut, sent.planned.single().ingredientAmounts)
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C10 com o zero ainda no campo, Salvar tira o ingrediente`() {
        openEdit()
        typeZero()
        s.click("Salvar")
        assertEquals(0.0, sent.updates.single().ingredientAmounts.single { it.foodId == COCONUT }.amount)
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C10 com o zero ainda no campo, Escolher e Registrar tiram o ingrediente`() {
        s.add(meal = "lunch")
        s.openFood("frango", "Frango ao curry com arroz")
        typeZero()
        s.click("Escolher")
        logWarned("Registrar 1 item")
        val item = assertIs<LogItem.Recipe>(sent.logged.single())
        assertEquals(coconutOut, item.ingredientAmounts)
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C10 zero e depois outro número - o ingrediente fica, com o número`() {
        openLunch()
        typeZero()
        s.type(coconutField, "0,5")
        logWarned()
        assertEquals(listOf(IngredientAmount(COCONUT, 0.5)), sent.planned.single().ingredientAmounts)
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C09 Voltar à receita desfaz também o que está no campo`() {
        openLunch()
        s.click("Outros ingredientes")
        s.type(coconutField, "30")
        s.type(coconutField, "0")
        s.click("Voltar à receita")
        assertEquals("50", s.valueOf(coconutField))
        box("Leite de coco").assertIsOn()
        logWarned()
        assertEquals(emptyList(), sent.planned.single().ingredientAmounts)
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C09 com o zero num campo, desmarcar outro ingrediente tira os dois`() {
        openLunch()
        typeZero()
        toggle("Creme de leite")
        box("Leite de coco").assertIsOff()
        box("Creme de leite").assertIsOff()
        logWarned()
        assertEquals(setOf(IngredientAmount(COCONUT, 0.0), IngredientAmount(CREAM, 0.0)), sent.planned.single().ingredientAmounts.toSet())
    }

    @Test
    fun `(RF-ALI-DIARIO-019) C09 fechar a lista com o zero no campo já diz o que saiu`() {
        openLunch()
        typeZero()
        s.click("Outros ingredientes")
        s.exists("Sem leite de coco")
    }

    private fun closeAsks(change: () -> Unit) {
        openLunch()
        change()
        compose.onNode(hasContentDescription("Fechar")).performSemanticsAction(SemanticsActions.OnClick)
        s.idle()
        s.exists("Descartar o que você mudou?")
    }

    @Test
    fun `(RF-ALI-DIARIO-019, RN-APP-TELA-006) fechar a folha depois de mover só uma barra pergunta antes de descartar`() = closeAsks { drag("Arroz branco cru", 60.0) }

    @Test
    fun `(RF-ALI-DIARIO-019, RN-APP-TELA-006) fechar a folha depois de mudar só um ingrediente pergunta antes de descartar`() = closeAsks {
        s.click("Outros ingredientes")
        s.type(coconutField, "100")
    }

    @Test
    fun `(RF-ALI-DIARIO-019, RN-APP-TELA-006) a barra de volta à quantidade do cardápio não é mudança`() {
        openLunch()
        drag("Arroz branco cru", 60.0)
        drag("Arroz branco cru", 80.0)
        compose.onNode(hasContentDescription("Fechar")).performSemanticsAction(SemanticsActions.OnClick)
        s.idle()
        s.absent("Descartar o que você mudou?")
        s.absent("Registrar almoço")
    }
}
