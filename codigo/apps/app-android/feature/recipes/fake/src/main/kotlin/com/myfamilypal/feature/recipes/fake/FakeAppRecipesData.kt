package com.myfamilypal.feature.recipes.fake

import com.myfamilypal.feature.recipes.domain.AppRecipeDetail
import com.myfamilypal.feature.recipes.domain.Macros
import com.myfamilypal.feature.recipes.domain.Meal
import com.myfamilypal.feature.recipes.domain.RecipeDetail
import com.myfamilypal.feature.recipes.domain.RecipeIngredient

private fun grams(foodId: String, name: String, quantity: Double, kcal: Double, allergens: List<String> = emptyList()) =
    RecipeIngredient(foodId, name, quantity, Macros(kcal, 0.0, 0.0, 0.0), "gram", "gram", quantity, false, allergens)

private fun appRecipe(id: String, name: String, servings: Int, meals: List<Meal>, per: Macros, vararg ingredients: RecipeIngredient) =
    AppRecipeDetail(RecipeDetail(id, name, servings, meals, ingredients.toList(), per, allergens = ingredients.flatMap { it.allergens }.distinct()), familyRecipeId = null)

private val LUNCH_AND_DINNER = listOf(Meal.Lunch, Meal.Dinner)

/** Recipes of the app (prototype Receitas, states `catalogoBase` and `detalheBase`), in grams as the service has them; the same as the web-app's fake. */
internal val FAKE_APP_RECIPES: List<AppRecipeDetail> = listOf(
    appRecipe(
        "receita-arroz-branco-soltinho", "Arroz branco soltinho", 4, LUNCH_AND_DINNER, Macros(198.0, 4.0, 40.0, 4.0),
        grams("alimento-arroz-branco-cru", "Arroz branco cru", 185.0, 670.0),
        grams("alimento-azeite", "Azeite", 13.0, 115.0),
    ),
    appRecipe(
        "receita-feijao-caseiro", "Feijão caseiro", 7, LUNCH_AND_DINNER, Macros(195.0, 11.0, 32.0, 3.0),
        grams("alimento-feijao-carioca-cru", "Feijão-carioca cru", 360.0, 1180.0),
        grams("alimento-cebola", "Cebola", 110.0, 44.0),
        grams("alimento-alho", "Alho", 9.0, 13.0),
        grams("alimento-folha-de-louro", "Folha de louro", 0.4, 1.0),
        grams("alimento-azeite", "Azeite", 13.0, 115.0),
        grams("alimento-sal", "Sal", 9.0, 0.0),
    ),
    appRecipe(
        "receita-peito-de-frango-grelhado", "Peito de frango grelhado", 3, LUNCH_AND_DINNER, Macros(240.0, 38.0, 1.0, 9.0),
        grams("alimento-peito-de-frango", "Peito de frango", 360.0, 594.0),
        grams("alimento-azeite", "Azeite", 13.0, 115.0),
    ),
    appRecipe(
        "receita-cuscuz-de-milho-com-manteiga", "Cuscuz de milho com manteiga", 4, listOf(Meal.Breakfast), Macros(230.0, 4.0, 38.0, 7.0),
        grams("alimento-flocao-de-milho", "Flocão de milho", 200.0, 720.0),
        grams("alimento-manteiga", "Manteiga", 28.0, 200.0, listOf("milk")),
    ),
)
