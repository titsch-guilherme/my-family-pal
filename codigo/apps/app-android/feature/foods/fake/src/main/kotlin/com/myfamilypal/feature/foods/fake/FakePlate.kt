package com.myfamilypal.feature.foods.fake

import com.myfamilypal.feature.foods.domain.DiaryEntry
import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.FoodServing
import com.myfamilypal.feature.foods.domain.Macros
import com.myfamilypal.feature.foods.domain.Meal
import com.myfamilypal.feature.foods.domain.Measure
import com.myfamilypal.feature.foods.domain.PlannedItem
import com.myfamilypal.feature.foods.domain.PlannedMeal
import java.time.LocalDate

// A meal of the menu with several foods (RF-ALI-CARDAPIO-021), the same example data as the web-app fake.

private fun food(foodId: String, name: String, category: String, per100: Macros, vararg measures: Measure, allergens: List<String> = emptyList(), nutrients: Map<String, Double> = emptyMap()) =
    FakeFood(foodId, name, null, null, false, category, per100, nutrients, measures.toList(), allergens, emptyList(), verified = true)

private fun custom(measureId: String, name: String, baseAmount: Double) = Measure(measureId, "custom", name, baseAmount)

/** The lunch of four foods (Cardapio, `montarVarios` and `refeicaoVarios`): 184.5, 132, 78 and 12 kcal; and the cheese of `cardapioAviso`. */
internal val PLATE_FOODS = listOf(
    food("alimento-arroz-integral-cozido", "Arroz integral cozido", "grains-and-cereals", Macros(123.0, 2.7, 25.3, 1.0)),
    food("alimento-feijao-preto-cozido", "Feijão preto cozido", "legumes", Macros(132.0, 8.9, 23.7, 0.5), custom("medida-concha", "concha", 100.0), custom("medida-colher-de-sopa", "colher de sopa", 25.0), nutrients = mapOf("fiber" to 8.7)),
    food("alimento-feijao-branco-cozido", "Feijão branco cozido", "legumes", Macros(139.0, 9.7, 25.1, 0.4), custom("medida-concha", "concha", 100.0)),
    food("alimento-ovo-cozido", "Ovo cozido", "eggs", Macros(156.0, 12.6, 1.2, 10.6), Measure("medida-unidade", "unit", null, 50.0), allergens = listOf("egg")),
    food("alimento-salada-de-folhas", "Salada de folhas", "vegetables", Macros(20.0, 1.2, 3.4, 0.2)),
    food("alimento-queijo-minas", "Queijo minas", "dairy", Macros(263.0, 17.4, 3.2, 20.2), Measure("medida-fatia", "slice", null, 30.0), allergens = listOf("milk")),
)

private fun planned(itemId: String, name: String, quantity: Double, kcal: Double, serving: FoodServing) = PlannedItem(itemId, name, food = true, quantity, kcal, serving)

/** A lunch of four foods, still ahead (Cardapio, state `semanaVarios`; RF-ALI-CARDAPIO-021 C09). */
val PLANNED_PLATE = PlannedMeal(
    Meal.Lunch, "alimento-arroz-integral-cozido", "Arroz integral cozido", 1.75, 714.5,
    items = listOf(
        planned("alimento-arroz-integral-cozido", "Arroz integral cozido", 265.0, 326.0, FoodServing(150.0, "gram", "gram", 150.0, liquid = false)),
        planned("alimento-feijao-preto-cozido", "Feijão preto cozido", 1.75, 231.0, FoodServing(1.0, "medida-concha", "concha", 100.0, liquid = false)),
        planned("alimento-ovo-cozido", "Ovo cozido", 1.75, 136.5, FoodServing(1.0, "medida-unidade", "unit", 50.0, liquid = false)),
        planned("alimento-salada-de-folhas", "Salada de folhas", 105.0, 21.0, FoodServing(60.0, "gram", "gram", 60.0, liquid = false)),
    ),
)

/** Only the breakfast of Guilherme is logged today, and the lunch of the menu is the plate (the web's `plannedPlate`). */
fun FakeFoodsState.plannedPlate(plate: PlannedMeal = PLANNED_PLATE) = apply {
    diary.entries = diary.entries.filterNot { it.memberId == "guilherme" && it.date == DIARY_TODAY && it.entry.meal != Meal.Breakfast }
    diary.planned["guilherme"] = diary.planned["guilherme"].orEmpty().let { it + (DIARY_TODAY to listOf(plate) + it[DIARY_TODAY].orEmpty()) }
}

/** The foods and the recents as the search of the menu shows them (prototype AdicionarAlimento, `cardapioBusca` on): rice by the spoon, salad by the plate. */
fun FakeFoodsState.planning() = apply {
    fun FakeFood.shown() = when (foodId) {
        "alimento-arroz-integral-cozido" -> copy(measures = listOf(custom("medida-colher-de-sopa", "colheres de sopa", 150.0)), defaultQuantity = 5.0)
        "alimento-feijao-carioca-cozido" -> copy(per100 = Macros(127.0, 8.7, 22.8, 0.5), nutrientsPer100 = emptyMap(), measures = listOf(custom("medida-concha", "concha", 100.0)))
        "alimento-salada-de-folhas" -> copy(measures = listOf(custom("medida-prato", "prato", 60.0)))
        else -> this
    }
    base = base.map { it.shown() }
    extra = extra.map { it.shown() }
    fun recent(i: Int, sourceId: String, name: String, quantity: Double, measureId: String?, measureName: String, baseAmount: Double?, values: Macros) = FakeEntry(
        "guilherme", LocalDate.parse("2026-12-11"),
        DiaryEntry("registro-recente-$i", Meal.Lunch, if (measureId == null) EntryKind.Recipe else EntryKind.Food, name, values, "guilherme", "2026-12-11T12:3${10 - i}:00-03:00", sourceId, quantity, measureName, measureId, baseAmount = baseAmount),
    )
    diary.entries = listOf(
        recent(1, "alimento-arroz-integral-cozido", "Arroz integral cozido", 5.0, "medida-colher-de-sopa", "colheres de sopa", 150.0, Macros(184.5, 4.05, 37.95, 1.5)),
        recent(2, "receita-frango-ao-curry-com-arroz", "Frango ao curry com arroz", 1.0, null, "serving", null, Macros(620.0, 43.0, 65.0, 19.0)),
        recent(3, "alimento-ovo-cozido", "Ovo cozido", 1.0, "medida-unidade", "unit", 50.0, Macros(78.0, 6.3, 0.6, 5.3)),
        recent(4, "alimento-salada-de-folhas", "Salada de folhas", 1.0, "medida-prato", "prato", 60.0, Macros(12.0, 0.72, 2.04, 0.12)),
    )
}
