package com.myfamilypal.feature.recipes

import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.recipes.adapters.inbound.RecipesFormat
import com.myfamilypal.feature.recipes.domain.Macros
import com.myfamilypal.feature.recipes.domain.RecipeIngredient
import java.util.Locale
import kotlin.test.AfterTest
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals

// RF-ALI-ALIMENTO-011 C02 Unidade imperial on the recipe screens: ingredient amounts kept in grams show in oz and the
// grams typed in oz are kept in grams (RN-ALI-ALIMENTO-011); the macros keep grams.
class RfAliAlimento011RecipesTest {
    private val before = Locale.getDefault()

    @BeforeTest fun portuguese() = Locale.setDefault(Locale.forLanguageTag("pt-BR"))

    @AfterTest fun back() {
        UnitsInUse.set(UnitChoice.International)
        Locale.setDefault(before)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - o ingrediente em gramas aparece em oz`() {
        UnitsInUse.set(UnitChoice.Imperial)
        val chicken = RecipeIngredient("f", "Peito de frango", 500.0, Macros(825.0, 155.0, 0.0, 18.0), "gram", "gram", 500.0)
        assertEquals("17,6 oz", RecipesFormat.ingredientMeta(chicken))
        // 125 g are 4,4 oz.
        assertEquals("4,4 oz", RecipesFormat.foodAmount(125.0, liquid = false))
        assertEquals(141.75, RecipesFormat.storedQuantity(5.0, "gram"))
        assertEquals(2.0, RecipesFormat.storedQuantity(2.0, "medida-xicara"))
        UnitsInUse.set(UnitChoice.International)
        assertEquals("500 g", RecipesFormat.ingredientMeta(chicken))
    }
}
