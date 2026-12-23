package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.fake.FakePersona
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull
import kotlin.test.assertTrue

class RfAliAlimento019Test : FoodsScreenTest() {
    private val cheeseBread = "alimento-pao-de-queijo-da-vo"
    private val rice = "alimento-arroz-branco-cozido"

    @Test
    fun `(RF-ALI-ALIMENTO-019) C01 Marcar as refeições de um alimento da família`() {
        s.world.state.menuMeals = emptyMap()
        s.detail(cheeseBread)
        s.exists("No cardápio")
        s.exists("Não usado")
        s.click("Usar ao gerar o cardápio")
        assertEquals(MfpRoute.FoodMenuMeals(cheeseBread), s.world.navigator.routes.last())
        s.menuMeals(cheeseBread)
        s.exists("Usar no cardápio")
        s.exists("O cardápio pode sugerir o Pão de queijo da vó nas refeições marcadas", substring = true)
        s.click("Café da manhã")
        s.click("Lanches")
        s.click("Salvar")
        assertEquals(listOf(Meal.Breakfast, Meal.AfternoonSnack, Meal.LateSnack), s.world.state.menuMeals[cheeseBread])
        s.detail(cheeseBread)
        s.exists("Café da manhã · Lanches")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-019) C01 Desmarcar tudo tira o alimento do cardápio gerado`() {
        s.menuMeals(cheeseBread)
        s.click("Café da manhã")
        s.click("Lanches")
        s.click("Salvar")
        assertEquals(emptyList(), s.world.state.menuMeals[cheeseBread])
        s.detail(cheeseBread)
        s.exists("Não usado")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-019) C02 Marcar um alimento do catálogo base`() {
        val familyBefore = s.world.state.family.size
        s.detail(rice)
        s.exists("Não usado")
        s.click("Usar ao gerar o cardápio")
        assertEquals(MfpRoute.FoodMenuMeals(rice), s.world.navigator.routes.last())
        s.menuMeals(rice)
        s.click("Almoço e jantar")
        s.click("Salvar")
        assertEquals(listOf(Meal.Lunch, Meal.Dinner), s.world.state.menuMeals[rice])
        // The base item stays in the base: no copy in the family.
        assertEquals(familyBefore, s.world.state.family.size)
        assertTrue(s.world.state.family.none { it.fromBaseFoodId == rice })
        s.detail(rice)
        s.exists("Almoço e jantar")
    }

    @Test
    fun `(RF-ALI-ALIMENTO-019) RN-ALI-ALIMENTO-021 Item base já copiado é marcado na cópia da família`() {
        val base = s.world.state.base.first { it.foodId == rice }
        s.world.state.family = s.world.state.family + base.copy(foodId = "alimento-arroz-da-familia", fromBaseFoodId = rice)
        s.menuMeals(rice)
        s.click("Lanches")
        s.click("Salvar")
        s.exists("Já está no catálogo da família", substring = true)
        assertNull(s.world.state.menuMeals[rice])
    }
}

class RfAliAlimento019DependentTest : FoodsScreenTest() {
    override fun world() = FoodsWorld(FakePersona.Dependent)

    @Test
    fun `(RF-ALI-ALIMENTO-019) RN-ALI-ALIMENTO-021 Dependente só vê as refeições marcadas`() {
        s.detail("alimento-pao-de-queijo-da-vo")
        s.exists("No cardápio")
        s.exists("Café da manhã · Lanches")
        val before = s.world.navigator.routes.size
        s.click("Usar ao gerar o cardápio")
        assertEquals(before, s.world.navigator.routes.size)
    }
}

/** C03 in the diary: a food of the menu shows its servings in its default measure ("Comi o planejado" logs it). */
@org.junit.runner.RunWith(org.robolectric.RobolectricTestRunner::class)
@org.robolectric.annotation.Config(sdk = [36], qualifiers = "pt-rBR")
class RfAliAlimento019DiaryTest {
    private val res get() = androidx.test.core.app.ApplicationProvider.getApplicationContext<android.content.Context>().resources

    @Test
    fun `(RF-ALI-ALIMENTO-019) C03 O diário mostra o alimento do cardápio na medida padrão`() {
        val cup = com.myfamilypal.feature.foods.domain.FoodServing(1.0, "cup", "cup", 240.0, liquid = true)
        val grams = com.myfamilypal.feature.foods.domain.FoodServing(100.0, "gram", "gram", 100.0, liquid = false)
        java.util.Locale.setDefault(java.util.Locale.forLanguageTag("pt-BR"))
        val adapters = com.myfamilypal.feature.foods.adapters.inbound.DiaryFormat
        assertEquals("1 xícara", adapters.plannedPortion(res, 1.0, cup))
        assertEquals("1,5 xícara", adapters.plannedPortion(res, 1.5, cup)) // as the diary entries of a universal measure
        assertEquals("150 g", adapters.plannedPortion(res, 1.5, grams))
        assertEquals("1,25 porções", adapters.plannedPortion(res, 1.25))
    }
}
